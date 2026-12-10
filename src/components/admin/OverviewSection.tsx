"use client";

import React from "react";
import {
  Award,
  Briefcase,
  Code2,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  Inbox,
  Rocket,
  Clock,
} from "lucide-react";
import type { AdminOverviewData } from "@/types/cms";

export type AdminTabKey =
  | "overview"
  | "profile"
  | "resume"
  | "projects"
  | "skills"
  | "education"
  | "experience"
  | "certifications"
  | "social"
  | "messages"
  | "settings";

export function OverviewSection({
  overview,
  loading,
  onNavigate,
  onPublish,
}: {
  overview: AdminOverviewData | null;
  loading: boolean;
  onNavigate: (tab: AdminTabKey) => void;
  onPublish: () => void;
}) {
  if (loading || !overview) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="surface-card h-28 animate-pulse rounded-2xl" />
          ))}
        </div>
        <div className="surface-card h-72 animate-pulse rounded-2xl" />
      </div>
    );
  }

  const statCards = [
    {
      label: "Projects",
      value: overview.totalProjects,
      icon: FolderKanban,
      tab: "projects" as AdminTabKey,
      color: "text-blue-400 bg-blue-500/15",
    },
    {
      label: "Technical Skills",
      value: overview.totalSkills,
      icon: Code2,
      tab: "skills" as AdminTabKey,
      color: "text-indigo-400 bg-indigo-500/15",
    },
    {
      label: "Education & Experience",
      value: overview.totalEducation + overview.totalExperience,
      icon: GraduationCap,
      tab: "education" as AdminTabKey,
      color: "text-emerald-400 bg-emerald-500/15",
    },
    {
      label: "Unread Messages",
      value: overview.unreadMessages,
      icon: Inbox,
      tab: "messages" as AdminTabKey,
      color: "text-amber-400 bg-amber-500/15",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Status Banner */}
      <div className="surface-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                overview.settings.hasUnpublishedChanges
                  ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              }`}
            >
              {overview.settings.hasUnpublishedChanges
                ? "Unpublished Draft Changes"
                : `Live · Published v${overview.settings.currentPublishVersion}`}
            </span>
            {overview.activeResume ? (
              <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                Active Resume: v{overview.activeResume.versionNumber} ({overview.activeResume.fileName})
              </span>
            ) : (
              <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-400">
                No Active Resume Published
              </span>
            )}
          </div>
          <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
            {overview.settings.lastPublishedAt
              ? `Last published on ${new Date(overview.settings.lastPublishedAt).toLocaleString()}`
              : "Not yet published."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a
            href="/admin/preview"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium hover:border-blue-500/40"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview Draft</span>
          </a>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium hover:border-blue-500/40"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Live Site</span>
          </a>
          {overview.settings.hasUnpublishedChanges && (
            <button
              type="button"
              onClick={onPublish}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              <Rocket className="h-3.5 w-3.5" />
              <span>Publish Now</span>
            </button>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="surface-card group flex items-center justify-between rounded-2xl p-5 text-left transition hover:border-blue-500/40"
            >
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">{card.label}</p>
                <p className="mt-2 text-2xl font-bold tracking-tight">{card.value}</p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions + Recent Updates */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card rounded-2xl p-6 lg:col-span-5">
          <h3 className="text-sm font-semibold">Quick Actions</h3>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {[
              { label: "Upload / Replace Resume PDF", tab: "resume" as AdminTabKey, icon: FileText },
              { label: "Edit Profile & Availability", tab: "profile" as AdminTabKey, icon: Briefcase },
              { label: "Manage Projects", tab: "projects" as AdminTabKey, icon: FolderKanban },
              { label: "Add Certifications", tab: "certifications" as AdminTabKey, icon: Award },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => onNavigate(action.tab)}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 text-left text-xs font-medium transition hover:border-blue-500/40"
                >
                  <Icon className="h-4 w-4 text-blue-500" />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recent Activity</h3>
            <span className="font-mono text-xs text-[var(--text-secondary)]">Latest changes</span>
          </div>
          {overview.recentActivity.length === 0 ? (
            <p className="mt-6 text-sm text-[var(--text-secondary)]">No recent updates recorded yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {overview.recentActivity.slice(0, 7).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{item.description}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                      {item.action} · {item.actorEmail}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                    <Clock className="h-3 w-3" />
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Embedded Live Portfolio Preview */}
      <div className="surface-card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold">Website Draft Preview</h3>
            <p className="text-xs text-[var(--text-secondary)]">Live preview of your portfolio including unpublished draft edits</p>
          </div>
          <a
            href="/admin/preview"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:border-blue-500/40"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Fullscreen</span>
          </a>
        </div>
        <iframe
          key={`${overview.settings.lastDraftUpdatedAt ?? ""}-${overview.settings.currentPublishVersion}-${overview.activeResume?.id ?? "none"}`}
          src="/admin/preview"
          title="Portfolio Draft Preview"
          className="h-[480px] w-full bg-black"
        />
      </div>
    </div>
  );
}
