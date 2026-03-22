import { randomUUID } from "crypto";
import { PDFParse } from "pdf-parse";
import { roleProfiles } from "../data/roleProfiles.js";
import { dataStore } from "../db/dataStore.js";
import {
  countQuantifiedBullets,
  containsSection,
  extractSkillsFromText
} from "../utils/extractSkills.js";
import { getJobMatches } from "./jobService.js";
import { generateResumeCoach } from "./openaiService.js";

const hasEmail = (text) => /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text);
const hasPhone = (text) => /(\+?\d[\d\s-]{8,}\d)/.test(text);

const normalizeExtractedText = (text) =>
  text
    .replace(/\r/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

const buildScoreBreakdown = ({ resumeText, targetRole, detectedSkills, missingSkills }) => {
  const profile = roleProfiles[targetRole];
  const quantifiedBullets = countQuantifiedBullets(resumeText);
  const requiredMatchCount = profile.requiredSkills.filter((skill) => detectedSkills.includes(skill)).length;

  const contact = (hasEmail(resumeText) ? 6 : 0) + (hasPhone(resumeText) ? 4 : 0);
  const structureSections = ["skills", "projects", "experience", "education"];
  const structureCount = structureSections.filter((section) => containsSection(resumeText, section)).length;
  const structure = Math.round((structureCount / structureSections.length) * 15);
  const skills = Math.round((requiredMatchCount / profile.requiredSkills.length) * 35);
  const evidence = Math.min(quantifiedBullets * 4, 20);
  const focus = Math.max(20 - missingSkills.length * 4, 0);

  return [
    { label: "Contact readiness", value: contact, max: 10 },
    { label: "Resume structure", value: structure, max: 15 },
    { label: "Role skill coverage", value: skills, max: 35 },
    { label: "Impact evidence", value: evidence, max: 20 },
    { label: "Target-role focus", value: focus, max: 20 }
  ];
};

const buildSuggestions = ({ resumeText, missingSkills }) => {
  const suggestions = [];

  if (!containsSection(resumeText, "projects")) {
    suggestions.push("Add a dedicated projects section with 2 to 3 outcome-focused bullet points.");
  }

  if (!containsSection(resumeText, "experience")) {
    suggestions.push("Add an experience or internship section to show practical application of your skills.");
  }

  if (countQuantifiedBullets(resumeText) < 2) {
    suggestions.push("Use measurable impact like percentages, performance gains, or delivery timelines.");
  }

  if (missingSkills.length > 0) {
    suggestions.push(`Close the target-role gaps by building around ${missingSkills.slice(0, 3).join(", ")}.`);
  }

  return suggestions.slice(0, 4);
};

const buildStrengths = ({ detectedSkills, resumeText }) => {
  const strengths = [];

  if (detectedSkills.length >= 5) {
    strengths.push("Your resume already signals a solid spread of technical skills.");
  }

  if (containsSection(resumeText, "projects")) {
    strengths.push("Projects are present, which helps recruiters see proof of execution.");
  }

  if (countQuantifiedBullets(resumeText) >= 2) {
    strengths.push("You are using quantified language, which strengthens credibility.");
  }

  if (hasEmail(resumeText) && hasPhone(resumeText)) {
    strengths.push("Contact information is clear and recruiter-friendly.");
  }

  return strengths.slice(0, 4);
};

export const extractResumeTextFromPdfFile = async (file) => {
  if (!file) {
    throw Object.assign(new Error("Upload a PDF resume to continue."), {
      status: 400
    });
  }

  const parser = new PDFParse({ data: file.buffer });

  try {
    const result = await parser.getText();
    const extractedText = normalizeExtractedText(result.text || "");

    if (!extractedText || extractedText.length < 80) {
      throw Object.assign(
        new Error("We could not extract enough readable text from that PDF."),
        { status: 400 }
      );
    }

    return {
      extractedText,
      fileName: file.originalname,
      pageCount: result.total,
      wordCount: extractedText.split(/\s+/).filter(Boolean).length
    };
  } catch (error) {
    if (error.status) {
      throw error;
    }

    throw Object.assign(
      new Error("That PDF could not be parsed. Try another PDF or paste the resume text manually."),
      { status: 400 }
    );
  } finally {
    await parser.destroy();
  }
};

export const analyzeResumePdfFile = async ({ userId, file, targetRole }) => {
  const parsedResume = await extractResumeTextFromPdfFile(file);
  const analysis = await analyzeResume({
    userId,
    resumeText: parsedResume.extractedText,
    targetRole
  });

  return {
    analysis,
    parsedResume
  };
};

export const analyzeResume = async ({ userId, resumeText, targetRole }) => {
  if (!resumeText || resumeText.trim().length < 120) {
    throw Object.assign(
      new Error("Please paste a more complete resume so the analysis has enough context."),
      { status: 400 }
    );
  }

  if (!roleProfiles[targetRole]) {
    throw Object.assign(new Error("Select a valid target role."), { status: 400 });
  }

  const normalizedText = resumeText.trim();
  const detectedSkills = extractSkillsFromText(normalizedText);
  const missingSkills = roleProfiles[targetRole].requiredSkills.filter(
    (skill) => !detectedSkills.includes(skill)
  );
  const scoreBreakdown = buildScoreBreakdown({
    resumeText: normalizedText,
    targetRole,
    detectedSkills,
    missingSkills
  });
  const score = scoreBreakdown.reduce((total, item) => total + item.value, 0);
  const strengths = buildStrengths({ detectedSkills, resumeText: normalizedText });
  const suggestions = buildSuggestions({ resumeText: normalizedText, missingSkills });
  const matchedJobs = await getJobMatches({ skills: detectedSkills, targetRole, limit: 3 });
  const coach = await generateResumeCoach({
    targetRole,
    resumeText: normalizedText,
    score,
    strengths,
    suggestions,
    detectedSkills,
    missingSkills
  });

  return dataStore.createAnalysis({
    id: randomUUID(),
    userId,
    targetRole,
    score,
    scoreBreakdown,
    detectedSkills,
    missingSkills,
    strengths,
    suggestions,
    coach,
    mode: coach.mode,
    matchedJobs,
    resumePreview: normalizedText.slice(0, 180),
    createdAt: new Date().toISOString()
  });
};
