// input: Quiz funnel tracking, GA4 server events and the success-page fallback
// output: Static guarantees for event names, /es/ scope, dedupe and PII boundaries
// pos: scripts/check_funnel_events.mjs (更新规则：事件口径变化同步本检查与 scripts/README.md)
import assert from 'node:assert/strict';
import fs from 'node:fs';

const quiz = fs.readFileSync('src/components/Quiz.astro', 'utf8');
const success = fs.readFileSync('src/pages/success.astro', 'utf8');
const fieldGuide = fs.readFileSync('src/scripts/field-guide.ts', 'utf8');
const analytics = fs.readFileSync('functions/_shared/analytics.ts', 'utf8');
const checkout = fs.readFileSync('functions/api/create-checkout.ts', 'utf8');
const webhook = fs.readFileSync('functions/api/waffo-webhook.ts', 'utf8');

// 1. Parameter whitelist: only fixed dimensions, never answers, email or order ids from the browser.
const whitelist = /const allowed = \[([^\]]+)\]/.exec(quiz)?.[1] || '';
for (const key of ['language', 'device', 'source', 'page']) {
  assert(whitelist.includes(`"${key}"`), `trackEvent must allow ${key}`);
}
for (const forbidden of ['answer', 'email', 'order', 'token']) {
  assert(!whitelist.includes(`"${forbidden}"`), `trackEvent must never allow ${forbidden}`);
}
assert(quiz.includes('typeof value === "string"') && quiz.includes('value.length <= 80'), 'Event params must be strings with a length cap');

// 2. New funnel events exist and stay scoped to Spanish.
assert(quiz.includes('if (LANG !== "es") return;'), 'New funnel events must be gated to /es/');
for (const event of ['quiz_start', 'result_view', 'paywall_view', 'paywall_click', 'checkout_created']) {
  assert(quiz.includes(`"${event}"`), `Quiz.astro must emit ${event}`);
}
assert(quiz.includes('soulvirtues_ga_once_v1:'), 'Session-level events must use a sessionStorage dedupe key');
assert(/trackEsEventOnce\("quiz_start"/.test(quiz), 'quiz_start must fire once per session');
assert(/trackEsEventOnce\("result_view"/.test(quiz), 'result_view must fire once per session');
assert(/trackEsEventOnce\("paywall_view"/.test(quiz), 'paywall_view must fire once per session');
assert(/trackEsEvent\("paywall_click"/.test(quiz), 'paywall_click must fire on the purchase button');
assert(quiz.includes('new IntersectionObserver'), 'paywall_view must observe real visibility, not page load');
assert(quiz.includes('if (response.data.analytics === "client") trackEsEventOnce("checkout_created"'), 'checkout_created must only use the browser fallback when the server cannot send');
assert(!quiz.includes('order_id') && !quiz.includes('buyer_email'), 'Quiz must not pass order ids or buyer email to GA4');

// 3. Server events: deduped and secret-driven.
assert(analytics.includes("env.GA4_API_SECRET"), 'Measurement Protocol must read the secret from the environment');
assert(!/api_secret=[^`]*[A-Za-z0-9]{20,}/.test(analytics), 'No hardcoded Measurement Protocol secret');
assert(analytics.includes('INSERT OR IGNORE INTO analytics_events'), 'Server events must be deduplicated in D1');
assert(checkout.includes('name: \'checkout_created\''), 'create-checkout must emit checkout_created');
assert(checkout.includes('dedupeKey: `checkout_created:${draft.id}`'), 'checkout_created must dedupe by report id');
assert(webhook.includes('name: \'purchase_paid\''), 'webhook must emit purchase_paid');
assert(webhook.includes('dedupeKey: `purchase_paid:${updated.order_id}`'), 'purchase_paid must dedupe by order id');
assert(webhook.indexOf("status==='paid'") < webhook.indexOf("name: 'purchase_paid'"), 'purchase_paid must only run after a verified paid state');

// 4. Success-page fallback: gated by test mode and server coverage.
assert(!success.includes('googletagmanager'), 'Success HTML must stay free of ad and tag scripts');
assert(fieldGuide.includes("script.src = 'https://www.googletagmanager.com/gtag/js?id=G-8FYG42X74J'"), 'The fallback must load GA4 only when a purchase needs reporting');
assert(fieldGuide.includes("send_page_view: false"), 'The fallback must not add a page view on the private success page');
assert(fieldGuide.includes("page_location: location.origin + '/success/'"), 'The private report id must not become a GA4 page path');
assert(fieldGuide.includes("gtag('event', 'purchase_paid'"), 'Success page must emit purchase_paid when the server cannot');
assert(fieldGuide.includes('report.testMode || report.analyticsServer'), 'The fallback must skip test orders and server-covered orders');
assert(fieldGuide.includes("soulvirtues_ga_purchase_v1:"), 'The fallback must dedupe per order');

console.log('PASS funnel events: /es/ scope, once-per-session views, click event, server dedupe and PII boundaries');
