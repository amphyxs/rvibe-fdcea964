import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { completed, title } = await request.json();

  if (title !== undefined) {
    await db.query("UPDATE todos SET title = ? WHERE id = ?", [title, id]);
  }
  if (completed !== undefined) {
    await db.query("UPDATE todos SET completed = ? WHERE id = ?", [completed ? 1 : 0, id]);
  }

  const [todo] = await db.query("SELECT * FROM todos WHERE id = ?", [id]);
  if (!todo) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json(todo);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.query("DELETE FROM todos WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
