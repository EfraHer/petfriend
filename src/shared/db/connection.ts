import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { INITIAL_SERVICES, SCHEMA } from "./schema.ts";

export type Db = DatabaseSync;

export function openDb(path: string): Db {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  addMissingColumns(db);
  const insert = db.prepare(
    `INSERT OR IGNORE INTO services (slug, name, description, base_price_cents, price_by_size)
     VALUES (?, ?, ?, ?, ?)`,
  );
  for (const service of INITIAL_SERVICES) insert.run(...service);
  return db;
}

/** Actualiza bases creadas antes de que existiera el registro de aceptación de términos. */
function addMissingColumns(db: Db): void {
  const columns = new Set(db.prepare("PRAGMA table_info(users)").all().map((column) => column.name));
  for (const column of ["terms_accepted_at", "terms_hash"])
    if (!columns.has(column)) db.exec(`ALTER TABLE users ADD COLUMN ${column} TEXT`);
}

export const databasePath = () => process.env.DATABASE_PATH ?? "./data/petfriend.db";

// Se guarda en globalThis para no abrir otra conexión en cada recarga de desarrollo.
const store = globalThis as typeof globalThis & { petfriendDb?: Db };

export function getDb(): Db {
  return (store.petfriendDb ??= openDb(databasePath()));
}

// node:sqlite devuelve filas sin prototipo; se copian para poder pasarlas a componentes de cliente.
export function all<T>(db: Db, sql: string, ...params: SQLInputValue[]): T[] {
  return db.prepare(sql).all(...params).map((row) => ({ ...row }) as T);
}

export function one<T>(db: Db, sql: string, ...params: SQLInputValue[]): T | undefined {
  const row = db.prepare(sql).get(...params);
  return row ? ({ ...row } as T) : undefined;
}

export function run(db: Db, sql: string, ...params: SQLInputValue[]) {
  const result = db.prepare(sql).run(...params);
  return { id: Number(result.lastInsertRowid), changes: Number(result.changes) };
}

export function transaction<T>(db: Db, work: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export const isUniqueViolation = (error: unknown) =>
  error instanceof Error && error.message.includes("UNIQUE constraint failed");
