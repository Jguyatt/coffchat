"use client";

import { useEffect, useRef } from "react";
import type { CoffeeChat } from "@/lib/coffee-chats";

type Props = {
  open: boolean;
  title: string;
  initial?: CoffeeChat | null;
  onClose: () => void;
  onSubmit: (data: Omit<CoffeeChat, "id" | "createdAt">) => void;
};

const empty: Omit<CoffeeChat, "id" | "createdAt"> = {
  name: "",
  company: "",
  role: "",
  chatDate: "",
  location: "",
  notes: "",
};

function isoDateForInput(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function ChatFormModal({
  open,
  title,
  initial,
  onClose,
  onSubmit,
}: Props) {
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = requestAnimationFrame(() => nameRef.current?.focus());
    return () => cancelAnimationFrame(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const defaults = initial
    ? {
        name: initial.name,
        company: initial.company,
        role: initial.role,
        chatDate: isoDateForInput(initial.chatDate),
        location: initial.location,
        notes: initial.notes,
      }
    : {
        ...empty,
        chatDate: new Date().toISOString().slice(0, 10),
      };

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    if (!name) return;
    const chatDateRaw = String(fd.get("chatDate") ?? "").trim();
    const chatDate = chatDateRaw
      ? new Date(chatDateRaw + "T12:00:00").toISOString()
      : new Date().toISOString();
    onSubmit({
      name,
      company: String(fd.get("company") ?? "").trim(),
      role: String(fd.get("role") ?? "").trim(),
      chatDate,
      location: String(fd.get("location") ?? "").trim(),
      notes: String(fd.get("notes") ?? "").trim(),
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/40 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-form-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-200/80 bg-[#faf8f5] p-6 shadow-xl shadow-stone-900/10"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2
          id="chat-form-title"
          className="font-serif text-xl font-semibold tracking-tight text-stone-900"
        >
          {title}
        </h2>
        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Name <span className="text-amber-700">*</span>
            </span>
            <input
              ref={nameRef}
              name="name"
              required
              defaultValue={defaults.name}
              placeholder="Alex Chen"
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-amber-600/50 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Company
              </span>
              <input
                name="company"
                defaultValue={defaults.company}
                placeholder="Acme"
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-amber-600/50 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Role
              </span>
              <input
                name="role"
                defaultValue={defaults.role}
                placeholder="Product design"
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-amber-600/50 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Date
              </span>
              <input
                type="date"
                name="chatDate"
                defaultValue={defaults.chatDate}
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-stone-900 focus:border-amber-600/50 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Place
              </span>
              <input
                name="location"
                defaultValue={defaults.location}
                placeholder="Blue Bottle, Mission"
                className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-amber-600/50 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Notes
            </span>
            <textarea
              name="notes"
              rows={4}
              defaultValue={defaults.notes}
              placeholder="Topics, follow-ups, how it went…"
              className="resize-y rounded-lg border border-stone-200 bg-white px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-amber-600/50 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            />
          </label>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-200/80"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-amber-50 shadow-sm transition hover:bg-amber-900"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
