-- ============================================================================
-- Initial Seed Data for C. Kaliraj Portfolio CMS
-- Run AFTER supabase/schema.sql in Supabase SQL Editor
-- ============================================================================

-- 1. Portfolio Profile
insert into public.portfolio_profile (
  full_name, role_title, hero_heading, hero_description,
  about_intro, about_description, career_objectives, technical_interests,
  development_journey, education_summary, location, email, phone,
  availability_status, is_available, status
)
select
  'Kaliraj C.',
  'Java / Full-Stack Developer',
  'Building Digital Experiences That Matter.',
  'I''m Kaliraj, an MCA student (2027) and Full-Stack Developer skilled in Java, JavaScript, React.js, Node.js, and SQL, focused on scalable billing, booking, and web applications.',
  'MCA student (2027) and fresher skilled in Java, JavaScript, React.js, Node.js, and SQL.',
  'Built multiple full-stack web and mobile applications, with hands-on experience in billing, booking, assessment, and e-commerce systems. Seeking an entry-level Java / Full-Stack Developer role.',
  'Seeking an entry-level Java Developer or Full-Stack Developer role where I can build reliable backend services, clean SQL schemas, and responsive web interfaces.',
  'Java & Backend Engineering, Full-Stack React/Next.js & Node.js Systems, Relational Database Indexing, Multi-Tenant Billing, and Software Testing.',
  'Beginning with C, C++, and Java foundations during my BCA at Sri Kaliswari College (Sivakasi) and interning in web hosting & deployment at GK Creation, I expanded into building end-to-end full-stack applications during my MCA at Karpagam Academy of Higher Education, Coimbatore.',
  'MCA (2027) · Karpagam Academy of Higher Education, Coimbatore',
  'Coimbatore, Tamil Nadu',
  'kaliraj412005@gmail.com',
  '+91 74189 53920',
  'Fresher · Open to Java & Full-Stack Developer Roles',
  true,
  'published'
where not exists (select 1 from public.portfolio_profile);

