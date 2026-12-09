"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import type { WebsiteSettings } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";

export function SettingsSection({ onMutated }: { onMutated: () => void }) {
  const { toast } = useToast();
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setSettings(data);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteTitle: settings.siteTitle,
          siteDescription: settings.siteDescription,
          githubUsername: settings.githubUsername,
          showGithubSection: settings.showGithubSection,
          showAvailabilityBadge: settings.showAvailabilityBadge,
          defaultTheme: settings.defaultTheme,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to update settings.", "error");
        return;
      }
      setSettings(data);
      onMutated();
      toast("Website settings saved to draft.", "success");
    } finally {
      setSaving(false);
    }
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

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Settings as Draft"}</span>
        </button>
      </div>
    </form>
  );
}
