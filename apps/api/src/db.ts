import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  avatar_url TEXT NOT NULL,
  bio TEXT NOT NULL,
  skills_json TEXT NOT NULL,
  experience_json TEXT NOT NULL,
  featured_projects_json TEXT NOT NULL,
  contacts_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_members_role ON members(role);
`;

export function resolveDatabasePath(): string {
  return process.env.DATABASE_PATH?.trim() || path.resolve(process.cwd(), "data", "team.sqlite");
}

export function openDatabase(dbPath: string = resolveDatabasePath()): DatabaseSync {
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  if (dbPath !== ":memory:") {
    db.exec("PRAGMA journal_mode = WAL;");
  }
  db.exec(SCHEMA_SQL);
  return db;
}
