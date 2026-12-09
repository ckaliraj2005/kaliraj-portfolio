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

export interface CmsDraftState {
  profile: PortfolioProfile;
  projects: ProjectRecord[];
  skills: SkillRecord[];
  education: EducationRecord[];
  experience: ExperienceRecord[];
  certifications: CertificationRecord[];
  socialLinks: SocialLinkRecord[];
  settings: WebsiteSettings;
  resumes: ResumeRecord[];
}

export interface CmsStore {
  modeName(): "supabase" | "local";

  // Auth & Setup
  hasAdminAccount(): Promise<boolean>;
  setupFirstAdmin(input: { fullName: string; email: string; password: string }): Promise<AdminUser>;
  getCurrentAdmin(): Promise<AdminUser | null>;
  loginAdmin(email: string, password: string): Promise<AdminUser>;
  logoutAdmin(): Promise<void>;

  // Public Read
  getPublishedPortfolio(): Promise<PublishedPortfolioPayload>;
  getActivePublishedResumeFile(): Promise<{ record: ResumeRecord; buffer: Buffer } | null>;
  getPublishedMediaFile(storagePath: string): Promise<{ buffer: Buffer; contentType: string } | null>;
  submitContactMessage(input: {
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
    ipHash: string;
  }): Promise<ContactMessageRecord>;

  // Admin Overview & Publishing
  getAdminOverview(): Promise<AdminOverviewData>;
  getDraftPortfolio(): Promise<PublishedPortfolioPayload>;
  publishAllChanges(actor: AdminUser, summary?: string): Promise<WebsiteSettings>;
  discardDraftChanges(actor: AdminUser): Promise<void>;

  // Profile
  getDraftProfile(): Promise<PortfolioProfile>;
  updateProfile(actor: AdminUser, data: Partial<PortfolioProfile>): Promise<PortfolioProfile>;
  uploadProfileImage(actor: AdminUser, buffer: Buffer, fileName: string, mimeType: string): Promise<PortfolioProfile>;
  removeProfileImage(actor: AdminUser): Promise<PortfolioProfile>;

  // Resumes
  listResumes(): Promise<ResumeRecord[]>;
  initResumeSignedUpload(
    actor: AdminUser,
    fileName: string
  ): Promise<{ directUpload: boolean; signedUrl?: string; storagePath?: string }>;
  completeResumeSignedUpload(
    actor: AdminUser,
    input: { storagePath: string; fileName: string; notes?: string }
  ): Promise<ResumeRecord>;
  uploadDraftResume(actor: AdminUser, buffer: Buffer, fileName: string, notes?: string): Promise<ResumeRecord>;
  publishResume(actor: AdminUser, id: string): Promise<ResumeRecord>;
  archiveResume(actor: AdminUser, id: string): Promise<ResumeRecord>;
  deleteResume(actor: AdminUser, id: string): Promise<void>;
  getAdminResumeFile(id: string): Promise<{ record: ResumeRecord; buffer: Buffer } | null>;

  // Projects
  listProjects(): Promise<ProjectRecord[]>;
  createProject(actor: AdminUser, input: Omit<ProjectRecord, "id" | "slug" | "imagePath" | "imageUrl" | "status" | "createdAt" | "updatedAt">): Promise<ProjectRecord>;
  updateProject(actor: AdminUser, id: string, input: Partial<ProjectRecord>): Promise<ProjectRecord>;
  uploadProjectImage(actor: AdminUser, id: string, buffer: Buffer, fileName: string, mimeType: string): Promise<ProjectRecord>;
  reorderProjects(actor: AdminUser, orderedIds: string[]): Promise<ProjectRecord[]>;
  deleteProject(actor: AdminUser, id: string): Promise<void>;

  // Skills
  listSkills(): Promise<SkillRecord[]>;
  createSkill(actor: AdminUser, input: { name: string; category: string; displayOrder: number }): Promise<SkillRecord>;
  updateSkill(actor: AdminUser, id: string, input: Partial<SkillRecord>): Promise<SkillRecord>;
  deleteSkill(actor: AdminUser, id: string): Promise<void>;

  // Education
  listEducation(): Promise<EducationRecord[]>;
  createEducation(actor: AdminUser, input: Omit<EducationRecord, "id" | "status" | "createdAt" | "updatedAt">): Promise<EducationRecord>;
  updateEducation(actor: AdminUser, id: string, input: Partial<EducationRecord>): Promise<EducationRecord>;
  deleteEducation(actor: AdminUser, id: string): Promise<void>;

  // Experience
  listExperience(): Promise<ExperienceRecord[]>;
  createExperience(actor: AdminUser, input: Omit<ExperienceRecord, "id" | "status" | "createdAt" | "updatedAt">): Promise<ExperienceRecord>;
  updateExperience(actor: AdminUser, id: string, input: Partial<ExperienceRecord>): Promise<ExperienceRecord>;
  deleteExperience(actor: AdminUser, id: string): Promise<void>;

  // Certifications
  listCertifications(): Promise<CertificationRecord[]>;
  createCertification(actor: AdminUser, input: Omit<CertificationRecord, "id" | "assetPath" | "assetUrl" | "status" | "createdAt" | "updatedAt">): Promise<CertificationRecord>;
  updateCertification(actor: AdminUser, id: string, input: Partial<CertificationRecord>): Promise<CertificationRecord>;
  uploadCertificationAsset(actor: AdminUser, id: string, buffer: Buffer, fileName: string, mimeType: string): Promise<CertificationRecord>;
  deleteCertification(actor: AdminUser, id: string): Promise<void>;

  // Social Links
  listSocialLinks(): Promise<SocialLinkRecord[]>;
  createSocialLink(actor: AdminUser, input: Omit<SocialLinkRecord, "id" | "status" | "createdAt" | "updatedAt">): Promise<SocialLinkRecord>;
  updateSocialLink(actor: AdminUser, id: string, input: Partial<SocialLinkRecord>): Promise<SocialLinkRecord>;
  deleteSocialLink(actor: AdminUser, id: string): Promise<void>;

  // Messages & Settings
  listContactMessages(): Promise<ContactMessageRecord[]>;
  markMessageRead(actor: AdminUser, id: string, isRead: boolean): Promise<ContactMessageRecord>;
  deleteContactMessage(actor: AdminUser, id: string): Promise<void>;
  getWebsiteSettings(): Promise<WebsiteSettings>;
  updateWebsiteSettings(actor: AdminUser, input: Partial<WebsiteSettings>): Promise<WebsiteSettings>;
  getAdminMediaFile(storagePath: string): Promise<{ buffer: Buffer; contentType: string } | null>;
  listActivityLogs(): Promise<ActivityLogRecord[]>;
}
