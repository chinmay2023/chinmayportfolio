import fs from 'node:fs/promises';
import path from 'node:path';
import { dataDir } from './config.mjs';

const contentPath = path.join(dataDir, 'portfolio.json');
export const defaultContent = {
  typedSubtitle: 'Building robust APIs, microservices, & backend architectures.',
  profile: {
    name: 'Chinmay Pendke', title: 'Python Django & Backend Engineer',
    summary: 'Python Django Developer with 7 months of full-time backend internship experience engineering scalable RESTful APIs, LLM integrations, and optimized PostgreSQL architectures. Specialized in cutting query latencies and enforcing zero-trust security with JWT and RBAC.',
    email: 'pendkechinmay@gmail.com',
    github: 'https://github.com/chinmay2023', linkedin: 'https://www.linkedin.com/in/chinmay-pendke-a99701247/', photoUrl: 'profile.jpg.jpeg'
  },
  experience: [
    { role: 'Full Stack Developer', company: 'Wiriya Technology Pvt Ltd', location: 'Pune, Maharashtra', period: 'Sep 2026 – Present', description: 'Engineered full-stack CRM features in PHP (Laravel) and React, building dynamic modules for lead management, customer reporting, invoicing, estimates, and quotations used in daily sales operations.\nIntegrated Meta Graph API and Webhooks for real-time Facebook and Instagram Lead Ads capture, with automated round-robin lead routing, duplicate filtering, and webhook delivery logs.\nArchitected a two-way WhatsApp Cloud API messaging module, enabling sales agents to send and receive customer conversations directly inside the CRM.\nImplemented granular Role-Based Access Control (RBAC), role-scoped lead visibility, and dynamic PDF generation templates for GST invoices, estimates, and quotations.\nBuilt biometric attendance synchronization workflows and maintained Git release branches across Linux and Windows production environments.' },
    { role: 'Python Backend Developer Intern', company: 'Tej Gyan Foundation (TGF)', location: 'Pune, Maharashtra', period: 'Jan 2025 – Aug 2025 (7 Months)', description: 'Engineered 15+ production-ready REST API endpoints using Django REST Framework to support multi-role platform access and high-concurrency requests.\nImplemented JWT authentication and custom RBAC middleware to secure protected API endpoints.\nOptimized PostgreSQL ORM queries and indexing strategies to reduce execution latency.\nBuilt OpenCV computer vision pipelines integrated with Django for a face detection attendance system with 95%+ accuracy.\nWorked with Celery and Redis for asynchronous tasks and conducted application security audits.' }
  ],
  skills: [
    { category: 'backend', title: 'Backend & AI Engineering', icon: 'fa-server', items: ['Python', 'Django', 'Django REST Framework', 'Groq API (LLMs)', 'Edge-TTS', 'Celery & Redis'] },
    { category: 'database', title: 'Database & Security', icon: 'fa-shield-halved', items: ['PostgreSQL', 'SQLite', 'Query Optimization', 'JWT Auth', 'RBAC', 'CSRF / Security Audits'] },
    { category: 'tools', title: 'Frontend & DevOps', icon: 'fa-cubes', items: ['JavaScript ES6+', 'Tailwind CSS', 'OpenCV', 'Docker', 'Git & GitHub', 'Linux & Render'] }
  ],
  projects: [
    { title: 'J.A.R.V.I.S. — AI Voice Assistant & HUD', category: 'AI & Voice Assistant', githubUrl: 'https://github.com/chinmay2023/chinmay-s-jarvis-ai', liveUrl: 'https://chinmay-s-jarvis-ai.onrender.com/', highlights: ['Engineered low-latency reasoning and dynamic audio synthesis using Groq API and Microsoft Edge-TTS with thread-isolated execution.', 'Integrated Open-Meteo, Tavily AI, and DuckDuckGo with persistent UserMemory and multi-language voice comprehension.'], technologies: ['Python', 'Django', 'Groq API', 'Edge-TTS', 'Tavily AI'] },
    { title: 'Face Detection Attendance System', category: 'Tej Gyan Foundation', githubUrl: 'https://github.com/chinmay2023/facedetection', liveUrl: '', highlights: ['Architected real-time video processing pipeline using OpenCV & Django, reaching 95%+ facial identification accuracy.', 'Designed automated PostgreSQL relational schema to record high-concurrency timestamp logs for 200+ daily entries.'], technologies: ['Python', 'Django', 'OpenCV', 'PostgreSQL'] },
    { title: 'E-Commerce Backend System', category: 'Tej Gyan Foundation', githubUrl: 'https://github.com/chinmay2023/E-commerce-backend-', liveUrl: '', highlights: ['Engineered complete REST API infrastructure for user accounts, product catalogs, and cart logic handling 50+ concurrent requests.', 'Secured checkout and donation modules with JWT token authentication pairs and role-based permissions.'], technologies: ['DRF', 'PostgreSQL', 'JWT', 'Payment APIs'] },
    { title: 'The C-Fitness Club', category: 'BCCA Degree Final Project', githubUrl: 'https://github.com/chinmay2023/the-c-fitness-club', liveUrl: 'https://the-c-fitness-club.onrender.com/', highlights: ['Developed a comprehensive gym portal supporting multi-tier memberships with dynamic workout tracking and progress reporting.', 'Integrated Tailwind CSS with Django ORM models and PostgreSQL backend, cutting page render times by 25%.'], technologies: ['Django', 'Tailwind CSS', 'PostgreSQL'] }
  ],
  education: [
    { degree: 'Master of Computer Applications (MCA)', institution: 'Wainganga College of Engineering and Management, Nagpur', details: 'Passing Year: 2026' },
    { degree: 'Bachelor of Commerce Computer Application (BCCA)', institution: 'Indraprasad New Arts and Science College', details: 'Undergraduate Degree • Passed 2023' },
    { degree: 'Higher Secondary Certificate (12th Grade)', institution: 'Indraprasad New Arts and Science College', details: 'State Board • PCB & Fishery' },
    { degree: 'Secondary School Certificate (10th Grade)', institution: 'Chanakya School of Intelligence', details: 'State Board • Semi-English' }
  ],
  certifications: [
    { name: 'Oracle Cloud Infrastructure 2025 Foundations Associate', issuer: 'Oracle University • ID: 103178604OCI25FNDCFA', date: 'Nov 15, 2025', description: 'Validates foundational knowledge of cloud concepts, core OCI services, security, architecture, and cloud management.', url: 'https://catalog-education.oracle.com/ords/certview/sharebadge?id=0F23C318C2FCF0A0311B919CB6757052D6CD1B943EC43C8DF971986350DCE659' },
    { name: 'Meta Front-End Development Specialization', issuer: 'Authorized by Meta via Coursera', date: 'Completed 2023', description: 'Comprehensive 7-course series covering modern web architecture, JavaScript, React, version control, and UI/UX design.', url: 'https://coursera.org/verify/N6UKSCSRWM3H', courses: [
      { name: 'Introduction to Front-End', url: 'https://coursera.org/verify/5Z4KDJFBUWXY' }, { name: 'Programming with JavaScript', url: 'https://coursera.org/verify/YHJ7UMXUKK37' },
      { name: 'Version Control (Git/GitHub)', url: 'https://coursera.org/verify/QEQMBDZ2XNQN' }, { name: 'HTML & CSS in Depth', url: 'https://coursera.org/verify/CKBWQT4LC4RP' },
      { name: 'React Basics', url: 'https://coursera.org/verify/PLXHLMTKSTA7' }, { name: 'Advanced React', url: 'https://coursera.org/verify/CY2R8YNZMWZ9' },
      { name: 'Principles of UX/UI Design', url: 'https://coursera.org/verify/8P45LM5K9BTN' }, { name: 'Front-End Capstone Project', url: 'https://coursera.org/verify/N6UKSCSRWM3H' }
    ] }
  ]
};

