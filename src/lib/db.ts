import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
export const BUILDS_DIR = path.join(DATA_DIR, 'builds');
const DB_PATH = path.join(DATA_DIR, 'videxpulse.db');

let dbInstance: DatabaseSync | null = null;

export function getDB(): DatabaseSync {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(BUILDS_DIR, { recursive: true });

  const db = new DatabaseSync(DB_PATH);
  db.exec(`PRAGMA journal_mode = WAL;`);
  db.exec(`PRAGMA foreign_keys = ON;`);

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS builds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_slug TEXT NOT NULL DEFAULT 'control-panel',
      version TEXT NOT NULL,
      filename TEXT NOT NULL,
      stored_path TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      sha256 TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      is_latest BOOLEAN NOT NULL DEFAULT 1,
      uploaded_by TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS download_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      build_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      user_email TEXT NOT NULL,
      ip TEXT NOT NULL DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Sync admin account from environment variables whenever configured
  const adminEmail = (process.env.ADMIN_EMAIL || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || '';
  if (adminEmail && adminPass) {
    const hash = bcrypt.hashSync(adminPass, 10);
    db.prepare(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES (?, ?, ?, 'admin')
      ON CONFLICT(email) DO UPDATE SET
        password_hash = excluded.password_hash,
        role = 'admin'
    `).run('VidexPulse Admin', adminEmail, hash);
  }

  dbInstance = db;
  return db;
}

export function isRegistrationEnabled(): boolean {
  const envVal = (process.env.REGISTRATION_ENABLED || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .toLowerCase();
  if (envVal === 'false' || envVal === '0' || envVal === 'no') {
    return false;
  }
  if (envVal === 'true' || envVal === '1' || envVal === 'yes') {
    return true;
  }
  const db = getDB();
  const row = db.prepare(`SELECT value FROM settings WHERE key = 'registration_enabled'`).get() as
    | { value: string }
    | undefined;
  if (!row) return true;
  return row.value !== 'false';
}

export function setRegistrationEnabled(enabled: boolean): void {
  const db = getDB();
  db.prepare(
    `INSERT INTO settings (key, value) VALUES ('registration_enabled', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  ).run(enabled ? 'true' : 'false');
}
