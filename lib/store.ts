import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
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

function db() {
  if (globalForDb.__betweenStarsDb) return globalForDb.__betweenStarsDb;

  const file = process.env.DATABASE_PATH || join(process.cwd(), ".data", "between-stars.db");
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
    CREATE TABLE IF NOT EXISTS events (
      name TEXT NOT NULL,
      day TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (name, day)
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