-- 2. Projects (7 verified projects with dates, screenshots, and real GitHub links)
insert into public.projects (title, slug, summary, description, technologies, image_path, github_url, live_demo_url, project_date, project_status, featured, display_order, status)
select * from (values
  (
    'Developer Portfolio & Admin CMS',
    'developer-portfolio-admin-cms',
    'Full-stack Next.js portfolio and centralized CMS with draft/publish workflow, PDF resume management, and Supabase RLS.',
    'Built a full-stack personal developer portfolio and secure Admin CMS featuring role-protected authentication, versioned PDF resume upload/preview/publishing, draft-vs-published isolation, and Supabase PostgreSQL + Storage integration.',
    array['Next.js', 'TypeScript', 'React.js', 'PostgreSQL', 'Tailwind CSS'],
    '/images/projects/portfolio-cms.jpg',
    'https://github.com/ckaliraj2005/kaliraj-portfolio',
    null,
    'Dec 2026',
    'Production',
    true,
    1,
    'published'
  ),
  (
    'Enterprise Billing & Invoicing System',
    'enterprise-billing-invoicing-system',
    'Multi-tenant billing platform with GST/VAT calculation, Stripe subscriptions, and auto-emailed PDF invoices.',
    'Multi-tenant billing with GST/VAT, Stripe subscriptions and auto-emailed PDF invoices. Cut bill rendering time by 40% via query indexing and implemented role-based access control.',
    array['React.js', 'Node.js', 'PostgreSQL', 'Stripe'],
    '/images/projects/enterprise-billing.jpg',
    null,
    null,
    'Aug–Sep 2026',
    'Completed',
    true,
    1,
    'published'
  ),
  (
    'Expense Tracker & Smart Budgeting App',
    'expense-tracker-smart-budgeting-app',
    'Cross-platform personal finance & budgeting app with dashboards, OCR receipt scanning, and offline-first sync.',
    'Cross-platform application featuring Chart.js dashboards, OCR receipt scanning, multi-account tracking, and offline-first sync secured with JWT authentication and biometric login.',
    array['React Native', 'Node.js', 'MongoDB', 'Flutter', 'SQLite'],
    '/images/projects/expense-tracker.jpg',
    'https://github.com/ckaliraj2005/Expense-Manager-App',
    null,
    'Sep–Oct 2026',
    'Completed',
    true,
    2,
    'published'
  ),
  (
    'Doctor Appointment System',
    'doctor-appointment-system',
    'Full-stack healthcare scheduling platform with double-booking prevention and role-based patient/doctor/admin portals.',
    'Slot-based booking with double-booking prevention and auto-generated schedules. Built role-based portals for patients, doctors, and admins with automated email/SMS confirmations.',
    array['React.js', 'Next.js', 'Java', 'Node.js', 'PostgreSQL'],
    '/images/projects/doctor-appointment.jpg',
    'https://github.com/ckaliraj2005/Doctor-Appointment',
    null,
    'Aug–Oct 2026',
    'Completed',
    true,
    3,
    'published'
  ),
  (
    'Assessment Tool',
    'assessment-tool',
    'Online MCQ assessment & timed mock examination platform with instant scoring and student leaderboards.',
    'Online MCQ assessments with instant results, topic-wise mock exams, detailed performance analytics, and dynamic leaderboards using a responsive React.js UI and REST API integration.',
    array['React.js', 'TypeScript', 'JSON Server', 'Tailwind CSS'],
    '/images/projects/assessment-tool.jpg',
    'https://github.com/ckaliraj2005/Assessment-tool',
    null,
    'Jan–May 2026',
    'Completed',
    true,
    4,
    'published'
  ),
  (
    'StockPilot — Smart Inventory & Order Management',
    'stockpilot-smart-inventory',
    'Multi-warehouse inventory platform with atomic stock reservations, idempotent orders, and live analytics.',
    'Production-shaped inventory platform supporting multi-warehouse stock levels, atomic reservations, two-phase stock transfers, refund workflows, RBAC, and live Recharts analytics.',
    array['React.js', 'TypeScript', 'Node.js', 'PostgreSQL'],
    '/images/projects/stockpilot.jpg',
    'https://github.com/ckaliraj2005/stockpilot',
    null,
    '2026',
    'Completed',
    true,
    5,
    'published'
  ),
  (
    'Cracker Shop Billing Software',
    'cracker-shop-billing-software',
    'Full-stack desktop wholesale billing, stock management, and profit/loss reporting app with UPI support.',
    'Invoice generation, stock management, and purchase management for a wholesale shop. Includes sales tracking, profit/loss financial reports, and UPI payment support.',
    array['JavaScript', 'Electron', 'HTML', 'CSS', 'SQLite'],
    '/images/projects/cracker-billing.jpg',
    'https://github.com/ckaliraj2005/Billing-software-mac-os',
    null,
    'Jan–Jul 2024',
    'Completed',
    false,
    6,
    'published'
  )
) as v(title, slug, summary, description, technologies, image_path, github_url, live_demo_url, project_date, project_status, featured, display_order, status)
where not exists (select 1 from public.projects);

-- 3. Skills across all 6 requested categories
insert into public.skills (name, category, display_order, status)
select * from (values
  ('Java', 'Programming Languages', 1, 'published'),
  ('JavaScript', 'Programming Languages', 2, 'published'),
  ('TypeScript', 'Programming Languages', 3, 'published'),
  ('SQL', 'Programming Languages', 4, 'published'),
  ('PHP', 'Programming Languages', 5, 'published'),
  ('C', 'Programming Languages', 6, 'published'),
  ('C++', 'Programming Languages', 7, 'published'),
  ('React.js', 'Frontend Development', 8, 'published'),
  ('Next.js', 'Frontend Development', 9, 'published'),
  ('React Native', 'Frontend Development', 10, 'published'),
  ('HTML', 'Frontend Development', 11, 'published'),
  ('CSS', 'Frontend Development', 12, 'published'),
  ('Tailwind CSS', 'Frontend Development', 13, 'published'),
  ('Node.js', 'Backend Development', 14, 'published'),
  ('Express.js', 'Backend Development', 15, 'published'),
  ('PHP', 'Backend Development', 16, 'published'),
  ('MySQL', 'Databases', 17, 'published'),
  ('PostgreSQL', 'Databases', 18, 'published'),
  ('MongoDB', 'Databases', 19, 'published'),
  ('SQLite', 'Databases', 20, 'published'),
  ('Git', 'Development Tools', 21, 'published'),
  ('GitHub', 'Development Tools', 22, 'published'),
  ('VS Code', 'Development Tools', 23, 'published'),
  ('Eclipse', 'Development Tools', 24, 'published'),
  ('Unit & Integration Testing', 'Software Testing', 25, 'published'),
  ('API & Functional Testing', 'Software Testing', 26, 'published')
) as v(name, category, display_order, status)
where not exists (select 1 from public.skills);

