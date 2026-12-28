import { mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { analyticsDay } from "./analytics-day";
import { TRAFFIC_STEPS, type EntryMetadata } from "./traffic";
import type { SocialCounts, SocialPlatform, SocialPost } from "./social";
import type { Order } from "./types";

type OrderRow = {
  id: string;
  access_token: string;
  status: string;
  payment_mode: string;
  data: string;
  created_at: string;
  updated_at: string;
};

const globalForDb = globalThis as unknown as { __betweenStarsDb?: DatabaseSync };

export function databasePath() {
  return process.env.DATABASE_PATH || join(process.cwd(), ".data", "between-stars.db");
}

function db() {
  if (globalForDb.__betweenStarsDb) return globalForDb.__betweenStarsDb;

  const file = databasePath();
  mkdirSync(dirname(file), { recursive: true });
  const database = new DatabaseSync(file);
  database.exec("PRAGMA busy_timeout = 5000;");
  database.exec("PRAGMA journal_mode = WAL;");
  database.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      access_token TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL,
      payment_mode TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
    CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders(created_at);
    CREATE TABLE IF NOT EXISTS daily_visitors (
      day TEXT NOT NULL,
      browser_hash TEXT NOT NULL,
      first_seen_at TEXT,
      country TEXT,
      source TEXT,
      campaign TEXT,
      device TEXT,
      landing TEXT,
      referrer TEXT,
      steps INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, browser_hash)
    );
    CREATE TABLE IF NOT EXISTS events (
      name TEXT NOT NULL,
      day TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (name, day)
    );
    CREATE TABLE IF NOT EXISTS webhook_events (
      event_type TEXT NOT NULL,
      event_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (event_type, event_id)
    );
    CREATE TABLE IF NOT EXISTS social_posts (
      platform TEXT NOT NULL,
      id TEXT NOT NULL,
      url TEXT NOT NULL,
      caption TEXT NOT NULL,
      published_at TEXT NOT NULL,
      campaign TEXT NOT NULL,
      PRIMARY KEY (platform, id)
    );
    CREATE TABLE IF NOT EXISTS social_metrics (
      platform TEXT NOT NULL,
      id TEXT NOT NULL,
      day TEXT NOT NULL,
      captured_at TEXT NOT NULL,
      origin TEXT NOT NULL,
      views INTEGER,
      reach INTEGER,
      likes INTEGER,
      comments INTEGER,
      shares INTEGER,
      PRIMARY KEY (platform, id, day)
    );
    CREATE TABLE IF NOT EXISTS social_sync (
      platform TEXT PRIMARY KEY,
      started_at TEXT NOT NULL,
      finished_at TEXT,
      status TEXT NOT NULL,
      total INTEGER NOT NULL DEFAULT 0,
      missing INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS social_credentials (
      platform TEXT PRIMARY KEY,
      seed_key TEXT NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  // Upgrade existing databases in place. Historical rows only contain a day and hash.
  database.exec("BEGIN IMMEDIATE");
  try {
    const columns = new Set(database.prepare("PRAGMA table_info(daily_visitors)").all().map((row) => row.name));
    for (const name of ["first_seen_at", "country", "source", "campaign", "device", "landing", "referrer"]) {
      if (!columns.has(name)) database.exec(`ALTER TABLE daily_visitors ADD COLUMN ${name} TEXT`);
    }
    if (!columns.has("steps")) database.exec("ALTER TABLE daily_visitors ADD COLUMN steps INTEGER NOT NULL DEFAULT 0");
    const syncColumns = database.prepare("PRAGMA table_info(social_sync)").all();
    if (!syncColumns.some((row) => row.name === "failure")) database.exec("ALTER TABLE social_sync ADD COLUMN failure TEXT");
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    database.close();
    throw error;
  }
  globalForDb.__betweenStarsDb = database;
  return database;
}

function parse(row: OrderRow | undefined): Order | null {
  if (!row) return null;
  try {
    return JSON.parse(row.data) as Order;
  } catch {
    return null;
  }
}

export function createOrder(order: Order) {
  const database = db();
  database
    .prepare(
      `INSERT INTO orders (id, access_token, status, payment_mode, data, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      order.id,
      order.accessToken,
      order.status,
      order.paymentMode,
      JSON.stringify(order),
      order.createdAt,
      order.updatedAt,
    );
  return order;
}

export function getOrder(id: string): Order | null {
  const row = db().prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow | undefined;
  return parse(row);
}

export function getOrderByToken(token: string): Order | null {
  const row = db()
    .prepare("SELECT * FROM orders WHERE access_token = ?")
    .get(token) as OrderRow | undefined;
  return parse(row);
}

// Used by the operator-only lookup script when a buyer loses their link.
export function findOrdersByEmail(email: string): Order[] {
  const needle = email.trim().toLowerCase();
  if (!needle) return [];
  const rows = db().prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as OrderRow[];
  return rows
    .map(parse)
    .filter((order): order is Order => Boolean(order?.email && order.email.toLowerCase() === needle));
}

export function updateOrder(id: string, patch: Partial<Order>): Order | null {
  const current = getOrder(id);
  if (!current) return null;
  const next: Order = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  db()
    .prepare(
      `UPDATE orders SET status = ?, payment_mode = ?, data = ?, updated_at = ? WHERE id = ?`,
    )
    .run(next.status, next.paymentMode, JSON.stringify(next), next.updatedAt, id);
  return next;
}

// Anonymous funnel counters: an event name and a day only. No PII, no tokens, no IPs.
export function recordEvent(name: string) {
  const day = analyticsDay();
  db()
    .prepare(
      `INSERT INTO events (name, day, count) VALUES (?, ?, 1)
       ON CONFLICT(name, day) DO UPDATE SET count = count + 1`,
    )
    .run(name, day);
}

export function eventCounts(): { name: string; day: string; count: number }[] {
  return db()
    .prepare(`SELECT name, day, count FROM events ORDER BY day DESC, name ASC`)
    .all() as { name: string; day: string; count: number }[];
}

export function recordDailyVisit(visitor: string, entry: EntryMetadata, country: string | null, step: number) {
  const now = new Date();
  const day = analyticsDay(now);
  const hash = createHash("sha256").update(`${day}:${visitor}`).digest("hex");
  db().prepare(`
    INSERT INTO daily_visitors (day, browser_hash, first_seen_at, country, source, campaign, device, landing, referrer, steps)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(day, browser_hash) DO UPDATE SET steps = steps | excluded.steps
    WHERE (steps | excluded.steps) != steps
  `).run(day, hash, now.toISOString(), country, entry.source, entry.campaign, entry.device, entry.landing, entry.referrer, step);
}

type VisitorRow = {
  day: string;
  first_seen_at: string | null;
  country: string | null;
  source: string | null;
  campaign: string | null;
  device: string | null;
  landing: string | null;
  referrer: string | null;
  steps: number;
};

// Each event occupies a distinct bit. Addition preserves higher bits in JS numbers.
const attemptSteps = TRAFFIC_STEPS.quick_start + TRAFFIC_STEPS.moon_start + TRAFFIC_STEPS.quiz_start +
  TRAFFIC_STEPS.zodiac_start + TRAFFIC_STEPS.form_start + TRAFFIC_STEPS.portrait_start;
const resultSteps = TRAFFIC_STEPS.quick_result + TRAFFIC_STEPS.moon_result + TRAFFIC_STEPS.quiz_result +
  TRAFFIC_STEPS.zodiac_result + TRAFFIC_STEPS.preview_view + TRAFFIC_STEPS.portrait_result;
const engagementColumns = `
  COUNT(CASE WHEN steps & ${attemptSteps} THEN 1 END) AS attempts,
  COUNT(CASE WHEN steps & ${resultSteps} THEN 1 END) AS results
`;

export function trafficOverview(from: string, to: string) {
  const database = db();
  const start = new Date(`${from}T00:00:00+08:00`);
  const end = new Date(new Date(`${to}T00:00:00+08:00`).getTime() + 86_400_000);
  const filter = "day BETWEEN ? AND ?";
  const columns = Object.entries(TRAFFIC_STEPS).map(([name, bit]) => `COUNT(CASE WHEN steps & ${bit} THEN 1 END) AS ${name}`);
  const steps = TRAFFIC_STEPS;
  const overlaps = {
    portraitStarted: steps.portrait_view + steps.portrait_start,
    portraitCompleted: steps.portrait_start + steps.portrait_result,
    portraitExplored: steps.portrait_result + steps.portrait_explore,
    portraitShared: steps.portrait_result + steps.portrait_share,
    completed: steps.quick_start | steps.quick_result,
    continued: steps.quick_result | steps.create_view,
    shared: steps.quick_result | steps.quick_share,
    buying: steps.preview_view | steps.checkout_click,
  };
  for (const [name, mask] of Object.entries(overlaps)) {
    columns.push(`COUNT(CASE WHEN (steps & ${mask}) = ${mask} THEN 1 END) AS ${name}`);
  }
  const counts = database.prepare(`
    SELECT COUNT(*) AS visits, COUNT(first_seen_at) AS detailed, ${engagementColumns}, ${columns.join(", ")}
    FROM daily_visitors WHERE ${filter}
  `).get(from, to) as Record<keyof typeof TRAFFIC_STEPS | keyof typeof overlaps | "visits" | "detailed" | "attempts" | "results", number>;
  // Group by the preview's creation date. Later refunds change this cohort's current conversion.
  const orders = database.prepare(`
    SELECT COUNT(*) AS previews,
           COUNT(*) FILTER (WHERE payment_mode = 'waffo') AS live,
           COUNT(*) FILTER (WHERE payment_mode = 'waffo' AND status IN ('paid', 'generating', 'ready', 'failed')) AS paid,
           COUNT(*) FILTER (WHERE payment_mode = 'waffo' AND status = 'ready') AS delivered,
           COUNT(*) FILTER (WHERE payment_mode = 'waffo' AND status = 'refunded') AS refunded,
           COUNT(*) FILTER (WHERE payment_mode = 'waffo' AND status = 'disputed') AS disputed
    FROM orders WHERE created_at >= ? AND created_at < ?
  `).get(start.toISOString(), end.toISOString()) as {
    previews: number; live: number; paid: number; delivered: number; refunded: number; disputed: number;
  };
  const entries = database.prepare(`
    SELECT day, first_seen_at, country, source, campaign, device, landing, referrer, steps
    FROM daily_visitors WHERE ${filter}
    ORDER BY day DESC, first_seen_at DESC, browser_hash LIMIT 100
  `).all(from, to) as VisitorRow[];
  const sources = database.prepare(`
    SELECT source, campaign, COUNT(*) AS visits, ${engagementColumns},
           COUNT(CASE WHEN steps & ${TRAFFIC_STEPS.portrait_result} THEN 1 END) AS portraits,
           COUNT(CASE WHEN steps & ${TRAFFIC_STEPS.quick_result} THEN 1 END) AS readings,
           COUNT(CASE WHEN steps & ${TRAFFIC_STEPS.form_start} THEN 1 END) AS starts,
           COUNT(CASE WHEN steps & ${TRAFFIC_STEPS.preview_view} THEN 1 END) AS previews,
           COUNT(CASE WHEN steps & ${TRAFFIC_STEPS.checkout_click} THEN 1 END) AS checkouts,
           COUNT(CASE WHEN steps & ${TRAFFIC_STEPS.report_view} THEN 1 END) AS reports
    FROM daily_visitors WHERE ${filter} GROUP BY source, campaign
    ORDER BY visits DESC, source, campaign LIMIT 20
  `).all(from, to) as { source: string | null; campaign: string | null; visits: number; attempts: number; results: number; portraits: number; readings: number; starts: number; previews: number; checkouts: number; reports: number }[];
  const regions = database.prepare(`
    SELECT country, COUNT(*) AS visits FROM daily_visitors WHERE ${filter}
    GROUP BY country ORDER BY visits DESC, country LIMIT 10
  `).all(from, to) as { country: string | null; visits: number }[];
  const totals = database.prepare(`
    SELECT name, SUM(count) AS total FROM events WHERE day BETWEEN ? AND ? GROUP BY name
  `).all(from, to) as { name: string; total: number }[];
  const events = new Map(totals.map(({ name, total }) => [name, total]));
  return { counts, previews: orders.previews, orders, entries, sources, regions, events };
}

export type PromotionTraffic = { visits: number; attempts: number; results: number; checkouts: number };

export function promotionTraffic(from: string, to: string) {
  return db().prepare(`
    SELECT source, campaign, COUNT(*) AS visits, ${engagementColumns},
           COUNT(CASE WHEN steps & ${TRAFFIC_STEPS.checkout_click} THEN 1 END) AS checkouts
    FROM daily_visitors WHERE day BETWEEN ? AND ? AND source IN ('instagram', 'tiktok')
    GROUP BY source, campaign
  `).all(from, to) as (PromotionTraffic & { source: SocialPlatform; campaign: string | null })[];
}

export type SocialSnapshot = SocialCounts & {
  day: string;
  captured_at: string;
  origin: "api" | "manual";
};

export function saveSocialPost(post: SocialPost, counts: SocialCounts | null) {
  const database = db();
  const now = new Date();
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(`
      INSERT INTO social_posts (platform, id, url, caption, published_at, campaign) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(platform, id) DO UPDATE SET url = excluded.url,
        caption = CASE WHEN excluded.caption != '' THEN excluded.caption ELSE caption END,
        published_at = excluded.published_at
    `).run(post.platform, post.id, post.url, post.caption, post.publishedAt, post.campaign);
    if (counts && Object.values(counts).some((value) => value !== null)) {
      database.prepare(`
        INSERT INTO social_metrics (platform, id, day, captured_at, origin, views, reach, likes, comments, shares)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(platform, id, day) DO UPDATE SET captured_at = excluded.captured_at, origin = excluded.origin,
          views = COALESCE(excluded.views, views), reach = COALESCE(excluded.reach, reach),
          likes = COALESCE(excluded.likes, likes), comments = COALESCE(excluded.comments, comments),
          shares = COALESCE(excluded.shares, shares)
      `).run(post.platform, post.id, analyticsDay(now), now.toISOString(), "api",
        counts.views, counts.reach, counts.likes, counts.comments, counts.shares);
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

export function socialPosts() {
  const database = db();
  const posts = database.prepare(`
    SELECT platform, id, url, caption, published_at AS publishedAt, campaign
    FROM social_posts ORDER BY published_at DESC, platform, id
  `).all() as SocialPost[];
  const snapshots = database.prepare(`
    SELECT day, captured_at, origin, views, reach, likes, comments, shares
    FROM social_metrics WHERE platform = ? AND id = ? ORDER BY day DESC LIMIT 14
  `);
  return posts.map((post) => ({ ...post, snapshots: snapshots.all(post.platform, post.id) as SocialSnapshot[] }));
}

export type SocialSyncState = {
  platform: SocialPlatform;
  started_at: string;
  finished_at: string | null;
  status: string;
  total: number;
  missing: number;
  failure: string | null;
};

export function socialSyncStates() {
  return db().prepare("SELECT * FROM social_sync").all() as SocialSyncState[];
}

export const SYNC_TIMEOUT_MS = 30 * 60_000;

export function claimSocialSync(platform: SocialPlatform) {
  const now = new Date();
  const started = now.toISOString();
  const stale = new Date(now.getTime() - SYNC_TIMEOUT_MS).toISOString();
  const result = db().prepare(`
    INSERT INTO social_sync (platform, started_at, status) VALUES (?, ?, 'running')
    ON CONFLICT(platform) DO UPDATE SET started_at = excluded.started_at, finished_at = NULL, status = 'running', failure = NULL
    WHERE status != 'running' OR started_at < ?
  `).run(platform, started, stale);
  return result.changes ? started : null;
}

export function finishSocialSync(platform: SocialPlatform, started: string, status: string, total: number, missing: number, failure: string | null = null) {
  db().prepare(`
    UPDATE social_sync SET status = ?, finished_at = ?, total = ?, missing = ?, failure = ?
    WHERE platform = ? AND started_at = ?
  `).run(status, new Date().toISOString(), total, missing, failure, platform, started);
}

export function getSocialCredential(platform: SocialPlatform, key: string) {
  return db().prepare("SELECT value, updated_at FROM social_credentials WHERE platform = ? AND seed_key = ?")
    .get(platform, key) as { value: string; updated_at: string } | undefined;
}

export function saveSocialCredential(platform: SocialPlatform, key: string, value: string) {
  db().prepare(`
    INSERT INTO social_credentials (platform, seed_key, value, updated_at) VALUES (?, ?, ?, ?)
    ON CONFLICT(platform) DO UPDATE SET seed_key = excluded.seed_key, value = excluded.value, updated_at = excluded.updated_at
  `).run(platform, key, value, new Date().toISOString());
}

// Webhook deliveries can repeat. Returns false when this event was already processed.
export function claimWebhookEvent(eventType: string, eventId: string) {
  const result = db()
    .prepare(
      `INSERT OR IGNORE INTO webhook_events (event_type, event_id, created_at) VALUES (?, ?, ?)`,
    )
    .run(eventType, eventId, new Date().toISOString());
  return Number(result.changes) > 0;
}

export function dbHealthy() {
  try {
    db().prepare("SELECT 1 AS ok").get();
    return true;
  } catch {
    return false;
  }
}

export function databaseSizeBytes() {
  try {
    return statSync(databasePath()).size;
  } catch {
    return 0;
  }
}

export function orderStatusCounts(): { status: string; count: number }[] {
  return db()
    .prepare("SELECT status, COUNT(*) AS count FROM orders GROUP BY status")
    .all() as { status: string; count: number }[];
}

export function activePaidCount(paymentMode: "waffo" | "demo") {
  const row = db()
    .prepare(
      `SELECT COUNT(*) AS count FROM orders
       WHERE payment_mode = ? AND status IN ('paid', 'generating', 'ready')`,
    )
    .get(paymentMode) as { count: number };
  return row.count;
}

export function recentOrders(limit = 10): Order[] {
  const rows = db()
    .prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT ?")
    .all(limit) as OrderRow[];
  return rows.map(parse).filter((order): order is Order => Boolean(order));
}

export function searchOrders(query: string, status = "", limit = 100): Order[] {
  const q = query.trim().toLowerCase();
  const like = `%${q}%`;
  const rows = db()
    .prepare(
      `SELECT * FROM orders
       WHERE (? = '' OR lower(id) LIKE ? OR lower(access_token) LIKE ? OR lower(data) LIKE ?)
         AND (? = '' OR status = ?)
       ORDER BY created_at DESC
       LIMIT ?`,
    )
    .all(q, like, like, like, status, status, limit) as OrderRow[];
  return rows.map(parse).filter((order): order is Order => Boolean(order));
}

export function failedOrdersSince(days = 7) {
  const cutoff = new Date(Date.now() - days * 86_400_000).toISOString();
  const row = db()
    .prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'failed' AND updated_at >= ?")
    .get(cutoff) as { count: number };
  return row.count;
}

export function stuckPaidCount(minutes = 5) {
  const cutoff = new Date(Date.now() - minutes * 60_000).toISOString();
  // `generating` counts too: a process that dies mid-report would otherwise
  // leave an order that never appears in this list.
  const row = db()
    .prepare(
      "SELECT COUNT(*) AS count FROM orders WHERE status IN ('paid', 'generating') AND updated_at < ?",
    )
    .get(cutoff) as { count: number };
  return row.count;
}

export function lastWebhookEvent() {
  return db()
    .prepare(
      "SELECT event_type, event_id, created_at FROM webhook_events ORDER BY created_at DESC LIMIT 1",
    )
    .get() as { event_type: string; event_id: string; created_at: string } | undefined;
}

export function webhookEventCount() {
  const row = db().prepare("SELECT COUNT(*) AS count FROM webhook_events").get() as {
    count: number;
  };
  return row.count;
}

export function deleteOrder(id: string) {
  const result = db().prepare("DELETE FROM orders WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

// Retention policy. `paidDays` covers terminal records; active paid/generating
// orders are never deleted automatically, so a stuck order stays visible.
export function countExpiredOrders(previewDays: number, paidDays: number) {
  const previewCutoff = new Date(Date.now() - previewDays * 86_400_000).toISOString();
  const paidCutoff = new Date(Date.now() - paidDays * 86_400_000).toISOString();
  const row = db()
    .prepare(
      `SELECT COUNT(*) AS count FROM orders
       WHERE (status IN ('preview', 'pending') AND created_at < ?)
          OR (status IN ('ready', 'refunded', 'disputed', 'failed') AND updated_at < ?)`,
    )
    .get(previewCutoff, paidCutoff) as { count: number };
  return row.count;
}

export function purgeExpiredOrders(previewDays: number, paidDays: number) {
  const previewCutoff = new Date(Date.now() - previewDays * 86_400_000).toISOString();
  const paidCutoff = new Date(Date.now() - paidDays * 86_400_000).toISOString();
  const result = db()
    .prepare(
      `DELETE FROM orders
       WHERE (status IN ('preview', 'pending') AND created_at < ?)
          OR (status IN ('ready', 'refunded', 'disputed', 'failed') AND updated_at < ?)`,
    )
    .run(previewCutoff, paidCutoff);
  return Number(result.changes);
}

export function countWebhookEventsOlderThan(days: number) {
  const cutoff = new Date(Date.now() - days * 86_400_000).toISOString();
  const row = db()
    .prepare("SELECT COUNT(*) AS count FROM webhook_events WHERE created_at < ?")
    .get(cutoff) as { count: number };
  return row.count;
}

export function purgeWebhookEvents(days: number) {
  const cutoff = new Date(Date.now() - days * 86_400_000).toISOString();
  const result = db().prepare("DELETE FROM webhook_events WHERE created_at < ?").run(cutoff);
  return Number(result.changes);
}

export function purgeEventCounters(days: number, visitorDays: number) {
  const cutoff = analyticsDay(new Date(Date.now() - days * 86_400_000));
  const result = db().prepare("DELETE FROM events WHERE day < ?").run(cutoff);
  const visitCutoff = analyticsDay(new Date(Date.now() - visitorDays * 86_400_000));
  const visitors = db().prepare("DELETE FROM daily_visitors WHERE day <= ?").run(visitCutoff);
  return Number(result.changes) + Number(visitors.changes);
}
