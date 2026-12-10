import { z } from "zod";

export const SKILL_CATEGORIES = [
  "Programming Languages",
  "Frontend Development",
  "Backend Development",
  "Databases",
  "Development Tools",
  "Software Testing",
] as const;

export const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const loginSchema = z.object({
  email: z.string().trim().min(2, "Please enter your username or email address.").max(180),
  password: z.string().min(1, "Password is required."),
});

export const setupAdminSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be under 128 characters."),
  setupToken: z.string().optional(),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required.").max(150),
  roleTitle: z.string().trim().min(1, "Role title is required.").max(180),
  heroHeading: z.string().trim().min(1, "Hero heading is required.").max(220),
  heroDescription: z.string().trim().min(1, "Hero description is required.").max(1000),
  aboutIntro: z.string().trim().max(2000).default(""),
  aboutDescription: z.string().trim().max(5000).default(""),
  careerObjectives: z.string().trim().max(2000).default(""),
  technicalInterests: z.string().trim().max(2000).default(""),
  developmentJourney: z.string().trim().max(3000).default(""),
  educationSummary: z.string().trim().max(300).default(""),
  location: z.string().trim().max(150).default(""),
  email: z.string().trim().email("Valid email required.").or(z.literal("")).default(""),
  phone: z.string().trim().max(60).default(""),
  availabilityStatus: z.string().trim().max(150).default(""),
  isAvailable: z.boolean().default(true),
});

function preprocessExternalUrl(val: unknown): unknown {
  if (val === null || val === undefined) return null;
  if (typeof val !== "string") return val;
  let trimmed = val.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("git@github.com:")) {
    trimmed = "https://github.com/" + trimmed.slice("git@github.com:".length);
  }
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = "https://" + trimmed;
  }
  if (/^https:\/\/github\.com\/[^/]+\/[^/]+\.git$/i.test(trimmed)) {
    trimmed = trimmed.slice(0, -4);
  }
  return trimmed;
}

const optionalExternalUrl = z.preprocess(
  preprocessExternalUrl,
  z.string().url("Must be a valid URL.").or(z.literal("")).nullable().optional()
);

