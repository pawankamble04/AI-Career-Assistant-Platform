import { dataStore } from "../db/dataStore.js";
import {
  createJob,
  deleteJob,
  getJobMatches,
  listJobs,
  seedDefaultJobs,
  updateJob
} from "../services/jobService.js";

export const getJobs = async (req, res) => {
  res.json({
    jobs: await listJobs({
      targetRole: req.query.targetRole,
      status: req.query.status === "all" ? undefined : req.query.status || undefined
    })
  });
};

export const getRecommendations = async (req, res) => {
  const userAnalyses = await dataStore.listAnalysesByUser(req.user.userId);
  const analysis = req.query.analysisId
    ? await dataStore.findAnalysisById(req.query.analysisId)
    : userAnalyses[0];

  if (!analysis || analysis.userId !== req.user.userId) {
    return res.status(404).json({
      message: "Analyze a resume first to unlock tailored job matches."
    });
  }

  return res.json({
    analysisId: analysis.id,
    targetRole: analysis.targetRole,
    matches: await getJobMatches({
      skills: analysis.detectedSkills,
      targetRole: analysis.targetRole
    })
  });
};

export const createJobItem = async (req, res) => {
  const job = await createJob({
    userId: req.user.userId,
    payload: req.body
  });

  res.status(201).json({ job });
};

export const updateJobItem = async (req, res) => {
  const job = await updateJob({
    userId: req.user.userId,
    jobId: req.params.jobId,
    payload: req.body
  });

  res.json({ job });
};

export const deleteJobItem = async (req, res) => {
  const job = await deleteJob({
    userId: req.user.userId,
    jobId: req.params.jobId
  });

  res.json({ job });
};

export const seedJobs = async (req, res) => {
  const jobs = await seedDefaultJobs({
    userId: req.user.userId
  });

  res.status(201).json({ jobs });
};
