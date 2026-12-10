"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { WebsiteSettings } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";
import { FormActionButtons } from "./FormActionButtons";

interface SettingsSectionProps {
  onMutated: () => void;
  onPublishNow?: () => Promise<boolean>;
  registerBeforePublish?: (fn: (() => Promise<boolean>) | null) => void;
}

export function SettingsSection({ onMutated, onPublishNow, registerBeforePublish }: SettingsSectionProps) {
  const { toast } = useToast();
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const savedSnapshotRef = useRef<string>("");
  const latestStateRef = useRef<WebsiteSettings | null>(null);
  const publishOnSubmitRef = useRef(false);
  latestStateRef.current = settings;

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setSettings(data);
          savedSnapshotRef.current = JSON.stringify(data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSettingsDraft = useCallback(
    async (quiet = false): Promise<boolean> => {
      const current = latestStateRef.current;
      if (!current) return false;
      setSaving(true);
      try {
        const res = await fetch("/api/admin/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteTitle: current.siteTitle,
            siteDescription: current.siteDescription,
            githubUsername: current.githubUsername,
            showGithubSection: current.showGithubSection,
            showAvailabilityBadge: current.showAvailabilityBadge,
            defaultTheme: current.defaultTheme,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error || "Failed to update settings.", "error");
          return false;
        }
        setSettings(data);
        savedSnapshotRef.current = JSON.stringify(data);
        onMutated();
        if (!quiet) {
          toast("Website settings saved to draft. Click Publish Changes to go live.", "success");
        }
        return true;
      } catch {
        toast("Network error while saving settings.", "error");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [onMutated, toast]
  );

  useEffect(() => {
    if (!registerBeforePublish) return;
    registerBeforePublish(async () => {
      const current = latestStateRef.current;
      if (!current || JSON.stringify(current) === savedSnapshotRef.current) {
        return true;
      }
      return persistSettingsDraft(true);
    });
    return () => registerBeforePublish(null);
  }, [registerBeforePublish, persistSettingsDraft]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const shouldPublish = publishOnSubmitRef.current;
    publishOnSubmitRef.current = false;
    if (shouldPublish && onPublishNow) {
      setPublishing(true);
      try {
        const ok = await persistSettingsDraft(true);
        if (!ok) return;
        await onPublishNow();
      } finally {
        setPublishing(false);
      }
      return;
    }
    await persistSettingsDraft(false);
  }

  if (loading || !settings) {
    return <div className="surface-card h-72 animate-pulse rounded-2xl" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="surface-card space-y-4 rounded-2xl p-6">
        <h2 className="text-base font-semibold">SEO & Website Configuration</h2>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Site Title</label>
          <input
            type="text"
            required
            value={settings.siteTitle}
            onChange={(e) => setSettings({ ...settings, siteTitle: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Meta Description</label>
          <textarea
            rows={2}
            required
            value={settings.siteDescription}
            onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">GitHub Username</label>
            <input
              type="text"
              value={settings.githubUsername}
              onChange={(e) => setSettings({ ...settings, githubUsername: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Default Theme</label>
            <select
              value={settings.defaultTheme}
              onChange={(e) => setSettings({ ...settings, defaultTheme: e.target.value as "dark" | "light" })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none"
            >
              <option value="dark">Dark (Default)</option>
              <option value="light">Light</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.showGithubSection}
              onChange={(e) => setSettings({ ...settings, showGithubSection: e.target.checked })}
              className="h-4 w-4 accent-blue-600"
            />
            <span>Show GitHub Activity Section</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.showAvailabilityBadge}
              onChange={(e) => setSettings({ ...settings, showAvailabilityBadge: e.target.checked })}
              className="h-4 w-4 accent-blue-600"
            />
            <span>Show Availability Status Badge</span>
          </label>
        </div>
      </div>

      <div className="surface-card rounded-2xl p-6 text-xs text-[var(--text-secondary)] space-y-1">
        <p>Current Publish Version: v{settings.currentPublishVersion}</p>
        <p>Last Draft Updated: {settings.lastDraftUpdatedAt ? new Date(settings.lastDraftUpdatedAt).toLocaleString() : "—"}</p>
        <p>Last Published: {settings.lastPublishedAt ? new Date(settings.lastPublishedAt).toLocaleString() : "—"}</p>
      </div>

      <FormActionButtons
        saving={saving}
        publishing={publishing}
        hasPublishAction={Boolean(onPublishNow)}
        onSelectPublishMode={(publish) => {
          publishOnSubmitRef.current = publish;
        }}
        draftLabel="Save Settings as Draft"
      />
    </form>
  );
}
