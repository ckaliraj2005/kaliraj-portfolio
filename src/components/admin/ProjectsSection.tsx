"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Github,
  ImagePlus,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { ProjectRecord, ProjectStatus } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormActionButtons } from "./FormActionButtons";

interface ProjectFormState {
  id?: string;
  title: string;
  summary: string;
  description: string;
  technologiesText: string;
  githubUrl: string;
  liveDemoUrl: string;
  projectDate: string;
  projectStatus: ProjectStatus;
  featured: boolean;
  displayOrder: number;
}

const EMPTY_FORM: ProjectFormState = {
  title: "",
  summary: "",
  description: "",
  technologiesText: "",
  githubUrl: "",
  liveDemoUrl: "",
  projectDate: "",
  projectStatus: "Completed",
  featured: true,
  displayOrder: 0,
};

export function ProjectsSection({ onMutated, onPublishNow }: { onMutated: () => void; onPublishNow?: () => Promise<boolean> }) {
  const { toast } = useToast();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const publishOnSubmitRef = useRef(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadProjects() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/projects");
      if (res.ok) setProjects(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "ALL" && p.projectStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, query, statusFilter]);

  function openAdd() {
    setForm({ ...EMPTY_FORM, displayOrder: projects.length + 1 });
    setModalOpen(true);
  }

  function openEdit(p: ProjectRecord) {
    setForm({
      id: p.id,
      title: p.title,
      summary: p.summary,
      description: p.description,
      technologiesText: p.technologies.join(", "),
      githubUrl: p.githubUrl || "",
      liveDemoUrl: p.liveDemoUrl || "",
      projectDate: p.projectDate || "",
      projectStatus: p.projectStatus,
      featured: p.featured,
      displayOrder: p.displayOrder,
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
      const payload = {
        title: form.title,
        summary: form.summary,
        description: form.description,
        technologies: form.technologiesText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        githubUrl: form.githubUrl || null,
        liveDemoUrl: form.liveDemoUrl || null,
        projectDate: form.projectDate,
        projectStatus: form.projectStatus,
        featured: form.featured,
        displayOrder: Number(form.displayOrder) || 0,
      };

      const res = await fetch(form.id ? `/api/admin/projects/${form.id}` : "/api/admin/projects", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save project.", "error");
        return;
      }
      setModalOpen(false);
      await loadProjects();
      onMutated();
      if (shouldPublish && onPublishNow) {
        await onPublishNow();
      } else {
        toast(form.id ? "Project updated in draft. Click Publish Changes to go live." : "Project added to draft. Click Publish Changes to go live.", "success");
      }
    } catch {
      toast("Network error while saving project.", "error");
    } finally {
      setSaving(false);
      setPublishing(false);
    }
  }

  async function handleScreenshotUpload(projectId: string, file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/admin/projects/${projectId}/image`, { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Screenshot upload failed.", "error");
      return;
    }
    await loadProjects();
    onMutated();
    toast("Project screenshot uploaded to draft.", "success");
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    setProjects(copy);
    const res = await fetch("/api/admin/projects/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: copy.map((p) => p.id) }),
    });
    if (res.ok) {
      setProjects(await res.json());
      onMutated();
      toast("Project display order updated.", "info");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/projects/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        toast("Failed to delete project.", "error");
        return;
      }
      setDeleteTarget(null);
      await loadProjects();
      onMutated();
      toast("Project deleted from draft.", "success");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="surface-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects or technologies..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Production">Production</option>
            <option value="In Progress">In Progress</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Table */}
      <div className="surface-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="h-52 animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[var(--text-secondary)]">
            No projects found. Add your first project to showcase it on your portfolio.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Technologies</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Screenshot</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-black/5 dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-xs w-5">{p.displayOrder}</span>
                        {query === "" && statusFilter === "ALL" && (
                          <div className="flex flex-col">
                            <button
                              type="button"
                              onClick={() => handleMove(idx, -1)}
                              disabled={idx === 0}
                              className="p-0.5 opacity-60 hover:opacity-100 disabled:opacity-20"
                              aria-label="Move up"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(idx, 1)}
                              disabled={idx === filtered.length - 1}
                              className="p-0.5 opacity-60 hover:opacity-100 disabled:opacity-20"
                              aria-label="Move down"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{p.title}</span>
                        {p.featured && (
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">{p.summary}</p>
                      <div className="mt-1 flex gap-3 text-[11px] text-[var(--text-secondary)]">
                        {p.githubUrl && (
                          <span className="inline-flex items-center gap-1">
                            <Github className="h-3 w-3" /> GitHub
                          </span>
                        )}
                        {p.liveDemoUrl && (
                          <span className="inline-flex items-center gap-1">
                            <ExternalLink className="h-3 w-3" /> Demo
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex max-w-[220px] flex-wrap gap-1">
                        {p.technologies.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px]"
                          >
                            {t}
                          </span>
                        ))}
                        {p.technologies.length > 4 && (
                          <span className="text-[11px] text-[var(--text-secondary)]">
                            +{p.technologies.length - 4}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-xs">
                        {p.projectStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs hover:border-blue-500/40">
                        <ImagePlus className="h-3.5 w-3.5 text-blue-500" />
                        <span>{p.imageUrl ? "Replace" : "Upload"}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleScreenshotUpload(p.id, f);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg border border-[var(--border-subtle)] p-1.5 hover:border-blue-500/40"
                          aria-label={`Edit ${p.title}`}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                          aria-label={`Delete ${p.title}`}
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

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="surface-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-semibold">{form.id ? "Edit Project" : "Add New Project"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 hover:bg-white/5">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Project Title</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Date / Timeline</label>
                  <input
                    type="text"
                    value={form.projectDate}
                    onChange={(e) => setForm({ ...form, projectDate: e.target.value })}
                    placeholder="Aug–Sep 2026"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Status</label>
                  <select
                    value={form.projectStatus}
                    onChange={(e) => setForm({ ...form, projectStatus: e.target.value as ProjectStatus })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Production">Production</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Short Summary</label>
                <input
                  type="text"
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Detailed Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.technologiesText}
                  onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                  placeholder="Java, Next.js, React.js, PostgreSQL, Tailwind CSS"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">GitHub URL</label>
                  <input
                    type="text"
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    placeholder="https://github.com/ckaliraj2005/repo"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Live Demo URL</label>
                  <input
                    type="text"
                    value={form.liveDemoUrl}
                    onChange={(e) => setForm({ ...form, liveDemoUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 rounded accent-blue-600"
                  />
                  <span>Feature on Portfolio</span>
                </label>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-[var(--text-secondary)]">Order:</label>
                  <input
                    type="number"
                    min={0}
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                    className="w-20 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm outline-none"
                  />
                </div>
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
        title="Delete Project?"
        description={`Remove "${deleteTarget?.title}" from your portfolio draft?`}
        confirmLabel="Delete Project"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
