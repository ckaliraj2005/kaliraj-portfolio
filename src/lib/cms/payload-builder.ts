import type {
  CertificationRecord,
  EducationRecord,
  ExperienceRecord,
  PortfolioProfile,
  ProjectRecord,
  PublicResumeInfo,
  PublishedPortfolioPayload,
  ResumeRecord,
  SkillRecord,
  SocialLinkRecord,
  WebsiteSettings,
} from "@/types/cms";

export function mediaUrlFor(storagePath: string | null | undefined, adminMode: boolean): string | null {
  if (!storagePath) return null;
  if (storagePath.startsWith("/images/")) {
    return storagePath;
  }
  const clean = storagePath.replace(/^\/+/, "");
  return adminMode ? `/api/admin/media/${clean}` : `/api/media/${clean}`;
}

export function toPublicResumeInfo(resume: ResumeRecord | null | undefined): PublicResumeInfo | null {
  if (!resume) return null;
  return {
    id: resume.id,
    versionNumber: resume.versionNumber,
    fileName: resume.fileName,
    fileSizeBytes: resume.fileSizeBytes,
    uploadedAt: resume.createdAt,
    publishedAt: resume.publishedAt,
    downloadUrl: "/api/resume/download",
    viewUrl: "/api/resume/view",
  };
}

export function attachMediaUrls(
  input: {
    profile: PortfolioProfile;
    projects: ProjectRecord[];
    certifications: CertificationRecord[];
  },
  adminMode: boolean
) {
  return {
    profile: {
      ...input.profile,
      profileImageUrl: mediaUrlFor(input.profile.profileImagePath, adminMode),
    },
    projects: [...input.projects]
      .sort((a, b) => a.displayOrder - b.displayOrder || a.createdAt.localeCompare(b.createdAt))
      .map((p) => ({
        ...p,
        imageUrl: mediaUrlFor(p.imagePath, adminMode),
      })),
    certifications: [...input.certifications]
      .sort((a, b) => a.displayOrder - b.displayOrder || a.createdAt.localeCompare(b.createdAt))
      .map((c) => ({
        ...c,
        assetUrl: mediaUrlFor(c.assetPath, adminMode),
      })),
  };
}

export function buildPortfolioPayload(params: {
  publishVersion: number;
  publishedAt: string | null;
  profile: PortfolioProfile;
  activeResume: ResumeRecord | null;
  projects: ProjectRecord[];
  skills: SkillRecord[];
  education: EducationRecord[];
  experience: ExperienceRecord[];
  certifications: CertificationRecord[];
  socialLinks: SocialLinkRecord[];
  settings: WebsiteSettings;
  adminMode: boolean;
}): PublishedPortfolioPayload {
  const withMedia = attachMediaUrls(
    {
      profile: params.profile,
      projects: params.projects,
      certifications: params.certifications,
    },
    params.adminMode
  );

  return {
    publishVersion: params.publishVersion,
    publishedAt: params.publishedAt,
    profile: withMedia.profile,
    activeResume: params.activeResume
      ? {
          ...toPublicResumeInfo(params.activeResume)!,
          downloadUrl: params.adminMode
            ? `/api/admin/resumes/${params.activeResume.id}/file?mode=download`
            : "/api/resume/download",
          viewUrl: params.adminMode
            ? `/api/admin/resumes/${params.activeResume.id}/file?mode=preview`
            : "/api/resume/view",
        }
      : null,
    projects: withMedia.projects,
    skills: [...params.skills].sort(
      (a, b) => a.category.localeCompare(b.category) || a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
    ),
    education: [...params.education].sort((a, b) => a.displayOrder - b.displayOrder),
    experience: [...params.experience].sort((a, b) => a.displayOrder - b.displayOrder),
    certifications: withMedia.certifications,
    socialLinks: [...params.socialLinks].sort((a, b) => a.displayOrder - b.displayOrder),
    settings: params.settings,
  };
}

export function isPathReferencedInPayload(payload: PublishedPortfolioPayload, storagePath: string): boolean {
  const clean = storagePath.replace(/^\/+/, "");
  if (payload.profile.profileImagePath === clean) return true;
  if (payload.projects.some((p) => p.imagePath === clean)) return true;
  if (payload.certifications.some((c) => c.assetPath === clean)) return true;
  return false;
}
