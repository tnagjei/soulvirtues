// input: Cloudflare secret bindings and one deduplicated analytics event
// output: At most one GA4 Measurement Protocol delivery per event key
// pos: functions/_shared/analytics.ts (更新规则：事件口径变化同步付款检查与 /es/ 漏斗)

import type { PaymentEnv } from './reports';

export const GA4_MEASUREMENT_ID = 'G-8FYG42X74J';

export function ga4Configured(env: PaymentEnv): boolean {
  return typeof env.GA4_API_SECRET === 'string' && env.GA4_API_SECRET.length > 0;
}

interface AnalyticsEvent {
  name: string;
  clientId: string;
  params: Record<string, string | number>;
  dedupeKey?: string;
  reportId?: string;
}

// Never throws: checkout and payment delivery must not fail because analytics is down.
export async function sendGa4Event(env: PaymentEnv, event: AnalyticsEvent): Promise<{ sent: boolean; reason: string }> {
  if (!ga4Configured(env)) return { sent: false, reason: 'not_configured' };
  const db = env.REPORTS_DB;
  if (db && event.dedupeKey) {
    const inserted = await db.prepare('INSERT OR IGNORE INTO analytics_events(event_key,report_id,created_at) VALUES(?,?,?)')
      .bind(event.dedupeKey, event.reportId || null, new Date().toISOString()).run();
    if (!inserted.meta.changes) return { sent: false, reason: 'duplicate' };
  }
  try {
    const response = await fetch(
      `https://www.google-analytics.com/mp/collect?measurement_id=${GA4_MEASUREMENT_ID}&api_secret=${encodeURIComponent(env.GA4_API_SECRET!)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: event.clientId, events: [{ name: event.name, params: event.params }] }),
        signal: AbortSignal.timeout(2500),
      },
    );
    if (!response.ok) throw new Error('mp_' + response.status);
    return { sent: true, reason: 'ok' };
  } catch {
    // Release the dedupe row so a later retry can still deliver.
    if (db && event.dedupeKey) {
      try { await db.prepare('DELETE FROM analytics_events WHERE event_key=?').bind(event.dedupeKey).run(); } catch {}
    }
    return { sent: false, reason: 'request_failed' };
  }
}
