import {
  createApplication,
  deleteApplication,
  listApplications,
  updateApplication
} from "../services/applicationService.js";

export const getApplications = async (req, res) => {
  res.json({ items: await listApplications(req.user.userId) });
};

export const createApplicationItem = async (req, res) => {
  const item = await createApplication({
    userId: req.user.userId,
    analysisId: req.body.analysisId,
    jobId: req.body.jobId,
    status: req.body.status,
    notes: req.body.notes,
    followUpDate: req.body.followUpDate,
    source: req.body.source
  });

  res.status(201).json({ item });
};

export const updateApplicationItem = async (req, res) => {
  const item = await updateApplication({
    userId: req.user.userId,
    applicationId: req.params.applicationId,
    status: req.body.status,
    notes: req.body.notes,
    followUpDate: req.body.followUpDate
  });

  res.json({ item });
};

export const deleteApplicationItem = async (req, res) => {
  const item = await deleteApplication({
    userId: req.user.userId,
    applicationId: req.params.applicationId
  });

  res.json({ item });
};
