-- input: A dedicated Soul Virtues D1 database
-- output: One durable row per analytics event that must never repeat
-- pos: migrations/0004_analytics_events.sql (更新规则：结构变化同步本目录 README 与付款检查)
CREATE TABLE IF NOT EXISTS analytics_events (
  event_key TEXT PRIMARY KEY,
  report_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS analytics_events_created ON analytics_events(created_at);
