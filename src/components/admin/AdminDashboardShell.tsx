"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Moon,
  Rocket,
  RotateCcw,
  Settings,
  Sun,
  User,
  X,
} from "lucide-react";
import type { AdminOverviewData, AdminUser } from "@/types/cms";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { OverviewSection, type AdminTabKey } from "./OverviewSection";
import { ProfileSection } from "./ProfileSection";
import { ResumeSection } from "./ResumeSection";
import { ProjectsSection } from "./ProjectsSection";
import { SkillsSection } from "./SkillsSection";
import { EducationSection } from "./EducationSection";
import { ExperienceSection } from "./ExperienceSection";
import { CertificationsSection } from "./CertificationsSection";
import { SocialLinksSection } from "./SocialLinksSection";
import { MessagesSection } from "./MessagesSection";
import { SettingsSection } from "./SettingsSection";

const SIDEBAR_ITEMS: Array<{ key: AdminTabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "profile", label: "Profile Management", icon: User },
  { key: "resume", label: "Resume Management", icon: FileText },
  { key: "projects", label: "Projects Management", icon: FolderKanban },
  { key: "skills", label: "Skills Management", icon: Code2 },
  { key: "education", label: "Education Management", icon: GraduationCap },
  { key: "experience", label: "Experience Management", icon: Briefcase },
  { key: "certifications", label: "Certifications", icon: Award },
  { key: "social", label: "Social Links", icon: Link2 },
  { key: "messages", label: "Contact Messages", icon: Inbox },
  { key: "settings", label: "Website Settings", icon: Settings },
];

export function AdminDashboardShell({ admin }: { admin: AdminUser }) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<AdminTabKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (res.ok) {
        setOverview(await res.json());
      }
    } finally {
      setLoadingOverview(false);
    }
  }, [router]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handlePublish() {
    setPublishing(true);
    try {
      const res = await fetch("/api/admin/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to publish changes.", "error");
        return;
      }
      await loadOverview();
      toast(`Portfolio v${data.settings.currentPublishVersion} published to live website!`, "success");
    } finally {
      setPublishing(false);
    }
  }

  async function handleDiscardDraft() {
    setDiscarding(true);
    try {
      const res = await fetch("/api/admin/discard", { method: "POST" });
      if (!res.ok) {
        toast("Unable to discard draft changes.", "error");
        return;
      }
      setDiscardOpen(false);
      await loadOverview();
      setRefreshTick((t) => t + 1);
      toast("Unpublished draft changes discarded.", "info");
    } finally {
      setDiscarding(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast("Signed out securely.", "info");
    router.push("/admin/login");
    router.refresh();
  }

  const currentLabel = SIDEBAR_ITEMS.find((i) => i.key === activeTab)?.label ?? "Overview";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 pb-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 font-mono text-xs font-bold text-white">
              KC
            </span>
            <div>
              <p className="text-sm font-semibold leading-none">Portfolio CMS</p>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)] truncate max-w-[140px]">{admin.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            const badge =
              item.key === "messages" && overview && overview.unreadMessages > 0
                ? overview.unreadMessages
                : item.key === "resume" && overview && overview.draftResumeCount > 0
                ? overview.draftResumeCount
                : null;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/5"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badge !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      active ? "bg-white/20 text-white" : "bg-blue-500/20 text-blue-400"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-rose-400 transition hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 h-full w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="glass-panel sticky top-0 z-30 border-b border-[var(--border-subtle)] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-[var(--border-subtle)] p-2 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="text-base font-semibold sm:text-lg">{currentLabel}</h1>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {overview?.settings.hasUnpublishedChanges
                    ? "Draft edits pending publication"
                    : `Published v${overview?.settings.currentPublishVersion ?? 1}`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/admin/preview"
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium hover:border-blue-500/40"
              >
                <Eye className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Preview Draft</span>
              </Link>

              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium hover:border-blue-500/40"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Public Site</span>
              </Link>

              {overview?.settings.hasUnpublishedChanges && (
                <button
                  type="button"
                  onClick={() => setDiscardOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Cancel Changes</span>
                </button>
              )}

              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium text-white transition disabled:opacity-60 ${
                  overview?.settings.hasUnpublishedChanges
                    ? "bg-blue-600 shadow-lg shadow-blue-600/25 hover:bg-blue-500"
                    : "bg-slate-700 hover:bg-slate-600"
                }`}
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>{publishing ? "Publishing..." : "Publish Changes"}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
              >
                {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </header>

        {/* Active Section Body */}
        <main key={refreshTick} className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {activeTab === "overview" && (
            <OverviewSection
              overview={overview}
              loading={loadingOverview}
              onNavigate={setActiveTab}
              onPublish={handlePublish}
            />
          )}
          {activeTab === "profile" && <ProfileSection onMutated={loadOverview} />}
          {activeTab === "resume" && <ResumeSection onMutated={loadOverview} />}
          {activeTab === "projects" && <ProjectsSection onMutated={loadOverview} />}
          {activeTab === "skills" && <SkillsSection onMutated={loadOverview} />}
          {activeTab === "education" && <EducationSection onMutated={loadOverview} />}
          {activeTab === "experience" && <ExperienceSection onMutated={loadOverview} />}
          {activeTab === "certifications" && <CertificationsSection onMutated={loadOverview} />}
          {activeTab === "social" && <SocialLinksSection onMutated={loadOverview} />}
          {activeTab === "messages" && <MessagesSection onMutated={loadOverview} />}
          {activeTab === "settings" && <SettingsSection onMutated={loadOverview} />}
        </main>
      </div>

      <ConfirmDialog
        open={discardOpen}
        title="Discard Unpublished Draft Changes?"
        description="This will revert unpublished draft edits back to your currently published portfolio version. Published resume files will remain intact."
        confirmLabel="Discard Draft"
        danger
        loading={discarding}
        onConfirm={handleDiscardDraft}
        onCancel={() => setDiscardOpen(false)}
      />
    </div>
  );
}
