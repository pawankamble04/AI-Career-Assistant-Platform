import { randomUUID } from "crypto";
import { jobs as seededJobs } from "../data/jobs.js";
import { dataStore } from "../db/dataStore.js";

const normalizeSkills = (skills = []) =>
  [...new Set(
    (Array.isArray(skills) ? skills : String(skills).split(","))
      .map((skill) => String(skill).trim().toLowerCase())
      .filter(Boolean)
  )];

const scoreJobMatch = ({ job, skills }) => {
  const matchedSkills = job.requiredSkills.filter((skill) => skills.includes(skill));
  const preferredMatches = job.preferredSkills.filter((skill) => skills.includes(skill));
  const matchPercentage = Math.round(
    ((matchedSkills.length + preferredMatches.length * 0.35) / Math.max(job.requiredSkills.length, 1)) *
      100
  );

  return {
    ...job,
    matchPercentage: Math.min(matchPercentage, 100),
    matchedSkills,
    missingSkills: job.requiredSkills.filter((skill) => !skills.includes(skill))
  };
};

const shapeSeedJob = (job) => {
  const timestamp = new Date().toISOString();

  return {
    ...job,
    requiredSkills: normalizeSkills(job.requiredSkills),
    preferredSkills: normalizeSkills(job.preferredSkills),
    source: "seed",
    status: "active",
    createdBy: "system",
    createdAt: timestamp,
    updatedAt: timestamp
  };
};

const requireRecruiter = async (userId) => {
  const user = await dataStore.findUserById(userId);

  if (!user || user.role !== "recruiter") {
    throw Object.assign(new Error("Recruiter access is required for that action."), {
      status: 403
    });
  }

  return user;
};

export const ensureJobCatalog = async () => {
  const count = await dataStore.countJobs();

  if (count > 0) {
    return;
  }

  await dataStore.createJobs(seededJobs.map(shapeSeedJob));
};

export const listJobs = async ({ targetRole, status = "active" } = {}) => {
  await ensureJobCatalog();
  return dataStore.listJobs({ targetRole, status });
};

export const getJobMatches = async ({ skills, targetRole, limit = 6 }) => {
  const jobs = await listJobs({ targetRole, status: "active" });

  return jobs
    .map((job) => scoreJobMatch({ job, skills }))
    .sort((left, right) => {
      if (right.matchPercentage !== left.matchPercentage) {
        return right.matchPercentage - left.matchPercentage;
      }

      return left.missingSkills.length - right.missingSkills.length;
    })
    .slice(0, limit);
};

const validateJobPayload = ({
  title,
  company,
  targetRole,
  requiredSkills,
  description
}) => {
  if (!title || !company || !targetRole || !description) {
    throw Object.assign(
      new Error("Title, company, target role, and description are required."),
      { status: 400 }
    );
  }

  if (!requiredSkills.length) {
    throw Object.assign(new Error("At least one required skill is needed."), {
      status: 400
    });
  }
};

export const createJob = async ({ userId, payload }) => {
  await requireRecruiter(userId);

  const requiredSkills = normalizeSkills(payload.requiredSkills);
  const preferredSkills = normalizeSkills(payload.preferredSkills);

  validateJobPayload({
    title: payload.title?.trim(),
    company: payload.company?.trim(),
    targetRole: payload.targetRole?.trim(),
    requiredSkills,
    description: payload.description?.trim()
  });

  const timestamp = new Date().toISOString();

  return dataStore.createJob({
    id: randomUUID(),
    title: payload.title.trim(),
    company: payload.company.trim(),
    location: String(payload.location || "").trim(),
    targetRole: payload.targetRole.trim(),
    requiredSkills,
    preferredSkills,
    description: payload.description.trim(),
    source: payload.source || "manual",
    status: payload.status || "active",
    createdBy: userId,
    createdAt: timestamp,
    updatedAt: timestamp
  });
};

export const updateJob = async ({ userId, jobId, payload }) => {
  await requireRecruiter(userId);
  const currentJob = await dataStore.findJobById(jobId);

  if (!currentJob) {
    throw Object.assign(new Error("Job not found."), { status: 404 });
  }

  const nextRequiredSkills =
    payload.requiredSkills === undefined
      ? currentJob.requiredSkills
      : normalizeSkills(payload.requiredSkills);
  const nextPreferredSkills =
    payload.preferredSkills === undefined
      ? currentJob.preferredSkills
      : normalizeSkills(payload.preferredSkills);

  const nextJob = {
    title: payload.title === undefined ? currentJob.title : String(payload.title).trim(),
    company: payload.company === undefined ? currentJob.company : String(payload.company).trim(),
    location: payload.location === undefined ? currentJob.location : String(payload.location).trim(),
    targetRole:
      payload.targetRole === undefined ? currentJob.targetRole : String(payload.targetRole).trim(),
    description:
      payload.description === undefined
        ? currentJob.description
        : String(payload.description).trim(),
    status: payload.status === undefined ? currentJob.status : String(payload.status).trim(),
    requiredSkills: nextRequiredSkills,
    preferredSkills: nextPreferredSkills
  };

  validateJobPayload(nextJob);

  return dataStore.updateJob(jobId, {
    ...nextJob,
    updatedAt: new Date().toISOString()
  });
};

export const deleteJob = async ({ userId, jobId }) => {
  await requireRecruiter(userId);
  const deletedJob = await dataStore.deleteJob(jobId);

  if (!deletedJob) {
    throw Object.assign(new Error("Job not found."), { status: 404 });
  }

  return deletedJob;
};

export const seedDefaultJobs = async ({ userId }) => {
  await requireRecruiter(userId);
  return dataStore.createJobs(seededJobs.map(shapeSeedJob));
};
