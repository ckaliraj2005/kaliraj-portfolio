# Kaliraj C. — Developer Portfolio & Admin CMS

A production-ready personal developer portfolio and centralized Content Management System (CMS) built for **Kaliraj C.** (`Full-Stack Developer | Java Developer | Software Developer`) using **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lucide React**, and **Supabase** (PostgreSQL, Auth, Storage), designed for free-tier deployment on **GitHub + Vercel Hobby + Supabase Free Tier**.

---

## Key Features

### Public Portfolio (`/`)
- **Responsive Design System**: Dark/Light theme toggle, accessible keyboard navigation, reduced-motion support, loading skeletons, error boundary, and custom `404` page.
- **Hero & Availability**: Dynamic hero heading, role summary, availability badge, social links, and database-driven **Download Resume** CTA.
- **About Me & Education**: Highlights MCA at Karpagam Academy of Higher Education (Coimbatore), BCA background, career objectives, technical interests, and development journey.
- **Technical Skills**: Grouped across Programming Languages, Frontend Development, Backend Development, Databases, Development Tools, and Software Testing (without fake percentage bars).
- **Featured Projects**: Interactive filterable showcase (Assessment Tool System, Doctor Appointment System, Smart Budgeting Application, Smart Inventory Management) with screenshots, tech tags, status badges, GitHub links, and Live Demo links.
- **Experience & Certifications**: Internships, technical training, and verifiable certifications (including certificate image/PDF modal previews).
- **GitHub Activity Showcase**: Dynamic GitHub profile and public repository showcase.
- **Validated Contact Form**: Zod-validated, honeypot-protected, rate-limited recruiter contact form storing messages in PostgreSQL.

### Admin Dashboard (`/admin`)
Protected by server-side session verification and database role checks (`admin_profiles`), featuring 12 modules:
1. **Overview**: Portfolio stats, active resume version, draft/publish status, quick actions, recent activity log, and live draft preview iframe.
2. **Profile Management**: Edit personal details, hero copy, about sections, availability status, and upload/remove profile photo.
3. **Resume Management (Draft → Preview → Publish)**:
   - Upload `.pdf` resumes with client & server magic-byte (`%PDF-`) validation, size limits, and live upload progress bar.
   - Preview uploaded PDFs inline before publishing.
   - Click **Publish Resume** to promote the new PDF as the active public resume and automatically archive the previous version.
   - Download, archive, or delete non-active versions.
4. **Projects Management**: Full CRUD, screenshot upload, display order adjustment, search/status filtering, featured toggle.
5. **Skills Management**: Full CRUD across categories with search & filtering.
6. **Education Management**: Full CRUD for academic degrees and details.
7. **Experience Management**: Full CRUD for internships, full-time roles, and technical training.
8. **Certifications**: Full CRUD + certificate image/PDF upload.
9. **Social Links**: Manage GitHub, LinkedIn, Email, and external links with visibility toggles.
10. **Contact Messages**: Recruiter inbox with unread filtering, read/unread toggles, and deletion.
11. **Website Settings**: Configure SEO title/description, GitHub username, section visibility, and default theme.
12. **Logout**: Secure session termination.

### Draft & Publish Workflow
- All admin edits are saved to draft state and **never** appear on the public website until you click **Publish Changes** (or **Publish Resume** for resumes).
- Use **Preview Draft** (`/admin/preview`) to inspect unpublished changes safely.
- Use **Cancel Changes** to discard unpublished edits and revert to the live snapshot.
- Publishing triggers Next.js cache revalidation (`revalidatePath("/")`) so updates appear immediately without a GitHub commit or Vercel redeployment.

---

## Free-Tier Stack & Limits

| Service | Free Tier Usage & Limits |
| :--- | :--- |
| **GitHub** | Free public/private repository hosting for source code (`kaliraj-portfolio`). |
| **Vercel Hobby** | Free for personal/non-commercial sites; 100 GB Fast Data Transfer/month; 4.5 MB serverless request payload limit (resumes up to 10 MB bypass this in Supabase mode via direct signed storage upload; keep image uploads under 4 MB). |
| **Supabase Free Tier** | 500 MB PostgreSQL database, 1 GB File Storage, 50,000 MAUs; free-tier projects may pause after 7 days of zero database activity. |

---

## Local Development Setup

### 1. Clone & Install
```bash
git clone https://github.com/kaliraj-c/kaliraj-portfolio.git
cd kaliraj-portfolio
npm install
```

### 2. Run Locally (Zero-Config Dev Mode or With Supabase)
- **Zero-config local dev**: Without `.env.local` Supabase credentials, the app runs against an isolated local file store (`.local-cms/`, gitignored) so you can develop and test all CMS, resume upload, draft/publish, and portfolio features immediately.
- **With Supabase**: Copy `.env.example` to `.env.local` and fill in your Supabase URL, Anon Key, and Service Role Key.

```bash
npm run dev
```
Open `http://localhost:3000` for the public portfolio and `http://localhost:3000/admin` for the Admin CMS.

### 3. Initial Admin Setup (No Hardcoded Passwords)
1. Navigate to `/admin` (you will be redirected to `/admin/setup` when no admin exists yet).
2. Enter your name, email, and a strong password (8+ characters).
3. If `ADMIN_SETUP_TOKEN` is set in your environment variables, provide that token during setup.
4. Once created, `/admin/setup` automatically locks and all future access requires signing in at `/admin/login`.

---

## Supabase Production Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates all 11 core tables (`admin_profiles`, `portfolio_profile`, `resumes`, `projects`, `skills`, `education`, `experience`, `certifications`, `social_links`, `contact_messages`, `website_settings`) plus `published_snapshots` and `activity_logs`.
   - Enables Row Level Security (RLS) on every table and creates private `resumes` and `portfolio-media` storage buckets.
3. Run [`supabase/seed.sql`](./supabase/seed.sql) in the SQL Editor to populate Kaliraj C.'s initial portfolio profile, projects, skills, education, experience, certifications, social links, and settings.
4. Copy your Project URL, `anon` public key, and `service_role` secret key from **Project Settings -> API**.

---

## Deploying to Vercel (Free Tier)

1. Push the repository to GitHub (`kaliraj-portfolio`):
   ```bash
   git init
   git add .
   git commit -m "Initial Kaliraj C. portfolio and CMS"
   git branch -M main
   git remote add origin https://github.com/<your-username>/kaliraj-portfolio.git
   git push -u origin main
   ```
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Configure Environment Variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (Server-only — never prefix with `NEXT_PUBLIC_`)
   - `AUTH_SESSION_SECRET` (random 32+ character string)
   - `ADMIN_SETUP_TOKEN` (one-time token to protect `/admin/setup` on first deploy)
   - `NEXT_PUBLIC_SITE_URL` (e.g. `https://kaliraj-portfolio.vercel.app`)
4. Click **Deploy**.
5. Visit `https://<your-app>.vercel.app/admin/setup` to create your admin account, upload your PDF resume in **Resume Management**, preview it, and click **Publish Resume**.

---

## Verification Commands
```bash
npm run typecheck
npm run lint
npm test
npm run build
```
