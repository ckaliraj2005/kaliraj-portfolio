import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { cookies } from "next/headers";
import type {
  ActivityLogRecord,
  AdminOverviewData,
  AdminUser,
  CertificationRecord,
  ContactMessageRecord,
  EducationRecord,
  ExperienceRecord,
  PortfolioProfile,
  ProjectRecord,
  PublishedPortfolioPayload,
  ResumeRecord,
  SkillRecord,
  SocialLinkRecord,
  WebsiteSettings,
} from "@/types/cms";
import {
  SESSION_COOKIE_NAME,
  hashPassword,
  sanitizeFilename,
  sha256Buffer,
  signSessionToken,
  slugify,
  verifyPassword,
  verifySessionToken,
} from "@/lib/security";
import { validateMediaBuffer, validatePdfBuffer } from "@/lib/validation";
import { createInitialSeedState } from "./seed-data";
import { attachMediaUrls, buildPortfolioPayload, isPathReferencedInPayload } from "./payload-builder";
import type { CmsStore } from "./types";

interface LocalAdminRecord extends AdminUser {
  username?: string;
  passwordHash: string;
}

interface LocalDbSchema {
  admins: LocalAdminRecord[];
  profile: PortfolioProfile;
  resumes: ResumeRecord[];
  projects: ProjectRecord[];
  skills: SkillRecord[];
  education: EducationRecord[];
  experience: ExperienceRecord[];
  certifications: CertificationRecord[];
  socialLinks: SocialLinkRecord[];
  contactMessages: ContactMessageRecord[];
  settings: WebsiteSettings;
  publishedSnapshot: PublishedPortfolioPayload;
  activityLogs: ActivityLogRecord[];
}

const ROOT_DIR = process.env.CMS_LOCAL_DIR
  ? path.resolve(process.cwd(), process.env.CMS_LOCAL_DIR)
  : process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
  ? path.join(os.tmpdir(), "kaliraj-cms")
  : path.resolve(process.cwd(), ".local-cms");
const DB_PATH = path.join(ROOT_DIR, "db.json");
const RESUMES_DIR = path.join(ROOT_DIR, "storage", "resumes");
const MEDIA_DIR = path.join(ROOT_DIR, "storage", "media");

function ensureDirectories() {
  fs.mkdirSync(RESUMES_DIR, { recursive: true });
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
}

function safeResolve(baseDir: string, relativePath: string): string {
  const normalized = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (normalized.includes("..")) {
    throw new Error("Invalid file path.");
  }
  const resolved = path.resolve(baseDir, normalized);
  if (!resolved.startsWith(path.resolve(baseDir))) {
    throw new Error("Path traversal blocked.");
  }
  return resolved;
}

function mimeForExt(filePath: string): string {
  const lower = filePath.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".pdf")) return "application/pdf";
  return "image/jpeg";
}

function readDb(): LocalDbSchema {
  ensureDirectories();
  if (!fs.existsSync(DB_PATH)) {
    const now = new Date().toISOString();
    const seed = createInitialSeedState(now);
    const resumeFilePath = safeResolve(RESUMES_DIR, seed.sampleResume.storagePath);
    fs.writeFileSync(resumeFilePath, seed.samplePdf);

    const admins: LocalAdminRecord[] = [];
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD;
    if (envEmail && envPassword && envPassword.length >= 8) {
      admins.push({
        id: crypto.randomUUID(),
        email: envEmail,
        fullName: "Kaliraj C.",
        role: "admin",
        isActive: true,
        createdAt: now,
        passwordHash: hashPassword(envPassword),
      });
    }

    const publishedSnapshot = buildPortfolioPayload({
      publishVersion: 1,
      publishedAt: now,
      profile: seed.profile,
      activeResume: seed.sampleResume,
      projects: seed.projects,
      skills: seed.skills,
      education: seed.education,
      experience: seed.experience,
      certifications: seed.certifications,
      socialLinks: seed.socialLinks,
      settings: seed.settings,
      adminMode: false,
    });

    const initial: LocalDbSchema = {
      admins,
      profile: seed.profile,
      resumes: [seed.sampleResume],
      projects: seed.projects,
      skills: seed.skills,
      education: seed.education,
      experience: seed.experience,
      certifications: seed.certifications,
      socialLinks: seed.socialLinks,
      contactMessages: [],
      settings: seed.settings,
      publishedSnapshot,
      activityLogs: [
        {
          id: crypto.randomUUID(),
          action: "PUBLISHED",
          entityType: "SNAPSHOT",
          entityId: "1",
          description: "Initial portfolio v1 published",
          actorEmail: "system",
          createdAt: now,
        },
      ],
    };

    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }

  return JSON.parse(fs.readFileSync(DB_PATH, "utf8")) as LocalDbSchema;
}

