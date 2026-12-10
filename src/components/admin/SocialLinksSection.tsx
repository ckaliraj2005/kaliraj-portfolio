"use client";

import React, { useEffect, useRef, useState } from "react";
import { Edit3, ExternalLink, Plus, Trash2, X } from "lucide-react";
import type { SocialLinkRecord } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormActionButtons } from "./FormActionButtons";

interface LinkForm {
  id?: string;
  platform: string;
  label: string;
  url: string;
  iconKey: string;
  displayOrder: number;
  isVisible: boolean;
}

const EMPTY_LINK: LinkForm = {
  platform: "",
  label: "",
  url: "",
  iconKey: "globe",
  displayOrder: 0,
  isVisible: true,
};

export function SocialLinksSection({ onMutated, onPublishNow }: { onMutated: () => void; onPublishNow?: () => Promise<boolean> }) {
  const { toast } = useToast();
  const [links, setLinks] = useState<SocialLinkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<LinkForm>(EMPTY_LINK);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const publishOnSubmitRef = useRef(false);
  const [deleteTarget, setDeleteTarget] = useState<SocialLinkRecord | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/social-links");
      if (res.ok) setLinks(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setForm({ ...EMPTY_LINK, displayOrder: links.length + 1 });
    setModalOpen(true);
  }

  function openEdit(s: SocialLinkRecord) {
    setForm({
      id: s.id,
      platform: s.platform,
      label: s.label,
      url: s.url,
      iconKey: s.iconKey,
      displayOrder: s.displayOrder,
      isVisible: s.isVisible,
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
      const res = await fetch(form.id ? `/api/admin/social-links/${form.id}` : "/api/admin/social-links", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save social link.", "error");
        return;
      }
      setModalOpen(false);
      await load();
      onMutated();
      if (shouldPublish && onPublishNow) {
        await onPublishNow();
      } else {
        toast(form.id ? "Social link updated in draft. Click Publish Changes to go live." : "Social link added to draft. Click Publish Changes to go live.", "success");
      }
    } catch {
      toast("Network error while saving social link.", "error");
    } finally {
      setSaving(false);
      setPublishing(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/social-links/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteTarget(null);
      await load();
      onMutated();
      toast("Social link deleted.", "success");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your GitHub, LinkedIn, Email, and external developer links.
        </p>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>Add Link</span>
        </button>
      </div>

      <div className="surface-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="h-36 animate-pulse" />
        ) : links.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">No social links configured.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Platform</th>
                  <th className="px-5 py-3">Label</th>
                  <th className="px-5 py-3">URL</th>
                  <th className="px-5 py-3">Visible</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {links.map((l) => (
                  <tr key={l.id}>
                    <td className="px-5 py-3 font-medium">{l.platform}</td>
                    <td className="px-5 py-3">{l.label}</td>
                    <td className="px-5 py-3 max-w-xs truncate text-xs text-blue-400">
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                        <span className="truncate">{l.url}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </td>
                    <td className="px-5 py-3 text-xs">{l.isVisible ? "Shown" : "Hidden"}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(l)}
                          className="rounded-lg border border-[var(--border-subtle)] p-1.5 hover:border-blue-500/40"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(l)}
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
          <form onSubmit={handleSave} className="surface-card w-full max-w-md rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-semibold">{form.id ? "Edit Social Link" : "Add Social Link"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Platform</label>
                <input
                  type="text"
                  required
                  value={form.platform}
                  onChange={(e) => setForm({ ...form, platform: e.target.value })}
                  placeholder="GitHub, LinkedIn, LeetCode..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Button Label</label>
                <input
                  type="text"
                  required
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">URL</label>
                <input
                  type="text"
                  required
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="https://... or mailto:..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Icon</label>
                  <select
                    value={form.iconKey}
                    onChange={(e) => setForm({ ...form, iconKey: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  >
                    <option value="github">GitHub</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="mail">Email</option>
                    <option value="globe">Website / Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Order</label>
                  <input
                    type="number"
                    min={0}
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isVisible}
                  onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
                  className="h-4 w-4 accent-blue-600"
                />
                <span>Visible on public portfolio</span>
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
        title="Delete Social Link?"
        description={`Remove "${deleteTarget?.platform}" link?`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
