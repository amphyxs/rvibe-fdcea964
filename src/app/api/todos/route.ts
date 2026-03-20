import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import db from "@/lib/db";

async function ensureTable() {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export async function GET() {
  await ensureTable();
  const todos = await db.query("SELECT * FROM todos ORDER BY created_at DESC");
  return NextResponse.json(todos);
}

export async function POST(request: Request) {
  await ensureTable();
  const { title } = await request.json();
  if (!title?.trim()) {
    return NextResponse.json({ error: "Название не может быть пустым" }, { status: 400 });
  }
  const id = randomUUID();
  await db.query("INSERT INTO todos (id, title) VALUES (?, ?)", [id, title.trim()]);
  const [todo] = await db.query("SELECT * FROM todos WHERE id = ?", [id]);
  return NextResponse.json(todo, { status: 201 });
}
