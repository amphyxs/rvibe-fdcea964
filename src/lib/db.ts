import path from "path";
import fs from "fs";

type Row = Record<string, any>;

interface DB {
  query(sql: string, params?: any[]): Promise<Row[]>;
  exec(sql: string): Promise<void>;
}

let pgPool: any = null;
let sqlite: any = null;

async function getPgPool() {
  if (!pgPool) {
    const { Pool } = await import("pg");
    pgPool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return pgPool;
}

function getSqlite() {
  if (!sqlite) {
    const Database = require("better-sqlite3");
    const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "app.db");
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    sqlite = new Database(dbPath);
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("foreign_keys = ON");
  }
  return sqlite;
}

const db: DB = {
  async query(sql: string, params?: any[]) {
    if (process.env.DATABASE_URL?.startsWith('postgres')) {
      const pool = await getPgPool();
      let i = 0;
      const pgSql = sql.replace(/\?/g, () => `$${++i}`);
      const result = await pool.query(pgSql, params);
      return result.rows;
    }
    const db = getSqlite();
    if (/^\s*(INSERT|UPDATE|DELETE)/i.test(sql)) {
      const info = db.prepare(sql).run(...(params ?? []));
      return [{ id: Number(info.lastInsertRowid), changes: info.changes }];
    }
    return db.prepare(sql).all(...(params ?? []));
  },
  async exec(sql: string) {
    if (process.env.DATABASE_URL?.startsWith('postgres')) {
      const pool = await getPgPool();
      await pool.query(sql);
    } else {
      getSqlite().exec(sql);
    }
  },
};

export default db;
