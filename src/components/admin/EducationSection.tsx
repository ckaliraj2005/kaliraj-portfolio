"use client";

import React, { useEffect, useRef, useState } from "react";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import type { EducationRecord } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormActionButtons } from "./FormActionButtons";

interface EduForm {
  id?: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  gradeOrScore: string;
  description: string;
  displayOrder: number;
}

const EMPTY_EDU: EduForm = {
  institution: "",
  degree: "",
  fieldOfStudy: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  gradeOrScore: "",
  description: "",
  displayOrder: 0,
};

export function EducationSection({ onMutated, onPublishNow }: { onMutated: () => void; onPublishNow?: () => Promise<boolean> }) {
  const { toast } = useToast();
  const [items, setItems] = useState<EducationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<EduForm>(EMPTY_EDU);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const publishOnSubmitRef = useRef(false);
  const [deleteTarget, setDeleteTarget] = useState<EducationRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/education");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = items.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return item.institution.toLowerCase().includes(q) || item.degree.toLowerCase().includes(q);
  });

  function openAdd() {
    setForm({ ...EMPTY_EDU, displayOrder: items.length + 1 });
    setModalOpen(true);
  }

  function openEdit(item: EducationRecord) {
    setForm({
      id: item.id,
      institution: item.institution,
      degree: item.degree,
      fieldOfStudy: item.fieldOfStudy,
      location: item.location,
      startDate: item.startDate,
      endDate: item.endDate || "",
      isCurrent: item.isCurrent,
      gradeOrScore: item.gradeOrScore || "",
      description: item.description,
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
      const res = await fetch(form.id ? `/api/admin/education/${form.id}` : "/api/admin/education", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution: form.institution,
          degree: form.degree,
          fieldOfStudy: form.fieldOfStudy,
          location: form.location,
          startDate: form.startDate,
          endDate: form.isCurrent ? null : form.endDate || null,
          isCurrent: form.isCurrent,
          gradeOrScore: form.gradeOrScore || null,
          description: form.description,
          displayOrder: Number(form.displayOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save education record.", "error");
        return;
      }
      setModalOpen(false);
      await load();
      onMutated();
      if (shouldPublish && onPublishNow) {
        await onPublishNow();
      } else {
        toast(form.id ? "Education updated in draft. Click Publish Changes to go live." : "Education added to draft. Click Publish Changes to go live.", "success");
      }
    } catch {
      toast("Network error while saving education record.", "error");
    } finally {
      setSaving(false);
      setPublishing(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/education/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setDeleteTarget(null);
        await load();
        onMutated();
        toast("Education record removed.", "success");
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="surface-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search degree or institution..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>Add Education</span>
        </button>
      </div>

      <div className="surface-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="h-40 animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">No education records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Degree</th>
                  <th className="px-5 py-3">Institution</th>
                  <th className="px-5 py-3">Dates</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3.5 font-medium">{item.degree}</td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{item.institution}</td>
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
              <h3 className="text-base font-semibold">{form.id ? "Edit Education" : "Add Education"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Institution</label>
                <input
                  type="text"
                  required
                  value={form.institution}
                  onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Degree</label>
                <input
                  type="text"
                  required
                  value={form.degree}
                  onChange={(e) => setForm({ ...form, degree: e.target.value })}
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
                    placeholder="2024"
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
                    placeholder="2026"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none disabled:opacity-50"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Grade / GPA (optional)</label>
                  <input
                    type="text"
                    value={form.gradeOrScore}
                    onChange={(e) => setForm({ ...form, gradeOrScore: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  />
                </div>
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
                <span>Currently Enrolled</span>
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
        title="Delete Education Record?"
        description={`Remove "${deleteTarget?.degree}" at ${deleteTarget?.institution}?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
