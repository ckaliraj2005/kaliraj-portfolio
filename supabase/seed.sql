-- ============================================================================
-- Initial Seed Data for Kaliraj C. Portfolio CMS
-- Run AFTER supabase/schema.sql in Supabase SQL Editor
-- ============================================================================

-- 1. Portfolio Profile
insert into public.portfolio_profile (
  full_name, role_title, hero_heading, hero_description,
  about_intro, about_description, career_objectives, technical_interests,
  development_journey, education_summary, location, email,
  availability_status, is_available, status
)
select
  'Kaliraj C.',
  'Full-Stack Developer | Java Developer | Software Developer',
  'Building Digital Experiences That Matter.',
  'I''m Kaliraj, a Full-Stack Developer focused on building modern, scalable, and user-friendly web applications.',
  'MCA graduate and passionate software developer specializing in full-stack web engineering, Java backend systems, and relational database design.',
  'I enjoy building clean, reliable software from database schema to interactive UI. My focus spans Java, React, Next.js, Node.js, and SQL databases to solve practical real-world problems.',
  'Seeking a Full-Stack Developer, Java Developer, or Software Developer role where I can contribute to production web applications, scalable backend APIs, and thoughtful user experiences.',
  'Full-Stack Web Architecture, Java & Spring/Backend Engineering, Relational Database Optimization, Software Testing, and Modern React/Next.js Interfaces.',
  'From building foundational programs in C and C++ during BCA to architecting full-stack web applications and real-world management systems during MCA at Karpagam Academy of Higher Education, I continually refine my engineering craft through hands-on projects and internships.',
  'MCA – Karpagam Academy of Higher Education, Coimbatore',
  'Tamil Nadu, India',
  'kaliraj412005@gmail.com',
  'Available for Full-Time Roles & Internships',
  true,
  'published'
where not exists (select 1 from public.portfolio_profile);

