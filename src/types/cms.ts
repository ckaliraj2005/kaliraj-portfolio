export type PublishStatus = "draft" | "published";
export type ResumeStatus = "draft" | "published" | "archived";
export type ProjectStatus = "Completed" | "In Progress" | "Production" | "Archived";
export type ExperienceType = "internship" | "full_time" | "part_time" | "freelance" | "training";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: "admin";
  isActive: boolean;
  createdAt: string;
}

export interface PortfolioProfile {
  id: string;
  fullName: string;
  roleTitle: string;
  heroHeading: string;
  heroDescription: string;
  aboutIntro: string;
  aboutDescription: string;
  careerObjectives: string;
  technicalInterests: string;
  developmentJourney: string;
  educationSummary: string;
  location: string;
  email: string;
  phone: string;
  availabilityStatus: string;
  isAvailable: boolean;
  profileImagePath: string | null;
  profileImageUrl: string | null;
  status: PublishStatus;
  updatedAt: string;
}

export interface ResumeRecord {
  id: string;
  versionNumber: number;
  fileName: string;
  storagePath: string;
  fileSizeBytes: number;
  mimeType: string;
  sha256Checksum: string;
  notes: string | null;
  isActive: boolean;
  status: ResumeStatus;
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface PublicResumeInfo {
  id: string;
  versionNumber: number;
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
  publishedAt: string | null;
  downloadUrl: string;
  viewUrl: string;
}

export interface ProjectRecord {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  technologies: string[];
  imagePath: string | null;
  imageUrl: string | null;
  githubUrl: string | null;
  liveDemoUrl: string | null;
  projectDate: string;
  projectStatus: ProjectStatus;
  featured: boolean;
  displayOrder: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SkillRecord {
  id: string;
  name: string;
  category: string;
  displayOrder: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface EducationRecord {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  gradeOrScore: string | null;
  description: string;
  displayOrder: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceRecord {
  id: string;
  type: ExperienceType;
  organization: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
  supportingUrl: string | null;
  displayOrder: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CertificationRecord {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate: string | null;
  credentialId: string | null;
  credentialUrl: string | null;
  assetPath: string | null;
  assetUrl: string | null;
  description: string;
  displayOrder: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SocialLinkRecord {
  id: string;
  platform: string;
  label: string;
  url: string;
  iconKey: string;
  displayOrder: number;
  isVisible: boolean;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessageRecord {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface WebsiteSettings {
  id: string;
  siteTitle: string;
  siteDescription: string;
  githubUsername: string;
  showGithubSection: boolean;
  showAvailabilityBadge: boolean;
  defaultTheme: "dark" | "light";
  hasUnpublishedChanges: boolean;
  currentPublishVersion: number;
  lastDraftUpdatedAt: string | null;
  lastPublishedAt: string | null;
  updatedAt: string;
}

export interface ActivityLogRecord {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  description: string;
  actorEmail: string;
  createdAt: string;
}

export interface PublishedPortfolioPayload {
  publishVersion: number;
  publishedAt: string | null;
  profile: PortfolioProfile;
  activeResume: PublicResumeInfo | null;
  projects: ProjectRecord[];
  skills: SkillRecord[];
  education: EducationRecord[];
  experience: ExperienceRecord[];
  certifications: CertificationRecord[];
  socialLinks: SocialLinkRecord[];
  settings: WebsiteSettings;
}

export interface AdminOverviewData {
  totalProjects: number;
  totalSkills: number;
  totalEducation: number;
  totalExperience: number;
  totalCertifications: number;
  unreadMessages: number;
  activeResume: ResumeRecord | null;
  draftResumeCount: number;
  settings: WebsiteSettings;
  recentActivity: ActivityLogRecord[];
}
