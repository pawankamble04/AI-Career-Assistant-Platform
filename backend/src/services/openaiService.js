import OpenAI from "openai";
import { env } from "../config/env.js";

let client;

const getClient = () => {
  if (!env.openAiApiKey) {
    return null;
  }

  if (!client) {
    client = new OpenAI({
      apiKey: env.openAiApiKey
    });
  }

  return client;
};

const parseStructuredResponse = (response) => {
  const firstContent = response.output?.[0]?.content?.[0];

  if (firstContent?.type === "refusal") {
    throw new Error(`OpenAI refused the request: ${firstContent.refusal}`);
  }

  if (response.status === "incomplete") {
    throw new Error(
      `OpenAI response incomplete: ${response.incomplete_details?.reason || "unknown"}`
    );
  }

  if (!response.output_text) {
    throw new Error("OpenAI returned no structured output.");
  }

  return JSON.parse(response.output_text);
};

const parseTextResponse = (response) => {
  const firstContent = response.output?.[0]?.content?.[0];

  if (firstContent?.type === "refusal") {
    throw new Error(`OpenAI refused the request: ${firstContent.refusal}`);
  }

  if (response.status === "incomplete") {
    throw new Error(
      `OpenAI response incomplete: ${response.incomplete_details?.reason || "unknown"}`
    );
  }

  if (!response.output_text) {
    throw new Error("OpenAI returned no text output.");
  }

  return response.output_text.trim();
};

const createStructuredResponse = async ({
  name,
  schema,
  systemPrompt,
  userPrompt,
  maxOutputTokens = 900
}) => {
  const openai = getClient();

  if (!openai) {
    return null;
  }

  const payload = {
    model: env.openAiModel,
    input: [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: userPrompt
      }
    ],
    max_output_tokens: maxOutputTokens,
    text: {
      format: {
        type: "json_schema",
        name,
        schema,
        strict: true
      }
    }
  };

  if (env.openAiModel.startsWith("gpt-5")) {
    payload.reasoning = {
      effort: env.openAiReasoningEffort
    };
  }

  const response = await openai.responses.create(payload);
  return parseStructuredResponse(response);
};

const createTextResponse = async ({
  systemPrompt,
  userPrompt,
  maxOutputTokens = 1200
}) => {
  const openai = getClient();

  if (!openai) {
    return null;
  }

  const payload = {
    model: env.openAiModel,
    input: [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: userPrompt
      }
    ],
    max_output_tokens: maxOutputTokens
  };

  if (env.openAiModel.startsWith("gpt-5")) {
    payload.reasoning = {
      effort: env.openAiReasoningEffort
    };
  }

  const response = await openai.responses.create(payload);
  return parseTextResponse(response);
};

const clampStringArray = (values = [], limit = 4) => {
  return values
    .filter(Boolean)
    .map((value) => String(value).trim())
    .filter(Boolean)
    .slice(0, limit);
};

export const buildOfflineResumeCoach = ({
  targetRole,
  score,
  strengths,
  suggestions,
  missingSkills
}) => {
  return {
    mode: env.openAiApiKey ? "offline-fallback" : "offline-demo",
    summary:
      score >= 75
        ? `Your resume already shows solid alignment for ${targetRole}, but it still needs sharper evidence and role-specific positioning.`
        : `Your resume has a workable foundation for ${targetRole}, but it needs clearer role alignment and stronger proof of impact.`,
    recruiterPerspective:
      missingSkills.length > 0
        ? `A recruiter would see some relevant signals, but the missing skills around ${missingSkills
            .slice(0, 3)
            .join(", ")} make the profile feel only partially targeted.`
        : `A recruiter would likely see this as reasonably targeted, especially if the strongest skills are backed by measurable outcomes.`,
    strengths: clampStringArray(strengths),
    priorityFixes: clampStringArray(suggestions),
    interviewFocus: clampStringArray(missingSkills.length ? missingSkills : ["project storytelling", "impact metrics", "problem solving"])
  };
};

export const generateResumeCoach = async ({
  targetRole,
  resumeText,
  score,
  strengths,
  suggestions,
  detectedSkills,
  missingSkills
}) => {
  const fallback = buildOfflineResumeCoach({
    targetRole,
    score,
    strengths,
    suggestions,
    missingSkills
  });

  if (!env.openAiApiKey) {
    return fallback;
  }

  try {
    const result = await createStructuredResponse({
      name: "resume_coach_report",
      schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          recruiterPerspective: { type: "string" },
          strengths: {
            type: "array",
            items: { type: "string" }
          },
          priorityFixes: {
            type: "array",
            items: { type: "string" }
          },
          interviewFocus: {
            type: "array",
            items: { type: "string" }
          }
        },
        required: [
          "summary",
          "recruiterPerspective",
          "strengths",
          "priorityFixes",
          "interviewFocus"
        ],
        additionalProperties: false
      },
      systemPrompt:
        "You are an expert career coach. Ground every recommendation in the provided resume text and target role. Do not invent experience, skills, certifications, or achievements.",
      userPrompt: `Target role: ${targetRole}
Base score: ${score}/100
Detected skills: ${detectedSkills.join(", ") || "None"}
Missing skills: ${missingSkills.join(", ") || "None"}
Current rule-based strengths: ${strengths.join(" | ") || "None"}
Current rule-based suggestions: ${suggestions.join(" | ") || "None"}

Resume text:
${resumeText}`,
      maxOutputTokens: 900
    });

    const strengthsResult = clampStringArray(result.strengths, 4);
    const fixesResult = clampStringArray(result.priorityFixes, 4);
    const focusResult = clampStringArray(result.interviewFocus, 5);

    return {
      mode: "openai-live",
      summary: String(result.summary || fallback.summary).trim(),
      recruiterPerspective: String(
        result.recruiterPerspective || fallback.recruiterPerspective
      ).trim(),
      strengths: strengthsResult.length ? strengthsResult : fallback.strengths,
      priorityFixes: fixesResult.length ? fixesResult : fallback.priorityFixes,
      interviewFocus: focusResult.length ? focusResult : fallback.interviewFocus
    };
  } catch (error) {
    console.error("OpenAI resume coaching failed. Falling back to offline mode.", error);
    return fallback;
  }
};

