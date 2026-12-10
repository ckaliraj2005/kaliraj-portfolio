import crypto from "node:crypto";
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
import { sanitizeFilename, sha256Buffer, slugify } from "@/lib/security";
import { validateMediaBuffer, validatePdfBuffer } from "@/lib/validation";
import { createSupabaseServerAuthClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { buildPortfolioPayload, attachMediaUrls, isPathReferencedInPayload } from "./payload-builder";
import { createFallbackPortfolioPayload } from "./fallback";
import { createInitialSeedState } from "./seed-data";
import type { CmsStore } from "./types";

const RESUMES_BUCKET = "resumes";
const MEDIA_BUCKET = "portfolio-media";

function mapProfile(r: Record<string, unknown>, adminMode: boolean): PortfolioProfile {
  const mapped: PortfolioProfile = {
    id: String(r.id),
    fullName: String(r.full_name ?? ""),
    roleTitle: String(r.role_title ?? ""),
    heroHeading: String(r.hero_heading ?? ""),
    heroDescription: String(r.hero_description ?? ""),
    aboutIntro: String(r.about_intro ?? ""),
    aboutDescription: String(r.about_description ?? ""),
    careerObjectives: String(r.career_objectives ?? ""),
    technicalInterests: String(r.technical_interests ?? ""),
    developmentJourney: String(r.development_journey ?? ""),
    educationSummary: String(r.education_summary ?? ""),
    location: String(r.location ?? ""),
    email: String(r.email ?? ""),
    phone: String(r.phone ?? ""),
    availabilityStatus: String(r.availability_status ?? ""),
    isAvailable: Boolean(r.is_available),
    profileImagePath: (r.profile_image_path as string | null) ?? null,
    profileImageUrl: null,
    status: (r.status as "draft" | "published") ?? "draft",
    updatedAt: String(r.updated_at ?? new Date().toISOString()),
  };
  return attachMediaUrls({ profile: mapped, projects: [], certifications: [] }, adminMode).profile;
}

function mapResume(r: Record<string, unknown>): ResumeRecord {
  return {
    id: String(r.id),
    versionNumber: Number(r.version_number),
    fileName: String(r.file_name),
    storagePath: String(r.storage_path),
    fileSizeBytes: Number(r.file_size_bytes),
    mimeType: String(r.mime_type ?? "application/pdf"),
    sha256Checksum: String(r.sha256_checksum ?? ""),
    notes: (r.notes as string | null) ?? null,
    isActive: Boolean(r.is_active),
    status: (r.status as "draft" | "published" | "archived") ?? "draft",
    uploadedBy: (r.uploaded_by as string | null) ?? null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    publishedAt: (r.published_at as string | null) ?? null,
  };
}

function mapProject(r: Record<string, unknown>, adminMode: boolean): ProjectRecord {
  const raw: ProjectRecord = {
    id: String(r.id),
    title: String(r.title),
    slug: String(r.slug),
    summary: String(r.summary ?? ""),
    description: String(r.description ?? ""),
    technologies: Array.isArray(r.technologies) ? (r.technologies as string[]) : [],
    imagePath: (r.image_path as string | null) ?? null,
    imageUrl: null,
    githubUrl: (r.github_url as string | null) ?? null,
    liveDemoUrl: (r.live_demo_url as string | null) ?? null,
    projectDate: String(r.project_date ?? ""),
    projectStatus: (r.project_status as ProjectRecord["projectStatus"]) ?? "Completed",
    featured: Boolean(r.featured),
    displayOrder: Number(r.display_order ?? 0),
    status: (r.status as "draft" | "published") ?? "draft",
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
  return attachMediaUrls(
    {
      profile: {} as PortfolioProfile,
      projects: [raw],
      certifications: [],
    },
    adminMode
  ).projects[0];
}

function mapSkill(r: Record<string, unknown>): SkillRecord {
  return {
    id: String(r.id),
    name: String(r.name),
    category: String(r.category),
    displayOrder: Number(r.display_order ?? 0),
    status: (r.status as "draft" | "published") ?? "draft",
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapEducation(r: Record<string, unknown>): EducationRecord {
  return {
    id: String(r.id),
    institution: String(r.institution),
    degree: String(r.degree),
    fieldOfStudy: String(r.field_of_study ?? ""),
    location: String(r.location ?? ""),
    startDate: String(r.start_date ?? ""),
    endDate: (r.end_date as string | null) ?? null,
    isCurrent: Boolean(r.is_current),
    gradeOrScore: (r.grade_or_score as string | null) ?? null,
    description: String(r.description ?? ""),
    displayOrder: Number(r.display_order ?? 0),
    status: (r.status as "draft" | "published") ?? "draft",
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapExperience(r: Record<string, unknown>): ExperienceRecord {
  return {
    id: String(r.id),
    type: (r.type as ExperienceRecord["type"]) ?? "internship",
    organization: String(r.organization),
    position: String(r.position),
    location: String(r.location ?? ""),
    startDate: String(r.start_date ?? ""),
    endDate: (r.end_date as string | null) ?? null,
    isCurrent: Boolean(r.is_current),
    description: String(r.description ?? ""),
    supportingUrl: (r.supporting_url as string | null) ?? null,
    displayOrder: Number(r.display_order ?? 0),
    status: (r.status as "draft" | "published") ?? "draft",
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapCertification(r: Record<string, unknown>, adminMode: boolean): CertificationRecord {
  const raw: CertificationRecord = {
    id: String(r.id),
    title: String(r.title),
    issuer: String(r.issuer),
    issueDate: String(r.issue_date ?? ""),
    expiryDate: (r.expiry_date as string | null) ?? null,
    credentialId: (r.credential_id as string | null) ?? null,
    credentialUrl: (r.credential_url as string | null) ?? null,
    assetPath: (r.asset_path as string | null) ?? null,
    assetUrl: null,
    description: String(r.description ?? ""),
    displayOrder: Number(r.display_order ?? 0),
    status: (r.status as "draft" | "published") ?? "draft",
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
  return attachMediaUrls(
    {
      profile: {} as PortfolioProfile,
      projects: [],
      certifications: [raw],
    },
    adminMode
  ).certifications[0];
}

function mapSocialLink(r: Record<string, unknown>): SocialLinkRecord {
  return {
    id: String(r.id),
    platform: String(r.platform),
    label: String(r.label),
    url: String(r.url),
    iconKey: String(r.icon_key ?? "globe"),
    displayOrder: Number(r.display_order ?? 0),
    isVisible: Boolean(r.is_visible),
    status: (r.status as "draft" | "published") ?? "draft",
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapSettings(r: Record<string, unknown>): WebsiteSettings {
  return {
    id: String(r.id),
    siteTitle: String(r.site_title),
    siteDescription: String(r.site_description),
    githubUsername: String(r.github_username ?? ""),
    showGithubSection: Boolean(r.show_github_section),
    showAvailabilityBadge: Boolean(r.show_availability_badge),
    defaultTheme: (r.default_theme as "dark" | "light") ?? "dark",
    hasUnpublishedChanges: Boolean(r.has_unpublished_changes),
    currentPublishVersion: Number(r.current_publish_version ?? 1),
    lastDraftUpdatedAt: (r.last_draft_updated_at as string | null) ?? null,
    lastPublishedAt: (r.last_published_at as string | null) ?? null,
    updatedAt: String(r.updated_at),
  };
}

function mimeForExt(pathStr: string): string {
  const lower = pathStr.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".pdf")) return "application/pdf";
  return "image/jpeg";
}

export class SupabaseCmsStore implements CmsStore {
  modeName(): "supabase" {
    return "supabase";
  }

  private svc() {
    return createSupabaseServiceClient();
  }

  private async markDraftDirty(actor: AdminUser, action: string, entityType: string, entityId: string | null, description: string) {
    const db = this.svc();
    const now = new Date().toISOString();
    const settings = await this.getWebsiteSettings();
    await db
      .from("website_settings")
      .update({ has_unpublished_changes: true, last_draft_updated_at: now })
      .eq("id", settings.id);

    await db.from("activity_logs").insert({
      action,
      entity_type: entityType,
      entity_id: entityId,
      description,
      actor_email: actor.email,
    });
  }

  async hasAdminAccount(): Promise<boolean> {
    const { data, count, error } = await this.svc()
      .from("admin_profiles")
      .select("id", { count: "exact" })
      .eq("is_active", true)
      .limit(1);
    if (error) throw new Error(error.message || "Unable to query admin_profiles table.");
    return (count ?? data?.length ?? 0) > 0;
  }

  async setupFirstAdmin(input: { fullName: string; email: string; password: string }): Promise<AdminUser> {
    if (await this.hasAdminAccount()) {
      throw new Error("An admin account already exists.");
    }
    const db = this.svc();
    const { data: createdUser, error: createErr } = await db.auth.admin.createUser({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      email_confirm: true,
      user_metadata: { full_name: input.fullName.trim() },
    });
    if (createErr || !createdUser.user) {
      throw new Error(createErr?.message || "Failed to create Supabase admin user.");
    }

    const { data: profileRow, error: profErr } = await db
      .from("admin_profiles")
      .insert({
        id: createdUser.user.id,
        email: input.email.trim().toLowerCase(),
        full_name: input.fullName.trim(),
        role: "admin",
        is_active: true,
      })
      .select("*")
      .single();

    if (profErr || !profileRow) {
      await db.auth.admin.deleteUser(createdUser.user.id);
      throw new Error(profErr?.message || "Failed to create admin profile.");
    }

    // Sign in so session cookies are issued
    const authClient = await createSupabaseServerAuthClient();
    const { error: signInErr } = await authClient.auth.signInWithPassword({
      email: input.email.trim().toLowerCase(),
      password: input.password,
    });
    if (signInErr) {
      console.error("setupFirstAdmin auto sign-in warning:", signInErr.message);
    }

    return {
      id: String(profileRow.id),
      email: String(profileRow.email),
      fullName: String(profileRow.full_name),
      role: "admin",
      isActive: true,
      createdAt: String(profileRow.created_at),
    };
  }

  async getCurrentAdmin(): Promise<AdminUser | null> {
    const authClient = await createSupabaseServerAuthClient();
    const { data: authData, error } = await authClient.auth.getUser();
    if (error || !authData.user) return null;

    const { data: adminRow } = await this.svc()
      .from("admin_profiles")
      .select("*")
      .eq("id", authData.user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!adminRow) return null;
    return {
      id: String(adminRow.id),
      email: String(adminRow.email),
      fullName: String(adminRow.full_name),
      role: "admin",
      isActive: Boolean(adminRow.is_active),
      createdAt: String(adminRow.created_at),
    };
  }

  async loginAdmin(identifier: string, password: string): Promise<AdminUser> {
    const clean = identifier.trim().toLowerCase();
    let targetEmail = clean;
    if (!clean.includes("@")) {
      const { data: byUsername, error: userLookupErr } = await this.svc()
        .from("admin_profiles")
        .select("email")
        .ilike("username", clean)
        .eq("is_active", true)
        .maybeSingle();
      if (userLookupErr) {
        throw new Error("Username lookup unavailable yet — please sign in with your full admin email address.");
      }
      if (!byUsername?.email) {
        throw new Error("Invalid username/email or password.");
      }
      targetEmail = String(byUsername.email).toLowerCase();
    }

    const authClient = await createSupabaseServerAuthClient();
    const { data, error } = await authClient.auth.signInWithPassword({
      email: targetEmail,
      password,
    });
    if (error || !data.user) {
      throw new Error("Invalid username/email or password.");
    }

    const { data: adminRow } = await this.svc()
      .from("admin_profiles")
      .select("*")
      .eq("id", data.user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!adminRow) {
      await authClient.auth.signOut();
      throw new Error("Account is not authorized for admin access.");
    }

    return {
      id: String(adminRow.id),
      email: String(adminRow.email),
      fullName: String(adminRow.full_name),
      role: "admin",
      isActive: true,
      createdAt: String(adminRow.created_at),
    };
  }

  async logoutAdmin(): Promise<void> {
    const authClient = await createSupabaseServerAuthClient();
    await authClient.auth.signOut();
  }

  async getPublishedPortfolio(): Promise<PublishedPortfolioPayload> {
    try {
      const db = this.svc();
      const { data: latestSnap } = await db
        .from("published_snapshots")
        .select("*")
        .order("version_number", { ascending: false })
        .limit(1)
        .maybeSingle();

      const snapPayload = latestSnap?.snapshot_json as PublishedPortfolioPayload | undefined;
      if (snapPayload && snapPayload.profile && snapPayload.settings) {
        return snapPayload;
      }

      // Fallback: assemble from published rows (e.g. immediately after running seed.sql)
      const [profRes, projRes, skillRes, eduRes, expRes, certRes, socialRes, settings, resumeRes] = await Promise.all([
        db.from("portfolio_profile").select("*").eq("status", "published").limit(1).maybeSingle(),
        db.from("projects").select("*").eq("status", "published").order("display_order", { ascending: true }),
        db.from("skills").select("*").eq("status", "published").order("display_order", { ascending: true }),
        db.from("education").select("*").eq("status", "published").order("display_order", { ascending: true }),
        db.from("experience").select("*").eq("status", "published").order("display_order", { ascending: true }),
        db.from("certifications").select("*").eq("status", "published").order("display_order", { ascending: true }),
        db.from("social_links").select("*").eq("status", "published").eq("is_visible", true).order("display_order", { ascending: true }),
        this.getWebsiteSettings(),
        db.from("resumes").select("*").eq("is_active", true).eq("status", "published").maybeSingle(),
      ]);

      if (profRes.error || (!profRes.data && !(projRes.data && projRes.data.length))) {
        return createFallbackPortfolioPayload();
      }

      const fallbackSeed = createInitialSeedState(new Date().toISOString());
      const profile = profRes.data ? mapProfile(profRes.data, false) : fallbackSeed.profile;
      return buildPortfolioPayload({
        publishVersion: settings.currentPublishVersion,
        publishedAt: settings.lastPublishedAt,
        profile,
        activeResume: resumeRes.data ? mapResume(resumeRes.data) : null,
        projects: (projRes.data ?? []).map((r) => mapProject(r, false)),
        skills: (skillRes.data ?? []).map(mapSkill),
        education: (eduRes.data ?? []).map(mapEducation),
        experience: (expRes.data ?? []).map(mapExperience),
        certifications: (certRes.data ?? []).map((r) => mapCertification(r, false)),
        socialLinks: (socialRes.data ?? []).map(mapSocialLink),
        settings,
        adminMode: false,
      });
    } catch (err) {
      console.error("Supabase getPublishedPortfolio fallback triggered:", err);
      return createFallbackPortfolioPayload();
    }
  }

  async getActivePublishedResumeFile(): Promise<{ record: ResumeRecord; buffer: Buffer } | null> {
    const db = this.svc();
    const { data: row } = await db
      .from("resumes")
      .select("*")
      .eq("is_active", true)
      .eq("status", "published")
      .maybeSingle();

    if (!row) return null;
    const record = mapResume(row);
    const { data: fileBlob, error } = await db.storage.from(RESUMES_BUCKET).download(record.storagePath);
    if (error || !fileBlob) return null;
    const buffer = Buffer.from(await fileBlob.arrayBuffer());
    return { record, buffer };
  }

  async getPublishedMediaFile(storagePath: string): Promise<{ buffer: Buffer; contentType: string } | null> {
    const published = await this.getPublishedPortfolio();
    if (!isPathReferencedInPayload(published, storagePath)) {
      return null;
    }
    return this.getAdminMediaFile(storagePath);
  }

  async getAdminMediaFile(storagePath: string): Promise<{ buffer: Buffer; contentType: string } | null> {
    const clean = storagePath.replace(/^\/+/, "");
    if (clean.includes("..")) return null;
    const { data, error } = await this.svc().storage.from(MEDIA_BUCKET).download(clean);
    if (error || !data) return null;
    return { buffer: Buffer.from(await data.arrayBuffer()), contentType: mimeForExt(clean) };
  }

  async submitContactMessage(input: {
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
    ipHash: string;
  }): Promise<ContactMessageRecord> {
    const { data, error } = await this.svc()
      .from("contact_messages")
      .insert({
        sender_name: input.senderName,
        sender_email: input.senderEmail,
        subject: input.subject,
        message: input.message,
        ip_hash: input.ipHash,
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to save contact message.");
    return {
      id: String(data.id),
      senderName: String(data.sender_name),
      senderEmail: String(data.sender_email),
      subject: String(data.subject),
      message: String(data.message),
      isRead: Boolean(data.is_read),
      createdAt: String(data.created_at),
    };
  }

  async getAdminOverview(): Promise<AdminOverviewData> {
    const db = this.svc();
    const [pCount, sCount, eduCount, expCount, certCount, unreadCount, resumes, settings, logs] = await Promise.all([
      db.from("projects").select("id", { count: "exact", head: true }),
      db.from("skills").select("id", { count: "exact", head: true }),
      db.from("education").select("id", { count: "exact", head: true }),
      db.from("experience").select("id", { count: "exact", head: true }),
      db.from("certifications").select("id", { count: "exact", head: true }),
      db.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
      this.listResumes(),
      this.getWebsiteSettings(),
      this.listActivityLogs(),
    ]);

    return {
      totalProjects: pCount.count ?? 0,
      totalSkills: sCount.count ?? 0,
      totalEducation: eduCount.count ?? 0,
      totalExperience: expCount.count ?? 0,
      totalCertifications: certCount.count ?? 0,
      unreadMessages: unreadCount.count ?? 0,
      activeResume: resumes.find((r) => r.isActive && r.status === "published") ?? null,
      draftResumeCount: resumes.filter((r) => r.status === "draft").length,
      settings,
      recentActivity: logs.slice(0, 12),
    };
  }

  async getDraftPortfolio(): Promise<PublishedPortfolioPayload> {
    const [profile, projects, skills, education, experience, certifications, socialLinks, settings, resumes] =
      await Promise.all([
        this.getDraftProfile(),
        this.listProjects(),
        this.listSkills(),
        this.listEducation(),
        this.listExperience(),
        this.listCertifications(),
        this.listSocialLinks(),
        this.getWebsiteSettings(),
        this.listResumes(),
      ]);

    const resumeForPreview =
      resumes.find((r) => r.status === "draft") ??
      resumes.find((r) => r.isActive && r.status === "published") ??
      null;

    return buildPortfolioPayload({
      publishVersion: settings.currentPublishVersion,
      publishedAt: settings.lastPublishedAt,
      profile,
      activeResume: resumeForPreview,
      projects,
      skills,
      education,
      experience,
      certifications,
      socialLinks: socialLinks.filter((s) => s.isVisible),
      settings,
      adminMode: true,
    });
  }

  async publishAllChanges(actor: AdminUser, summary?: string): Promise<WebsiteSettings> {
    const db = this.svc();
    const now = new Date().toISOString();
    const settings = await this.getWebsiteSettings();
    const nextVersion = settings.currentPublishVersion + 1;

    // Mark working records published
    await Promise.all([
      db.from("portfolio_profile").update({ status: "published" }).neq("status", "published"),
      db.from("projects").update({ status: "published" }).neq("status", "published"),
      db.from("skills").update({ status: "published" }).neq("status", "published"),
      db.from("education").update({ status: "published" }).neq("status", "published"),
      db.from("experience").update({ status: "published" }).neq("status", "published"),
      db.from("certifications").update({ status: "published" }).neq("status", "published"),
      db.from("social_links").update({ status: "published" }).neq("status", "published"),
    ]);

    const { data: updatedSettings } = await db
      .from("website_settings")
      .update({
        has_unpublished_changes: false,
        current_publish_version: nextVersion,
        last_published_at: now,
      })
      .eq("id", settings.id)
      .select("*")
      .single();

    const [profile, projects, skills, education, experience, certifications, socialLinks, resumes] = await Promise.all([
      this.getDraftProfile(),
      this.listProjects(),
      this.listSkills(),
      this.listEducation(),
      this.listExperience(),
      this.listCertifications(),
      this.listSocialLinks(),
      this.listResumes(),
    ]);

    const activeResume = resumes.find((r) => r.isActive && r.status === "published") ?? null;
    const finalSettings = updatedSettings ? mapSettings(updatedSettings) : settings;

    const publicPayload = buildPortfolioPayload({
      publishVersion: nextVersion,
      publishedAt: now,
      profile,
      activeResume,
      projects,
      skills,
      education,
      experience,
      certifications,
      socialLinks: socialLinks.filter((s) => s.isVisible),
      settings: finalSettings,
      adminMode: false,
    });

    await db.from("published_snapshots").insert({
      version_number: nextVersion,
      snapshot_json: publicPayload,
      active_resume_id: activeResume?.id ?? null,
      published_by: actor.email,
      summary: summary?.trim() || `Published portfolio v${nextVersion}`,
      published_at: now,
    });

    await db.from("activity_logs").insert({
      action: "PUBLISHED",
      entity_type: "SNAPSHOT",
      entity_id: String(nextVersion),
      description: summary?.trim() || `Published portfolio v${nextVersion}`,
      actor_email: actor.email,
    });

    return finalSettings;
  }

  async discardDraftChanges(actor: AdminUser): Promise<void> {
    const db = this.svc();
    const published = await this.getPublishedPortfolio();
    const settings = await this.getWebsiteSettings();

    // Restore profile
    const p = published.profile;
    await db
      .from("portfolio_profile")
      .update({
        full_name: p.fullName,
        role_title: p.roleTitle,
        hero_heading: p.heroHeading,
        hero_description: p.heroDescription,
        about_intro: p.aboutIntro,
        about_description: p.aboutDescription,
        career_objectives: p.careerObjectives,
        technical_interests: p.technicalInterests,
        development_journey: p.developmentJourney,
        education_summary: p.educationSummary,
        location: p.location,
        email: p.email,
        phone: p.phone,
        availability_status: p.availabilityStatus,
        is_available: p.isAvailable,
        profile_image_path: p.profileImagePath,
        status: "published",
      })
      .eq("id", p.id);

    await db.from("website_settings").update({ has_unpublished_changes: false }).eq("id", settings.id);
    await db.from("activity_logs").insert({
      action: "DRAFT_DISCARDED",
      entity_type: "SNAPSHOT",
      entity_id: String(published.publishVersion),
      description: `Reverted draft profile and settings to v${published.publishVersion}`,
      actor_email: actor.email,
    });
  }

  async getDraftProfile(): Promise<PortfolioProfile> {
    const { data } = await this.svc().from("portfolio_profile").select("*").limit(1).maybeSingle();
    if (!data) {
      return createInitialSeedState(new Date().toISOString()).profile;
    }
    return mapProfile(data, true);
  }

  async updateProfile(actor: AdminUser, data: Partial<PortfolioProfile>): Promise<PortfolioProfile> {
    const current = await this.getDraftProfile();
    const { data: updated, error } = await this.svc()
      .from("portfolio_profile")
      .update({
        full_name: data.fullName ?? current.fullName,
        role_title: data.roleTitle ?? current.roleTitle,
        hero_heading: data.heroHeading ?? current.heroHeading,
        hero_description: data.heroDescription ?? current.heroDescription,
        about_intro: data.aboutIntro ?? current.aboutIntro,
        about_description: data.aboutDescription ?? current.aboutDescription,
        career_objectives: data.careerObjectives ?? current.careerObjectives,
        technical_interests: data.technicalInterests ?? current.technicalInterests,
        development_journey: data.developmentJourney ?? current.developmentJourney,
        education_summary: data.educationSummary ?? current.educationSummary,
        location: data.location ?? current.location,
        email: data.email ?? current.email,
        phone: data.phone ?? current.phone,
        availability_status: data.availabilityStatus ?? current.availabilityStatus,
        is_available: data.isAvailable ?? current.isAvailable,
        status: "draft",
      })
      .eq("id", current.id)
      .select("*")
      .single();

    if (error || !updated) throw new Error(error?.message || "Failed to update profile.");
    await this.markDraftDirty(actor, "PROFILE_UPDATED", "PROFILE", current.id, "Updated profile details");
    return mapProfile(updated, true);
  }

  async uploadProfileImage(actor: AdminUser, buffer: Buffer, fileName: string, mimeType: string): Promise<PortfolioProfile> {
    const check = validateMediaBuffer(buffer, fileName, mimeType, false);
    if (!check.ok) throw new Error(check.error);

    const current = await this.getDraftProfile();
    const storagePath = `profile-${crypto.randomUUID()}${check.ext}`;
    const { error: upErr } = await this.svc().storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, buffer, { contentType: check.resolvedMime, upsert: false });
    if (upErr) throw new Error(upErr.message);

    const { data: updated, error } = await this.svc()
      .from("portfolio_profile")
      .update({ profile_image_path: storagePath, status: "draft" })
      .eq("id", current.id)
      .select("*")
      .single();
    if (error || !updated) throw new Error(error?.message || "Failed to save profile photo.");
    await this.markDraftDirty(actor, "PROFILE_IMAGE_UPDATED", "PROFILE", current.id, "Uploaded profile photo");
    return mapProfile(updated, true);
  }

  async removeProfileImage(actor: AdminUser): Promise<PortfolioProfile> {
    const current = await this.getDraftProfile();
    const { data: updated, error } = await this.svc()
      .from("portfolio_profile")
      .update({ profile_image_path: null, status: "draft" })
      .eq("id", current.id)
      .select("*")
      .single();
    if (error || !updated) throw new Error(error?.message || "Failed to remove profile photo.");
    await this.markDraftDirty(actor, "PROFILE_IMAGE_REMOVED", "PROFILE", current.id, "Removed profile photo");
    return mapProfile(updated, true);
  }

  async listResumes(): Promise<ResumeRecord[]> {
    const { data, error } = await this.svc()
      .from("resumes")
      .select("*")
      .order("version_number", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapResume);
  }

  async initResumeSignedUpload(
    _actor: AdminUser,
    fileName: string
  ): Promise<{ directUpload: boolean; signedUrl?: string; storagePath?: string }> {
    if (!fileName.toLowerCase().endsWith(".pdf")) {
      throw new Error("Only .pdf files are accepted for resumes.");
    }
    const db = this.svc();
    const existing = await this.listResumes();
    const nextVersion = existing.reduce((max, r) => Math.max(max, r.versionNumber), 0) + 1;
    const storagePath = `resume-v${nextVersion}-${crypto.randomUUID()}.pdf`;
    const { data, error } = await db.storage.from(RESUMES_BUCKET).createSignedUploadUrl(storagePath);
    if (error || !data?.signedUrl) {
      throw new Error(error?.message || "Failed to create signed upload URL.");
    }
    return { directUpload: true, signedUrl: data.signedUrl, storagePath };
  }

  async completeResumeSignedUpload(
    actor: AdminUser,
    input: { storagePath: string; fileName: string; notes?: string }
  ): Promise<ResumeRecord> {
    const cleanPath = input.storagePath.replace(/^\/+/, "");
    if (!cleanPath || cleanPath.includes("..") || !cleanPath.endsWith(".pdf")) {
      throw new Error("Invalid resume storage path.");
    }
    const db = this.svc();
    const { data: blob, error: dlErr } = await db.storage.from(RESUMES_BUCKET).download(cleanPath);
    if (dlErr || !blob) {
      throw new Error("Uploaded resume object could not be verified in storage.");
    }
    const buffer = Buffer.from(await blob.arrayBuffer());
    const check = validatePdfBuffer(buffer, input.fileName, "application/pdf");
    if (!check.ok) {
      await db.storage.from(RESUMES_BUCKET).remove([cleanPath]);
      throw new Error(check.error);
    }

    const existing = await this.listResumes();
    const nextVersion = existing.reduce((max, r) => Math.max(max, r.versionNumber), 0) + 1;
    const { data, error } = await db
      .from("resumes")
      .insert({
        version_number: nextVersion,
        file_name: sanitizeFilename(input.fileName),
        storage_path: cleanPath,
        file_size_bytes: buffer.length,
        mime_type: "application/pdf",
        sha256_checksum: sha256Buffer(buffer),
        notes: input.notes?.trim() || null,
        is_active: false,
        status: "draft",
        uploaded_by: actor.id,
      })
      .select("*")
      .single();

    if (error || !data) {
      await db.storage.from(RESUMES_BUCKET).remove([cleanPath]);
      throw new Error(error?.message || "Failed to register uploaded resume.");
    }
    await db.from("activity_logs").insert({
      action: "RESUME_UPLOADED",
      entity_type: "RESUME",
      entity_id: String(data.id),
      description: `Uploaded draft resume v${nextVersion} (${data.file_name})`,
      actor_email: actor.email,
    });
    return mapResume(data);
  }

  async uploadDraftResume(actor: AdminUser, buffer: Buffer, fileName: string, notes?: string): Promise<ResumeRecord> {
    const check = validatePdfBuffer(buffer, fileName, "application/pdf");
    if (!check.ok) throw new Error(check.error);

    const db = this.svc();
    const existing = await this.listResumes();
    const nextVersion = existing.reduce((max, r) => Math.max(max, r.versionNumber), 0) + 1;
    const storagePath = `resume-v${nextVersion}-${crypto.randomUUID()}.pdf`;

    const { error: upErr } = await db.storage
      .from(RESUMES_BUCKET)
      .upload(storagePath, buffer, { contentType: "application/pdf", upsert: false });
    if (upErr) throw new Error(upErr.message);

    const { data, error } = await db
      .from("resumes")
      .insert({
        version_number: nextVersion,
        file_name: sanitizeFilename(fileName),
        storage_path: storagePath,
        file_size_bytes: buffer.length,
        mime_type: "application/pdf",
        sha256_checksum: sha256Buffer(buffer),
        notes: notes?.trim() || null,
        is_active: false,
        status: "draft",
        uploaded_by: actor.id,
      })
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to save resume record.");
    await db.from("activity_logs").insert({
      action: "RESUME_UPLOADED",
      entity_type: "RESUME",
      entity_id: String(data.id),
      description: `Uploaded draft resume v${nextVersion} (${data.file_name})`,
      actor_email: actor.email,
    });
    return mapResume(data);
  }

  async publishResume(actor: AdminUser, id: string): Promise<ResumeRecord> {
    const db = this.svc();
    const now = new Date().toISOString();

    await db.from("resumes").update({ is_active: false, status: "archived" }).eq("is_active", true);

    const { data, error } = await db
      .from("resumes")
      .update({ is_active: true, status: "published", published_at: now })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Resume not found.");

    const record = mapResume(data);
    const currentPub = await this.getPublishedPortfolio();
    const settings = await this.getWebsiteSettings();
    const nextVersion = settings.currentPublishVersion + 1;

    const updatedPayload: PublishedPortfolioPayload = {
      ...currentPub,
      publishVersion: nextVersion,
      publishedAt: now,
      activeResume: {
        id: record.id,
        versionNumber: record.versionNumber,
        fileName: record.fileName,
        fileSizeBytes: record.fileSizeBytes,
        uploadedAt: record.createdAt,
        publishedAt: now,
        downloadUrl: "/api/resume/download",
        viewUrl: "/api/resume/view",
      },
    };

    await db.from("website_settings").update({ current_publish_version: nextVersion, last_published_at: now }).eq("id", settings.id);
    await db.from("published_snapshots").insert({
      version_number: nextVersion,
      snapshot_json: updatedPayload,
      active_resume_id: record.id,
      published_by: actor.email,
      summary: `Published resume v${record.versionNumber}`,
      published_at: now,
    });
    await db.from("activity_logs").insert({
      action: "RESUME_PUBLISHED",
      entity_type: "RESUME",
      entity_id: record.id,
      description: `Published resume v${record.versionNumber} (${record.fileName})`,
      actor_email: actor.email,
    });

    return record;
  }

  async archiveResume(actor: AdminUser, id: string): Promise<ResumeRecord> {
    const db = this.svc();
    const { data: current } = await db.from("resumes").select("*").eq("id", id).maybeSingle();
    if (!current) throw new Error("Resume not found.");
    if (current.is_active && current.status === "published") {
      throw new Error("Cannot archive the currently active resume. Publish another resume first.");
    }
    const { data, error } = await db
      .from("resumes")
      .update({ status: "archived", is_active: false })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to archive resume.");
    await db.from("activity_logs").insert({
      action: "RESUME_ARCHIVED",
      entity_type: "RESUME",
      entity_id: id,
      description: `Archived resume v${data.version_number}`,
      actor_email: actor.email,
    });
    return mapResume(data);
  }

  async deleteResume(actor: AdminUser, id: string): Promise<void> {
    const db = this.svc();
    const { data: target } = await db.from("resumes").select("*").eq("id", id).maybeSingle();
    if (!target) throw new Error("Resume not found.");
    if (target.is_active && target.status === "published") {
      throw new Error("Cannot delete the currently active public resume. Publish a replacement first.");
    }
    await db.storage.from(RESUMES_BUCKET).remove([String(target.storage_path)]);
    await db.from("resumes").delete().eq("id", id);
    await db.from("activity_logs").insert({
      action: "RESUME_DELETED",
      entity_type: "RESUME",
      entity_id: id,
      description: `Deleted resume v${target.version_number}`,
      actor_email: actor.email,
    });
  }

  async getAdminResumeFile(id: string): Promise<{ record: ResumeRecord; buffer: Buffer } | null> {
    const db = this.svc();
    const { data: row } = await db.from("resumes").select("*").eq("id", id).maybeSingle();
    if (!row) return null;
    const record = mapResume(row);
    const { data: fileBlob, error } = await db.storage.from(RESUMES_BUCKET).download(record.storagePath);
    if (error || !fileBlob) return null;
    return { record, buffer: Buffer.from(await fileBlob.arrayBuffer()) };
  }

  async listProjects(): Promise<ProjectRecord[]> {
    const { data, error } = await this.svc()
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => mapProject(r, true));
  }

  async createProject(
    actor: AdminUser,
    input: Omit<ProjectRecord, "id" | "slug" | "imagePath" | "imageUrl" | "status" | "createdAt" | "updatedAt">
  ): Promise<ProjectRecord> {
    const slug = `${slugify(input.title)}-${crypto.randomUUID().slice(0, 6)}`;
    const { data, error } = await this.svc()
      .from("projects")
      .insert({
        title: input.title,
        slug,
        summary: input.summary,
        description: input.description,
        technologies: input.technologies,
        github_url: input.githubUrl || null,
        live_demo_url: input.liveDemoUrl || null,
        project_date: input.projectDate ?? "",
        project_status: input.projectStatus,
        featured: input.featured,
        display_order: input.displayOrder,
        status: "draft",
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to create project.");
    await this.markDraftDirty(actor, "PROJECT_CREATED", "PROJECT", String(data.id), `Added project: ${input.title}`);
    return mapProject(data, true);
  }

  async updateProject(actor: AdminUser, id: string, input: Partial<ProjectRecord>): Promise<ProjectRecord> {
    const { data, error } = await this.svc()
      .from("projects")
      .update({
        ...(input.title !== undefined && { title: input.title }),
        ...(input.summary !== undefined && { summary: input.summary }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.technologies !== undefined && { technologies: input.technologies }),
        ...(input.githubUrl !== undefined && { github_url: input.githubUrl || null }),
        ...(input.liveDemoUrl !== undefined && { live_demo_url: input.liveDemoUrl || null }),
        ...(input.projectDate !== undefined && { project_date: input.projectDate }),
        ...(input.projectStatus !== undefined && { project_status: input.projectStatus }),
        ...(input.featured !== undefined && { featured: input.featured }),
        ...(input.displayOrder !== undefined && { display_order: input.displayOrder }),
        status: "draft",
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update project.");
    await this.markDraftDirty(actor, "PROJECT_UPDATED", "PROJECT", id, `Updated project: ${data.title}`);
    return mapProject(data, true);
  }

  async uploadProjectImage(actor: AdminUser, id: string, buffer: Buffer, fileName: string, mimeType: string): Promise<ProjectRecord> {
    const check = validateMediaBuffer(buffer, fileName, mimeType, false);
    if (!check.ok) throw new Error(check.error);

    const storagePath = `project-${crypto.randomUUID()}${check.ext}`;
    const { error: upErr } = await this.svc().storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, buffer, { contentType: check.resolvedMime, upsert: false });
    if (upErr) throw new Error(upErr.message);

    const { data, error } = await this.svc()
      .from("projects")
      .update({ image_path: storagePath, status: "draft" })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update project image.");
    await this.markDraftDirty(actor, "PROJECT_IMAGE_UPDATED", "PROJECT", id, `Uploaded screenshot for ${data.title}`);
    return mapProject(data, true);
  }

  async reorderProjects(actor: AdminUser, orderedIds: string[]): Promise<ProjectRecord[]> {
    const db = this.svc();
    await Promise.all(
      orderedIds.map((id, idx) =>
        db.from("projects").update({ display_order: idx + 1, status: "draft" }).eq("id", id)
      )
    );
    await this.markDraftDirty(actor, "PROJECTS_REORDERED", "PROJECT", null, "Reordered projects");
    return this.listProjects();
  }

  async deleteProject(actor: AdminUser, id: string): Promise<void> {
    const { error } = await this.svc().from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message);
    await this.markDraftDirty(actor, "PROJECT_DELETED", "PROJECT", id, "Deleted project");
  }

  async listSkills(): Promise<SkillRecord[]> {
    const { data, error } = await this.svc()
      .from("skills")
      .select("*")
      .order("category", { ascending: true })
      .order("display_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapSkill);
  }

  async createSkill(actor: AdminUser, input: { name: string; category: string; displayOrder: number }): Promise<SkillRecord> {
    const { data, error } = await this.svc()
      .from("skills")
      .insert({ name: input.name, category: input.category, display_order: input.displayOrder, status: "draft" })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to add skill.");
    await this.markDraftDirty(actor, "SKILL_CREATED", "SKILL", String(data.id), `Added skill: ${input.name}`);
    return mapSkill(data);
  }

  async updateSkill(actor: AdminUser, id: string, input: Partial<SkillRecord>): Promise<SkillRecord> {
    const { data, error } = await this.svc()
      .from("skills")
      .update({
        ...(input.name !== undefined && { name: input.name }),
        ...(input.category !== undefined && { category: input.category }),
        ...(input.displayOrder !== undefined && { display_order: input.displayOrder }),
        status: "draft",
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update skill.");
    await this.markDraftDirty(actor, "SKILL_UPDATED", "SKILL", id, `Updated skill: ${data.name}`);
    return mapSkill(data);
  }

  async deleteSkill(actor: AdminUser, id: string): Promise<void> {
    const { error } = await this.svc().from("skills").delete().eq("id", id);
    if (error) throw new Error(error.message);
    await this.markDraftDirty(actor, "SKILL_DELETED", "SKILL", id, "Removed skill");
  }

  async listEducation(): Promise<EducationRecord[]> {
    const { data, error } = await this.svc().from("education").select("*").order("display_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapEducation);
  }

  async createEducation(actor: AdminUser, input: Omit<EducationRecord, "id" | "status" | "createdAt" | "updatedAt">): Promise<EducationRecord> {
    const { data, error } = await this.svc()
      .from("education")
      .insert({
        institution: input.institution,
        degree: input.degree,
        field_of_study: input.fieldOfStudy,
        location: input.location,
        start_date: input.startDate,
        end_date: input.endDate,
        is_current: input.isCurrent,
        grade_or_score: input.gradeOrScore,
        description: input.description,
        display_order: input.displayOrder,
        status: "draft",
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to add education.");
    await this.markDraftDirty(actor, "EDUCATION_CREATED", "EDUCATION", String(data.id), `Added education: ${input.degree}`);
    return mapEducation(data);
  }

  async updateEducation(actor: AdminUser, id: string, input: Partial<EducationRecord>): Promise<EducationRecord> {
    const { data, error } = await this.svc()
      .from("education")
      .update({
        ...(input.institution !== undefined && { institution: input.institution }),
        ...(input.degree !== undefined && { degree: input.degree }),
        ...(input.fieldOfStudy !== undefined && { field_of_study: input.fieldOfStudy }),
        ...(input.location !== undefined && { location: input.location }),
        ...(input.startDate !== undefined && { start_date: input.startDate }),
        ...(input.endDate !== undefined && { end_date: input.endDate }),
        ...(input.isCurrent !== undefined && { is_current: input.isCurrent }),
        ...(input.gradeOrScore !== undefined && { grade_or_score: input.gradeOrScore }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.displayOrder !== undefined && { display_order: input.displayOrder }),
        status: "draft",
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update education.");
    await this.markDraftDirty(actor, "EDUCATION_UPDATED", "EDUCATION", id, `Updated education: ${data.degree}`);
    return mapEducation(data);
  }

  async deleteEducation(actor: AdminUser, id: string): Promise<void> {
    const { error } = await this.svc().from("education").delete().eq("id", id);
    if (error) throw new Error(error.message);
    await this.markDraftDirty(actor, "EDUCATION_DELETED", "EDUCATION", id, "Removed education record");
  }

  async listExperience(): Promise<ExperienceRecord[]> {
    const { data, error } = await this.svc().from("experience").select("*").order("display_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapExperience);
  }

  async createExperience(actor: AdminUser, input: Omit<ExperienceRecord, "id" | "status" | "createdAt" | "updatedAt">): Promise<ExperienceRecord> {
    const { data, error } = await this.svc()
      .from("experience")
      .insert({
        type: input.type,
        organization: input.organization,
        position: input.position,
        location: input.location,
        start_date: input.startDate,
        end_date: input.endDate,
        is_current: input.isCurrent,
        description: input.description,
        supporting_url: input.supportingUrl,
        display_order: input.displayOrder,
        status: "draft",
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to add experience.");
    await this.markDraftDirty(actor, "EXPERIENCE_CREATED", "EXPERIENCE", String(data.id), `Added experience: ${input.position}`);
    return mapExperience(data);
  }

  async updateExperience(actor: AdminUser, id: string, input: Partial<ExperienceRecord>): Promise<ExperienceRecord> {
    const { data, error } = await this.svc()
      .from("experience")
      .update({
        ...(input.type !== undefined && { type: input.type }),
        ...(input.organization !== undefined && { organization: input.organization }),
        ...(input.position !== undefined && { position: input.position }),
        ...(input.location !== undefined && { location: input.location }),
        ...(input.startDate !== undefined && { start_date: input.startDate }),
        ...(input.endDate !== undefined && { end_date: input.endDate }),
        ...(input.isCurrent !== undefined && { is_current: input.isCurrent }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.supportingUrl !== undefined && { supporting_url: input.supportingUrl }),
        ...(input.displayOrder !== undefined && { display_order: input.displayOrder }),
        status: "draft",
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update experience.");
    await this.markDraftDirty(actor, "EXPERIENCE_UPDATED", "EXPERIENCE", id, `Updated experience: ${data.position}`);
    return mapExperience(data);
  }

  async deleteExperience(actor: AdminUser, id: string): Promise<void> {
    const { error } = await this.svc().from("experience").delete().eq("id", id);
    if (error) throw new Error(error.message);
    await this.markDraftDirty(actor, "EXPERIENCE_DELETED", "EXPERIENCE", id, "Removed experience record");
  }

  async listCertifications(): Promise<CertificationRecord[]> {
    const { data, error } = await this.svc().from("certifications").select("*").order("display_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => mapCertification(r, true));
  }

  async createCertification(
    actor: AdminUser,
    input: Omit<CertificationRecord, "id" | "assetPath" | "assetUrl" | "status" | "createdAt" | "updatedAt">
  ): Promise<CertificationRecord> {
    const { data, error } = await this.svc()
      .from("certifications")
      .insert({
        title: input.title,
        issuer: input.issuer,
        issue_date: input.issueDate,
        expiry_date: input.expiryDate,
        credential_id: input.credentialId,
        credential_url: input.credentialUrl,
        description: input.description,
        display_order: input.displayOrder,
        status: "draft",
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to add certification.");
    await this.markDraftDirty(actor, "CERTIFICATION_CREATED", "CERTIFICATION", String(data.id), `Added certification: ${input.title}`);
    return mapCertification(data, true);
  }

  async updateCertification(actor: AdminUser, id: string, input: Partial<CertificationRecord>): Promise<CertificationRecord> {
    const { data, error } = await this.svc()
      .from("certifications")
      .update({
        ...(input.title !== undefined && { title: input.title }),
        ...(input.issuer !== undefined && { issuer: input.issuer }),
        ...(input.issueDate !== undefined && { issue_date: input.issueDate }),
        ...(input.expiryDate !== undefined && { expiry_date: input.expiryDate }),
        ...(input.credentialId !== undefined && { credential_id: input.credentialId }),
        ...(input.credentialUrl !== undefined && { credential_url: input.credentialUrl }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.displayOrder !== undefined && { display_order: input.displayOrder }),
        status: "draft",
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update certification.");
    await this.markDraftDirty(actor, "CERTIFICATION_UPDATED", "CERTIFICATION", id, `Updated certification: ${data.title}`);
    return mapCertification(data, true);
  }

  async uploadCertificationAsset(actor: AdminUser, id: string, buffer: Buffer, fileName: string, mimeType: string): Promise<CertificationRecord> {
    const check = validateMediaBuffer(buffer, fileName, mimeType, true);
    if (!check.ok) throw new Error(check.error);

    const storagePath = `cert-${crypto.randomUUID()}${check.ext}`;
    const { error: upErr } = await this.svc().storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, buffer, { contentType: check.resolvedMime, upsert: false });
    if (upErr) throw new Error(upErr.message);

    const { data, error } = await this.svc()
      .from("certifications")
      .update({ asset_path: storagePath, status: "draft" })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to save certification file.");
    await this.markDraftDirty(actor, "CERTIFICATION_ASSET_UPDATED", "CERTIFICATION", id, `Uploaded asset for ${data.title}`);
    return mapCertification(data, true);
  }

  async deleteCertification(actor: AdminUser, id: string): Promise<void> {
    const { error } = await this.svc().from("certifications").delete().eq("id", id);
    if (error) throw new Error(error.message);
    await this.markDraftDirty(actor, "CERTIFICATION_DELETED", "CERTIFICATION", id, "Removed certification");
  }

  async listSocialLinks(): Promise<SocialLinkRecord[]> {
    const { data, error } = await this.svc().from("social_links").select("*").order("display_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapSocialLink);
  }

  async createSocialLink(actor: AdminUser, input: Omit<SocialLinkRecord, "id" | "status" | "createdAt" | "updatedAt">): Promise<SocialLinkRecord> {
    const { data, error } = await this.svc()
      .from("social_links")
      .insert({
        platform: input.platform,
        label: input.label,
        url: input.url,
        icon_key: input.iconKey,
        display_order: input.displayOrder,
        is_visible: input.isVisible,
        status: "draft",
      })
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to add social link.");
    await this.markDraftDirty(actor, "SOCIAL_LINK_CREATED", "SOCIAL_LINK", String(data.id), `Added social link: ${input.platform}`);
    return mapSocialLink(data);
  }

  async updateSocialLink(actor: AdminUser, id: string, input: Partial<SocialLinkRecord>): Promise<SocialLinkRecord> {
    const { data, error } = await this.svc()
      .from("social_links")
      .update({
        ...(input.platform !== undefined && { platform: input.platform }),
        ...(input.label !== undefined && { label: input.label }),
        ...(input.url !== undefined && { url: input.url }),
        ...(input.iconKey !== undefined && { icon_key: input.iconKey }),
        ...(input.displayOrder !== undefined && { display_order: input.displayOrder }),
        ...(input.isVisible !== undefined && { is_visible: input.isVisible }),
        status: "draft",
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update social link.");
    await this.markDraftDirty(actor, "SOCIAL_LINK_UPDATED", "SOCIAL_LINK", id, `Updated social link: ${data.platform}`);
    return mapSocialLink(data);
  }

  async deleteSocialLink(actor: AdminUser, id: string): Promise<void> {
    const { error } = await this.svc().from("social_links").delete().eq("id", id);
    if (error) throw new Error(error.message);
    await this.markDraftDirty(actor, "SOCIAL_LINK_DELETED", "SOCIAL_LINK", id, "Removed social link");
  }

  async listContactMessages(): Promise<ContactMessageRecord[]> {
    const { data, error } = await this.svc()
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({
      id: String(r.id),
      senderName: String(r.sender_name),
      senderEmail: String(r.sender_email),
      subject: String(r.subject),
      message: String(r.message),
      isRead: Boolean(r.is_read),
      createdAt: String(r.created_at),
    }));
  }

  async markMessageRead(_actor: AdminUser, id: string, isRead: boolean): Promise<ContactMessageRecord> {
    const { data, error } = await this.svc()
      .from("contact_messages")
      .update({ is_read: isRead })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Message not found.");
    return {
      id: String(data.id),
      senderName: String(data.sender_name),
      senderEmail: String(data.sender_email),
      subject: String(data.subject),
      message: String(data.message),
      isRead: Boolean(data.is_read),
      createdAt: String(data.created_at),
    };
  }

  async deleteContactMessage(_actor: AdminUser, id: string): Promise<void> {
    const { error } = await this.svc().from("contact_messages").delete().eq("id", id);
    if (error) throw new Error(error.message);
  }

  async getWebsiteSettings(): Promise<WebsiteSettings> {
    const { data } = await this.svc().from("website_settings").select("*").limit(1).maybeSingle();
    if (!data) {
      return createInitialSeedState(new Date().toISOString()).settings;
    }
    return mapSettings(data);
  }

  async updateWebsiteSettings(actor: AdminUser, input: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const current = await this.getWebsiteSettings();
    const { data, error } = await this.svc()
      .from("website_settings")
      .update({
        ...(input.siteTitle !== undefined && { site_title: input.siteTitle }),
        ...(input.siteDescription !== undefined && { site_description: input.siteDescription }),
        ...(input.githubUsername !== undefined && { github_username: input.githubUsername }),
        ...(input.showGithubSection !== undefined && { show_github_section: input.showGithubSection }),
        ...(input.showAvailabilityBadge !== undefined && { show_availability_badge: input.showAvailabilityBadge }),
        ...(input.defaultTheme !== undefined && { default_theme: input.defaultTheme }),
      })
      .eq("id", current.id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update website settings.");
    await this.markDraftDirty(actor, "SETTINGS_UPDATED", "SETTINGS", current.id, "Updated website settings");
    return mapSettings(data);
  }

  async listActivityLogs(): Promise<ActivityLogRecord[]> {
    const { data, error } = await this.svc()
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({
      id: String(r.id),
      action: String(r.action),
      entityType: String(r.entity_type),
      entityId: (r.entity_id as string | null) ?? null,
      description: String(r.description),
      actorEmail: String(r.actor_email),
      createdAt: String(r.created_at),
    }));
  }
}
