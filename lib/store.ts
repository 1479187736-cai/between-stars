import { mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { analyticsDay } from "./analytics-day";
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
  `);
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
  const day = new Date().toISOString().slice(0, 10);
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

export function recordDailyVisit(visitor: string) {
  const day = analyticsDay();
  const hash = createHash("sha256").update(`${day}:${visitor}`).digest("hex");
  db().prepare("INSERT OR IGNORE INTO daily_visitors (day, browser_hash) VALUES (?, ?)").run(day, hash);
}

export function todayFunnel(now = new Date()) {
  const day = analyticsDay(now);
  const start = new Date(`${day}T00:00:00+08:00`).getTime();
  const dbHandle = db();
  const visitors = dbHandle.prepare("SELECT COUNT(*) AS count FROM daily_visitors WHERE day = ?").get(day) as { count: number };
  const previews = dbHandle.prepare("SELECT COUNT(*) AS count FROM orders WHERE created_at >= ? AND created_at < ?")
    .get(new Date(start).toISOString(), new Date(start + 86_400_000).toISOString()) as { count: number };
  return { day, visitors: visitors.count, previews: previews.count };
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

export function purgeEventCounters(days: number) {
  const cutoff = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
  const result = db().prepare("DELETE FROM events WHERE day < ?").run(cutoff);
  const visitCutoff = analyticsDay(new Date(Date.now() - 7 * 86_400_000));
  const visitors = db().prepare("DELETE FROM daily_visitors WHERE day <= ?").run(visitCutoff);
  return Number(result.changes) + Number(visitors.changes);
}
