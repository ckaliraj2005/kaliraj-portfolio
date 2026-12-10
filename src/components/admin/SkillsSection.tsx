"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import type { SkillRecord } from "@/types/cms";
import { SKILL_CATEGORIES } from "@/lib/validation";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormActionButtons } from "./FormActionButtons";

interface SectionProps {
  onMutated: () => void;
  onPublishNow?: () => Promise<boolean>;
}

export function SkillsSection({ onMutated, onPublishNow }: SectionProps) {
  const { toast } = useToast();
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(SKILL_CATEGORIES[0]);
  const [displayOrder, setDisplayOrder] = useState(0);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const publishOnSubmitRef = useRef(false);
  const [deleteTarget, setDeleteTarget] = useState<SkillRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadSkills() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/skills");
      if (res.ok) setSkills(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSkills();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>([...SKILL_CATEGORIES]);
    skills.forEach((s) => set.add(s.category));
    return Array.from(set);
  }, [skills]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter((s) => {
      if (categoryFilter !== "ALL" && s.category !== categoryFilter) return false;
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
    });
  }, [skills, query, categoryFilter]);

  function openAdd() {
    setEditingId(null);
    setName("");
    setCategory(SKILL_CATEGORIES[0]);
    setDisplayOrder(skills.length + 1);
    setModalOpen(true);
  }

  function openEdit(s: SkillRecord) {
    setEditingId(s.id);
    setName(s.name);
    setCategory(s.category);
    setDisplayOrder(s.displayOrder);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const shouldPublish = publishOnSubmitRef.current;
    publishOnSubmitRef.current = false;
    setSaving(true);
    if (shouldPublish) setPublishing(true);
    try {
      const res = await fetch(editingId ? `/api/admin/skills/${editingId}` : "/api/admin/skills", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, displayOrder: Number(displayOrder) || 0 }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save skill.", "error");
        return;
      }
      setModalOpen(false);
      await loadSkills();
      onMutated();
      if (shouldPublish && onPublishNow) {
        await onPublishNow();
      } else {
        toast(editingId ? "Skill updated in draft. Click Publish Changes to go live." : "Skill added to draft. Click Publish Changes to go live.", "success");
      }
    } catch {
      toast("Network error while saving skill.", "error");
    } finally {
      setSaving(false);
      setPublishing(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/skills/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setDeleteTarget(null);
        await loadSkills();
        onMutated();
        toast("Skill removed from draft.", "success");
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="surface-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>

      <div className="surface-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="h-48 animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[var(--text-secondary)]">No skills match your filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Skill</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-black/5 dark:hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-mono text-xs">{s.displayOrder}</td>
                    <td className="px-5 py-3 font-medium">{s.name}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-xs">{s.category}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(s)}
                          className="rounded-lg border border-[var(--border-subtle)] p-1.5 hover:border-blue-500/40"
                          aria-label={`Edit ${s.name}`}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                          aria-label={`Delete ${s.name}`}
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
          <form onSubmit={handleSave} className="surface-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-semibold">{editingId ? "Edit Skill" : "Add Skill"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 hover:bg-white/5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Skill Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Spring Boot"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Display Order</label>
                <input
                  type="number"
                  min={0}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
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
        title="Delete Skill?"
        description={`Remove "${deleteTarget?.name}" from ${deleteTarget?.category}?`}
        confirmLabel="Remove Skill"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
