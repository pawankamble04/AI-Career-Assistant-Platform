export const roleProfiles = {
  "Frontend Developer": {
    description: "Builds performant user interfaces and polished product experiences.",
    requiredSkills: [
      "javascript",
      "react",
      "html",
      "css",
      "git",
      "api integration"
    ],
    bonusSkills: ["typescript", "redux", "testing"],
    keywords: ["component", "responsive", "ui", "frontend", "accessibility"],
    interviewFocus: ["react", "javascript", "css", "api integration"]
  },
  "Backend Developer": {
    description: "Designs APIs, business logic, and reliable server-side systems.",
    requiredSkills: [
      "node.js",
      "express",
      "rest api",
      "mongodb",
      "sql",
      "git"
    ],
    bonusSkills: ["redis", "docker", "testing"],
    keywords: ["api", "backend", "server", "authentication", "database"],
    interviewFocus: ["node.js", "express", "mongodb", "rest api"]
  },
  "Java Developer": {
    description: "Builds enterprise-grade applications using Java and related tooling.",
    requiredSkills: [
      "java",
      "spring boot",
      "sql",
      "rest api",
      "git",
      "oop"
    ],
    bonusSkills: ["microservices", "docker", "junit"],
    keywords: ["spring", "java", "backend", "api", "service"],
    interviewFocus: ["java", "spring boot", "sql", "oop"]
  },
  "Data Analyst": {
    description: "Turns datasets into business insights through analysis and reporting.",
    requiredSkills: [
      "sql",
      "python",
      "excel",
      "power bi",
      "data visualization"
    ],
    bonusSkills: ["statistics", "pandas", "tableau"],
    keywords: ["dashboard", "analysis", "dataset", "report", "insight"],
    interviewFocus: ["sql", "python", "excel", "data visualization"]
  }
};

export const roleNames = Object.keys(roleProfiles);

