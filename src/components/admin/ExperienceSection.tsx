"use client";

import React, { useEffect, useRef, useState } from "react";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import type { ExperienceRecord, ExperienceType } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormActionButtons } from "./FormActionButtons";

interface ExpForm {
  id?: string;
  type: ExperienceType;
  organization: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
  supportingUrl: string;
  displayOrder: number;
}

const EMPTY_EXP: ExpForm = {
  type: "internship",
  organization: "",
  position: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
  supportingUrl: "",
  displayOrder: 0,
};

export function ExperienceSection({ onMutated, onPublishNow }: { onMutated: () => void; onPublishNow?: () => Promise<boolean> }) {
  const { toast } = useToast();
  const [items, setItems] = useState<ExperienceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ExpForm>(EMPTY_EXP);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const publishOnSubmitRef = useRef(false);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/experience");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = items.filter((item) => {
    if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return item.organization.toLowerCase().includes(q) || item.position.toLowerCase().includes(q);
  });

  function openAdd() {
    setForm({ ...EMPTY_EXP, displayOrder: items.length + 1 });
    setModalOpen(true);
  }

  function openEdit(item: ExperienceRecord) {
    setForm({
      id: item.id,
      type: item.type,
      organization: item.organization,
      position: item.position,
      location: item.location,
      startDate: item.startDate,
      endDate: item.endDate || "",
      isCurrent: item.isCurrent,
      description: item.description,
      supportingUrl: item.supportingUrl || "",
      displayOrder: item.displayOrder,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const shouldPublish = publishOnSubmitRef.current;
    publishOnSubmitRef.current = false;
    setSaving(true);
    if (shouldPublish) setPublishing(true);
    try {
      const res = await fetch(form.id ? `/api/admin/experience/${form.id}` : "/api/admin/experience", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          organization: form.organization,
          position: form.position,
          location: form.location,
          startDate: form.startDate,
          endDate: form.isCurrent ? null : form.endDate || null,
          isCurrent: form.isCurrent,
          description: form.description,
          supportingUrl: form.supportingUrl || null,
          displayOrder: Number(form.displayOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save experience.", "error");
        return;
      }
      setModalOpen(false);
      await load();
      onMutated();
      if (shouldPublish && onPublishNow) {
        await onPublishNow();
      } else {
        toast(form.id ? "Experience updated in draft. Click Publish Changes to go live." : "Experience added to draft. Click Publish Changes to go live.", "success");
      }
    } catch {
      toast("Network error while saving experience.", "error");
    } finally {
      setSaving(false);
      setPublishing(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/experience/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setDeleteTarget(null);
        await load();
        onMutated();
        toast("Experience record deleted.", "success");
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="surface-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search organization or position..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
          >
            <option value="ALL">All Types</option>
            <option value="internship">Internship</option>
            <option value="full_time">Full-Time</option>
            <option value="part_time">Part-Time</option>
            <option value="freelance">Freelance</option>
            <option value="training">Technical Training</option>
          </select>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>Add Experience</span>
        </button>
      </div>

      <div className="surface-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="h-40 animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">No experience records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Position</th>
                  <th className="px-5 py-3">Organization</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Dates</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3.5 font-medium">{item.position}</td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{item.organization}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-xs uppercase">
                        {item.type.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      {item.startDate} — {item.isCurrent ? "Present" : item.endDate || "Completed"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-[var(--border-subtle)] p-1.5 hover:border-blue-500/40"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <form onSubmit={handleSave} className="surface-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-semibold">{form.id ? "Edit Experience" : "Add Experience"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as ExperienceType })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  >
                    <option value="internship">Internship</option>
                    <option value="full_time">Full-Time</option>
                    <option value="part_time">Part-Time</option>
                    <option value="freelance">Freelance</option>
                    <option value="training">Technical Training</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Organization</label>
                <input
                  type="text"
                  required
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Position / Role</label>
                <input
                  type="text"
                  required
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Start Date</label>
                  <input
                    type="text"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    placeholder="2025-01"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">End Date</label>
                  <input
                    type="text"
                    disabled={form.isCurrent}
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    placeholder="2025-05"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none disabled:opacity-50"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Supporting Link (optional)</label>
                <input
                  type="text"
                  value={form.supportingUrl}
                  onChange={(e) => setForm({ ...form, supportingUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isCurrent}
                  onChange={(e) => setForm({ ...form, isCurrent: e.target.checked })}
                  className="h-4 w-4 accent-blue-600"
                />
                <span>Currently Working Here</span>
              </label>
            </div>
            <div className="mt-6">
              <FormActionButtons
                saving={saving}
                publishing={publishing}
                onCancel={() => setModalOpen(false)}
                hasPublishAction={Boolean(onPublishNow)}
                onSelectPublishMode={(publish) => {
                  publishOnSubmitRef.current = publish;
                }}
              />
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience?"
        description={`Remove "${deleteTarget?.position}" at ${deleteTarget?.organization}?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