function writeDb(db: LocalDbSchema) {
  ensureDirectories();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

function markDraftDirty(db: LocalDbSchema, actorEmail: string, action: string, entityType: string, entityId: string | null, description: string) {
  const now = new Date().toISOString();
  db.settings.hasUnpublishedChanges = true;
  db.settings.lastDraftUpdatedAt = now;
  db.settings.updatedAt = now;
  db.activityLogs.unshift({
    id: crypto.randomUUID(),
    action,
    entityType,
    entityId,
    description,
    actorEmail,
    createdAt: now,
  });
  db.activityLogs = db.activityLogs.slice(0, 50);
}

export class LocalCmsStore implements CmsStore {
  modeName(): "local" {
    return "local";
  }

  async hasAdminAccount(): Promise<boolean> {
    const db = readDb();
    return db.admins.some((a) => a.isActive);
  }

  async setupFirstAdmin(input: { fullName: string; email: string; password: string }): Promise<AdminUser> {
    const db = readDb();
    if (db.admins.some((a) => a.isActive)) {
      throw new Error("An admin account is already configured.");
    }
    const now = new Date().toISOString();
    const admin: LocalAdminRecord = {
      id: crypto.randomUUID(),
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      role: "admin",
      isActive: true,
      createdAt: now,
      passwordHash: hashPassword(input.password),
    };
    db.admins.push(admin);
    writeDb(db);

    await this.setSessionCookie(admin);
    return this.stripHash(admin);
  }

  async getCurrentAdmin(): Promise<AdminUser | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const payload = verifySessionToken(token);
    if (!payload) return null;

    const db = readDb();
    const admin = db.admins.find((a) => a.id === payload.userId && a.isActive);
    return admin ? this.stripHash(admin) : null;
  }

  async loginAdmin(identifier: string, password: string): Promise<AdminUser> {
    const db = readDb();
    const clean = identifier.trim().toLowerCase();
    const admin = db.admins.find(
      (a) =>
        a.isActive &&
        (a.email.toLowerCase() === clean || (a.username && a.username.toLowerCase() === clean))
    );
    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      throw new Error("Invalid username/email or password.");
    }
    await this.setSessionCookie(admin);
    return this.stripHash(admin);
  }

  async logoutAdmin(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
  }

  private async setSessionCookie(admin: AdminUser) {
    const token = signSessionToken(admin.id, admin.email);
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
  }

  private stripHash(a: LocalAdminRecord): AdminUser {
    return {
      id: a.id,
      email: a.email,
      fullName: a.fullName,
      role: a.role,
      isActive: a.isActive,
      createdAt: a.createdAt,
    };
  }

  async getPublishedPortfolio(): Promise<PublishedPortfolioPayload> {
    const db = readDb();
    return db.publishedSnapshot;
  }

  async getActivePublishedResumeFile(): Promise<{ record: ResumeRecord; buffer: Buffer } | null> {
    const db = readDb();
    const activeId = db.publishedSnapshot.activeResume?.id;
    const resume =
      (activeId ? db.resumes.find((r) => r.id === activeId && r.status === "published") : undefined) ??
      db.resumes.find((r) => r.isActive && r.status === "published");
    if (!resume) return null;
    const fullPath = safeResolve(RESUMES_DIR, resume.storagePath);
    if (!fs.existsSync(fullPath)) return null;
    return { record: resume, buffer: fs.readFileSync(fullPath) };
  }

  async getPublishedMediaFile(storagePath: string): Promise<{ buffer: Buffer; contentType: string } | null> {
    const db = readDb();
    if (!isPathReferencedInPayload(db.publishedSnapshot, storagePath)) {
      return null;
    }
    return this.readMediaInternal(storagePath);
  }

  async getAdminMediaFile(storagePath: string): Promise<{ buffer: Buffer; contentType: string } | null> {
    return this.readMediaInternal(storagePath);
  }

  private readMediaInternal(storagePath: string): { buffer: Buffer; contentType: string } | null {
    try {
      const fullPath = safeResolve(MEDIA_DIR, storagePath);
      if (!fs.existsSync(fullPath)) return null;
      return { buffer: fs.readFileSync(fullPath), contentType: mimeForExt(fullPath) };
    } catch {
      return null;
    }
  }

  async submitContactMessage(input: {
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
    ipHash: string;
  }): Promise<ContactMessageRecord> {
    const db = readDb();
    const record: ContactMessageRecord = {
      id: crypto.randomUUID(),
      senderName: input.senderName,
      senderEmail: input.senderEmail,
      subject: input.subject,
      message: input.message,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    db.contactMessages.unshift(record);
    writeDb(db);
    return record;
  }

  async getAdminOverview(): Promise<AdminOverviewData> {
    const db = readDb();
    const activeResume = db.resumes.find((r) => r.isActive && r.status === "published") ?? null;
    const draftResumeCount = db.resumes.filter((r) => r.status === "draft").length;
    return {
      totalProjects: db.projects.length,
      totalSkills: db.skills.length,
      totalEducation: db.education.length,
      totalExperience: db.experience.length,
      totalCertifications: db.certifications.length,
      unreadMessages: db.contactMessages.filter((m) => !m.isRead).length,
      activeResume,
      draftResumeCount,
      settings: db.settings,
      recentActivity: db.activityLogs.slice(0, 12),
    };
  }

  async getDraftPortfolio(): Promise<PublishedPortfolioPayload> {
    const db = readDb();
    const draftOrActiveResume =
      db.resumes.find((r) => r.status === "draft") ??
      db.resumes.find((r) => r.isActive && r.status === "published") ??
      null;

    return buildPortfolioPayload({
      publishVersion: db.settings.currentPublishVersion,
      publishedAt: db.settings.lastPublishedAt,
      profile: db.profile,
      activeResume: draftOrActiveResume,
      projects: db.projects,
      skills: db.skills,
      education: db.education,
      experience: db.experience,
      certifications: db.certifications,
      socialLinks: db.socialLinks.filter((s) => s.isVisible),
      settings: db.settings,
      adminMode: true,
    });
  }

  async publishAllChanges(actor: AdminUser, summary?: string): Promise<WebsiteSettings> {
    const db = readDb();
    const now = new Date().toISOString();
    const nextVersion = db.settings.currentPublishVersion + 1;

    db.profile.status = "published";
    db.profile.updatedAt = now;
    db.projects = db.projects.map((p) => ({ ...p, status: "published" }));
    db.skills = db.skills.map((s) => ({ ...s, status: "published" }));
    db.education = db.education.map((e) => ({ ...e, status: "published" }));
    db.experience = db.experience.map((e) => ({ ...e, status: "published" }));
    db.certifications = db.certifications.map((c) => ({ ...c, status: "published" }));
    db.socialLinks = db.socialLinks.map((s) => ({ ...s, status: "published" }));

    // If there's a draft resume waiting and admin clicked Publish All, keep published resume unless explicitly published, OR keep active
    const activeResume = db.resumes.find((r) => r.isActive && r.status === "published") ?? null;

    db.settings.currentPublishVersion = nextVersion;
    db.settings.hasUnpublishedChanges = false;
    db.settings.lastPublishedAt = now;
    db.settings.updatedAt = now;

    db.publishedSnapshot = buildPortfolioPayload({
      publishVersion: nextVersion,
      publishedAt: now,
      profile: db.profile,
      activeResume,
      projects: db.projects,
      skills: db.skills,
      education: db.education,
      experience: db.experience,
      certifications: db.certifications,
      socialLinks: db.socialLinks.filter((s) => s.isVisible),
      settings: db.settings,
      adminMode: false,
    });

    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      action: "PUBLISHED",
      entityType: "SNAPSHOT",
      entityId: String(nextVersion),
      description: summary?.trim() || `Published portfolio v${nextVersion}`,
      actorEmail: actor.email,
      createdAt: now,
    });

    writeDb(db);
    return db.settings;
  }

  async discardDraftChanges(actor: AdminUser): Promise<void> {
    const db = readDb();
    const snap = db.publishedSnapshot;
    const now = new Date().toISOString();

    db.profile = { ...snap.profile, status: "published" };
    db.projects = snap.projects.map((p) => ({ ...p, status: "published" }));
    db.skills = snap.skills.map((s) => ({ ...s, status: "published" }));
    db.education = snap.education.map((e) => ({ ...e, status: "published" }));
    db.experience = snap.experience.map((e) => ({ ...e, status: "published" }));
    db.certifications = snap.certifications.map((c) => ({ ...c, status: "published" }));
    db.socialLinks = snap.socialLinks.map((s) => ({ ...s, status: "published" }));
    db.settings = {
      ...snap.settings,
      hasUnpublishedChanges: false,
      updatedAt: now,
    };

    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      action: "DRAFT_DISCARDED",
      entityType: "SNAPSHOT",
      entityId: String(snap.publishVersion),
      description: `Discarded unpublished draft changes (reverted to v${snap.publishVersion})`,
      actorEmail: actor.email,
      createdAt: now,
    });

    writeDb(db);
  }

  async getDraftProfile(): Promise<PortfolioProfile> {
    const db = readDb();
    return attachMediaUrls(
      { profile: db.profile, projects: [], certifications: [] },
      true
    ).profile;
  }

  async updateProfile(actor: AdminUser, data: Partial<PortfolioProfile>): Promise<PortfolioProfile> {
    const db = readDb();
    db.profile = {
      ...db.profile,
      ...data,
      status: "draft",
      updatedAt: new Date().toISOString(),
    };
    markDraftDirty(db, actor.email, "PROFILE_UPDATED", "PROFILE", db.profile.id, "Updated profile details");
    writeDb(db);
    return this.getDraftProfile();
  }

  async uploadProfileImage(actor: AdminUser, buffer: Buffer, fileName: string, mimeType: string): Promise<PortfolioProfile> {
    const check = validateMediaBuffer(buffer, fileName, mimeType, false);
    if (!check.ok) throw new Error(check.error);

    const db = readDb();
    const storedName = `profile-${crypto.randomUUID()}${check.ext}`;
    fs.writeFileSync(safeResolve(MEDIA_DIR, storedName), buffer);

    db.profile.profileImagePath = storedName;
    db.profile.status = "draft";
    db.profile.updatedAt = new Date().toISOString();
    markDraftDirty(db, actor.email, "PROFILE_IMAGE_UPDATED", "PROFILE", db.profile.id, "Uploaded new profile picture");
    writeDb(db);
    return this.getDraftProfile();
  }

  async removeProfileImage(actor: AdminUser): Promise<PortfolioProfile> {
    const db = readDb();
    db.profile.profileImagePath = null;
    db.profile.status = "draft";
    db.profile.updatedAt = new Date().toISOString();
    markDraftDirty(db, actor.email, "PROFILE_IMAGE_REMOVED", "PROFILE", db.profile.id, "Removed profile picture");
    writeDb(db);
    return this.getDraftProfile();
  }

  async listResumes(): Promise<ResumeRecord[]> {
    const db = readDb();
    return [...db.resumes].sort((a, b) => b.versionNumber - a.versionNumber);
  }

  async initResumeSignedUpload(): Promise<{ directUpload: boolean }> {
    return { directUpload: false };
  }

  async completeResumeSignedUpload(): Promise<ResumeRecord> {
    throw new Error("Signed direct upload is only enabled in Supabase mode.");
  }

  async uploadDraftResume(actor: AdminUser, buffer: Buffer, fileName: string, notes?: string): Promise<ResumeRecord> {
    const check = validatePdfBuffer(buffer, fileName, "application/pdf");
    if (!check.ok) throw new Error(check.error);

    const db = readDb();
    const now = new Date().toISOString();
    const nextVersion = db.resumes.reduce((max, r) => Math.max(max, r.versionNumber), 0) + 1;
    const storedPath = `resume-v${nextVersion}-${crypto.randomUUID()}.pdf`;
    fs.writeFileSync(safeResolve(RESUMES_DIR, storedPath), buffer);

    const record: ResumeRecord = {
      id: crypto.randomUUID(),
      versionNumber: nextVersion,
      fileName: sanitizeFilename(fileName),
      storagePath: storedPath,
      fileSizeBytes: buffer.length,
      mimeType: "application/pdf",
      sha256Checksum: sha256Buffer(buffer),
      notes: notes?.trim() || null,
      isActive: false,
      status: "draft",
      uploadedBy: actor.id,
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
    };

    db.resumes.unshift(record);
    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      action: "RESUME_UPLOADED",
      entityType: "RESUME",
      entityId: record.id,
      description: `Uploaded draft resume v${record.versionNumber} (${record.fileName})`,
      actorEmail: actor.email,
      createdAt: now,
    });
    writeDb(db);
    return record;
  }

  async publishResume(actor: AdminUser, id: string): Promise<ResumeRecord> {
    const db = readDb();
    const target = db.resumes.find((r) => r.id === id);
    if (!target) throw new Error("Resume version not found.");

    const now = new Date().toISOString();
    for (const r of db.resumes) {
      if (r.id === id) {
        r.isActive = true;
        r.status = "published";
        r.publishedAt = now;
        r.updatedAt = now;
      } else if (r.status === "published" || r.isActive) {
        r.isActive = false;
        r.status = "archived";
        r.updatedAt = now;
      }
    }

    // Update live published snapshot active resume immediately without publishing unfinished drafts in other sections
    const nextVersion = db.publishedSnapshot.publishVersion + 1;
    db.publishedSnapshot = {
      ...db.publishedSnapshot,
      publishVersion: nextVersion,
      publishedAt: now,
      activeResume: {
        id: target.id,
        versionNumber: target.versionNumber,
        fileName: target.fileName,
        fileSizeBytes: target.fileSizeBytes,
        uploadedAt: target.createdAt,
        publishedAt: now,
        downloadUrl: "/api/resume/download",
        viewUrl: "/api/resume/view",
      },
    };
    db.settings.currentPublishVersion = nextVersion;
    db.settings.lastPublishedAt = now;
    db.settings.updatedAt = now;

    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      action: "RESUME_PUBLISHED",
      entityType: "RESUME",
      entityId: target.id,
      description: `Published resume v${target.versionNumber} (${target.fileName}) as active resume`,
      actorEmail: actor.email,
      createdAt: now,
    });

    writeDb(db);
    return target;
  }

  async archiveResume(actor: AdminUser, id: string): Promise<ResumeRecord> {
    const db = readDb();
    const target = db.resumes.find((r) => r.id === id);
    if (!target) throw new Error("Resume version not found.");
    if (target.isActive && target.status === "published") {
      throw new Error("Cannot archive the currently active public resume. Publish another version first.");
    }
    target.status = "archived";
    target.isActive = false;
    target.updatedAt = new Date().toISOString();
    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      action: "RESUME_ARCHIVED",
      entityType: "RESUME",
      entityId: target.id,
      description: `Archived resume v${target.versionNumber}`,
      actorEmail: actor.email,
      createdAt: new Date().toISOString(),
    });
    writeDb(db);
    return target;
  }

  async deleteResume(actor: AdminUser, id: string): Promise<void> {
    const db = readDb();
    const target = db.resumes.find((r) => r.id === id);
    if (!target) throw new Error("Resume version not found.");
    if (target.isActive && target.status === "published") {
      throw new Error("Cannot delete the currently active public resume. Publish a replacement first.");
    }
    const filePath = safeResolve(RESUMES_DIR, target.storagePath);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    db.resumes = db.resumes.filter((r) => r.id !== id);
    db.activityLogs.unshift({
      id: crypto.randomUUID(),
      action: "RESUME_DELETED",
      entityType: "RESUME",
      entityId: id,
      description: `Deleted resume v${target.versionNumber} (${target.fileName})`,
      actorEmail: actor.email,
      createdAt: new Date().toISOString(),
    });
    writeDb(db);
  }

  async getAdminResumeFile(id: string): Promise<{ record: ResumeRecord; buffer: Buffer } | null> {
    const db = readDb();
    const resume = db.resumes.find((r) => r.id === id);
    if (!resume) return null;
    const fullPath = safeResolve(RESUMES_DIR, resume.storagePath);
    if (!fs.existsSync(fullPath)) return null;
    return { record: resume, buffer: fs.readFileSync(fullPath) };
  }

  async listProjects(): Promise<ProjectRecord[]> {
    const db = readDb();
    return attachMediaUrls({ profile: db.profile, projects: db.projects, certifications: [] }, true).projects;
  }

  async createProject(
    actor: AdminUser,
    input: Omit<ProjectRecord, "id" | "slug" | "imagePath" | "imageUrl" | "status" | "createdAt" | "updatedAt">
  ): Promise<ProjectRecord> {
    const db = readDb();
    const now = new Date().toISOString();
    const baseSlug = slugify(input.title);
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (db.projects.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }
    const created: ProjectRecord = {
      ...input,
      id: crypto.randomUUID(),
      slug: uniqueSlug,
      imagePath: null,
      imageUrl: null,
      displayOrder: input.displayOrder || db.projects.length + 1,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    db.projects.push(created);
    markDraftDirty(db, actor.email, "PROJECT_CREATED", "PROJECT", created.id, `Added project: ${created.title}`);
    writeDb(db);
    return created;
  }

  async updateProject(actor: AdminUser, id: string, input: Partial<ProjectRecord>): Promise<ProjectRecord> {
    const db = readDb();
    const idx = db.projects.findIndex((p) => p.id === id);
    if (idx < 0) throw new Error("Project not found.");
    const updated: ProjectRecord = {
      ...db.projects[idx],
      ...input,
      status: "draft",
      updatedAt: new Date().toISOString(),
    };
    db.projects[idx] = updated;
    markDraftDirty(db, actor.email, "PROJECT_UPDATED", "PROJECT", id, `Updated project: ${updated.title}`);
    writeDb(db);
    return (await this.listProjects()).find((p) => p.id === id)!;
  }

  async uploadProjectImage(actor: AdminUser, id: string, buffer: Buffer, fileName: string, mimeType: string): Promise<ProjectRecord> {
    const check = validateMediaBuffer(buffer, fileName, mimeType, false);
    if (!check.ok) throw new Error(check.error);

    const db = readDb();
    const idx = db.projects.findIndex((p) => p.id === id);
    if (idx < 0) throw new Error("Project not found.");

    const storedName = `project-${crypto.randomUUID()}${check.ext}`;
    fs.writeFileSync(safeResolve(MEDIA_DIR, storedName), buffer);

    db.projects[idx].imagePath = storedName;
    db.projects[idx].status = "draft";
    db.projects[idx].updatedAt = new Date().toISOString();
    markDraftDirty(db, actor.email, "PROJECT_IMAGE_UPDATED", "PROJECT", id, `Uploaded screenshot for ${db.projects[idx].title}`);
    writeDb(db);
    return (await this.listProjects()).find((p) => p.id === id)!;
  }

  async reorderProjects(actor: AdminUser, orderedIds: string[]): Promise<ProjectRecord[]> {
    const db = readDb();
    const now = new Date().toISOString();
    orderedIds.forEach((id, i) => {
      const p = db.projects.find((item) => item.id === id);
      if (p) {
        p.displayOrder = i + 1;
        p.status = "draft";
        p.updatedAt = now;
      }
    });
    markDraftDirty(db, actor.email, "PROJECTS_REORDERED", "PROJECT", null, "Reordered projects");
    writeDb(db);
    return this.listProjects();
  }

  async deleteProject(actor: AdminUser, id: string): Promise<void> {
    const db = readDb();
    const target = db.projects.find((p) => p.id === id);
    if (!target) throw new Error("Project not found.");
    db.projects = db.projects.filter((p) => p.id !== id);
    markDraftDirty(db, actor.email, "PROJECT_DELETED", "PROJECT", id, `Deleted project: ${target.title}`);
    writeDb(db);
  }

  async listSkills(): Promise<SkillRecord[]> {
    const db = readDb();
    return [...db.skills].sort(
      (a, b) => a.category.localeCompare(b.category) || a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
    );
  }

  async createSkill(actor: AdminUser, input: { name: string; category: string; displayOrder: number }): Promise<SkillRecord> {
    const db = readDb();
    const now = new Date().toISOString();
    const created: SkillRecord = {
      id: crypto.randomUUID(),
      name: input.name,
      category: input.category,
      displayOrder: input.displayOrder || db.skills.length + 1,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    db.skills.push(created);
    markDraftDirty(db, actor.email, "SKILL_CREATED", "SKILL", created.id, `Added skill: ${created.name}`);
    writeDb(db);
    return created;
  }

  async updateSkill(actor: AdminUser, id: string, input: Partial<SkillRecord>): Promise<SkillRecord> {
    const db = readDb();
    const idx = db.skills.findIndex((s) => s.id === id);
    if (idx < 0) throw new Error("Skill not found.");
    db.skills[idx] = { ...db.skills[idx], ...input, status: "draft", updatedAt: new Date().toISOString() };
    markDraftDirty(db, actor.email, "SKILL_UPDATED", "SKILL", id, `Updated skill: ${db.skills[idx].name}`);
    writeDb(db);
    return db.skills[idx];
  }

  async deleteSkill(actor: AdminUser, id: string): Promise<void> {
    const db = readDb();
    const target = db.skills.find((s) => s.id === id);
    if (!target) throw new Error("Skill not found.");
    db.skills = db.skills.filter((s) => s.id !== id);
    markDraftDirty(db, actor.email, "SKILL_DELETED", "SKILL", id, `Removed skill: ${target.name}`);
    writeDb(db);
  }

  async listEducation(): Promise<EducationRecord[]> {
    const db = readDb();
    return [...db.education].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async createEducation(actor: AdminUser, input: Omit<EducationRecord, "id" | "status" | "createdAt" | "updatedAt">): Promise<EducationRecord> {
    const db = readDb();
    const now = new Date().toISOString();
    const created: EducationRecord = {
      ...input,
      id: crypto.randomUUID(),
      displayOrder: input.displayOrder || db.education.length + 1,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    db.education.push(created);
    markDraftDirty(db, actor.email, "EDUCATION_CREATED", "EDUCATION", created.id, `Added education: ${created.degree}`);
    writeDb(db);
    return created;
  }

  async updateEducation(actor: AdminUser, id: string, input: Partial<EducationRecord>): Promise<EducationRecord> {
    const db = readDb();
    const idx = db.education.findIndex((e) => e.id === id);
    if (idx < 0) throw new Error("Education record not found.");
    db.education[idx] = { ...db.education[idx], ...input, status: "draft", updatedAt: new Date().toISOString() };
    markDraftDirty(db, actor.email, "EDUCATION_UPDATED", "EDUCATION", id, `Updated education: ${db.education[idx].degree}`);
    writeDb(db);
    return db.education[idx];
  }

  async deleteEducation(actor: AdminUser, id: string): Promise<void> {
    const db = readDb();
    const target = db.education.find((e) => e.id === id);
    if (!target) throw new Error("Education record not found.");
    db.education = db.education.filter((e) => e.id !== id);
    markDraftDirty(db, actor.email, "EDUCATION_DELETED", "EDUCATION", id, `Removed education: ${target.degree}`);
    writeDb(db);
  }

  async listExperience(): Promise<ExperienceRecord[]> {
    const db = readDb();
    return [...db.experience].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async createExperience(actor: AdminUser, input: Omit<ExperienceRecord, "id" | "status" | "createdAt" | "updatedAt">): Promise<ExperienceRecord> {
    const db = readDb();
    const now = new Date().toISOString();
    const created: ExperienceRecord = {
      ...input,
      id: crypto.randomUUID(),
      displayOrder: input.displayOrder || db.experience.length + 1,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    db.experience.push(created);
    markDraftDirty(db, actor.email, "EXPERIENCE_CREATED", "EXPERIENCE", created.id, `Added experience: ${created.position}`);
    writeDb(db);
    return created;
  }

  async updateExperience(actor: AdminUser, id: string, input: Partial<ExperienceRecord>): Promise<ExperienceRecord> {
    const db = readDb();
    const idx = db.experience.findIndex((e) => e.id === id);
    if (idx < 0) throw new Error("Experience record not found.");
    db.experience[idx] = { ...db.experience[idx], ...input, status: "draft", updatedAt: new Date().toISOString() };
    markDraftDirty(db, actor.email, "EXPERIENCE_UPDATED", "EXPERIENCE", id, `Updated experience: ${db.experience[idx].position}`);
    writeDb(db);
    return db.experience[idx];
  }

  async deleteExperience(actor: AdminUser, id: string): Promise<void> {
    const db = readDb();
    const target = db.experience.find((e) => e.id === id);
    if (!target) throw new Error("Experience record not found.");
    db.experience = db.experience.filter((e) => e.id !== id);
    markDraftDirty(db, actor.email, "EXPERIENCE_DELETED", "EXPERIENCE", id, `Removed experience: ${target.position}`);
    writeDb(db);
  }

  async listCertifications(): Promise<CertificationRecord[]> {
    const db = readDb();
    return attachMediaUrls({ profile: db.profile, projects: [], certifications: db.certifications }, true).certifications;
  }

  async createCertification(
    actor: AdminUser,
    input: Omit<CertificationRecord, "id" | "assetPath" | "assetUrl" | "status" | "createdAt" | "updatedAt">
  ): Promise<CertificationRecord> {
    const db = readDb();
    const now = new Date().toISOString();
    const created: CertificationRecord = {
      ...input,
      id: crypto.randomUUID(),
      assetPath: null,
      assetUrl: null,
      displayOrder: input.displayOrder || db.certifications.length + 1,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    db.certifications.push(created);
    markDraftDirty(db, actor.email, "CERTIFICATION_CREATED", "CERTIFICATION", created.id, `Added certification: ${created.title}`);
    writeDb(db);
    return created;
  }

  async updateCertification(actor: AdminUser, id: string, input: Partial<CertificationRecord>): Promise<CertificationRecord> {
    const db = readDb();
    const idx = db.certifications.findIndex((c) => c.id === id);
    if (idx < 0) throw new Error("Certification not found.");
    db.certifications[idx] = { ...db.certifications[idx], ...input, status: "draft", updatedAt: new Date().toISOString() };
    markDraftDirty(db, actor.email, "CERTIFICATION_UPDATED", "CERTIFICATION", id, `Updated certification: ${db.certifications[idx].title}`);
    writeDb(db);
    return (await this.listCertifications()).find((c) => c.id === id)!;
  }

  async uploadCertificationAsset(actor: AdminUser, id: string, buffer: Buffer, fileName: string, mimeType: string): Promise<CertificationRecord> {
    const check = validateMediaBuffer(buffer, fileName, mimeType, true);
    if (!check.ok) throw new Error(check.error);
    const db = readDb();
    const idx = db.certifications.findIndex((c) => c.id === id);
    if (idx < 0) throw new Error("Certification not found.");
    const storedName = `cert-${crypto.randomUUID()}${check.ext}`;
    fs.writeFileSync(safeResolve(MEDIA_DIR, storedName), buffer);
    db.certifications[idx].assetPath = storedName;
    db.certifications[idx].status = "draft";
    db.certifications[idx].updatedAt = new Date().toISOString();
    markDraftDirty(db, actor.email, "CERTIFICATION_ASSET_UPDATED", "CERTIFICATION", id, `Uploaded asset for ${db.certifications[idx].title}`);
    writeDb(db);
    return (await this.listCertifications()).find((c) => c.id === id)!;
  }

  async deleteCertification(actor: AdminUser, id: string): Promise<void> {
    const db = readDb();
    const target = db.certifications.find((c) => c.id === id);
    if (!target) throw new Error("Certification not found.");
    db.certifications = db.certifications.filter((c) => c.id !== id);
    markDraftDirty(db, actor.email, "CERTIFICATION_DELETED", "CERTIFICATION", id, `Removed certification: ${target.title}`);
    writeDb(db);
  }

  async listSocialLinks(): Promise<SocialLinkRecord[]> {
    const db = readDb();
    return [...db.socialLinks].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async createSocialLink(actor: AdminUser, input: Omit<SocialLinkRecord, "id" | "status" | "createdAt" | "updatedAt">): Promise<SocialLinkRecord> {
    const db = readDb();
    const now = new Date().toISOString();
    const created: SocialLinkRecord = {
      ...input,
      id: crypto.randomUUID(),
      displayOrder: input.displayOrder || db.socialLinks.length + 1,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    db.socialLinks.push(created);
    markDraftDirty(db, actor.email, "SOCIAL_LINK_CREATED", "SOCIAL_LINK", created.id, `Added social link: ${created.platform}`);
    writeDb(db);
    return created;
  }

  async updateSocialLink(actor: AdminUser, id: string, input: Partial<SocialLinkRecord>): Promise<SocialLinkRecord> {
    const db = readDb();
    const idx = db.socialLinks.findIndex((s) => s.id === id);
    if (idx < 0) throw new Error("Social link not found.");
    db.socialLinks[idx] = { ...db.socialLinks[idx], ...input, status: "draft", updatedAt: new Date().toISOString() };
    markDraftDirty(db, actor.email, "SOCIAL_LINK_UPDATED", "SOCIAL_LINK", id, `Updated social link: ${db.socialLinks[idx].platform}`);
    writeDb(db);
    return db.socialLinks[idx];
  }

  async deleteSocialLink(actor: AdminUser, id: string): Promise<void> {
    const db = readDb();
    const target = db.socialLinks.find((s) => s.id === id);
    if (!target) throw new Error("Social link not found.");
    db.socialLinks = db.socialLinks.filter((s) => s.id !== id);
    markDraftDirty(db, actor.email, "SOCIAL_LINK_DELETED", "SOCIAL_LINK", id, `Removed social link: ${target.platform}`);
    writeDb(db);
  }

  async listContactMessages(): Promise<ContactMessageRecord[]> {
    const db = readDb();
    return [...db.contactMessages];
  }

  async markMessageRead(_actor: AdminUser, id: string, isRead: boolean): Promise<ContactMessageRecord> {
    const db = readDb();
    const idx = db.contactMessages.findIndex((m) => m.id === id);
    if (idx < 0) throw new Error("Contact message not found.");
    db.contactMessages[idx].isRead = isRead;
    writeDb(db);
    return db.contactMessages[idx];
  }

  async deleteContactMessage(_actor: AdminUser, id: string): Promise<void> {
    const db = readDb();
    db.contactMessages = db.contactMessages.filter((m) => m.id !== id);
    writeDb(db);
  }

  async getWebsiteSettings(): Promise<WebsiteSettings> {
    const db = readDb();
    return db.settings;
  }

  async updateWebsiteSettings(actor: AdminUser, input: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const db = readDb();
    db.settings = {
      ...db.settings,
      ...input,
      updatedAt: new Date().toISOString(),
    };
    markDraftDirty(db, actor.email, "SETTINGS_UPDATED", "SETTINGS", db.settings.id, "Updated website settings");
    writeDb(db);
    return db.settings;
  }

  async listActivityLogs(): Promise<ActivityLogRecord[]> {
    const db = readDb();
    return db.activityLogs;
  }
}
