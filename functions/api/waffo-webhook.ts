// input: A raw RSA-signed Waffo production order/refund notification
// output: Deduplicated updates based on authoritative payment queries
// pos: functions/api/waffo-webhook.ts (更新规则：事件变化同步付款回归、Cloudflare 配置与本目录 README)

import { database, moneyMinor, refreshPayment, REPORT_ID, rowById, type PaymentEnv } from '../_shared/reports';
import { errorResponse, json, PRICE_MINOR, record, STORE_ID, testPayments, verifiedWebhook } from '../_shared/waffo';
import { enqueueAI } from '../_shared/ai';
import { sendGa4Event } from '../_shared/analytics';

export async function onRequest(context: { request: Request; env: PaymentEnv }): Promise<Response> {
  if (context.request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  try {
    const event = await verifiedWebhook(context.request, context.env);
    const data = record(event.data);
    const id = data.orderMerchantExternalId;
    if (event.mode !== (testPayments(context.env) ? 'test' : 'prod') || event.storeId !== STORE_ID || !['order.completed','refund.succeeded'].includes(String(event.eventType)) || typeof id !== 'string' || !REPORT_ID.test(id)) return json({ received: true, ignored: true });
    const row = await rowById(context.env, id);
    if (!row) return json({ received: true, ignored: true });
    const db = database(context.env);
    const eventId = event.id || event.eventId;
    if (typeof eventId !== 'string' || !eventId) return json({ error: 'Invalid payment event identity.' }, 400);
    const eventKey = `${event.eventType}:${eventId}`;
    const seen = await db.prepare('SELECT event_key FROM payment_events WHERE event_key=?').bind(eventKey).first();
    if (seen) return json({ received: true });
    const returned = moneyMinor(data.refundedAmount);
    const original = moneyMinor(data.originalChargedAmount);
    if (event.eventType === 'refund.succeeded' && data.refundStatus === 'succeeded' && data.currency === 'USD' && data.orderId === row.order_id && returned !== null && original !== null && original > 0 && returned >= original) {
      await db.prepare("UPDATE paid_reports SET status='refunded',updated_at=? WHERE id=?").bind(new Date().toISOString(), row.id).run();
    } else {
      await refreshPayment(context.env, row, true);
    }
    const updated=await rowById(context.env,id);
    if(updated?.status==='paid') await enqueueAI(context.env,updated,updated.purchase_lang);
    if(updated?.status==='paid' && updated.order_id) {
      // One row per order id: a duplicated or replayed webhook can never double count the purchase.
      await sendGa4Event(context.env, {
        name: 'purchase_paid',
        clientId: updated.id,
        params: { language: updated.purchase_lang, value: PRICE_MINOR / 100, currency: 'USD', order_id: updated.order_id, report_id: updated.id, test_mode: testPayments(context.env) ? 1 : 0 },
        dedupeKey: `purchase_paid:${updated.order_id}`,
        reportId: updated.id,
      });
    }
    // Mark only after processing succeeded, so Waffo can retry failed delivery safely.
    await db.prepare('INSERT OR IGNORE INTO payment_events(event_key,report_id,received_at) VALUES(?,?,?)').bind(eventKey, id, new Date().toISOString()).run();
    return json({ received: true });
  } catch (error) { return errorResponse(error); }
}