-- 2. Projects (4 featured showcases requested)
insert into public.projects (title, slug, summary, description, technologies, github_url, live_demo_url, project_status, featured, display_order, status)
select * from (values
  (
    'Assessment Tool System',
    'assessment-tool-system',
    'Automated online assessment and test-evaluation platform with timed quizzes, role-based access, and instant scoring.',
    'Designed and developed a comprehensive web-based Assessment Tool System supporting question banks, timed candidate assessments, automated grading, and detailed performance analytics for educators and recruiters.',
    array['Java', 'Next.js', 'React.js', 'PostgreSQL', 'Tailwind CSS'],
    'https://github.com/kaliraj-c/assessment-tool-system',
    '',
    'Completed',
    true,
    1,
    'published'
  ),
  (
    'Doctor Appointment System',
    'doctor-appointment-system',
    'Healthcare scheduling platform connecting patients and doctors with slot management and consultation tracking.',
    'Built a responsive Doctor Appointment System featuring doctor availability scheduling, patient booking workflows, appointment status tracking, and clinic administration controls backed by relational SQL storage.',
    array['React.js', 'Node.js', 'Express.js', 'MySQL', 'CSS'],
    'https://github.com/kaliraj-c/doctor-appointment-system',
    '',
    'Completed',
    true,
    2,
    'published'
  ),
  (
    'Smart Budgeting Application',
    'smart-budgeting-application',
    'Personal finance and expense-tracking application with category budgets, monthly summaries, and spending insights.',
    'Created a Smart Budgeting Application enabling users to log daily transactions, configure category spending limits, monitor savings targets, and review clear monthly financial breakdowns.',
    array['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    'https://github.com/kaliraj-c/smart-budgeting-application',
    '',
    'Completed',
    true,
    3,
    'published'
  ),
  (
    'Smart Inventory Management',
    'smart-inventory-management',
    'Real-time stock tracking, supplier management, and low-inventory alert platform for retail and warehouse teams.',
    'Engineered a Smart Inventory Management solution supporting SKU catalog control, stock-in/stock-out audit logs, automated low-stock alerts, and printable inventory reporting.',
    array['Java', 'PHP', 'MySQL', 'JavaScript', 'HTML', 'CSS'],
    'https://github.com/kaliraj-c/smart-inventory-management',
    '',
    'Completed',
    true,
    4,
    'published'
  )
) as v(title, slug, summary, description, technologies, github_url, live_demo_url, project_status, featured, display_order, status)
where not exists (select 1 from public.projects);

-- 3. Skills across all 6 requested categories
insert into public.skills (name, category, display_order, status)
select * from (values
  ('Java', 'Programming Languages', 1, 'published'),
  ('JavaScript', 'Programming Languages', 2, 'published'),
  ('C', 'Programming Languages', 3, 'published'),
  ('C++', 'Programming Languages', 4, 'published'),
  ('HTML', 'Frontend Development', 5, 'published'),
  ('CSS', 'Frontend Development', 6, 'published'),
  ('React.js', 'Frontend Development', 7, 'published'),
  ('Next.js', 'Frontend Development', 8, 'published'),
  ('Node.js', 'Backend Development', 9, 'published'),
  ('Express.js', 'Backend Development', 10, 'published'),
  ('PHP', 'Backend Development', 11, 'published'),
  ('MySQL', 'Databases', 12, 'published'),
  ('PostgreSQL', 'Databases', 13, 'published'),
  ('MongoDB', 'Databases', 14, 'published'),
  ('SQLite', 'Databases', 15, 'published'),
  ('Git', 'Development Tools', 16, 'published'),
  ('GitHub', 'Development Tools', 17, 'published'),
  ('VS Code', 'Development Tools', 18, 'published'),
  ('Eclipse', 'Development Tools', 19, 'published'),
  ('Unit & Integration Testing', 'Software Testing', 20, 'published'),
  ('Manual & API Testing', 'Software Testing', 21, 'published')
) as v(name, category, display_order, status)
where not exists (select 1 from public.skills);

-- 4. Education (MCA & BCA)
insert into public.education (institution, degree, field_of_study, location, start_date, end_date, is_current, description, display_order, status)
select * from (values
  (
    'Karpagam Academy of Higher Education',
    'Master of Computer Applications (MCA)',
    'Computer Applications',
    'Coimbatore, Tamil Nadu, India',
    '2024',
    '2026',
    false,
    'Focused on enterprise Java development, full-stack web technologies, database management systems, and software engineering.',
    1,
    'published'
  ),
  (
    'Undergraduate College',
    'Bachelor of Computer Applications (BCA)',
    'Computer Applications',
    'Tamil Nadu, India',
    '2021',
    '2024',
    false,
    'Built strong foundations in C, C++, Java, web development, data structures, and relational databases.',
    2,
    'published'
  )
) as v(institution, degree, field_of_study, location, start_date, end_date, is_current, description, display_order, status)
where not exists (select 1 from public.education);

-- 5. Experience (Internship & Technical Training)
insert into public.experience (type, organization, position, location, start_date, end_date, is_current, description, display_order, status)
select * from (values
  (
    'internship',
    'Software Development Internship',
    'Full-Stack Developer Intern',
    'Tamil Nadu, India',
    '2025-01',
    '2025-05',
    false,
    'Collaborated on full-stack web modules using React.js, Next.js, Node.js, and SQL databases; implemented REST APIs, form validation, and UI components.',
    1,
    'published'
  ),
  (
    'training',
    'Java & Web Engineering Program',
    'Java Full-Stack Trainee',
    'Coimbatore, India',
    '2024-06',
    '2024-11',
    false,
    'Completed intensive hands-on training in Core Java, OOP, JDBC, database design with MySQL/PostgreSQL, and modern frontend development.',
    2,
    'published'
  )
) as v(type, organization, position, location, start_date, end_date, is_current, description, display_order, status)
where not exists (select 1 from public.experience);

-- 6. Certifications
insert into public.certifications (title, issuer, issue_date, description, display_order, status)
select * from (values
  (
    'Java Programming & Software Engineering',
    'Technical Certification Program',
    '2024',
    'Verified proficiency in Core Java, object-oriented design, exception handling, collections, and database connectivity.',
    1,
    'published'
  ),
  (
    'Full-Stack Web Development',
    'Developer Training Institute',
    '2025',
    'Covered HTML, CSS, JavaScript, React.js, Node.js, Express.js, and relational/NoSQL databases.',
    2,
    'published'
  )
) as v(title, issuer, issue_date, description, display_order, status)
where not exists (select 1 from public.certifications);

-- 7. Social Links
insert into public.social_links (platform, label, url, icon_key, display_order, is_visible, status)
select * from (values
  ('GitHub', 'GitHub', 'https://github.com/kaliraj-c', 'github', 1, true, 'published'),
  ('LinkedIn', 'LinkedIn', 'https://www.linkedin.com/in/kaliraj-c', 'linkedin', 2, true, 'published'),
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
  'Kaliraj C. — Full-Stack Developer & Java Developer',
  'Personal developer portfolio of Kaliraj C. — Full-Stack Developer, Java Developer, and Software Developer based in Tamil Nadu, India.',
  'kaliraj-c',
  true,
  true,
  'light',
  false,
  1,
  timezone('utc', now())
where not exists (select 1 from public.website_settings);
