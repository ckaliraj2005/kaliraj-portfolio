"use client";

import React, { useEffect, useState } from "react";
import { Check, Mail, MailOpen, Search, Trash2 } from "lucide-react";
import type { ContactMessageRecord } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function MessagesSection({ onMutated }: { onMutated: () => void }) {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageRecord | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/messages");
      if (res.ok) setMessages(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleRead(msg: ContactMessageRecord) {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !msg.isRead }),
    });
    if (res.ok) {
      await load();
      onMutated();
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/messages/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteTarget(null);
      await load();
      onMutated();
      toast("Message deleted.", "success");
    }
  }

  const filtered = messages.filter((m) => {
    if (filter === "unread" && m.isRead) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      m.senderName.toLowerCase().includes(q) ||
      m.senderEmail.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="surface-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search messages by sender or subject..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
              filter === "all" ? "bg-blue-600 text-white" : "border border-[var(--border-subtle)]"
            }`}
          >
            All ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unread")}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
              filter === "unread" ? "bg-blue-600 text-white" : "border border-[var(--border-subtle)]"
            }`}
          >
            Unread ({messages.filter((m) => !m.isRead).length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="surface-card h-48 animate-pulse rounded-2xl" />
      ) : filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
          No contact messages found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <div
              key={m.id}
              className={`surface-card rounded-2xl p-5 transition ${
                !m.isRead ? "border-blue-500/40 bg-blue-500/[0.03]" : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    {!m.isRead && <span className="h-2 w-2 rounded-full bg-blue-500" />}
                    <h3 className="font-semibold">{m.subject}</h3>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    From <span className="font-medium text-[var(--text-primary)]">{m.senderName}</span> ({m.senderEmail}) ·{" "}
                    {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(m)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs hover:border-blue-500/40"
                  >
                    {m.isRead ? <MailOpen className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5 text-blue-400" />}
                    <span>{m.isRead ? "Mark Unread" : "Mark Read"}</span>
                  </button>
                  <a
                    href={`mailto:${m.senderEmail}?subject=${encodeURIComponent("Re: " + m.subject)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs hover:border-blue-500/40"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Reply</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                    aria-label="Delete message"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message?"
        description={`Delete message from ${deleteTarget?.senderName}?`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
