"use client";

import React, { useEffect, useRef, useState } from "react";
import { Edit3, FileUp, Plus, Search, Trash2, X } from "lucide-react";
import type { CertificationRecord } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormActionButtons } from "./FormActionButtons";

interface CertForm {
  id?: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
  credentialId: string;
  credentialUrl: string;
  description: string;
  displayOrder: number;
}

const EMPTY_CERT: CertForm = {
  title: "",
  issuer: "",
  issueDate: "",
  expiryDate: "",
  credentialId: "",
  credentialUrl: "",
  description: "",
  displayOrder: 0,
};

export function CertificationsSection({ onMutated, onPublishNow }: { onMutated: () => void; onPublishNow?: () => Promise<boolean> }) {
  const { toast } = useToast();
  const [items, setItems] = useState<CertificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<CertForm>(EMPTY_CERT);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const publishOnSubmitRef = useRef(false);
  const [deleteTarget, setDeleteTarget] = useState<CertificationRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/certifications");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = items.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return c.title.toLowerCase().includes(q) || c.issuer.toLowerCase().includes(q);
  });

  function openAdd() {
    setForm({ ...EMPTY_CERT, displayOrder: items.length + 1 });
    setModalOpen(true);
  }

  function openEdit(c: CertificationRecord) {
    setForm({
      id: c.id,
      title: c.title,
      issuer: c.issuer,
      issueDate: c.issueDate,
      expiryDate: c.expiryDate || "",
      credentialId: c.credentialId || "",
      credentialUrl: c.credentialUrl || "",
      description: c.description,
      displayOrder: c.displayOrder,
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
      const res = await fetch(form.id ? `/api/admin/certifications/${form.id}` : "/api/admin/certifications", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          issuer: form.issuer,
          issueDate: form.issueDate,
          expiryDate: form.expiryDate || null,
          credentialId: form.credentialId || null,
          credentialUrl: form.credentialUrl || null,
          description: form.description,
          displayOrder: Number(form.displayOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save certification.", "error");
        return;
      }
      setModalOpen(false);
      await load();
      onMutated();
      if (shouldPublish && onPublishNow) {
        await onPublishNow();
      } else {
        toast(form.id ? "Certification updated in draft. Click Publish Changes to go live." : "Certification added to draft. Click Publish Changes to go live.", "success");
      }
    } catch {
      toast("Network error while saving certification.", "error");
    } finally {
      setSaving(false);
      setPublishing(false);
    }
  }

  async function handleAssetUpload(certId: string, file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/admin/certifications/${certId}/asset`, { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Certificate file upload failed.", "error");
      return;
    }
    await load();
    onMutated();
    toast("Certificate file uploaded to draft.", "success");
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/certifications/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setDeleteTarget(null);
        await load();
        onMutated();
        toast("Certification deleted.", "success");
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
            placeholder="Search certifications..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>Add Certification</span>
        </button>
      </div>

      <div className="surface-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="h-40 animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">No certifications found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Issuer</th>
                  <th className="px-5 py-3">Issued</th>
                  <th className="px-5 py-3">Certificate File</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3.5 font-medium">{item.title}</td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{item.issuer}</td>
                    <td className="px-5 py-3.5 font-mono text-xs">{item.issueDate}</td>
                    <td className="px-5 py-3.5">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs hover:border-blue-500/40">
                        <FileUp className="h-3.5 w-3.5 text-blue-500" />
                        <span>{item.assetUrl ? "Replace File" : "Upload Image/PDF"}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,application/pdf"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleAssetUpload(item.id, f);
                            e.target.value = "";
                          }}
                        />
                      </label>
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
              <h3 className="text-base font-semibold">{form.id ? "Edit Certification" : "Add Certification"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-secondary)]">Certification Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Issuer</label>
                  <input
                    type="text"
                    required
                    value={form.issuer}
                    onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Issue Date</label>
                  <input
                    type="text"
                    value={form.issueDate}
                    onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                    placeholder="2025"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Credential ID</label>
                  <input
                    type="text"
                    value={form.credentialId}
                    onChange={(e) => setForm({ ...form, credentialId: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[var(--text-secondary)]">Verification URL</label>
                  <input
                    type="text"
                    value={form.credentialUrl}
                    onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })}
                    placeholder="https://..."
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
        title="Delete Certification?"
        description={`Remove "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
