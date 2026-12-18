import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'veloura-data')
  : path.resolve(__dirname, '../data');
const dbPath = path.join(dataDir, 'veloura.db');
const schemaPath = path.join(__dirname, 'schema.sql');

fs.mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

const schemaSql = fs.readFileSync(schemaPath, 'utf8');
// Safely ensure new columns exist on already-created tables before running indexes
function ensureColumn(table, column, definition) {
  const tableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(table);
  if (!tableExists) return;
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}

ensureColumn('users', 'firebase_uid', 'TEXT');
ensureColumn('users', 'auth_provider', "TEXT NOT NULL DEFAULT 'email'");
ensureColumn('products', 'occasion', "TEXT NOT NULL DEFAULT 'Casual'");
ensureColumn('products', 'fit', "TEXT NOT NULL DEFAULT 'Regular Fit'");
ensureColumn('products', 'fabric', "TEXT NOT NULL DEFAULT 'Pure Cotton'");
ensureColumn('products', 'popularity', 'INTEGER NOT NULL DEFAULT 85');
ensureColumn('orders', 'payment_status', "TEXT NOT NULL DEFAULT 'Paid'");
ensureColumn('orders', 'payment_gateway', "TEXT NOT NULL DEFAULT 'razorpay'");
ensureColumn('orders', 'payment_id', "TEXT DEFAULT ''");
ensureColumn('orders', 'gateway_order_id', "TEXT DEFAULT ''");

db.exec(schemaSql);

/** Execute a callback inside an immediate SQLite transaction. */
export function runTransaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function queryAll(sql, params = []) {
  return db.prepare(sql).all(...params);
}

export function queryGet(sql, params = []) {
  return db.prepare(sql).get(...params);
}

export function execute(sql, params = []) {
  return db.prepare(sql).run(...params);
}
