import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "./schema";
import { seedDatabase } from "./seed";

const globalForDb = globalThis as unknown as {
  __manzivoDb?: DatabaseSync;
};

function createDatabase(): DatabaseSync {
  const defaultPath = process.env.VERCEL ? "/tmp/manzivo.db" : "./data/manzivo.db";
  const configuredPath = process.env.MANZIVO_DB_PATH || defaultPath;
  const resolvedPath = path.isAbsolute(configuredPath)
    ? configuredPath
    : path.join(process.cwd(), configuredPath);

  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

  const db = new DatabaseSync(resolvedPath);
  db.exec(SCHEMA_SQL);
  seedDatabase(db);
  return db;
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__manzivoDb) {
    globalForDb.__manzivoDb = createDatabase();
  }
  return globalForDb.__manzivoDb;
}

export function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
