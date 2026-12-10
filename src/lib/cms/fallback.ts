import { buildPortfolioPayload } from "./payload-builder";
import { createInitialSeedState } from "./seed-data";
import type { PublishedPortfolioPayload } from "@/types/cms";

/** Builds a clean read-only fallback portfolio payload from seed data if storage/DB is not ready yet. */
export function createFallbackPortfolioPayload(): PublishedPortfolioPayload {
  const now = new Date().toISOString();
  const seed = createInitialSeedState(now);
  return buildPortfolioPayload({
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
}
