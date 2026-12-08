// input: Complete current-bank answers and a private checkout request identity
// output: Saved report snapshots and one Waffo checkout link for the same request
// pos: functions/api/create-checkout.ts (更新规则：交付变化同步 Quiz、付款回归与本目录 README)

import { BANK_VERSION } from '../../src/data/quizSession';
import { checkoutDraft, database, refreshPayment, rowById, type PaymentEnv } from '../_shared/reports';
import { CHECKOUT_SECONDS, DeliveryError, digest, errorResponse, json, paymentOrigin, PRICE_MINOR, PRODUCT_ID, requestJson, sameOrigin, testPayments, waffo } from '../_shared/waffo';
import { aiReady,enqueueAI } from '../_shared/ai';
import { ga4Configured, sendGa4Event } from '../_shared/analytics';

export async function onRequest(context: { request: Request; env: PaymentEnv }): Promise<Response> {
  if (context.request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  try {
    sameOrigin(context.request);
    const origin = paymentOrigin(context.env);
    const test = testPayments(context.env);
    if (new URL(context.request.url).origin !== origin) throw new DeliveryError(403, 'Use the configured website for checkout. The local page is a design preview.');
    const db = database(context.env);
    if (!context.env.WAFFO_PRIVATE_KEY) throw new DeliveryError(503, 'Checkout is not configured. Please contact support.');
    const draft = await checkoutDraft(await requestJson(context.request));
    const now = new Date().toISOString();
    const previous = await rowById(context.env, draft.id);
    if(previous?.status==='paid' && previous.access_hash===draft.accessHash && previous.input_hash===draft.inputHash) {
      await enqueueAI(context.env,previous,draft.lang);
      return json({reportId:previous.id,alreadyPaid:true});
    }
    await aiReady(context.env,draft.id);
    if (!previous) {
      const ip = context.request.headers.get('CF-Connecting-IP');
      if (ip) {
        const bucket = await digest(`${ip}:${Math.floor(Date.now()/3600000)}:${context.env.WAFFO_PRIVATE_KEY}`);
        const usage = await db.prepare(`INSERT INTO checkout_limits(bucket,hits,created_at) VALUES(?,1,?)
          ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits`).bind(bucket, now).first<{ hits: number }>();
        if (usage && usage.hits > 20) throw new DeliveryError(429, 'Too many checkout requests. Please wait before trying again.');
      }
      // Expired private content is removed during API upkeep; no raw answers go into request logs.
      await db.prepare("DELETE FROM paid_reports WHERE expires_at<? OR (paid_at IS NULL AND created_at<?)")
        .bind(now, new Date(Date.now()-31*86400000).toISOString()).run();
      await db.prepare('DELETE FROM checkout_limits WHERE created_at<?').bind(new Date(Date.now()-86400000).toISOString()).run();
      await db.prepare('DELETE FROM payment_events WHERE received_at<?').bind(new Date(Date.now()-31*86400000).toISOString()).run();
    }
    const inserted = await db.prepare(`INSERT OR IGNORE INTO paid_reports
      (id,access_hash,input_hash,status,bank_version,guide_en,guide_es,created_at,updated_at,checkout_lease_at,ai_consent,purchase_lang)
      VALUES (?,?,?,'creating',?,?,?,?,?,?,1,?)`)
      .bind(draft.id, draft.accessHash, draft.inputHash, BANK_VERSION, JSON.stringify(draft.guides.en), JSON.stringify(draft.guides.es), now, now, now,draft.lang).run();
    let row = (await rowById(context.env, draft.id))!;
    if (row.access_hash !== draft.accessHash || row.input_hash !== draft.inputHash) throw new DeliveryError(409, 'This checkout request does not match these answers. Start a new report request.');
    if (!inserted.meta.changes) {
      row = await refreshPayment(context.env, row, true);
      if (row.status === 'paid') { await enqueueAI(context.env,row,draft.lang);return json({ reportId: row.id, alreadyPaid: true }); }
      if (row.status === 'refunded' || (row.status === 'cancelled' && row.paid_at)) throw new DeliveryError(403, 'This report order is closed. Contact support before making another payment.');
      if (row.status === 'cancelled') {
        await db.prepare("UPDATE paid_reports SET status='pending',checkout_url=NULL,session_id=NULL,checkout_expires_at=NULL,checkout_lease_at=NULL WHERE id=? AND paid_at IS NULL").bind(row.id).run();
        row = (await rowById(context.env, row.id))!;
      }
      if (row.checkout_url && Date.parse(row.checkout_expires_at || '') > Date.now()) return json({ reportId: row.id, checkoutUrl: row.checkout_url });
      if (row.status === 'creating' && Date.now() - Date.parse(row.checkout_lease_at || row.created_at) < 30000) return json({ status: 'creating', reportId: row.id }, 202);
      const locked = await db.prepare(`UPDATE paid_reports SET status='creating',checkout_lease_at=?,updated_at=?
        WHERE id=? AND status IN ('pending','creating') AND (checkout_lease_at IS NULL OR checkout_lease_at<?)`)
        .bind(now, now, row.id, new Date(Date.now() - 30000).toISOString()).run();
      if (!locked.meta.changes) return json({ status: 'creating', reportId: row.id }, 202);
    }
    try {
      const session = await waffo(context.env, '/v1/actions/checkout/create-session', {
        productId: PRODUCT_ID, currency: 'USD', darkMode: true,
        language: draft.lang === 'es' ? 'es-MX' : 'en', expiresInSeconds: CHECKOUT_SECONDS,
        orderMerchantExternalId: draft.id,
        metadata: { application: 'soulvirtues', productId: PRODUCT_ID, reportId: draft.id },
        successUrl: `${origin}/success/?report=${draft.id}`,
        ...(test ? { includePaymentMethods: ['wechat'] } : {}),
      });
      if (typeof session.checkoutUrl !== 'string' || typeof session.sessionId !== 'string' || typeof session.expiresAt !== 'string' || !Number.isFinite(Date.parse(session.expiresAt))) throw new DeliveryError(502, 'The payment service returned an incomplete checkout link.');
      const url = new URL(session.checkoutUrl);
      if (url.protocol !== 'https:' || !['checkout.waffo.ai', 'pancake.waffo.ai'].includes(url.hostname) || (!test && url.searchParams.get('test') === 'true')) throw new DeliveryError(503, 'The checkout link does not match this payment environment. Please contact support.');
      if (test) url.searchParams.set('test', 'true');
      await db.prepare(`UPDATE paid_reports SET status=CASE WHEN status='creating' THEN 'pending' ELSE status END,
        checkout_url=?,session_id=?,checkout_expires_at=?,checkout_lease_at=NULL,updated_at=?
        WHERE id=? AND status NOT IN ('refunded','cancelled')`)
        .bind(url.href, session.sessionId, session.expiresAt, new Date().toISOString(), draft.id).run();
      // Server-side event when GA4 Measurement Protocol is configured; otherwise the browser sends one fallback event.
      if (ga4Configured(context.env)) {
        await sendGa4Event(context.env, {
          name: 'checkout_created',
          clientId: draft.id,
          params: { language: draft.lang, value: PRICE_MINOR / 100, currency: 'USD', report_id: draft.id, test_mode: test ? 1 : 0 },
          dedupeKey: `checkout_created:${draft.id}`,
          reportId: draft.id,
        });
      }
      return json({ reportId: draft.id, checkoutUrl: url.href, analytics: ga4Configured(context.env) ? 'server' : 'client' });
    } catch (error) {
      await db.prepare("UPDATE paid_reports SET status='pending',checkout_lease_at=NULL WHERE id=? AND status='creating'").bind(draft.id).run();
      throw error;
    }
  } catch (error) { return errorResponse(error); }
}