-- 4. Education (MCA, BCA, Class XII, Class X)
insert into public.education (institution, degree, field_of_study, location, start_date, end_date, is_current, grade_or_score, description, display_order, status)
select * from (values
  (
    'Karpagam Academy of Higher Education',
    'Master of Computer Applications (MCA)',
    'Computer Applications',
    'Coimbatore, Tamil Nadu',
    '2025',
    '2027',
    true,
    'CGPA: 8.12',
    'Pursuing MCA with focus on Java enterprise engineering, full-stack web applications, and relational database architecture.',
    1,
    'published'
  ),
  (
    'Sri Kaliswari College, Sivakasi',
    'Bachelor of Computer Applications (B.C.A.)',
    'Computer Applications',
    'Sivakasi, Tamil Nadu',
    '2022',
    '2025',
    false,
    'CGPA: 7.21',
    'Built strong fundamentals in C, C++, Java, web technologies, data structures, and relational SQL databases.',
    2,
    'published'
  ),
  (
    'T.N.P.M.M.N Higher Secondary School',
    'Class XII (Higher Secondary)',
    'Higher Secondary',
    'Tamil Nadu',
    '2021',
    '2022',
    false,
    'Percentage: 47%',
    'Completed Higher Secondary School Certificate.',
    3,
    'published'
  ),
  (
    'Nadar Higher Secondary School',
    'Class X (SSLC)',
    'Secondary Education',
    'Tamil Nadu',
    '2019',
    '2020',
    false,
    'Percentage: 50%',
    'Completed Secondary School Leaving Certificate.',
    4,
    'published'
  )
) as v(institution, degree, field_of_study, location, start_date, end_date, is_current, grade_or_score, description, display_order, status)
where not exists (select 1 from public.education);

-- 5. Experience (GK Creation Internship)
insert into public.experience (type, organization, position, location, start_date, end_date, is_current, description, display_order, status)
select * from (values
  (
    'internship',
    'GK Creation',
    'Hosting Services Intern',
    'Tamil Nadu, India',
    'Apr 2023',
    'May 2023',
    false,
    'Hands-on work in web hosting, domain management, and website deployment. Monitored servers and troubleshot issues to maintain performance, security, and uptime.',
    1,
    'published'
  )
) as v(type, organization, position, location, start_date, end_date, is_current, description, display_order, status)
where not exists (select 1 from public.experience);

-- 6. Certifications (Exact 4 from Resume)
insert into public.certifications (title, issuer, issue_date, description, display_order, status)
select * from (values
  ('Programming in C & C++', 'Technical Certification', '2023', 'Core procedural and object-oriented programming in C and C++.', 1, 'published'),
  ('Programming in Java', 'Technical Certification', '2024', 'Object-oriented design, Java collections, exception handling, and JDBC connectivity.', 2, 'published'),
  ('NGI Regional Hackathon', 'Hackathon Participation & Recognition', '2025', 'Collaborated in rapid full-stack prototyping at NGI Regional Hackathon.', 3, 'published'),
  ('Pitchathon', 'Innovation & Product Pitching Event', '2025', 'Presented technical architecture and product solution pitch at Pitchathon.', 4, 'published')
) as v(title, issuer, issue_date, description, display_order, status)
where not exists (select 1 from public.certifications);

-- 7. Social Links
insert into public.social_links (platform, label, url, icon_key, display_order, is_visible, status)
select * from (values
  ('GitHub', 'GitHub', 'https://github.com/ckaliraj2005', 'github', 1, true, 'published'),
  ('LinkedIn', 'LinkedIn', 'https://www.linkedin.com/in/kaliraj-c-130bb628a/', 'linkedin', 2, true, 'published'),
  ('Email', 'Email', 'mailto:kaliraj412005@gmail.com', 'mail', 3, true, 'published')
) as v(platform, label, url, icon_key, display_order, is_visible, status)
where not exists (select 1 from public.social_links);

-- 8. Website Settings
insert into public.website_settings (
  site_title, site_description, github_username, show_github_section,
  show_availability_badge, default_theme, has_unpublished_changes,
  current_publish_version, last_published_at
)
select
  'Kaliraj C. — Java & Full-Stack Developer',
  'Developer portfolio of C. Kaliraj — Java & Full-Stack Developer (MCA 2027, Karpagam Academy of Higher Education, Coimbatore).',
  'ckaliraj2005',
  true,
  true,
  'light',
  false,
  1,
  timezone('utc', now())
where not exists (select 1 from public.website_settings);
