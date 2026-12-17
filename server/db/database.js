import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../data');
const dbPath = path.join(dataDir, 'veloura.db');
const schemaPath = path.join(__dirname, 'schema.sql');

fs.mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

const schemaSql = fs.readFileSync(schemaPath, 'utf8');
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
