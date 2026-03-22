import { env } from "../config/env.js";
import { interviewBank } from "../data/interviewBank.js";
import { roleProfiles } from "../data/roleProfiles.js";
import { dataStore } from "../db/dataStore.js";
import { generateInterviewQuestionSet } from "./openaiService.js";

const buildTemplateQuestion = (skill, difficulty) => ({
  skill,
  difficulty,
  question: `How would you explain your understanding of ${skill} in a ${difficulty} interview round?`,
  answer: `Start with the core definition of ${skill}, describe where you used it in a project, and explain one tradeoff or real-world challenge you handled.`
});

const buildFallbackQuestions = ({ selectedAnalysis, difficulty, count }) => {
  const roleFocus = roleProfiles[selectedAnalysis.targetRole]?.interviewFocus || [];
  const prioritySkills = [
    ...selectedAnalysis.missingSkills,
    ...selectedAnalysis.detectedSkills,
    ...roleFocus
  ];
  const uniqueSkills = [...new Set(prioritySkills)].slice(0, count);

  const questions = uniqueSkills.map((skill, index) => {
    const source = interviewBank[skill]?.[index % (interviewBank[skill]?.length || 1)];
    const fallback = buildTemplateQuestion(skill, difficulty);

    return {
      id: `${selectedAnalysis.id}-${index + 1}`,
      skill,
      difficulty,
      question: source?.question || fallback.question,
      answer: source?.answer || fallback.answer
    };
  });

  if (questions.length < count) {
    questions.push({
      id: `${selectedAnalysis.id}-generic`,
      skill: "communication",
      difficulty,
      ...interviewBank.generic[0]
    });
  }

  return {
    analysisId: selectedAnalysis.id,
    targetRole: selectedAnalysis.targetRole,
    mode: env.openAiApiKey ? "offline-fallback" : "offline-demo",
    questions: questions.slice(0, count)
  };
};

export const buildInterviewQuestions = async ({
  userId,
  analysisId,
  difficulty = "medium",
  count = 6
}) => {
  const analyses = await dataStore.listAnalysesByUser(userId);
  const selectedAnalysis = analysisId ? await dataStore.findAnalysisById(analysisId) : analyses[0];

  if (!selectedAnalysis || selectedAnalysis.userId !== userId) {
    throw Object.assign(new Error("Analyze a resume first to generate interview questions."), {
      status: 404
    });
  }

  const liveSet = await generateInterviewQuestionSet({
    analysis: selectedAnalysis,
    difficulty,
    count
  });

  if (liveSet?.questions?.length) {
    return {
      analysisId: selectedAnalysis.id,
      targetRole: selectedAnalysis.targetRole,
      mode: liveSet.mode,
      questions: liveSet.questions
    };
  }

  return buildFallbackQuestions({ selectedAnalysis, difficulty, count });
};