const normalizeQuestionSet = (questions = [], count = 6, difficulty = "medium") => {
  return questions
    .filter((item) => item?.question && item?.answer)
    .slice(0, count)
    .map((item, index) => ({
      id: `ai-question-${index + 1}`,
      skill: String(item.skill || "general").trim() || "general",
      difficulty,
      question: String(item.question).trim(),
      answer: String(item.answer).trim()
    }));
};

export const generateInterviewQuestionSet = async ({
  analysis,
  difficulty,
  count
}) => {
  if (!env.openAiApiKey) {
    return null;
  }

  try {
    const result = await createStructuredResponse({
      name: "interview_question_set",
      schema: {
        type: "object",
        properties: {
          questions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                skill: { type: "string" },
                question: { type: "string" },
                answer: { type: "string" }
              },
              required: ["skill", "question", "answer"],
              additionalProperties: false
            }
          }
        },
        required: ["questions"],
        additionalProperties: false
      },
      systemPrompt:
        "You are an interview coach. Generate concise technical interview questions and short, accurate answers grounded in the candidate's current resume context and target role. Favor the missing skills first.",
      userPrompt: `Target role: ${analysis.targetRole}
Difficulty: ${difficulty}
Question count: ${count}
Detected skills: ${analysis.detectedSkills.join(", ") || "None"}
Missing skills: ${analysis.missingSkills.join(", ") || "None"}
Resume preview: ${analysis.resumePreview}`,
      maxOutputTokens: 1100
    });

    return {
      mode: "openai-live",
      questions: normalizeQuestionSet(result.questions, count, difficulty)
    };
  } catch (error) {
    console.error("OpenAI interview generation failed. Falling back to offline mode.", error);
    return null;
  }
};

const buildOfflinePromptSections = ({ mode, label, targetRole, extraContext = "" }) => {
  const roleText = targetRole || "your target role";
  const contextLine = extraContext
    ? `Extra context to keep in mind: ${extraContext}`
    : "Extra context to keep in mind: none provided.";

  if (mode === "resume") {
    return [
      `Here is a local execution preview for "${label}" focused on ${roleText}.`,
      "",
      "Recommended rewrite direction:",
      "1. Open with a sharper summary that names the target role and strongest technical stack.",
      "2. Rewrite project bullets around outcomes, metrics, and ownership instead of task lists.",
      "3. Pull missing skills closer to real project evidence so the resume feels more targeted.",
      "4. Make the first half of the resume carry the highest-value proof for recruiters.",
      "",
      contextLine
    ].join("\n");
  }

  if (mode === "interview") {
    return [
      `Here is a local execution preview for "${label}" focused on ${roleText}.`,
      "",
      "Interview drill plan:",
      "1. Start with fundamentals and then explain one real project example for each skill.",
      "2. Practice tradeoff questions, especially around architecture, debugging, and decision-making.",
      "3. Prepare one strong story about impact, one about failure, and one about collaboration.",
      "4. End each answer with what you learned or improved.",
      "",
      contextLine
    ].join("\n");
  }

  if (mode === "job") {
    return [
      `Here is a local execution preview for "${label}" focused on ${roleText}.`,
      "",
      "Application strategy:",
      "1. Tailor the top summary and skills section to the exact role language.",
      "2. Move the most relevant project or internship evidence above less relevant experience.",
      "3. Address the biggest missing skill honestly through adjacent proof and learning momentum.",
      "4. Write a short intro paragraph that connects your strongest experience to the job need.",
      "",
      contextLine
    ].join("\n");
  }

  return [
    `Here is a local execution preview for "${label}" focused on ${roleText}.`,
    "",
    "Brand direction:",
    "1. Build a concise professional identity around one role and two to three repeatable strengths.",
    "2. Use one clear tone across resume, LinkedIn, and project descriptions.",
    "3. Turn projects into proof of credibility, not just lists of tools.",
    "4. Keep messaging specific enough that recruiters know where to place you quickly.",
    "",
    contextLine
  ].join("\n");
};

export const executeCareerPrompt = async ({
  mode = "general",
  label = "Prompt run",
  targetRole = "",
  promptText,
  extraContext = ""
}) => {
  const fallback = {
    mode: env.openAiApiKey ? "offline-fallback" : "offline-demo",
    provider: env.openAiApiKey ? "fallback-runner" : "local-runner",
    output: buildOfflinePromptSections({
      mode,
      label,
      targetRole,
      extraContext
    }),
    generatedAt: new Date().toISOString()
  };

  if (!env.openAiApiKey) {
    return fallback;
  }

  try {
    const output = await createTextResponse({
      systemPrompt:
        "You are an expert AI career assistant. Follow the user's prompt exactly, stay grounded in the provided context, avoid inventing experience or achievements, and produce practical, polished output.",
      userPrompt: promptText,
      maxOutputTokens: 1400
    });

    return {
      mode: "openai-live",
      provider: "openai",
      output,
      generatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error("OpenAI prompt execution failed. Falling back to offline mode.", error);
    return fallback;
  }
};
