# Проект сгенерирован платформой rVibe

## Стек: Next.js (App Router) + TypeScript

## Главное правило

Ты работаешь ТОЛЬКО внутри этой директории — это полноценный Next.js проект.
Не пытайся обращаться к файлам выше рабочей директории.
Когда пользователь просит "сделать приложение" или описывает функциональность — реализуй её здесь, в этом проекте.

## Что делать при получении задачи

1. Прочитай CLAUDE.md и package.json чтобы понять текущее состояние проекта
2. Реализуй запрошенную функциональность страницами Next.js и компонентами React
3. Весь код пиши на русском (комментарии, UI-тексты)

## Когда НЕ нужна база данных

Если задача — сгенерировать экран, UI, лендинг, визуальный компонент, или любой фронтенд без хранения данных:
- НЕ добавляй better-sqlite3, pg или другие БД-пакеты
- НЕ создавай API-роуты (src/app/api/)
- НЕ создавай src/lib/db.ts
- Используй только React компоненты и статические данные

## Когда нужна база данных

Только если задача ЯВНО требует хранения данных (CRUD, авторизация, формы с сохранением и т.д.):

1. Установи зависимости: `npm install better-sqlite3 pg && npm install -D @types/better-sqlite3 @types/pg`
2. Добавь `serverExternalPackages` в `next.config.ts` (иначе webpack пытается збандлить pg/better-sqlite3):
   ```typescript
   import type { NextConfig } from "next";
   const nextConfig: NextConfig = {
     serverExternalPackages: ["pg", "better-sqlite3"],
   };
   export default nextConfig;
   ```
3. Создай `src/lib/db.ts` **ТОЧНО** так (адаптер для SQLite на превью и PostgreSQL на продакшене):
   ```typescript
   import path from "path";
   import fs from "fs";

   type Row = Record<string, any>;

   interface DB {
     query(sql: string, params?: any[]): Promise<Row[]>;
     exec(sql: string): Promise<void>;
   }

   // Lazy singletons — initialized on first use
   let pgPool: any = null;
   let sqlite: any = null;

   async function getPgPool() {
     if (!pgPool) {
       // Dynamic import — NOT bundled by webpack
       const { Pool } = await import("pg");
       pgPool = new Pool({ connectionString: process.env.DATABASE_URL });
     }
     return pgPool;
   }

   function getSqlite() {
     if (!sqlite) {
       // Dynamic require — NOT bundled by webpack (serverExternalPackages handles this)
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
       if (process.env.DATABASE_URL) {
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
       if (process.env.DATABASE_URL) {
         const pool = await getPgPool();
         await pool.query(sql);
       } else {
         getSqlite().exec(sql);
       }
     },
   };

   export default db;
   ```
3. Создай таблицы — используй SQL, совместимый с ОБОИМИ движками:
   ```typescript
   import db from "./db";

   // Используй TEXT PRIMARY KEY + crypto.randomUUID() для ID
   // Используй CURRENT_TIMESTAMP для дат (работает и в SQLite, и в PostgreSQL)
   await db.exec(`
     CREATE TABLE IF NOT EXISTS todos (
       id TEXT PRIMARY KEY,
       title TEXT NOT NULL,
       completed INTEGER DEFAULT 0,
       created_at TEXT DEFAULT CURRENT_TIMESTAMP
     )
   `);
   ```
4. В API-роутах используй `db.query()` (всегда async, плейсхолдеры `?`):
   ```typescript
   import db from "@/lib/db";
   import { randomUUID } from "crypto";

   // SELECT
   const todos = await db.query("SELECT * FROM todos ORDER BY created_at DESC");

   // INSERT (генерируем ID в коде)
   const id = randomUUID();
   await db.query("INSERT INTO todos (id, title) VALUES (?, ?)", [id, "Новая задача"]);

   // UPDATE
   await db.query("UPDATE todos SET completed = ? WHERE id = ?", [1, todoId]);

   // DELETE
   await db.query("DELETE FROM todos WHERE id = ?", [todoId]);
   ```

**ВАЖНО:**
- НЕ используй Prisma, @prisma/client, или prisma/schema.prisma — они вызывают проблемы при деплое
- Используй `CREATE TABLE IF NOT EXISTS` — таблицы создаются автоматически при первом запуске
- Используй `TEXT PRIMARY KEY` + `crypto.randomUUID()` для ID (совместимо с SQLite и PostgreSQL)
- Используй `CURRENT_TIMESTAMP` для дат (НЕ `datetime('now')` — она только SQLite)
- Все вызовы `db.query()` и `db.exec()` — async (await обязателен)
- Плейсхолдеры всегда `?` — адаптер сам конвертирует в `$1, $2, ...` для PostgreSQL

## Важно: основная страница

Когда пользователь просит сгенерировать экран или страницу — **замени содержимое `src/app/page.tsx`** (главную страницу), а не создавай новый роут.
Создавай отдельные роуты (`src/app/xxx/page.tsx`) только если пользователь явно просит многостраничное приложение или навигацию между страницами.
Пользователь видит превью на корневом URL (`/`), поэтому результат должен быть виден сразу.

## Структура проекта

- `src/app/` — страницы (App Router)
- `src/app/layout.tsx` — корневой layout
- `src/app/page.tsx` — главная страница
- `src/app/api/` — API-роуты (только если нужна БД)
- `src/lib/db.ts` — адаптер БД: SQLite (превью) / PostgreSQL (продакшн)
- `data/` — файл SQLite базы (создаётся автоматически, только для превью)
- `package.json` — зависимости
