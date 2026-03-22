import { jobs } from "../data/jobs.js";
import { roleProfiles } from "../data/roleProfiles.js";

const aliasMap = {
  javascript: ["javascript", "js", "ecmascript"],
  react: ["react", "react.js", "reactjs"],
  html: ["html"],
  css: ["css", "sass", "scss"],
  git: ["git", "github"],
  "api integration": ["api integration", "axios", "fetch api"],
  typescript: ["typescript", "ts"],
  redux: ["redux"],
  testing: ["testing", "jest", "cypress", "vitest"],
  "node.js": ["node.js", "nodejs", "node js"],
  express: ["express", "express.js"],
  mongodb: ["mongodb", "mongo"],
  sql: ["sql", "mysql", "postgresql", "postgres"],
  redis: ["redis"],
  docker: ["docker", "container"],
  java: ["java"],
  "spring boot": ["spring boot", "springboot"],
  microservices: ["microservices", "microservice"],
  junit: ["junit"],
  oop: ["object oriented", "oop"],
  python: ["python"],
  excel: ["excel", "spreadsheet"],
  "power bi": ["power bi", "powerbi"],
  "data visualization": ["data visualization", "dashboard", "visualization"],
  statistics: ["statistics", "statistical"],
  pandas: ["pandas"],
  tableau: ["tableau"],
  "rest api": ["rest api", "restful api", "api design"]
};

const extraSkills = new Set();

Object.values(roleProfiles).forEach((profile) => {
  profile.requiredSkills.forEach((skill) => extraSkills.add(skill));
  profile.bonusSkills.forEach((skill) => extraSkills.add(skill));
});

jobs.forEach((job) => {
  job.requiredSkills.forEach((skill) => extraSkills.add(skill));
  job.preferredSkills.forEach((skill) => extraSkills.add(skill));
});

export const knownSkills = [...new Set([...Object.keys(aliasMap), ...extraSkills])];

export const extractSkillsFromText = (text) => {
  const normalized = text.toLowerCase();

  return knownSkills.filter((skill) => {
    const aliases = aliasMap[skill] || [skill];
    return aliases.some((alias) => normalized.includes(alias));
  });
};

export const containsSection = (text, sectionName) =>
  text.toLowerCase().includes(sectionName.toLowerCase());

export const countQuantifiedBullets = (text) => {
  const matches = text.match(/\b\d+[%+x]?\b/g);
  return matches ? matches.length : 0;
};
