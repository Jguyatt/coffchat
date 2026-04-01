"use client";

import { useMemo, useState } from "react";
import type { CoffeeChat } from "@/lib/coffee-chats";
import { useCoffeeChats } from "@/hooks/useCoffeeChats";
import { ChatFormModal } from "@/components/ChatFormModal";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function CoffeeChatTracker() {
  const { chats, hydrated, add, update, remove } = useCoffeeChats();
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [editing, setEditing] = useState<CoffeeChat | null>(null);
  const [addFormKey, setAddFormKey] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter((c) => {
      const hay = [
        c.name,
        c.company,
        c.role,
        c.location,
        c.notes,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [chats, query]);

  if (!hydrated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-stone-500">
        Loading…
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-10 sm:px-6">
      <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-amber-800/90">
            Coffee chats
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
            Who you’ve met
          </h1>
          <p className="mt-2 max-w-md text-stone-600">
            Log informal coffees and 1:1s so names, context, and follow-ups do
            not slip away.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setAddFormKey((k) => k + 1);
            setModal("add");
          }}
          className="shrink-0 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 shadow-md shadow-amber-900/20 transition hover:bg-amber-900"
        >
          Log a chat
        </button>
      </header>

      <div className="mb-6">
        <label className="sr-only" htmlFor="search">
          Search
        </label>
        <input
          id="search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, company, notes…"
          className="w-full rounded-xl border border-stone-200 bg-white/80 px-4 py-3 text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-amber-600/40 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-8 py-16 text-center">
          <p className="font-medium text-stone-700">
            {chats.length === 0
              ? "No chats yet."
              : "No matches for that search."}
          </p>
          {chats.length === 0 && (
            <p className="mt-2 text-sm text-stone-500">
              Tap <strong className="font-semibold text-stone-700">Log a chat</strong>{" "}
              after your next coffee.
            </p>
          )}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((c) => (
            <li
              key={c.id}
              className="group rounded-2xl border border-stone-200/90 bg-white/90 p-5 shadow-sm transition hover:border-amber-200/80 hover:shadow-md"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-stone-900">{c.name}</p>
                  {(c.company || c.role) && (
                    <p className="mt-0.5 text-sm text-stone-600">
                      {[c.role, c.company].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <p className="mt-2 text-xs font-medium uppercase tracking-wide text-stone-400">
                    {formatDate(c.chatDate)}
                    {c.location ? ` · ${c.location}` : ""}
                  </p>
                  {c.notes ? (
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-700">
                      {c.notes}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-2 sm:flex-col sm:items-stretch">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(c);
                      setModal("edit");
                    }}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-amber-900/90 transition hover:bg-amber-100/80"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        typeof window !== "undefined" &&
                        !window.confirm(`Remove chat with ${c.name}?`)
                      )
                        return;
                      remove(c.id);
                    }}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-stone-500 transition hover:bg-red-50 hover:text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ChatFormModal
        key={`add-${addFormKey}`}
        open={modal === "add"}
        title="Log a coffee chat"
        onClose={() => setModal(null)}
        onSubmit={(data) => add(data)}
      />
      <ChatFormModal
        key={editing?.id ?? "edit"}
        open={modal === "edit" && editing != null}
        title="Edit chat"
        initial={editing}
        onClose={() => {
          setModal(null);
          setEditing(null);
        }}
        onSubmit={(data) => {
          if (editing) update(editing.id, data);
        }}
      />
    </div>
  );
}
