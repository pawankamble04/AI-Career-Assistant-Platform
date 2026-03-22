import { randomUUID } from "crypto";
import { dataStore } from "../db/dataStore.js";

export const applicationStatuses = [
  "saved",
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected"
];

const shapeApplication = (application) => ({
  id: application.id,
  analysisId: application.analysisId || "",
  job: application.job,
  status: application.status,
  notes: application.notes || "",
  followUpDate: application.followUpDate || "",
  source: application.source || "job-board",
  createdAt: application.createdAt,
  updatedAt: application.updatedAt || application.createdAt
});

const validateStatus = (status) => {
  if (!applicationStatuses.includes(status)) {
    throw Object.assign(new Error("Choose a valid application status."), {
      status: 400
    });
  }
};

const getOwnedApplication = async (userId, applicationId) => {
  const application = await dataStore.findApplicationById(applicationId);

  if (!application || application.userId !== userId) {
    throw Object.assign(new Error("Application not found."), {
      status: 404
    });
  }

  return application;
};

export const listApplications = async (userId) => {
  const applications = await dataStore.listApplicationsByUser(userId);
  return applications.map(shapeApplication);
};

export const createApplication = async ({
  userId,
  analysisId = "",
  jobId,
  status = "saved",
  notes = "",
  followUpDate = "",
  source = "job-board"
}) => {
  if (!jobId) {
    throw Object.assign(new Error("Pick a job before tracking an application."), {
      status: 400
    });
  }

  validateStatus(status);

  const job = await dataStore.findJobById(jobId);

  if (!job) {
    throw Object.assign(new Error("That job is no longer available."), {
      status: 404
    });
  }

  const existingApplications = await dataStore.listApplicationsByUser(userId);
  const existing = existingApplications.find((item) => item.job?.jobId === jobId);

  if (existing) {
    return shapeApplication(existing);
  }

  const timestamp = new Date().toISOString();
  const created = await dataStore.createApplication({
    id: randomUUID(),
    userId,
    analysisId,
    job: {
      jobId: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      targetRole: job.targetRole
    },
    status,
    notes: notes.trim(),
    followUpDate: followUpDate || "",
    source,
    createdAt: timestamp,
    updatedAt: timestamp
  });

  return shapeApplication(created);
};

export const updateApplication = async ({
  userId,
  applicationId,
  status,
  notes,
  followUpDate
}) => {
  const currentApplication = await getOwnedApplication(userId, applicationId);
  const nextStatus = status || currentApplication.status;

  validateStatus(nextStatus);

  const updated = await dataStore.updateApplication(applicationId, {
    status: nextStatus,
    notes: notes === undefined ? currentApplication.notes : String(notes).trim(),
    followUpDate:
      followUpDate === undefined ? currentApplication.followUpDate : String(followUpDate),
    updatedAt: new Date().toISOString()
  });

  return shapeApplication(updated);
};

export const deleteApplication = async ({ userId, applicationId }) => {
  await getOwnedApplication(userId, applicationId);
  const deleted = await dataStore.deleteApplication(applicationId);
  return shapeApplication(deleted);
};
