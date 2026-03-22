import { dataStore } from "../db/dataStore.js";
import { getPromptHistory, getPromptRunHistory } from "./promptService.js";

export const getAnalysisHistory = async (userId) => {
  return dataStore.listAnalysesByUser(userId);
};

export const getAnalysisForUser = async (userId, analysisId) => {
  const analysis = await dataStore.findAnalysisById(analysisId);

  if (!analysis || analysis.userId !== userId) {
    throw Object.assign(new Error("Analysis not found."), { status: 404 });
  }

  return analysis;
};

export const getHistorySummary = async (userId) => {
  const analyses = await dataStore.listAnalysesByUser(userId);
  const applications = await dataStore.listApplicationsByUser(userId);
  const prompts = await getPromptHistory(userId, 100);
  const promptRuns = await getPromptRunHistory(userId, 12);
  const latest = analyses[0] || null;
  const averageScore =
    analyses.length > 0
      ? Math.round(analyses.reduce((total, item) => total + item.score, 0) / analyses.length)
      : 0;
  const improvement = analyses.length > 1 ? latest.score - analyses[1].score : 0;

  const gapCounter = analyses.reduce((counter, analysis) => {
    analysis.missingSkills.forEach((skill) => {
      counter[skill] = (counter[skill] || 0) + 1;
    });
    return counter;
  }, {});

  const topSkillGaps = Object.entries(gapCounter)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 5)
    .map(([skill, frequency]) => ({ skill, frequency }));

  const roleCounter = analyses.reduce((counter, analysis) => {
    counter[analysis.targetRole] = (counter[analysis.targetRole] || 0) + 1;
    return counter;
  }, {});

  const roleBreakdown = Object.entries(roleCounter)
    .sort((left, right) => right[1] - left[1])
    .map(([role, count]) => ({ role, count }));

  const applicationStatusCounts = applications.reduce((counter, application) => {
    counter[application.status] = (counter[application.status] || 0) + 1;
    return counter;
  }, {});

  const now = Date.now();
  const upcomingFollowUps = applications.filter((application) => {
    if (!application.followUpDate) {
      return false;
    }

    const followUpTime = new Date(application.followUpDate).getTime();
    return followUpTime >= now - 86400000 && followUpTime <= now + 7 * 86400000;
  });

  return {
    totalAnalyses: analyses.length,
    averageScore,
    improvement,
    latestAnalysis: latest,
    scoreTrend: analyses
      .slice()
      .reverse()
      .map((analysis) => ({
        id: analysis.id,
        score: analysis.score,
        targetRole: analysis.targetRole,
        createdAt: analysis.createdAt
      })),
    topSkillGaps,
    roleBreakdown,
    applicationMetrics: {
      total: applications.length,
      saved: applicationStatusCounts.saved || 0,
      active:
        (applicationStatusCounts.applied || 0) +
        (applicationStatusCounts.screening || 0) +
        (applicationStatusCounts.interview || 0),
      offers: applicationStatusCounts.offer || 0,
      followUpsDue: upcomingFollowUps.length,
      statusCounts: applicationStatusCounts,
      recent: applications.slice(0, 4)
    },
    promptMetrics: {
      saved: prompts.length,
      runs: promptRuns.length,
      liveRuns: promptRuns.filter((item) => item.resultMode === "openai-live").length,
      recentRuns: promptRuns.slice(0, 4).map((item) => ({
        id: item.id,
        label: item.label,
        mode: item.mode,
        targetRole: item.targetRole,
        resultMode: item.resultMode,
        provider: item.provider,
        createdAt: item.createdAt,
        outputPreview: item.output.slice(0, 220)
      }))
    }
  };
};
