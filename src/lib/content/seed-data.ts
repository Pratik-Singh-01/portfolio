import type { Content } from "./schema";
import { farmlinkDetails, seedHackathons } from "./hackathons";
import { projectMedia } from "./project-media";
import { bundledProjects } from "./bundled-projects";

/**
 * Seed content, taken from Pratik's brief. Empty strings are deliberate
 * placeholders: they never render on the public site until filled in from /admin.
 */
export const seedContent: Content = {
  version: 1,
  profile: {
    name: "Pratik Singh",
    tagline: "Computer science student who builds backends, data tools and AI-assisted apps.",
    about:
      "I'm a final-year computer science student who likes taking a problem from idea to a working system: the API, the database, a bit of ML, and a clear interface. I'm also an athlete and a founder at heart.",
    location: "Pune, India",
    education:
      "B.Tech Computer Science & Engineering, MIT World Peace University (MIT-WPU), Pune, 2023-2027, CGPA 8.3",
    email: "pratiksingh0551@gmail.com",
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/pratik-singh-1b016227b/" },
      { label: "GitHub", url: "https://github.com/Pratik-Singh-01" },
      { label: "LeetCode", url: "https://leetcode.com/u/ps-codes/" },
    ],
  },
  projects: [
    {
      id: "p-swasthyaconnect",
      slug: "swasthyaconnect",
      title: "SwasthyaConnect",
      context: "Capstone project, team of 4",
      summary: "AI-assisted anaemia screening and telehealth for rural India.",
      description:
        "A patient photographs the inner eyelid and answers symptom questions. Fixed rules give a Green, Yellow or Red urgency level, and a verified doctor makes every decision.",
      role: "",
      note: "Screening aid for an academic project, not a diagnosis. Not yet validated on photos taken in the app.",
      stack: ["Next.js", "React", "TypeScript", "FastAPI", "PostgreSQL", "ONNX model service", "WebRTC calls"],
      repoUrl: "https://github.com/Pratik-Singh-01/Swasthya-Connect",
      repoPublic: false,
      links: [],
      tags: ["AI/ML", "Full-stack"],
      problem: "",
      challenges: "",
      gallery: [],
      snippets: [],
      status: "",
      featured: true,
      visible: true,
    },
    {
      id: "p-invoxa",
      slug: "invoxa-erp",
      title: "Invoxa ERP",
      context: "",
      summary: "Cloud ERP for small businesses.",
      description:
        "Invoices, inventory, customers, suppliers and expenses, with multi-tenancy, role permissions and an AI assistant.",
      role: "",
      note: "",
      stack: ["NestJS", "Prisma", "PostgreSQL", "React", "Vite", "TanStack Query", "Tailwind"],
      repoUrl: "https://github.com/Pratik-Singh-01/Invoxa",
      repoPublic: true,
      links: [],
      tags: ["Full-stack", "Backend"],
      problem: "",
      challenges: "",
      gallery: [],
      snippets: [],
      status: "",
      featured: true,
      visible: true,
    },
    {
      id: "p-ml-observability",
      slug: "ml-observability-drift-detection",
      title: "ML Observability and Drift Detection Platform",
      context: "",
      summary: "A FastAPI service that logs every prediction and detects drift.",
      description:
        "FastAPI service that logs every prediction (input, output, confidence, latency, model version) to PostgreSQL, with Evidently AI and MLflow for drift detection.",
      role: "",
      note: "",
      stack: ["FastAPI", "PostgreSQL", "Evidently AI", "MLflow"],
      repoUrl: "https://github.com/Pratik-Singh-01/MlOps-Project",
      repoPublic: true,
      links: [],
      tags: ["AI/ML", "Backend"],
      problem: "",
      challenges: "",
      gallery: [],
      snippets: [],
      status: "",
      featured: true,
      visible: true,
    },
    {
      id: "p-campus-placement",
      slug: "campus-placement-analytics",
      title: "Campus Placement Analytics Dashboard",
      context: "",
      summary: "An interactive Tableau dashboard built on a real placement dataset.",
      description:
        "Cleaned a real placement dataset with Pandas, built an interactive Tableau dashboard (placement rate, average package, hiring trends).",
      role: "",
      note: "",
      stack: ["Pandas", "Tableau"],
      repoUrl: "",
      repoPublic: true,
      links: [{ label: "Dashboard", url: "" }],
      tags: ["Data"],
      problem: "",
      challenges: "",
      gallery: [],
      snippets: [],
      status: "",
      featured: false,
      visible: true,
    },
    {
      id: "p-cicd",
      slug: "ci-cd-pipeline",
      title: "CI/CD Pipeline",
      context: "",
      summary: "Jenkins builds Docker images and deploys a web app to AWS EC2, with Prometheus monitoring.",
      description:
        "Jenkins builds Docker images and deploys a web app to AWS EC2, with Prometheus monitoring.",
      role: "",
      note: "",
      stack: ["Jenkins", "Docker", "AWS EC2", "Prometheus"],
      repoUrl: "",
      repoPublic: true,
      links: [],
      tags: ["DevOps"],
      problem: "",
      challenges: "",
      gallery: [],
      snippets: [],
      status: "",
      featured: false,
      visible: true,
    },
    {
      id: "p-farmlink",
      slug: "farmlink",
      title: "FarmLink",
      context: "",
      summary: "Farmer-to-consumer marketplace; won the AWS Reforge track at Hack MIT-WPU 2025.",
      description: "",
      role: "I owned the backend and database.",
      note: "",
      stack: [],
      repoUrl: "",
      repoPublic: true,
      links: [],
      tags: ["Hackathon", "Backend"],
      problem: "",
      challenges: "",
      gallery: [],
      snippets: [],
      status: "",
      featured: false,
      visible: true,
    },
  ],
  hackathons: structuredClone(seedHackathons),
  skills: [
    { id: "sk-languages", name: "Languages", items: ["Python", "Java", "C++", "SQL", "TypeScript"], hiddenItems: [], visible: true },
    { id: "sk-backend", name: "Backend", items: ["FastAPI", "NestJS", "REST APIs", "JWT authentication"], hiddenItems: [], visible: true },
    { id: "sk-databases", name: "Databases", items: ["PostgreSQL", "MySQL", "Prisma", "SQLAlchemy"], hiddenItems: [], visible: true },
    { id: "sk-frontend", name: "Frontend", items: ["React", "Next.js", "Tailwind"], hiddenItems: [], visible: true },
    {
      id: "sk-data-ml",
      name: "Data and ML",
      items: ["Pandas", "Scikit-learn", "MLflow", "Evidently AI", "Tableau"],
      // Power BI is listed only once Pratik confirms it.
      hiddenItems: ["Power BI"],
      visible: true,
    },
    {
      id: "sk-devops",
      name: "DevOps",
      items: ["Git", "GitHub", "Docker", "Linux", "Jenkins", "AWS EC2", "Prometheus"],
      hiddenItems: [],
      visible: true,
    },
  ],
  achievements: [
    { id: "a-sih-2025", when: "2025", title: "Finalist, Smart India Hackathon 2025", detail: "Nirvana, an AI telehealth concept", more: "", visible: true },
    { id: "a-sih-2024", when: "2024", title: "Finalist, Smart India Hackathon 2024", detail: "FarmLink, direct market access for farmers", more: "", visible: true },
    { id: "a-hackmit-2024", when: "2025", title: "Winner, Hack MIT-WPU 2025 (AWS Reforge track)", detail: "1st place among 25+ teams (FarmLink)", more: "", visible: true },
    { id: "a-basketball", when: "Basketball", title: "District-level player", detail: "", more: "", visible: true },
    { id: "a-problem-solving", when: "Problem solving", title: "150+ problems on LeetCode and HackerRank", detail: "C++, Java", more: "", visible: true },
  ],
  clubs: [
    {
      id: "c-vbc",
      role: "Venture Business Council Member",
      org: "MIT-WPU",
      period: "2025-2026",
      detail: "Reviewed startup pitches for technical feasibility; led architecture reviews for 2 shortlisted ventures.",
      more: "",
      imageUrl: "",
      visible: true,
    },
  ],
  ventures: [
    {
      id: "v-brandify",
      role: "Founder",
      org: "Brandify",
      period: "2025",
      detail:
        "A small digital marketing and growth agency. Ran A/B tests on content and posting schedules for early-stage businesses.",
      more: "",
      imageUrl: "",
      visible: true,
    },
  ],
  sports: [
    { id: "s-basketball", title: "Basketball", detail: "District level", story: "", imageUrl: "", visible: true },
    { id: "s-swimming", title: "Swimming", detail: "", story: "", imageUrl: "", visible: true },
    { id: "s-gym", title: "Gym and bodybuilding", detail: "", story: "", imageUrl: "", visible: true },
  ],
  hobbies: [
    { id: "h-side-projects", title: "Building side projects", detail: "", story: "", imageUrl: "", visible: true },
    { id: "h-learning", title: "Learning new technologies", detail: "", story: "", imageUrl: "", visible: true },
    { id: "h-training", title: "Training", detail: "", story: "", imageUrl: "", visible: true },
  ],
  home: {
    sections: [
      { key: "hero", enabled: true },
      { key: "stats", enabled: true },
      { key: "projects", enabled: true },
      { key: "skills", enabled: true },
      { key: "achievements", enabled: true },
      { key: "clubs", enabled: true },
      { key: "beyond", enabled: true },
      { key: "contact", enabled: true },
    ],
    currently: "",
    heroButtons: [
      { label: "Projects", href: "#projects" },
      { label: "Contact", href: "#contact" },
    ],
    phrases: ["builds backends", "builds data tools", "ships AI-assisted apps", "plays basketball"],
    // Counts taken from the content: 8 projects (6 above + 2 in bundled-projects.ts), 6 hackathons, 150+ problems.
    stats: [
      { label: "Projects built", value: 8, suffix: "" },
      { label: "Hackathons", value: 6, suffix: "" },
      { label: "LeetCode and HackerRank problems", value: 150, suffix: "+" },
    ],
  },
  appearance: {
    accent: "#0f766e",
    defaultTheme: "light",
    font: "inter-fraunces",
    radius: "small",
  },
  features: { animations: true, cursorGlow: true, shortcuts: true, easterEgg: true },
};

// Projects added later (the Power BI dashboards) live in bundled-projects.ts.
for (const { after, project } of bundledProjects) {
  const index = seedContent.projects.findIndex((p) => p.id === after);
  seedContent.projects.splice(index === -1 ? seedContent.projects.length : index + 1, 0, structuredClone(project));
}

// Screenshots and output snippets live in project-media.ts.
for (const project of seedContent.projects) {
  const media = projectMedia[project.id];
  if (media) {
    project.gallery = structuredClone(media.gallery);
    project.snippets = structuredClone(media.snippets);
  }
}

// FarmLink is the Smart India Hackathon 2024 project.
const farmlink = seedContent.projects.find((p) => p.id === "p-farmlink");
if (farmlink) {
  farmlink.context = farmlinkDetails.context;
  farmlink.description = farmlinkDetails.description;
  farmlink.stack = [...farmlinkDetails.stack];
}
