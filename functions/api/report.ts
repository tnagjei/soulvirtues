// input: A report ID and its private bearer access token
// output: Verified order state and the purchased immutable guide snapshot
// pos: functions/api/report.ts (更新规则：协议变化同步 field-guide 脚本、付款回归与本目录 README)

import { guideLanguage, ownedReport, refreshPayment, requirePaid, snapshot, type PaymentEnv } from '../_shared/reports';
import { errorResponse, json, PRICE_MINOR, testPayments } from '../_shared/waffo';
import { aiState,cachedAI,enqueueAI } from '../_shared/ai';
import { ga4Configured } from '../_shared/analytics';

export async function onRequest(context: { request: Request; env: PaymentEnv }): Promise<Response> {
  if (context.request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  try {
    const url = new URL(context.request.url);
    const lang = guideLanguage(url.searchParams.get('lang') || 'en');
    const stored = await ownedReport(context.request, context.env, url.searchParams.get('report'));
    // A completed purchase is durable proof. Its delivered guide must not depend on a payment-provider outage.
    const row = stored.status === 'paid' ? stored : await refreshPayment(context.env, stored);
    const order = { number: row.order_id, paidAt: row.paid_at };
    if (row.status !== 'paid') {
      const revoked = row.status === 'refunded' || row.status === 'cancelled';
      return json({ status: revoked ? row.status : 'pending', order, ...(revoked ? { error: 'This order no longer has online report access. Please contact support.' } : {}) }, revoked ? 403 : 202);
    }
    requirePaid(row);
    let dispatchError: string|null=null;
    try{await enqueueAI(context.env,row,lang);}catch{dispatchError='AI generation could not start. Please check again; do not pay again.';}
    const state=await aiState(context.env,row,lang);
    return json({ status: 'paid', testMode: testPayments(context.env), analyticsServer: ga4Configured(context.env), amount: { value: PRICE_MINOR / 100, currency: 'USD' }, guide: snapshot(row, lang), order, expiresAt: row.expires_at, ai: cachedAI(row,lang), aiState:dispatchError?{...state,error:dispatchError}:state });
  } catch (error) { return errorResponse(error); }
}
