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
    "KALIRAJ C.",
    "Full-Stack Developer | Java Developer | Software Developer",
    "MCA - Karpagam Academy of Higher Education, Coimbatore | Tamil Nadu, India",
    "",
    "CORE SKILLS",
    "Languages: Java, JavaScript, C, C++",
    "Frontend: React.js, Next.js, HTML, CSS, Tailwind CSS",
    "Backend: Node.js, Express.js, PHP",
    "Databases: PostgreSQL, MySQL, MongoDB, SQLite",
    "Tools & Testing: Git, GitHub, VS Code, Eclipse, Software Testing",
    "",
    "FEATURED PROJECTS",
    "1. Assessment Tool System (Java, Next.js, React.js, PostgreSQL)",
    "2. Doctor Appointment System (React.js, Node.js, Express.js, MySQL)",
    "3. Smart Budgeting Application (Next.js, TypeScript, PostgreSQL)",
    "4. Smart Inventory Management (Java, PHP, MySQL, JavaScript)",
    "",
    "Replace this sample PDF anytime via Admin Dashboard -> Resume Management.",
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
    roleTitle: "Full-Stack Developer | Java Developer | Software Developer",
    heroHeading: "Building Digital Experiences That Matter.",
    heroDescription:
      "I'm Kaliraj, a Full-Stack Developer focused on building modern, scalable, and user-friendly web applications.",
    aboutIntro:
      "MCA candidate and software engineer passionate about clean backend architecture, Java systems, and responsive full-stack web applications.",
    aboutDescription:
      "I focus on building end-to-end software products from normalized relational database schemas and secure APIs to fast, accessible React and Next.js interfaces.",
    careerObjectives:
      "Seeking Full-Stack Developer, Java Developer, or Software Developer roles where I can contribute to production systems, learn from experienced engineering teams, and deliver measurable user value.",
    technicalInterests:
      "Full-Stack Web Engineering, Java & Backend Architecture, Relational Database Design, Automated Testing, and Developer Tooling.",
    developmentJourney:
      "Starting from C, C++, and Java fundamentals during my BCA degree and expanding into modern full-stack web engineering during my MCA at Karpagam Academy of Higher Education, Coimbatore, I have built real-world systems spanning healthcare, assessment, budgeting, and inventory management.",
    educationSummary: "MCA – Karpagam Academy of Higher Education, Coimbatore",
    location: "Tamil Nadu, India",
    email: "kaliraj412005@gmail.com",
    phone: "",
    availabilityStatus: "Open to Full-Stack & Java Developer Roles",
    isAvailable: true,
    profileImagePath: null,
    profileImageUrl: null,
    status: "published",
    updatedAt: nowIso,
  };

  const projects: ProjectRecord[] = [
    {
      id: "proj-1",
      title: "Assessment Tool System",
      slug: "assessment-tool-system",
      summary:
        "Online examination and technical assessment platform with timed test sessions, question banks, and automated scoring.",
      description:
        "Built a full-stack Assessment Tool System supporting candidate authentication, timed test execution, automated objective evaluation, and structured performance reporting for instructors and hiring teams.",
      technologies: ["Java", "Next.js", "React.js", "PostgreSQL", "Tailwind CSS"],
      imagePath: null,
      imageUrl: null,
      githubUrl: "https://github.com/kaliraj-c/assessment-tool-system",
      liveDemoUrl: null,
      projectStatus: "Completed",
      featured: true,
      displayOrder: 1,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "proj-2",
      title: "Doctor Appointment System",
      slug: "doctor-appointment-system",
      summary:
        "Healthcare scheduling web application connecting patients and physicians with real-time slot booking and status tracking.",
      description:
        "Engineered a Doctor Appointment System enabling patients to browse specialist schedules, reserve time slots without conflicts, and manage consultations alongside dedicated doctor and admin workflows.",
      technologies: ["React.js", "Node.js", "Express.js", "MySQL", "CSS"],
      imagePath: null,
      imageUrl: null,
      githubUrl: "https://github.com/kaliraj-c/doctor-appointment-system",
      liveDemoUrl: null,
      projectStatus: "Completed",
      featured: true,
      displayOrder: 2,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "proj-3",
      title: "Smart Budgeting Application",
      slug: "smart-budgeting-application",
      summary:
        "Personal finance tracker for categorizing expenses, configuring monthly spending caps, and monitoring savings goals.",
      description:
        "Developed a Smart Budgeting Application with clean category tracking, recurring expense visibility, threshold alerts, and monthly financial summaries backed by PostgreSQL.",
      technologies: ["Next.js", "JavaScript", "PostgreSQL", "Tailwind CSS"],
      imagePath: null,
      imageUrl: null,
      githubUrl: "https://github.com/kaliraj-c/smart-budgeting-application",
      liveDemoUrl: null,
      projectStatus: "Completed",
      featured: true,
      displayOrder: 3,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "proj-4",
      title: "Smart Inventory Management",
      slug: "smart-inventory-management",
      summary:
        "Inventory control and stock-audit platform featuring SKU tracking, supplier logs, and automated low-stock alerts.",
      description:
        "Created a Smart Inventory Management system to track warehouse stock movements, prevent shortages with threshold alerts, and generate accurate SKU audit histories.",
      technologies: ["Java", "PHP", "MySQL", "HTML", "CSS", "JavaScript"],
      imagePath: null,
      imageUrl: null,
      githubUrl: "https://github.com/kaliraj-c/smart-inventory-management",
      liveDemoUrl: null,
      projectStatus: "Completed",
      featured: true,
      displayOrder: 4,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const skillDefs: Array<[string, string]> = [
    ["Java", "Programming Languages"],
    ["JavaScript", "Programming Languages"],
    ["C", "Programming Languages"],
    ["C++", "Programming Languages"],
    ["HTML", "Frontend Development"],
    ["CSS", "Frontend Development"],
    ["React.js", "Frontend Development"],
    ["Next.js", "Frontend Development"],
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
      location: "Coimbatore, Tamil Nadu, India",
      startDate: "2024",
      endDate: "2026",
      isCurrent: false,
      gradeOrScore: null,
      description:
        "Focused on full-stack web engineering, Java software development, relational databases, and software testing methodologies.",
      displayOrder: 1,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "edu-2",
      institution: "Undergraduate College",
      degree: "Bachelor of Computer Applications (BCA)",
      fieldOfStudy: "Computer Applications",
      location: "Tamil Nadu, India",
      startDate: "2021",
      endDate: "2024",
      isCurrent: false,
      gradeOrScore: null,
      description:
        "Built strong programming foundations across C, C++, Java, web technologies, data structures, and SQL databases.",
      displayOrder: 2,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const experience: ExperienceRecord[] = [
    {
      id: "exp-1",
      type: "internship",
      organization: "Software Development Internship",
      position: "Full-Stack Developer Intern",
      location: "Tamil Nadu, India",
      startDate: "2025-01",
      endDate: "2025-05",
      isCurrent: false,
      description:
        "Built responsive frontend interfaces in React.js and Next.js, implemented Node.js/Express REST endpoints, and wrote relational SQL queries for MySQL and PostgreSQL.",
      supportingUrl: null,
      displayOrder: 1,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "exp-2",
      type: "training",
      organization: "Java & Full-Stack Technical Training",
      position: "Java Software Engineering Trainee",
      location: "Coimbatore, India",
      startDate: "2024-06",
      endDate: "2024-11",
      isCurrent: false,
      description:
        "Completed structured hands-on engineering training in Core Java, OOP, JDBC, Eclipse IDE workflows, Git version control, and software testing.",
      supportingUrl: null,
      displayOrder: 2,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const certifications: CertificationRecord[] = [
    {
      id: "cert-1",
      title: "Java Programming & Backend Foundations",
      issuer: "Technical Certification Program",
      issueDate: "2024",
      expiryDate: null,
      credentialId: null,
      credentialUrl: null,
      assetPath: null,
      assetUrl: null,
      description: "Object-oriented programming in Java, collections, exception handling, and SQL integration.",
      displayOrder: 1,
      status: "published",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "cert-2",
      title: "Full-Stack Web Development",
      issuer: "Software Training Academy",
      issueDate: "2025",
      expiryDate: null,
      credentialId: null,
      credentialUrl: null,
      assetPath: null,
      assetUrl: null,
      description: "Frontend and backend application architecture using React.js, Next.js, Node.js, and SQL/NoSQL databases.",
      displayOrder: 2,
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
      url: "https://github.com/kaliraj-c",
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
      url: "https://www.linkedin.com/in/kaliraj-c",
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
    siteTitle: "Kaliraj C. — Full-Stack Developer & Java Developer",
    siteDescription:
      "Developer portfolio of Kaliraj C., showcasing full-stack web applications, Java engineering, education, and resume.",
    githubUsername: "kaliraj-c",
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
    notes: "Initial portfolio resume (replace anytime from Admin Dashboard)",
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
