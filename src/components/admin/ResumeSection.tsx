"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Archive,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Rocket,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type { ResumeRecord } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumeSection({ onMutated }: { onMutated: () => void }) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [previewResume, setPreviewResume] = useState<ResumeRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResumeRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  async function loadResumes() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/resumes");
      if (res.ok) {
        const list: ResumeRecord[] = await res.json();
        setResumes(list);
        const draftOrActive = list.find((r) => r.status === "draft") ?? list.find((r) => r.isActive) ?? null;
        if (draftOrActive && !previewResume) {
          setPreviewResume(draftOrActive);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function uploadPdf(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast("Only .pdf files are allowed for resumes.", "error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast("Resume exceeds 10 MB maximum file size.", "error");
      return;
    }

    setUploadProgress(0);

    try {
      const initRes = await fetch("/api/admin/resumes/upload-init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name }),
      });

      if (initRes.ok) {
        const initData: { directUpload: boolean; signedUrl?: string; storagePath?: string } =
          await initRes.json();

        if (initData.directUpload && initData.signedUrl && initData.storagePath) {
          await new Promise<void>((resolve, reject) => {
            const putXhr = new XMLHttpRequest();
            putXhr.open("PUT", initData.signedUrl!);
            putXhr.setRequestHeader("Content-Type", "application/pdf");
            putXhr.upload.onprogress = (evt) => {
              if (evt.lengthComputable) {
                setUploadProgress(Math.round((evt.loaded / evt.total) * 95));
              }
            };
            putXhr.onload = () => {
              if (putXhr.status >= 200 && putXhr.status < 300) resolve();
              else reject(new Error("Direct cloud storage upload failed."));
            };
            putXhr.onerror = () => reject(new Error("Network error during storage upload."));
            putXhr.send(file);
          });

          const completeRes = await fetch("/api/admin/resumes/upload-complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              storagePath: initData.storagePath,
              fileName: file.name,
              notes: notes.trim() || undefined,
            }),
          });
          const completeData = await completeRes.json();
          setUploadProgress(null);
          if (!completeRes.ok) {
            toast(completeData.error || "Resume validation failed.", "error");
            return;
          }
          setNotes("");
          setPreviewResume(completeData);
          await loadResumes();
          onMutated();
          toast(
            `Uploaded draft resume v${completeData.versionNumber}. Preview it below, then click "Publish Resume" to make it live.`,
            "success"
          );
          return;
        }
      }
    } catch (err) {
      setUploadProgress(null);
      toast(err instanceof Error ? err.message : "Resume upload failed.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    if (notes.trim()) formData.append("notes", notes.trim());

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/resumes");

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    };

    xhr.onload = async () => {
      setUploadProgress(null);
      if (xhr.status >= 200 && xhr.status < 300) {
        const created: ResumeRecord = JSON.parse(xhr.responseText);
        setNotes("");
        setPreviewResume(created);
        await loadResumes();
        onMutated();
        toast(
          `Uploaded draft resume v${created.versionNumber}. Preview it below, then click "Publish Resume" to make it live.`,
          "success"
        );
      } else {
        try {
          const err = JSON.parse(xhr.responseText);
          toast(err.error || "Resume upload failed.", "error");
        } catch {
          toast("Resume upload failed.", "error");
        }
      }
    };

    xhr.onerror = () => {
      setUploadProgress(null);
      toast("Network error during upload.", "error");
    };

    xhr.send(formData);
  }

  async function handlePublishResume(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/resumes/${id}/publish`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to publish resume.", "error");
        return;
      }
      await loadResumes();
      setPreviewResume(data);
      onMutated();
      toast(`Resume v${data.versionNumber} is now live on your public portfolio!`, "success");
    } finally {
      setBusyId(null);
    }
  }

  async function handleArchiveResume(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/resumes/${id}/archive`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Unable to archive resume.", "error");
        return;
      }
      await loadResumes();
      onMutated();
      toast(`Resume v${data.versionNumber} archived.`, "info");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteConfirmed() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      const res = await fetch(`/api/admin/resumes/${deleteTarget.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Unable to delete resume.", "error");
        return;
      }
      if (previewResume?.id === deleteTarget.id) setPreviewResume(null);
      setDeleteTarget(null);
      await loadResumes();
      onMutated();
      toast("Resume version deleted.", "success");
    } finally {
      setBusyId(null);
    }
  }

  const activeResume = resumes.find((r) => r.isActive && r.status === "published") ?? null;
  const draftResumes = resumes.filter((r) => r.status === "draft");

  return (
    <div className="space-y-6">
      {/* Active Resume Card */}
      <div className="surface-card rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-blue-500">Live Public Resume</p>
            {activeResume ? (
              <div className="mt-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-semibold">{activeResume.fileName}</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Active · v{activeResume.versionNumber}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Size: {formatBytes(activeResume.fileSizeBytes)} · Uploaded{" "}
                  {new Date(activeResume.createdAt).toLocaleString()}
                  {activeResume.publishedAt &&
                    ` · Published ${new Date(activeResume.publishedAt).toLocaleString()}`}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                No active resume is published yet. Upload a PDF and click Publish Resume.
              </p>
            )}
          </div>

          {activeResume && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPreviewResume(activeResume)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium hover:border-blue-500/40"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview Active</span>
              </button>
              <a
                href={`/api/admin/resumes/${activeResume.id}/file?mode=download`}
                download={activeResume.fileName}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Current</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Upload New Resume Box */}
      <div className="surface-card rounded-2xl p-6">
        <h3 className="text-base font-semibold">Upload New Resume (PDF)</h3>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Upload a PDF up to 10 MB. New uploads start as a draft so you can preview the document before clicking Publish Resume.
        </p>

        <div className="mt-4">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional version notes (e.g., Updated MCA projects & Java experience)"
            className="mb-3 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) uploadPdf(f);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
              dragging
                ? "border-blue-500 bg-blue-500/10"
                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-blue-500/50"
            }`}
          >
            <UploadCloud className="h-9 w-9 text-blue-500" />
            <p className="mt-3 text-sm font-medium">Drop your PDF resume here or click to browse</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Strict PDF validation · Max 10 MB</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadPdf(f);
                e.target.value = "";
              }}
              className="hidden"
            />
          </div>

          {uploadProgress !== null && (
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-xs">
                <span>Uploading PDF...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full bg-blue-600 transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Draft Resumes Ready to Publish */}
      {draftResumes.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <h3 className="text-sm font-semibold text-amber-300">Draft Resume Ready for Review</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Preview your uploaded resume below, then click &quot;Publish Resume&quot; to replace the live public download.
          </p>
          <div className="mt-4 space-y-3">
            {draftResumes.map((draft) => (
              <div
                key={draft.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-[var(--bg-surface)] p-4"
              >
                <div>
                  <p className="text-sm font-semibold">
                    v{draft.versionNumber} — {draft.fileName}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {formatBytes(draft.fileSizeBytes)} · Uploaded {new Date(draft.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewResume(draft)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium hover:border-blue-500/40"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePublishResume(draft.id)}
                    disabled={busyId === draft.id}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-60"
                  >
                    <Rocket className="h-3.5 w-3.5" />
                    <span>{busyId === draft.id ? "Publishing..." : "Publish Resume"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PDF Preview Panel */}
      {previewResume && (
        <div className="surface-card overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <FileText className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-semibold">
                Preview: v{previewResume.versionNumber} — {previewResume.fileName}
              </span>
              <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[11px] uppercase">
                {previewResume.status}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {!previewResume.isActive && (
                <button
                  type="button"
                  onClick={() => handlePublishResume(previewResume.id)}
                  disabled={busyId === previewResume.id}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  <span>Publish This Version</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewResume(null)}
                className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-white/5"
                aria-label="Close PDF preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <iframe
            key={previewResume.id}
            src={`/api/admin/resumes/${previewResume.id}/file?mode=preview`}
            title={`Preview ${previewResume.fileName}`}
            className="h-[520px] w-full bg-slate-900"
          />
        </div>
      )}

      {/* Version History Table */}
      <div className="surface-card overflow-hidden rounded-2xl">
        <div className="border-b border-[var(--border-subtle)] px-6 py-4">
          <h3 className="text-sm font-semibold">Resume Version History ({resumes.length})</h3>
        </div>
        {loading ? (
          <div className="h-40 animate-pulse p-6" />
        ) : resumes.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">No resume versions uploaded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Version</th>
                  <th className="px-5 py-3">Filename</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Size</th>
                  <th className="px-5 py-3">Uploaded</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {resumes.map((r) => (
                  <tr key={r.id} className="hover:bg-black/5 dark:hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold">v{r.versionNumber}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium">{r.fileName}</p>
                      {r.notes && <p className="text-xs text-[var(--text-secondary)]">{r.notes}</p>}
                    </td>
                    <td className="px-5 py-3.5">
                      {r.isActive && r.status === "published" ? (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                          Active (Live)
                        </span>
                      ) : r.status === "draft" ? (
                        <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-400">
                          Draft
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-500/15 px-2.5 py-0.5 text-xs font-medium text-slate-400">
                          Archived
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs">{formatBytes(r.fileSizeBytes)}</td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewResume(r)}
                          title="Preview PDF"
                          className="rounded-lg border border-[var(--border-subtle)] p-1.5 hover:border-blue-500/40"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={`/api/admin/resumes/${r.id}/file?mode=download`}
                          download={r.fileName}
                          title="Download PDF"
                          className="rounded-lg border border-[var(--border-subtle)] p-1.5 hover:border-blue-500/40"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>
                        {!r.isActive && (
                          <button
                            type="button"
                            onClick={() => handlePublishResume(r.id)}
                            disabled={busyId === r.id}
                            title="Publish as active resume"
                            className="rounded-lg bg-blue-600/20 px-2.5 py-1.5 text-xs font-medium text-blue-400 hover:bg-blue-600 hover:text-white"
                          >
                            Publish
                          </button>
                        )}
                        {r.status === "draft" && (
                          <button
                            type="button"
                            onClick={() => handleArchiveResume(r.id)}
                            disabled={busyId === r.id}
                            title="Archive draft"
                            className="rounded-lg border border-[var(--border-subtle)] p-1.5 hover:border-amber-500/40"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {!(r.isActive && r.status === "published") && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(r)}
                            title="Delete version"
                            className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Resume Version?"
        description={`Are you sure you want to permanently delete v${deleteTarget?.versionNumber} (${deleteTarget?.fileName})? This cannot be undone.`}
        confirmLabel="Delete Permanently"
        danger
        loading={Boolean(busyId)}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
