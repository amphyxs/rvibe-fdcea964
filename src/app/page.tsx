"use client";

import { useEffect, useRef, useState } from "react";

interface Todo {
  id: string;
  title: string;
  completed: number;
  created_at: string;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchTodos();
  }, []);

  useEffect(() => {
    if (modalOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [modalOpen]);

  async function fetchTodos() {
    setLoading(true);
    const res = await fetch("/api/todos");
    const data = await res.json();
    setTodos(data);
    setLoading(false);
  }

  async function addTodo() {
    if (!newTitle.trim() || submitting) return;
    setSubmitting(true);
    await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTitle.trim() }),
    });
    setNewTitle("");
    setModalOpen(false);
    setSubmitting(false);
    fetchTodos();
  }

  async function toggleTodo(todo: Todo) {
    await fetch(`/api/todos/${todo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: todo.completed === 0 }),
    });
    fetchTodos();
  }

  async function deleteTodo(id: string) {
    await fetch(`/api/todos/${id}`, { method: "DELETE" });
    fetchTodos();
  }

  const done = todos.filter((t) => t.completed === 1);
  const active = todos.filter((t) => t.completed === 0);

  return (
    <>
      <div style={styles.page}>
        <div style={styles.container}>
          {/* Заголовок */}
          <h1 style={styles.heading}>Дела</h1>

          {/* Счётчик */}
          <p style={styles.counter}>
            {todos.length === 0
              ? "Нет дел"
              : `${done.length} из ${todos.length} выполнено`}
          </p>

          {/* Список */}
          <div style={styles.list}>
            {loading ? (
              <div style={styles.empty}>Загрузка...</div>
            ) : todos.length === 0 ? (
              <div style={styles.empty}>
                <span style={styles.emptyIcon}>✓</span>
                <p style={styles.emptyText}>Все дела сделаны!</p>
                <p style={styles.emptyHint}>Нажмите кнопку, чтобы добавить новое дело</p>
              </div>
            ) : (
              <>
                {active.map((todo) => (
                  <TodoItem key={todo.id} todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} />
                ))}
                {done.length > 0 && active.length > 0 && <div style={styles.divider} />}
                {done.map((todo) => (
                  <TodoItem key={todo.id} todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} />
                ))}
              </>
            )}
          </div>

          {/* Кнопка */}
          <button style={styles.addButton} onClick={() => setModalOpen(true)}>
            <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
              <path d="M8 2v12M2 8h12" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            Новое дело
          </button>
        </div>
      </div>

      {/* Модалка */}
      {modalOpen && (
        <div style={styles.overlay} onClick={() => setModalOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Новое дело</h2>
            <input
              ref={inputRef}
              style={styles.input}
              placeholder="Что нужно сделать?"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
              maxLength={200}
            />
            <div style={styles.modalButtons}>
              <button style={styles.cancelButton} onClick={() => setModalOpen(false)}>
                Отмена
              </button>
              <button
                style={{ ...styles.confirmButton, opacity: newTitle.trim() ? 1 : 0.5 }}
                onClick={addTodo}
                disabled={!newTitle.trim() || submitting}
              >
                Добавить
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function TodoItem({
  todo,
  onToggle,
  onDelete,
}: {
  todo: Todo;
  onToggle: (t: Todo) => void;
  onDelete: (id: string) => void;
}) {
  const done = todo.completed === 1;
  return (
    <div style={{ ...styles.item, opacity: done ? 0.65 : 1 }}>
      <button style={{ ...styles.checkbox, ...(done ? styles.checkboxDone : {}) }} onClick={() => onToggle(todo)}>
        {done && (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <span style={{ ...styles.itemText, ...(done ? styles.itemTextDone : {}) }}>{todo.title}</span>
      <button style={styles.deleteBtn} onClick={() => onDelete(todo.id)} title="Удалить">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M4 4l8 8M12 4l-8 8" stroke="rgba(25,28,48,0.4)" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

const PRIMARY = "#526ED3";
const TEXT_MAIN = "rgba(25, 28, 48, 0.9)";
const BG = "#F4F6FB";

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: BG,
    display: "flex",
    justifyContent: "center",
    padding: "0 0 32px",
  },
  container: {
    width: "100%",
    maxWidth: 375,
    minHeight: "100vh",
    background: "#fff",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    paddingBottom: 96,
  },
  heading: {
    fontFamily: "Manrope, sans-serif",
    fontWeight: 800,
    fontSize: 36,
    lineHeight: "1.11em",
    color: TEXT_MAIN,
    padding: "34px 23px 0",
  },
  counter: {
    fontFamily: "Manrope, sans-serif",
    fontWeight: 600,
    fontSize: 13,
    color: "rgba(25,28,48,0.45)",
    padding: "6px 23px 16px",
  },
  list: {
    flex: 1,
    padding: "0 16px",
    overflowY: "auto",
  },
  empty: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 48,
    color: PRIMARY,
    lineHeight: 1,
  },
  emptyText: {
    fontWeight: 800,
    fontSize: 18,
    color: TEXT_MAIN,
    fontFamily: "Manrope, sans-serif",
  },
  emptyHint: {
    fontSize: 13,
    color: "rgba(25,28,48,0.45)",
    fontFamily: "Manrope, sans-serif",
    textAlign: "center",
    padding: "0 16px",
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    background: "#fff",
    borderRadius: 12,
    padding: "14px 12px",
    marginBottom: 8,
    boxShadow: "0 1px 4px rgba(25,28,48,0.07)",
    border: "1px solid rgba(25,28,48,0.06)",
    transition: "opacity 0.2s",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    border: `2px solid ${PRIMARY}`,
    background: "transparent",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    padding: 0,
    transition: "background 0.15s, border-color 0.15s",
  },
  checkboxDone: {
    background: PRIMARY,
    borderColor: PRIMARY,
  },
  itemText: {
    flex: 1,
    fontFamily: "Manrope, sans-serif",
    fontWeight: 600,
    fontSize: 15,
    color: TEXT_MAIN,
    lineHeight: "1.4em",
    wordBreak: "break-word",
  },
  itemTextDone: {
    textDecoration: "line-through",
    color: "rgba(25,28,48,0.45)",
  },
  deleteBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    borderRadius: 6,
  },
  divider: {
    height: 1,
    background: "rgba(25,28,48,0.07)",
    margin: "8px 0 16px",
  },
  addButton: {
    position: "fixed",
    bottom: 24,
    left: "50%",
    transform: "translateX(-50%)",
    width: 328,
    height: 56,
    background: PRIMARY,
    color: "#fff",
    border: "none",
    borderRadius: 12,
    fontFamily: "Manrope, sans-serif",
    fontWeight: 800,
    fontSize: 15,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    boxShadow: "0 4px 16px rgba(82,110,211,0.35)",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    zIndex: 100,
  },
  modal: {
    background: "#fff",
    borderRadius: "20px 20px 0 0",
    padding: "24px 20px 40px",
    width: "100%",
    maxWidth: 375,
  },
  modalTitle: {
    fontFamily: "Manrope, sans-serif",
    fontWeight: 800,
    fontSize: 20,
    color: TEXT_MAIN,
    marginBottom: 16,
  },
  input: {
    width: "100%",
    height: 52,
    borderRadius: 12,
    border: `1.5px solid rgba(25,28,48,0.15)`,
    padding: "0 16px",
    fontFamily: "Manrope, sans-serif",
    fontSize: 15,
    color: TEXT_MAIN,
    outline: "none",
    background: BG,
    marginBottom: 16,
  },
  modalButtons: {
    display: "flex",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    border: `1.5px solid rgba(25,28,48,0.12)`,
    background: "#fff",
    fontFamily: "Manrope, sans-serif",
    fontWeight: 700,
    fontSize: 15,
    color: TEXT_MAIN,
    cursor: "pointer",
  },
  confirmButton: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    border: "none",
    background: PRIMARY,
    fontFamily: "Manrope, sans-serif",
    fontWeight: 800,
    fontSize: 15,
    color: "#fff",
    cursor: "pointer",
    transition: "opacity 0.15s",
  },
};
