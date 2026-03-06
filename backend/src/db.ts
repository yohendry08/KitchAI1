import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import type { DbSchema } from "./types.js";
import { seedData } from "./seed.js";

const dataDir = path.resolve(process.cwd(), "data");
const dbPath = path.join(dataDir, "db.json");
const DATABASE_URL = process.env.DATABASE_URL;
const APP_STATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS app_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)
`;

let pool: Pool | null = null;
let cachedDb: DbSchema | null = null;
let initialized = false;

const ensureDataFile = () => {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(seedData, null, 2), "utf-8");
  }
};

const deepClone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const readDbFile = (): DbSchema => {
  ensureDataFile();
  const raw = fs.readFileSync(dbPath, "utf-8");
  return JSON.parse(raw) as DbSchema;
};

const writeDbFile = (db: DbSchema) => {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf-8");
};

const persistToPostgres = async (db: DbSchema) => {
  if (!pool) return;
  await pool.query(APP_STATE_TABLE_SQL);
  await pool.query(
    `
    INSERT INTO app_state (id, data, updated_at)
    VALUES (1, $1::jsonb, NOW())
    ON CONFLICT (id) DO UPDATE
      SET data = EXCLUDED.data,
          updated_at = NOW()
    `,
    [JSON.stringify(db)]
  );
};

export const initDb = async () => {
  if (initialized) return;
  initialized = true;

  if (!DATABASE_URL) {
    cachedDb = readDbFile();
    return;
  }

  try {
    pool = new Pool({ connectionString: DATABASE_URL });
    await pool.query(APP_STATE_TABLE_SQL);
    const { rows } = await pool.query<{ data: DbSchema }>(
      "SELECT data FROM app_state WHERE id = 1 LIMIT 1"
    );

    if (rows.length > 0) {
      cachedDb = rows[0].data;
      return;
    }

    const initial = fs.existsSync(dbPath) ? readDbFile() : deepClone(seedData);
    cachedDb = initial;
    await persistToPostgres(initial);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("PostgreSQL init failed, using local JSON fallback.", error);
    pool = null;
    cachedDb = readDbFile();
  }
};

export const readDb = (): DbSchema => {
  if (!cachedDb) {
    cachedDb = fs.existsSync(dbPath) ? readDbFile() : deepClone(seedData);
  }
  return deepClone(cachedDb);
};

export const writeDb = (db: DbSchema) => {
  cachedDb = deepClone(db);
  if (!DATABASE_URL) {
    writeDbFile(cachedDb);
    return;
  }

  void persistToPostgres(cachedDb).catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Failed to persist app state to PostgreSQL.", error);
  });
};
