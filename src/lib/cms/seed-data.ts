import type {
  CertificationRecord,
  EducationRecord,
  ExperienceRecord,
  PortfolioProfile,
  ProjectRecord,
  ResumeRecord,
  SkillRecord,
  SocialLinkRecord,
  WebsiteSettings,
} from "@/types/cms";
import { sha256Buffer } from "@/lib/security";

export function buildSampleResumePdfBuffer(): Buffer {
  const lines = [
    "C. KALIRAJ",
    "Fresher | Java / Full-Stack Developer",
    "+91 74189 53920 | kaliraj412005@gmail.com | Coimbatore, Tamil Nadu",
    "GitHub: github.com/ckaliraj2005 | LinkedIn: linkedin.com/in/kaliraj-c-130bb628a",
    "",
    "PROFESSIONAL SUMMARY",
    "MCA student (2027) and fresher skilled in Java, JavaScript, React.js, Node.js and SQL.",
    "Built multiple full-stack web and mobile applications with billing, booking, and e-commerce systems.",
    "",
    "TECHNICAL SKILLS",
    "Languages: Java, JavaScript, SQL, PHP, C, C++",
    "Frameworks: React.js, Next.js, React Native, Node.js, Express.js",
    "Databases & Tools: PostgreSQL, MySQL, MongoDB, SQLite, Git, GitHub, VS Code, Eclipse",
    "",
    "EDUCATION",
    "MCA, Karpagam Academy of Higher Education (CGPA: 8.12, 2027)",
    "B.C.A., Sri Kaliswari College, Sivakasi (CGPA: 7.21, 2025)",
    "",
    "PROJECTS",
    "1. Enterprise Billing & Invoicing System (Aug-Sep 2026)",
    "2. Expense Tracker & Smart Budgeting App (Sep-Oct 2026)",
    "3. Doctor Appointment System (Aug-Oct 2026)",
    "4. Assessment Tool (Jan-May 2026)",
    "5. StockPilot - Smart Inventory & Order Management (2026)",
    "6. Cracker Shop Billing Software (Jan-Jul 2024)",
  ];

  const ops = ["BT", "/F1 14 Tf", "50 750 Td"];
  lines.forEach((line, idx) => {
    const safe = line.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
    if (idx === 1) ops.push("/F1 10 Tf");
    if (idx > 0) ops.push("0 -18 Td");
    ops.push(`(${safe}) Tj`);
  });
  ops.push("ET");
  const stream = ops.join("\n");

  const parts: string[] = [];
  parts.push("%PDF-1.4\n");
  const o1 = parts.join("").length;
  parts.push("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n");
  const o2 = parts.join("").length;
  parts.push("2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n");
  const o3 = parts.join("").length;
  parts.push("3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n");
  const o4 = parts.join("").length;
  parts.push(`4 0 obj << /Length ${Buffer.byteLength(stream, "ascii")} >> stream\n${stream}\nendstream endobj\n`);
  const o5 = parts.join("").length;
  parts.push("5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n");
  const xref = parts.join("").length;
  parts.push("xref\n0 6\n0000000000 65535 f \n");
  for (const offset of [o1, o2, o3, o4, o5]) {
    parts.push(`${String(offset).padStart(10, "0")} 00000 n \n`);
  }
  parts.push(`trailer << /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return Buffer.from(parts.join(""), "ascii");
}

export function createInitialSeedState(nowIso: string) {
  const profile: PortfolioProfile = {
    id: "profile-1",
    fullName: "Kaliraj C.",
    roleTitle: "Java / Full-Stack Developer",
    heroHeading: "Building Digital Experiences That Matter.",
    heroDescription:
      "I'm Kaliraj, an MCA student (2027) and Full-Stack Developer skilled in Java, JavaScript, React.js, Node.js, and SQL, focused on scalable billing, booking, and web applications.",
    aboutIntro:
      "MCA student (2027) and fresher skilled in Java, JavaScript, React.js, Node.js, and SQL.",
    aboutDescription:
      "Built multiple full-stack web and mobile applications, with hands-on experience in billing, booking, assessment, and e-commerce systems. Seeking an entry-level Java / Full-Stack Developer role.",
    careerObjectives:
      "Seeking an entry-level Java Developer or Full-Stack Developer role where I can build reliable backend services, clean SQL schemas, and responsive web interfaces.",
    technicalInterests:
      "Java & Backend Engineering, Full-Stack React/Next.js & Node.js Systems, Relational Database Indexing, Multi-Tenant Billing, and Software Testing.",
    developmentJourney:
      "Beginning with C, C++, and Java foundations during my BCA at Sri Kaliswari College (Sivakasi) and interning in web hosting & deployment at GK Creation, I expanded into building end-to-end full-stack applications during my MCA at Karpagam Academy of Higher Education, Coimbatore.",
    educationSummary: "MCA (2027) · Karpagam Academy of Higher Education, Coimbatore",
    location: "Coimbatore, Tamil Nadu",
    email: "kaliraj412005@gmail.com",
    phone: "+91 74189 53920",
    availabilityStatus: "Fresher · Open to Java & Full-Stack Developer Roles",
    isAvailable: true,
    profileImagePath: null,
    profileImageUrl: null,
    status: "published",
    updatedAt: nowIso,
  };

  const projects: ProjectRecord[] = [
    {
      id: "proj-0",
      title: "Developer Portfolio & Admin CMS",
      slug: "developer-portfolio-admin-cms",
      summary:
        "Full-stack Next.js portfolio and centralized CMS with draft/publish workflow, PDF resume management, and Supabase RLS.",
      description:
        "Built a full-stack personal developer portfolio and secure Admin CMS featuring role-protected authentication, versioned PDF resume upload/preview/publishing, draft-vs-published isolation, and Supabase PostgreSQL + Storage integration.",
      technologies: ["Next.js", "TypeScript", "React.js", "PostgreSQL", "Tailwind CSS"],
      imagePath: "/images/projects/portfolio-cms.jpg",
      imageUrl: "/images/projects/portfolio-cms.jpg",
      githubUrl: "https://github.com/ckaliraj2005/kaliraj-portfolio",
      liveDemoUrl: null,
      projectDate: "Dec 2026",
      projectStatus: "Production",
      featured: true,
      displayOrder: 1,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "proj-1",
      title: "Enterprise Billing & Invoicing System",
      slug: "enterprise-billing-invoicing-system",
      summary:
        "Multi-tenant billing platform with GST/VAT calculation, Stripe subscriptions, and auto-emailed PDF invoices.",
      description:
        "Multi-tenant billing with GST/VAT, Stripe subscriptions and auto-emailed PDF invoices. Cut bill rendering time by 40% via query indexing and implemented role-based access control.",
      technologies: ["React.js", "Node.js", "PostgreSQL", "Stripe"],
      imagePath: "/images/projects/enterprise-billing.jpg",
      imageUrl: "/images/projects/enterprise-billing.jpg",
      githubUrl: null,
      liveDemoUrl: null,
      projectDate: "Aug–Sep 2026",
      projectStatus: "Completed",
      featured: true,
      displayOrder: 1,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "proj-2",
      title: "Expense Tracker & Smart Budgeting App",
      slug: "expense-tracker-smart-budgeting-app",
      summary:
        "Cross-platform personal finance & budgeting app with dashboards, OCR receipt scanning, and offline-first sync.",
      description:
        "Cross-platform application featuring Chart.js dashboards, OCR receipt scanning, multi-account tracking, and offline-first sync secured with JWT authentication and biometric login.",
      technologies: ["React Native", "Node.js", "MongoDB", "Flutter", "SQLite"],
      imagePath: "/images/projects/expense-tracker.jpg",
      imageUrl: "/images/projects/expense-tracker.jpg",
      githubUrl: "https://github.com/ckaliraj2005/Expense-Manager-App",
      liveDemoUrl: null,
      projectDate: "Sep–Oct 2026",
      projectStatus: "Completed",
      featured: true,
      displayOrder: 2,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "proj-3",
      title: "Doctor Appointment System",
      slug: "doctor-appointment-system",
      summary:
        "Full-stack healthcare scheduling platform with double-booking prevention and role-based patient/doctor/admin portals.",
      description:
        "Slot-based booking with double-booking prevention and auto-generated schedules. Built role-based portals for patients, doctors, and admins with automated email/SMS confirmations.",
      technologies: ["React.js", "Next.js", "Java", "Node.js", "PostgreSQL"],
      imagePath: "/images/projects/doctor-appointment.jpg",
      imageUrl: "/images/projects/doctor-appointment.jpg",
      githubUrl: "https://github.com/ckaliraj2005/Doctor-Appointment",
      liveDemoUrl: null,
      projectDate: "Aug–Oct 2026",
      projectStatus: "Completed",
      featured: true,
      displayOrder: 3,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "proj-4",
      title: "Assessment Tool",
      slug: "assessment-tool",
      summary:
        "Online MCQ assessment & timed mock examination platform with instant scoring and student leaderboards.",
      description:
        "Online MCQ assessments with instant results, topic-wise mock exams, detailed performance analytics, and dynamic leaderboards using a responsive React.js UI and REST API integration.",
      technologies: ["React.js", "TypeScript", "JSON Server", "Tailwind CSS"],
      imagePath: "/images/projects/assessment-tool.jpg",
      imageUrl: "/images/projects/assessment-tool.jpg",
      githubUrl: "https://github.com/ckaliraj2005/Assessment-tool",
      liveDemoUrl: null,
      projectDate: "Jan–May 2026",
      projectStatus: "Completed",
      featured: true,
      displayOrder: 4,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "proj-5",
      title: "StockPilot — Smart Inventory & Order Management",
      slug: "stockpilot-smart-inventory",
      summary:
        "Multi-warehouse inventory platform with atomic stock reservations, idempotent orders, and live analytics.",
      description:
        "Production-shaped inventory platform supporting multi-warehouse stock levels, atomic reservations, two-phase stock transfers, refund workflows, RBAC, and live Recharts analytics.",
      technologies: ["React.js", "TypeScript", "Node.js", "PostgreSQL"],
      imagePath: "/images/projects/stockpilot.jpg",
      imageUrl: "/images/projects/stockpilot.jpg",
      githubUrl: "https://github.com/ckaliraj2005/stockpilot",
      liveDemoUrl: null,
      projectDate: "2026",
      projectStatus: "Completed",
      featured: true,
      displayOrder: 5,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "proj-6",
      title: "Cracker Shop Billing Software",
      slug: "cracker-shop-billing-software",
      summary:
        "Full-stack desktop wholesale billing, stock management, and profit/loss reporting app with UPI support.",
      description:
        "Invoice generation, stock management, and purchase management for a wholesale shop. Includes sales tracking, profit/loss financial reports, and UPI payment support.",
      technologies: ["JavaScript", "Electron", "HTML", "CSS", "SQLite"],
      imagePath: "/images/projects/cracker-billing.jpg",
      imageUrl: "/images/projects/cracker-billing.jpg",
      githubUrl: "https://github.com/ckaliraj2005/Billing-software-mac-os",
      liveDemoUrl: null,
      projectDate: "Jan–Jul 2024",
      projectStatus: "Completed",
      featured: false,
      displayOrder: 6,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const skillDefs: Array<[string, string]> = [
    ["Java", "Programming Languages"],
    ["JavaScript", "Programming Languages"],
    ["TypeScript", "Programming Languages"],
    ["SQL", "Programming Languages"],
    ["PHP", "Programming Languages"],
    ["C", "Programming Languages"],
    ["C++", "Programming Languages"],
    ["React.js", "Frontend Development"],
    ["Next.js", "Frontend Development"],
    ["React Native", "Frontend Development"],
    ["HTML", "Frontend Development"],
    ["CSS", "Frontend Development"],
    ["Tailwind CSS", "Frontend Development"],
    ["Node.js", "Backend Development"],
    ["Express.js", "Backend Development"],
    ["PHP", "Backend Development"],
    ["MySQL", "Databases"],
    ["PostgreSQL", "Databases"],
    ["MongoDB", "Databases"],
    ["SQLite", "Databases"],
    ["Git", "Development Tools"],
    ["GitHub", "Development Tools"],
    ["VS Code", "Development Tools"],
    ["Eclipse", "Development Tools"],
    ["Unit & Integration Testing", "Software Testing"],
    ["API & Functional Testing", "Software Testing"],
  ];

  const skills: SkillRecord[] = skillDefs.map(([name, category], idx) => ({
    id: `skill-${idx + 1}`,
    name,
    category,
    displayOrder: idx + 1,
    status: "published",
    createdAt: nowIso,
    updatedAt: nowIso,
  }));

  const education: EducationRecord[] = [
    {
      id: "edu-1",
      institution: "Karpagam Academy of Higher Education",
      degree: "Master of Computer Applications (MCA)",
      fieldOfStudy: "Computer Applications",
      location: "Coimbatore, Tamil Nadu",
      startDate: "2025",
      endDate: "2027",
      isCurrent: true,
      gradeOrScore: "CGPA: 8.12",
      description:
        "Pursuing MCA with focus on Java enterprise engineering, full-stack web applications, and relational database architecture.",
      displayOrder: 1,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "edu-2",
      institution: "Sri Kaliswari College, Sivakasi",
      degree: "Bachelor of Computer Applications (B.C.A.)",
      fieldOfStudy: "Computer Applications",
      location: "Sivakasi, Tamil Nadu",
      startDate: "2022",
      endDate: "2025",
      isCurrent: false,
      gradeOrScore: "CGPA: 7.21",
      description:
        "Built strong fundamentals in C, C++, Java, web technologies, data structures, and relational SQL databases.",
      displayOrder: 2,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "edu-3",
      institution: "T.N.P.M.M.N Higher Secondary School",
      degree: "Class XII (Higher Secondary)",
      fieldOfStudy: "Higher Secondary",
      location: "Tamil Nadu",
      startDate: "2021",
      endDate: "2022",
      isCurrent: false,
      gradeOrScore: "Percentage: 47%",
      description: "Completed Higher Secondary School Certificate.",
      displayOrder: 3,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "edu-4",
      institution: "Nadar Higher Secondary School",
      degree: "Class X (SSLC)",
      fieldOfStudy: "Secondary Education",
      location: "Tamil Nadu",
      startDate: "2019",
      endDate: "2020",
      isCurrent: false,
      gradeOrScore: "Percentage: 50%",
      description: "Completed Secondary School Leaving Certificate.",
      displayOrder: 4,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const experience: ExperienceRecord[] = [
    {
      id: "exp-1",
      type: "internship",
      organization: "GK Creation",
      position: "Hosting Services Intern",
      location: "Tamil Nadu, India",
      startDate: "Apr 2023",
      endDate: "May 2023",
      isCurrent: false,
      description:
        "Hands-on work in web hosting, domain management, and website deployment. Monitored servers and troubleshot issues to maintain performance, security, and uptime.",
      supportingUrl: null,
      displayOrder: 1,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const certifications: CertificationRecord[] = [
    {
      id: "cert-1",
      title: "Programming in C & C++",
      issuer: "Technical Certification",
      issueDate: "2023",
      expiryDate: null,
      credentialId: null,
      credentialUrl: null,
      assetPath: null,
      assetUrl: null,
      description: "Core procedural and object-oriented programming in C and C++.",
      displayOrder: 1,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "cert-2",
      title: "Programming in Java",
      issuer: "Technical Certification",
      issueDate: "2024",
      expiryDate: null,
      credentialId: null,
      credentialUrl: null,
      assetPath: null,
      assetUrl: null,
      description: "Object-oriented design, Java collections, exception handling, and JDBC connectivity.",
      displayOrder: 2,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "cert-3",
      title: "NGI Regional Hackathon",
      issuer: "Hackathon Participation & Recognition",
      issueDate: "2025",
      expiryDate: null,
      credentialId: null,
      credentialUrl: null,
      assetPath: null,
      assetUrl: null,
      description: "Collaborated in rapid full-stack prototyping at NGI Regional Hackathon.",
      displayOrder: 3,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "cert-4",
      title: "Pitchathon",
      issuer: "Innovation & Product Pitching Event",
      issueDate: "2025",
      expiryDate: null,
      credentialId: null,
      credentialUrl: null,
      assetPath: null,
      assetUrl: null,
      description: "Presented technical architecture and product solution pitch at Pitchathon.",
      displayOrder: 4,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const socialLinks: SocialLinkRecord[] = [
    {
      id: "social-1",
      platform: "GitHub",
      label: "GitHub",
      url: "https://github.com/ckaliraj2005",
      iconKey: "github",
      displayOrder: 1,
      isVisible: true,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "social-2",
      platform: "LinkedIn",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/kaliraj-c-130bb628a/",
      iconKey: "linkedin",
      displayOrder: 2,
      isVisible: true,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "social-3",
      platform: "Email",
      label: "Email",
      url: "mailto:kaliraj412005@gmail.com",
      iconKey: "mail",
      displayOrder: 3,
      isVisible: true,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const settings: WebsiteSettings = {
    id: "settings-1",
    siteTitle: "Kaliraj C. — Java & Full-Stack Developer",
    siteDescription:
      "Developer portfolio of C. Kaliraj — Java & Full-Stack Developer (MCA 2027, Karpagam Academy of Higher Education, Coimbatore).",
    githubUsername: "ckaliraj2005",
    showGithubSection: true,
    showAvailabilityBadge: true,
    defaultTheme: "light",
    hasUnpublishedChanges: false,
    currentPublishVersion: 1,
    lastDraftUpdatedAt: nowIso,
    lastPublishedAt: nowIso,
    updatedAt: nowIso,
  };

  const samplePdf = buildSampleResumePdfBuffer();
  const sampleResume: ResumeRecord = {
    id: "resume-1",
    versionNumber: 1,
    fileName: "Kaliraj_C_Resume_v1.pdf",
    storagePath: "resume-v1-sample.pdf",
    fileSizeBytes: samplePdf.length,
    mimeType: "application/pdf",
    sha256Checksum: sha256Buffer(samplePdf),
    notes: "Portfolio resume synced with C. Kaliraj details",
    isActive: true,
    status: "published",
    uploadedBy: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    publishedAt: nowIso,
  };

  return {
    profile,
    projects,
    skills,
    education,
    experience,
    certifications,
    socialLinks,
    settings,
    sampleResume,
    samplePdf,
  };
}