export const projectSchema = z.object({
  title: z.string().trim().min(1, "Project title is required.").max(160),
  summary: z.string().trim().max(500).default(""),
  description: z.string().trim().max(8000).default(""),
  technologies: z.array(z.string().trim().min(1)).default([]),
  githubUrl: optionalExternalUrl,
  liveDemoUrl: optionalExternalUrl,
  projectDate: z.string().trim().max(60).default(""),
  projectStatus: z.enum(["Completed", "In Progress", "Production", "Archived"]).default("Completed"),
  featured: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required.").max(100),
  category: z.string().trim().min(1, "Category is required.").max(80),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

export const educationSchema = z.object({
  institution: z.string().trim().min(1, "Institution is required.").max(180),
  degree: z.string().trim().min(1, "Degree is required.").max(180),
  fieldOfStudy: z.string().trim().max(180).default(""),
  location: z.string().trim().max(150).default(""),
  startDate: z.string().trim().max(40).default(""),
  endDate: z.string().trim().max(40).nullable().optional(),
  isCurrent: z.boolean().default(false),
  gradeOrScore: z.string().trim().max(60).nullable().optional(),
  description: z.string().trim().max(4000).default(""),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

export const experienceSchema = z.object({
  type: z.enum(["internship", "full_time", "part_time", "freelance", "training"]).default("internship"),
  organization: z.string().trim().min(1, "Organization is required.").max(180),
  position: z.string().trim().min(1, "Position is required.").max(180),
  location: z.string().trim().max(150).default(""),
  startDate: z.string().trim().max(40).default(""),
  endDate: z.string().trim().max(40).nullable().optional(),
  isCurrent: z.boolean().default(false),
  description: z.string().trim().max(5000).default(""),
  supportingUrl: optionalExternalUrl,
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

export const certificationSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(180),
  issuer: z.string().trim().min(1, "Issuer is required.").max(180),
  issueDate: z.string().trim().max(40).default(""),
  expiryDate: z.string().trim().max(40).nullable().optional(),
  credentialId: z.string().trim().max(120).nullable().optional(),
  credentialUrl: optionalExternalUrl,
  description: z.string().trim().max(3000).default(""),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1, "Platform is required.").max(80),
  label: z.string().trim().min(1, "Label is required.").max(80),
  url: z.preprocess(
    (val) => {
      if (typeof val !== "string") return val;
      const trimmed = val.trim();
      if (!trimmed || /^mailto:/i.test(trimmed)) return trimmed;
      return preprocessExternalUrl(trimmed);
    },
    z
      .string()
      .trim()
      .min(1, "URL is required.")
      .refine((v) => v.startsWith("https://") || v.startsWith("http://") || v.startsWith("mailto:"), {
        message: "URL must start with https://, http://, or mailto:",
      })
  ),
  iconKey: z.string().trim().max(40).default("globe"),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean().default(true),
});

export const websiteSettingsSchema = z.object({
  siteTitle: z.string().trim().min(1).max(160),
  siteDescription: z.string().trim().min(1).max(400),
  githubUsername: z.string().trim().max(100),
  showGithubSection: z.boolean(),
  showAvailabilityBadge: z.boolean(),
  defaultTheme: z.enum(["dark", "light"]),
});

export const contactMessageSchema = z.object({
  senderName: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  senderEmail: z.string().trim().email("Please enter a valid email address.").max(180),
  subject: z.string().trim().min(2, "Subject is required.").max(180),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(4000),
  honeypot: z.string().max(0).optional(),
});

export function validatePdfBuffer(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  maxBytes = MAX_RESUME_SIZE_BYTES
): { ok: true } | { ok: false; error: string } {
  if (!buffer || buffer.length === 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }
  if (buffer.length > maxBytes) {
    return { ok: false, error: `Resume exceeds maximum allowed size of ${Math.round(maxBytes / (1024 * 1024))} MB.` };
  }
  if (!fileName.toLowerCase().endsWith(".pdf")) {
    return { ok: false, error: "Only .pdf files are accepted for resumes." };
  }
  if (mimeType && mimeType !== "application/pdf" && mimeType !== "application/octet-stream") {
    return { ok: false, error: "Invalid MIME type. Expected application/pdf." };
  }
  // Verify %PDF- magic bytes
  const isPdf =
    buffer.length >= 5 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d;

  if (!isPdf) {
    return { ok: false, error: "File signature is not a valid PDF document." };
  }
  return { ok: true };
}

export function validateMediaBuffer(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  allowPdf: boolean,
  maxBytes = MAX_IMAGE_SIZE_BYTES
): { ok: true; ext: string; resolvedMime: string } | { ok: false; error: string } {
  if (!buffer || buffer.length === 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }
  if (buffer.length > maxBytes) {
    return { ok: false, error: `File exceeds maximum allowed size of ${Math.round(maxBytes / (1024 * 1024))} MB.` };
  }
  const lower = fileName.toLowerCase();
  if (allowPdf && lower.endsWith(".pdf")) {
    const pdfCheck = validatePdfBuffer(buffer, fileName, mimeType, maxBytes);
    if (!pdfCheck.ok) return pdfCheck;
    return { ok: true, ext: ".pdf", resolvedMime: "application/pdf" };
  }

  const isPng = buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isJpg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";

  if (isPng && lower.endsWith(".png")) {
    return { ok: true, ext: ".png", resolvedMime: "image/png" };
  }
  if (isJpg && (lower.endsWith(".jpg") || lower.endsWith(".jpeg"))) {
    return { ok: true, ext: ".jpg", resolvedMime: "image/jpeg" };
  }
  if (isWebp && lower.endsWith(".webp")) {
    return { ok: true, ext: ".webp", resolvedMime: "image/webp" };
  }

  return { ok: false, error: allowPdf ? "Allowed formats: PNG, JPG, WEBP, or PDF." : "Allowed image formats: PNG, JPG, or WEBP." };
}