export async function readContent() {
  try {
    const saved = JSON.parse(await fs.readFile(contentPath, 'utf8'));
    const content = {
      ...defaultContent,
      ...saved,
      profile: { ...defaultContent.profile, ...(saved.profile || {}) },
      typedSubtitle: saved.typedSubtitle || defaultContent.typedSubtitle,
      skills: Array.isArray(saved.skills) ? saved.skills : defaultContent.skills,
      projects: Array.isArray(saved.projects) ? saved.projects : defaultContent.projects,
      education: Array.isArray(saved.education) ? saved.education : defaultContent.education,
      experience: Array.isArray(saved.experience) ? saved.experience : defaultContent.experience,
      certifications: Array.isArray(saved.certifications) ? saved.certifications.map(cert => ({
        ...cert,
        courses: Array.isArray(cert.courses) ? cert.courses : (defaultContent.certifications.find(item => item.name === cert.name)?.courses || [])
      })) : defaultContent.certifications
    };
    if (Object.hasOwn(content.profile, 'phone')) {
      delete content.profile.phone;
      await writeContent(content);
    }
    return content;
  }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await writeContent(defaultContent);
    return defaultContent;
  }
}

export async function writeContent(content) {
  await fs.mkdir(dataDir, { recursive: true });
  const tempPath = `${contentPath}.tmp`;
  await fs.writeFile(tempPath, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
  await fs.rename(tempPath, contentPath);
}
