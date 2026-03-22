const basePalette = {
  ink: "#201814",
  muted: "#6B6259",
  accent: "#C5653D",
  olive: "#566C58",
  panel: "#F8F2EC",
  border: "#E3D5C9",
  chip: "#FFF8F2",
  track: "#F0E3D8"
};

const baseTemplate = {
  kicker: "AI CAREER ASSISTANT REPORT",
  readinessLabel: "Readiness Score",
  overviewTitle: "Role Overview",
  scoreTitle: "Score Anatomy",
  strengthsTitle: "Strengths to Preserve",
  missingSkillsTitle: "Priority Gaps",
  fixesTitle: "Priority Fixes",
  interviewTitle: "Interview Focus",
  jobsTitle: "Top Job Matches",
  hiringLensTitle: "Hiring Lens",
  buildPlanTitle: "Next Build Moves",
  overviewIntro:
    "This report turns your resume into a role-specific readiness snapshot so you can see where the signal is strong and where recruiters still need proof.",
  hiringLens: [
    "Show practical evidence, not only tools or buzzwords.",
    "Connect your projects to user or business impact.",
    "Make your strongest role-fit skills visible in the first scan."
  ],
  buildPlan: [
    "Ship one tightly scoped project that proves the missing skills.",
    "Turn project bullets into quantified outcomes wherever possible.",
    "Keep your resume language aligned with the target role description."
  ],
  palette: basePalette
};

export const reportTemplates = {
  default: baseTemplate,
  "Frontend Developer": {
    ...baseTemplate,
    kicker: "FRONTEND CAREER REPORT",
    overviewIntro:
      "This report evaluates how clearly your resume signals UI craft, component thinking, and the ability to ship polished user-facing features.",
    hiringLens: [
      "Recruiters want to see responsive UI work, reusable component systems, and clean API integration.",
      "Frontend resumes stand out when they show performance, accessibility, or design-system thinking.",
      "Projects should read like shipped product experiences, not only tutorials."
    ],
    buildPlan: [
      "Build one dashboard or product workflow with loading, error, and empty states.",
      "Add measurable frontend wins like faster load time, better Lighthouse score, or cleaner state handling.",
      "Show depth with accessibility, responsiveness, or TypeScript-powered maintainability."
    ],
    palette: {
      ...basePalette,
      accent: "#D96C3D",
      olive: "#60715D",
      panel: "#FBF1E8",
      border: "#E8D5C4",
      chip: "#FFF8F1",
      track: "#F4E1D2"
    }
  },
  "Backend Developer": {
    ...baseTemplate,
    kicker: "BACKEND SYSTEMS REPORT",
    overviewIntro:
      "This report checks how well your resume proves API design, data handling, reliability, and practical backend ownership.",
    hiringLens: [
      "Backend hiring managers look for authentication, database design, and API discipline.",
      "Operational awareness like caching, validation, and error handling adds real weight.",
      "Projects should show data flow and system decisions, not only endpoints created."
    ],
    buildPlan: [
      "Ship one API project with auth, validation, persistence, and clear error paths.",
      "Highlight database modeling, query choices, and performance improvements.",
      "Add proof of production thinking with logging, caching, or containerized deployment."
    ],
    palette: {
      ...basePalette,
      accent: "#2F6B7A",
      olive: "#375D63",
      panel: "#EEF6F7",
      border: "#CFE0E3",
      chip: "#F5FBFC",
      track: "#D7E9EC"
    }
  },
  "Java Developer": {
    ...baseTemplate,
    kicker: "JAVA ENGINEERING REPORT",
    overviewIntro:
      "This report measures how clearly your resume communicates Java fundamentals, Spring-based delivery, and enterprise-style backend readiness.",
    hiringLens: [
      "Java roles reward clear evidence of OOP fundamentals, REST services, and data-layer experience.",
      "Spring Boot projects feel stronger when they show architecture, testing, and clean layering.",
      "Enterprise recruiters look for maintainability and code quality, not only feature count."
    ],
    buildPlan: [
      "Build one Spring Boot service with layered architecture, validation, and persistence.",
      "Show testing or clean code practices like JUnit coverage and service abstraction.",
      "Use project bullets that mention throughput, correctness, or reliability outcomes."
    ],
    palette: {
      ...basePalette,
      accent: "#B9552F",
      olive: "#5E4E43",
      panel: "#F8EFE8",
      border: "#E5D3C6",
      chip: "#FFF7F1",
      track: "#F0DED2"
    }
  },
  "Data Analyst": {
    ...baseTemplate,
    kicker: "DATA ANALYST REPORT",
    overviewIntro:
      "This report checks whether your resume shows strong analytical thinking, business framing, and the ability to turn datasets into decisions.",
    hiringLens: [
      "Analyst resumes improve when dashboards, SQL work, and business insights are all visible.",
      "Hiring teams value communication of findings as much as technical tools.",
      "Projects should connect dataset work to decisions, trends, or measurable outcomes."
    ],
    buildPlan: [
      "Publish one case study that moves from raw data to cleaned analysis to stakeholder-facing insight.",
      "Add SQL and dashboard bullets with metrics, segmentation, or KPI improvements.",
      "Make it obvious which tools you used for analysis versus presentation."
    ],
    palette: {
      ...basePalette,
      accent: "#547A57",
      olive: "#436447",
      panel: "#EFF6EE",
      border: "#D4E3D1",
      chip: "#F7FCF6",
      track: "#DCE9D9"
    }
  }
};

export const getReportTemplate = (targetRole) =>
  reportTemplates[targetRole] || reportTemplates.default;
