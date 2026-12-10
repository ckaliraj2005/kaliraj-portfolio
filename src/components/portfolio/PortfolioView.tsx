"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  FileDown,
  FileText,
  FolderKanban,
  Github,
  Globe,
  GraduationCap,
  Home,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Send,
  ShieldCheck,
  Sun,
  Terminal,
  User,
  X,
} from "lucide-react";
import type { PublishedPortfolioPayload, SocialLinkRecord } from "@/types/cms";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { GitHubShowcase } from "./GitHubShowcase";
import { Hover3DProfileAvatar } from "./Hover3DProfileAvatar";
import { TechLogo } from "@/components/ui/TechLogo";

function renderSocialIcon(iconKey: string) {
  switch (iconKey.toLowerCase()) {
    case "github":
      return <Github className="h-4 w-4" />;
    case "linkedin":
      return <Linkedin className="h-4 w-4" />;
    case "mail":
    case "email":
      return <Mail className="h-4 w-4" />;
    default:
      return <Globe className="h-4 w-4" />;
  }
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function normalizeHref(url: string) {
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("mailto:")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function PortfolioView({
  data,
  isPreviewMode = false,
}: {
  data: PublishedPortfolioPayload;
  isPreviewMode?: boolean;
}) {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState<"all" | "featured">("all");
  const [techFilter, setTechFilter] = useState<string>("All");
  const [certPreviewUrl, setCertPreviewUrl] = useState<{ title: string; url: string } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact form state
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { profile, activeResume, projects, skills, education, experience, certifications, socialLinks, settings } =
    data;

  const groupedSkills = useMemo(() => {
    const groups = new Map<string, typeof skills>();
    for (const s of skills) {
      const list = groups.get(s.category) ?? [];
      list.push(s);
      groups.set(s.category, list);
    }
    return Array.from(groups.entries());
  }, [skills]);

  const allTechTags = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => p.technologies.forEach((t) => set.add(t)));
    return ["All", ...Array.from(set).slice(0, 10)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (projectFilter === "featured" && !p.featured) return false;
      if (techFilter !== "All" && !p.technologies.includes(techFilter)) return false;
      return true;
    });
  }, [projects, projectFilter, techFilter]);

  const githubLink = socialLinks.find((s) => s.platform.toLowerCase().includes("github"));
  const linkedinLink = socialLinks.find((s) => s.platform.toLowerCase().includes("linkedin"));

  const navItems = [
    { label: "Home", href: "#home", icon: Home },
    { label: "About", href: "#about", icon: User },
    { label: "Skills", href: "#skills", icon: Code2 },
    { label: "Projects", href: "#projects", icon: FolderKanban },
    { label: "Experience", href: "#experience", icon: Briefcase },
    { label: "Education", href: "#education", icon: GraduationCap },
    { label: "Contact", href: "#contact", icon: Mail },
  ];

  async function handleCopyEmail() {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      toast("Email address copied to clipboard.", "success");
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast("Unable to copy email automatically.", "error");
    }
  }

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isPreviewMode) {
      toast("Preview mode: contact form submissions are disabled in draft preview.", "info");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderName, senderEmail, subject, message, honeypot }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Unable to send message.", "error");
        return;
      }
      toast(json.message || "Message sent successfully!", "success");
      setSenderName("");
      setSenderEmail("");
      setSubject("");
      setMessage("");
    } catch {
      toast("Network error while sending message.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-[var(--bg-primary)] text-[var(--text-primary)] selection:bg-blue-500/30">
        {isPreviewMode && (
          <div className="sticky top-0 z-50 border-b border-amber-500/30 bg-amber-500/15 px-4 py-2 text-center text-xs font-medium text-amber-800 dark:text-amber-200 backdrop-blur-md">
            Draft Preview Mode — Unpublished edits are visible only to you until you click Publish in the Admin Dashboard.
          </div>
        )}

        {/* Sticky Glass Navbar */}
        <header className="glass-panel sticky top-0 z-40 border-b border-[var(--border-subtle)]">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <a href="#home" className="flex items-center gap-2.5 font-semibold tracking-tight">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 font-mono text-xs font-bold text-white shadow-sm">
                KC
              </span>
              <span className="text-sm sm:text-base">{profile.fullName}</span>
            </a>

            <nav className="hidden items-center gap-6 text-sm text-[var(--text-secondary)] lg:flex">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="transition hover:text-[var(--text-primary)]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              {activeResume && (
                <a
                  href={activeResume.downloadUrl}
                  download={activeResume.fileName}
                  aria-label="Download Resume"
                  title="Download Resume"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-500"
                >
                  <FileDown className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark or light theme"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition hover:border-blue-500/40 lg:hidden"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Modern Mobile Floating Glass Nav */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="border-t border-[var(--border-subtle)] px-3 pb-4 pt-3 lg:hidden"
              >
                <div className="surface-card rounded-2xl p-3 shadow-xl">
                  <div className="grid grid-cols-2 gap-2">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <a
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl border border-transparent bg-[var(--bg-elevated)] px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-blue-500/30 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                          <span>{item.label}</span>
                        </a>
                      );
                    })}
                    {activeResume && (
                      <a
                        href={activeResume.downloadUrl}
                        download={activeResume.fileName}
                        aria-label="Download Resume"
                        title="Download Resume"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-center rounded-xl bg-blue-600 px-3 py-2.5 text-white shadow-sm transition hover:bg-blue-500"
                      >
                        <FileDown className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Hero Section */}
        <section id="home" className="relative">
          <div className="ambient-glow pointer-events-none absolute inset-0" />
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-10 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              {settings.showAvailabilityBadge && profile.isAvailable && profile.availabilityStatus && (
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 sm:mb-6 sm:px-3.5 sm:text-xs">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{profile.availabilityStatus}</span>
                </div>
              )}

              <p className="font-mono text-xs uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400 sm:text-sm">
                {profile.roleTitle}
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:mt-4 sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                {profile.heroHeading}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-6 sm:text-lg">
                {profile.heroDescription}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-secondary)] sm:text-sm">
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    {profile.location}
                  </span>
                )}
                {profile.educationSummary && (
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    {profile.educationSummary}
                  </span>
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
                <a
                  href="#projects"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-medium text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 sm:px-5 sm:text-sm"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                {activeResume ? (
                  <a
                    href={activeResume.downloadUrl}
                    download={activeResume.fileName}
                    aria-label="Download Resume"
                    title="Download Resume"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-blue-600 shadow-sm transition hover:border-blue-500/50 hover:bg-blue-600 hover:text-white dark:text-blue-400"
                  >
                    <FileDown className="h-5 w-5" />
                  </a>
                ) : (
                  <span className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 text-xs text-[var(--text-secondary)] opacity-60 sm:text-sm">
                    <FileText className="h-4 w-4" />
                    <span>Resume Coming Soon</span>
                  </span>
                )}

                <a
                  href="#contact"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--text-primary)]/30 hover:text-[var(--text-primary)] sm:px-5 sm:text-sm"
                >
                  <span>Contact Me</span>
                </a>
              </div>

              {/* Social Links Row */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {socialLinks.map((link: SocialLinkRecord) => {
                  const href = normalizeHref(link.url);
                  return (
                    <a
                      key={link.id}
                      href={href}
                      target={href.startsWith("mailto:") ? undefined : "_blank"}
                      rel={href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                      className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] shadow-sm backdrop-blur-md transition hover:border-blue-500/40 hover:text-[var(--text-primary)]"
                    >
                      {renderSocialIcon(link.iconKey)}
                      <span>{link.label}</span>
                    </a>
                  );
                })}
              </div>
            </motion.div>

            {/* Right Visual Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="surface-card relative rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                  </div>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">developer.profile.ts</span>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <Hover3DProfileAvatar imageUrl={profile.profileImageUrl} fullName={profile.fullName} />
                  <div>
                    <h2 className="text-lg font-semibold">{profile.fullName}</h2>
                    <p className="text-xs text-[var(--text-secondary)]">{profile.location}</p>
                    {profile.roleTitle && (
                      <p className="mt-0.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                        {profile.roleTitle}
                      </p>
                    )}
                  </div>
                </div>

                <pre className="mt-5 overflow-x-auto rounded-2xl border border-slate-200/70 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-white/10 dark:bg-black/45">
                  <code>{`const developer = {
  name: "${profile.fullName}",
  focus: ["Full-Stack", "Java", "Next.js"],
  education: "MCA @ KAHE, Coimbatore",
  databases: ["PostgreSQL", "MySQL", "MongoDB"],
  openToWork: ${profile.isAvailable}
};`}</code>
                </pre>

                {activeResume && (
                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="h-4 w-4 shrink-0 text-blue-500" />
                      <div className="truncate">
                        <p className="truncate font-medium">{activeResume.fileName}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          Resume · {formatBytes(activeResume.fileSizeBytes)}
                        </p>
                      </div>
                    </div>
                    <a
                      href={activeResume.viewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 font-medium hover:border-blue-500/40"
                    >
                      View PDF
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </section>

        {/* About Me */}
        <section id="about" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="mb-8 sm:mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-blue-500">Background</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">About Me</h2>
          </div>

          <div className="grid gap-5 sm:gap-6 lg:grid-cols-12">
            <div className="surface-card rounded-3xl p-5 sm:p-7 lg:col-span-7">
              <h3 className="text-base font-semibold leading-snug sm:text-lg">{profile.aboutIntro}</h3>
              <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-4 sm:text-base">
                {profile.aboutDescription}
              </p>
              {profile.developmentJourney && (
                <div className="mt-5 border-t border-[var(--border-subtle)] pt-5 sm:mt-6">
                  <h4 className="flex items-center gap-2 text-sm font-semibold">
                    <Terminal className="h-4 w-4 text-blue-500" />
                    <span>Development Journey</span>
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {profile.developmentJourney}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-5 sm:gap-6 lg:col-span-5">
              {profile.careerObjectives && (
                <div className="surface-card rounded-3xl p-5 sm:p-6">
                  <h4 className="text-sm font-semibold">Career Objectives</h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {profile.careerObjectives}
                  </p>
                </div>
              )}
              {profile.technicalInterests && (
                <div className="surface-card rounded-3xl p-5 sm:p-6">
                  <h4 className="flex items-center gap-2 text-sm font-semibold">
                    <Code2 className="h-4 w-4 text-blue-500" />
                    <span>Technical Interests</span>
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {profile.technicalInterests}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Technical Skills */}
        <section id="skills" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="mb-8 sm:mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-blue-500">Capabilities</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Technical Skills</h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
              Core languages, frameworks, databases, and engineering tools used across my academic and full-stack projects.
            </p>
          </div>

          <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
            {groupedSkills.map(([category, items]) => (
              <div key={category} className="surface-card rounded-2xl p-5 sm:p-6">
                <div className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4 text-blue-500" />
                  <h3 className="text-sm font-semibold">{category}</h3>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <span
                      key={skill.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <TechLogo name={skill.name} className="h-3.5 w-3.5 shrink-0" />
                      <span>{skill.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Projects */}
        <section id="projects" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-blue-500">Selected Work</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Projects</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setProjectFilter("all")}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                  projectFilter === "all"
                    ? "bg-blue-600 text-white"
                    : "border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                All ({projects.length})
              </button>
              <button
                type="button"
                onClick={() => setProjectFilter("featured")}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                  projectFilter === "featured"
                    ? "bg-blue-600 text-white"
                    : "border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Featured ({projects.filter((p) => p.featured).length})
              </button>
            </div>
          </div>

          {/* Tech Filter Bar (swipeable single row on mobile) */}
          {allTechTags.length > 2 && (
            <div className="no-scrollbar mb-7 flex gap-2 overflow-x-auto pb-1 sm:mb-8 sm:flex-wrap sm:overflow-visible">
              {allTechTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setTechFilter(tag)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    techFilter === tag
                      ? "border border-blue-500/50 bg-blue-500/15 text-blue-600 dark:text-blue-400"
                      : "border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {filteredProjects.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
              No projects match the selected filter.
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-2">
              {filteredProjects.map((project, index) => (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                  className="surface-card group flex flex-col overflow-hidden rounded-3xl transition hover:border-blue-500/40"
                >
                  {/* Large Visual Presentation */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-white dark:bg-slate-900">
                    {project.imageUrl ? (
                      <img
                        src={project.imageUrl}
                        alt={`${project.title} screenshot`}
                        decoding="sync"
                        loading="eager"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between p-6 bg-gradient-to-br from-blue-50/90 via-white/80 to-indigo-100/80 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/60">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-blue-600 dark:text-blue-400">{`0${index + 1} / PROJECT`}</span>
                          <span className="rounded-full border border-slate-200 bg-white/80 px-2.5 py-0.5 text-[11px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                            {project.projectStatus}
                          </span>
                        </div>
                        <div>
                          <p className="text-xl font-semibold text-slate-900 dark:text-white">{project.title}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">{project.summary}</p>
                        </div>
                      </div>
                    )}
                    <span className="absolute right-4 top-4 rounded-full border border-slate-200/80 bg-white/85 px-3 py-1 text-[11px] font-medium text-slate-800 backdrop-blur-md dark:border-white/15 dark:bg-black/60 dark:text-white">
                      {project.projectStatus}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-xl font-semibold tracking-tight">{project.title}</h3>
                        {project.projectDate && (
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                            <Calendar className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                            <span>{project.projectDate}</span>
                          </span>
                        )}
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.description || project.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)]"
                          >
                            <TechLogo name={tech} className="h-3.5 w-3.5 shrink-0" />
                            <span>{tech}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {(project.githubUrl || project.liveDemoUrl) && (
                      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
                        {project.githubUrl && (
                          <a
                            href={normalizeHref(project.githubUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium transition hover:border-blue-500/40"
                          >
                            <Github className="h-3.5 w-3.5" />
                            <span>Source Code</span>
                          </a>
                        )}
                        {project.liveDemoUrl && (
                          <a
                            href={normalizeHref(project.liveDemoUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-500"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Live Demo</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>

        {/* Experience & Education */}
        <section id="experience" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
            {/* Experience Column */}
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-blue-500">Career & Training</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Experience</h2>
              <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
                {experience.map((exp) => (
                  <div key={exp.id} className="surface-card rounded-2xl p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-500/10 px-2.5 py-0.5 font-mono text-[11px] uppercase text-blue-600 dark:text-blue-400">
                          <Briefcase className="h-3 w-3" />
                          {exp.type.replace("_", " ")}
                        </span>
                        <h3 className="mt-2.5 text-base font-semibold">{exp.position}</h3>
                        <p className="text-sm font-medium text-[var(--text-secondary)]">{exp.organization}</p>
                      </div>
                      <span className="font-mono text-xs text-[var(--text-secondary)]">
                        {exp.startDate} — {exp.isCurrent ? "Present" : exp.endDate || "Completed"}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{exp.description}</p>
                    {exp.supportingUrl && (
                      <a
                        href={normalizeHref(exp.supportingUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <span>Reference</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Education Column */}
            <div id="education">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">Academic Background</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Education</h2>
              <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
                {education.map((edu) => (
                  <div key={edu.id} className="surface-card rounded-2xl p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[11px] uppercase text-indigo-600 dark:text-indigo-400">
                          <GraduationCap className="h-3 w-3" />
                          Degree
                        </span>
                        <h3 className="mt-2.5 text-base font-semibold">{edu.degree}</h3>
                        <p className="text-sm font-medium text-[var(--text-secondary)]">{edu.institution}</p>
                        {edu.location && (
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{edu.location}</p>
                        )}
                      </div>
                      <span className="font-mono text-xs text-[var(--text-secondary)]">
                        {edu.startDate} — {edu.isCurrent ? "Present" : edu.endDate || "Completed"}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{edu.description}</p>
                    {edu.gradeOrScore && (
                      <p className="mt-2 font-mono text-xs text-blue-600 dark:text-blue-400">Score: {edu.gradeOrScore}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Certifications */}
          {certifications.length > 0 && (
            <div className="mt-16">
              <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
                <Award className="h-5 w-5 text-blue-500" />
                <span>Certifications & Credentials</span>
              </h3>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {certifications.map((cert) => (
                  <div key={cert.id} className="surface-card flex flex-col justify-between rounded-2xl p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold leading-snug">{cert.title}</h4>
                        <span className="font-mono text-xs text-[var(--text-secondary)]">{cert.issueDate}</span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-blue-400">{cert.issuer}</p>
                      {cert.description && (
                        <p className="mt-2.5 text-sm text-[var(--text-secondary)]">{cert.description}</p>
                      )}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {cert.credentialUrl && (
                        <a
                          href={normalizeHref(cert.credentialUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:border-blue-500/40"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Verify
                        </a>
                      )}
                      {cert.assetUrl && (
                        <button
                          type="button"
                          onClick={() => setCertPreviewUrl({ title: cert.title, url: cert.assetUrl! })}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:border-blue-500/40"
                        >
                          <Eye className="h-3 w-3" />
                          View Certificate
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* GitHub Section */}
        {settings.showGithubSection && settings.githubUsername && (
          <GitHubShowcase username={settings.githubUsername} fallbackUrl={githubLink?.url} />
        )}

        {/* Contact Section */}
        <section id="contact" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="mb-8 sm:mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-blue-500">Get In Touch</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Contact Me</h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
              Have an opportunity, project inquiry, or technical discussion? Send a message directly or connect on LinkedIn and GitHub.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              {profile.email && (
                <div className="surface-card flex items-center justify-between rounded-2xl p-5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">Email</p>
                    <a href={`mailto:${profile.email}`} className="mt-1 block truncate text-sm font-semibold hover:text-blue-400">
                      {profile.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="ml-3 rounded-xl border border-[var(--border-subtle)] p-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    aria-label="Copy email address"
                  >
                    {copiedEmail ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              )}

              {profile.phone && (
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                  className="surface-card flex items-center justify-between rounded-2xl p-5 transition hover:border-blue-500/40"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">Phone</p>
                      <p className="text-sm font-semibold">{profile.phone}</p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-[var(--text-secondary)]" />
                </a>
              )}

              {linkedinLink && (
                <a
                  href={normalizeHref(linkedinLink.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="surface-card flex items-center justify-between rounded-2xl p-5 transition hover:border-blue-500/40"
                >
                  <div className="flex items-center gap-3">
                    <Linkedin className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">LinkedIn</p>
                      <p className="text-sm font-semibold">Connect Professionally</p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-[var(--text-secondary)]" />
                </a>
              )}

              {githubLink && (
                <a
                  href={normalizeHref(githubLink.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="surface-card flex items-center justify-between rounded-2xl p-5 transition hover:border-blue-500/40"
                >
                  <div className="flex items-center gap-3">
                    <Github className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">GitHub</p>
                      <p className="text-sm font-semibold">Review Code & Repositories</p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-[var(--text-secondary)]" />
                </a>
              )}

              {activeResume && (
                <a
                  href={activeResume.downloadUrl}
                  download={activeResume.fileName}
                  aria-label="Download Resume"
                  title="Download Resume"
                  className="surface-card flex items-center justify-between rounded-2xl p-5 transition hover:border-blue-500/40"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">Resume</p>
                      <p className="text-sm font-semibold">{activeResume.fileName}</p>
                    </div>
                  </div>
                  <FileDown className="h-4 w-4 text-[var(--text-secondary)]" />
                </a>
              )}
            </div>

            <form onSubmit={handleContactSubmit} className="surface-card space-y-4 rounded-3xl p-6 sm:p-7 lg:col-span-7">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Recruiter or Hiring Manager"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  minLength={2}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Full-Stack Developer Opportunity"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about the role, project, or interview availability..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* Honeypot anti-spam field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[var(--border-subtle)] py-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-[var(--text-secondary)] sm:flex-row sm:px-6">
            <p>
              © {new Date().getFullYear()} {profile.fullName} · {profile.location}
            </p>
            <div className="flex items-center gap-4">
              {activeResume && (
                <a
                  href={activeResume.downloadUrl}
                  download={activeResume.fileName}
                  aria-label="Download Resume"
                  title="Download Resume"
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
                >
                  <FileDown className="h-3.5 w-3.5" />
                </a>
              )}
              <Link href="/admin" className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin CMS</span>
              </Link>
            </div>
          </div>
        </footer>

        {/* Certificate Asset Modal */}
        {certPreviewUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="surface-card flex h-[80vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3">
                <h3 className="text-sm font-semibold">{certPreviewUrl.title}</h3>
                <button
                  type="button"
                  onClick={() => setCertPreviewUrl(null)}
                  className="rounded-lg p-1.5 hover:bg-white/5"
                  aria-label="Close certificate preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 bg-black/30 p-2">
                {certPreviewUrl.url.toLowerCase().endsWith(".pdf") ? (
                  <iframe src={certPreviewUrl.url} className="h-full w-full rounded-lg" title={certPreviewUrl.title} />
                ) : (
                  <img src={certPreviewUrl.url} alt={certPreviewUrl.title} className="mx-auto h-full object-contain" />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
