import { memoryStore } from "./memoryStore.js";
import { AnalysisModel } from "../models/AnalysisModel.js";
import { ApplicationModel } from "../models/ApplicationModel.js";
import { JobModel } from "../models/JobModel.js";
import { PromptModel } from "../models/PromptModel.js";
import { PromptRunModel } from "../models/PromptRunModel.js";
import { UserModel } from "../models/UserModel.js";
import { isMongoEnabled } from "./database.js";

const normalize = (document) => {
  if (!document) {
    return null;
  }

  if (typeof document.toObject === "function") {
    const value = document.toObject();
    delete value._id;
    return value;
  }

  const value = { ...document };
  delete value._id;
  return value;
};

const isDuplicateEmailError = (error) =>
  error?.code === 11000 &&
  Boolean(error?.keyPattern?.email || error?.keyValue?.email);

export const dataStore = {
  async createUser(user) {
    if (!isMongoEnabled()) {
      return memoryStore.createUser(user);
    }

    try {
      const created = await UserModel.create(user);
      return normalize(created);
    } catch (error) {
      if (isDuplicateEmailError(error)) {
        throw Object.assign(new Error("An account already exists for that email."), {
          status: 409
        });
      }

      throw error;
    }
  },

  async findUserByEmail(email) {
    if (!isMongoEnabled()) {
      return memoryStore.findUserByEmail(email);
    }

    const user = await UserModel.findOne({ email: email.toLowerCase() }).lean();
    return normalize(user);
  },

  async findUserById(userId) {
    if (!isMongoEnabled()) {
      return memoryStore.findUserById(userId);
    }

    const user = await UserModel.findOne({ id: userId }).lean();
    return normalize(user);
  },

  async createAnalysis(analysis) {
    if (!isMongoEnabled()) {
      return memoryStore.createAnalysis(analysis);
    }

    const created = await AnalysisModel.create(analysis);
    return normalize(created);
  },

  async listAnalysesByUser(userId) {
    if (!isMongoEnabled()) {
      return memoryStore.listAnalysesByUser(userId);
    }

    const analyses = await AnalysisModel.find({ userId }).sort({ createdAt: -1 }).lean();
    return analyses.map(normalize);
  },

  async findAnalysisById(id) {
    if (!isMongoEnabled()) {
      return memoryStore.findAnalysisById(id);
    }

    const analysis = await AnalysisModel.findOne({ id }).lean();
    return normalize(analysis);
  },

  async createPrompt(prompt) {
    if (!isMongoEnabled()) {
      return memoryStore.createPrompt(prompt);
    }

    const created = await PromptModel.create(prompt);
    return normalize(created);
  },

  async findPromptById(id) {
    if (!isMongoEnabled()) {
      return memoryStore.findPromptById(id);
    }

    const prompt = await PromptModel.findOne({ id }).lean();
    return normalize(prompt);
  },

  async updatePrompt(id, updates) {
    if (!isMongoEnabled()) {
      return memoryStore.updatePrompt(id, updates);
    }

    const updated = await PromptModel.findOneAndUpdate(
      { id },
      { $set: updates },
      { new: true }
    ).lean();

    return normalize(updated);
  },

  async deletePrompt(id) {
    if (!isMongoEnabled()) {
      return memoryStore.deletePrompt(id);
    }

    const deleted = await PromptModel.findOneAndDelete({ id }).lean();
    return normalize(deleted);
  },

  async listPromptsByUser(userId, limit = 10) {
    if (!isMongoEnabled()) {
      return memoryStore.listPromptsByUser(userId, limit);
    }

    const prompts = await PromptModel.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return prompts.map(normalize);
  },

  async createJobs(jobs) {
    if (!isMongoEnabled()) {
      return memoryStore.createJobs(jobs);
    }

    if (!jobs.length) {
      return [];
    }

    const created = await JobModel.insertMany(jobs, {
      ordered: false
    }).catch((error) => {
      if (error?.writeErrors?.length) {
        return [];
      }

      throw error;
    });

    return Array.isArray(created) ? created.map(normalize) : [];
  },

  async createJob(job) {
    if (!isMongoEnabled()) {
      return memoryStore.createJob(job);
    }

    const created = await JobModel.create(job);
    return normalize(created);
  },

  async countJobs() {
    if (!isMongoEnabled()) {
      return memoryStore.countJobs();
    }

    return JobModel.countDocuments({});
  },

  async listJobs({ targetRole, status } = {}) {
    if (!isMongoEnabled()) {
      return memoryStore.listJobs({ targetRole, status });
    }

    const query = {};

    if (targetRole) {
      query.targetRole = targetRole;
    }

    if (status) {
      query.status = status;
    }

    const jobs = await JobModel.find(query).sort({ createdAt: -1 }).lean();
    return jobs.map(normalize);
  },

  async findJobById(id) {
    if (!isMongoEnabled()) {
      return memoryStore.findJobById(id);
    }

    const job = await JobModel.findOne({ id }).lean();
    return normalize(job);
  },

  async updateJob(id, updates) {
    if (!isMongoEnabled()) {
      return memoryStore.updateJob(id, updates);
    }

    const updated = await JobModel.findOneAndUpdate(
      { id },
      { $set: updates },
      { new: true }
    ).lean();

    return normalize(updated);
  },

  async deleteJob(id) {
    if (!isMongoEnabled()) {
      return memoryStore.deleteJob(id);
    }

    const deleted = await JobModel.findOneAndDelete({ id }).lean();
    return normalize(deleted);
  },

  async createApplication(application) {
    if (!isMongoEnabled()) {
      return memoryStore.createApplication(application);
    }

    const created = await ApplicationModel.create(application);
    return normalize(created);
  },

  async listApplicationsByUser(userId) {
    if (!isMongoEnabled()) {
      return memoryStore.listApplicationsByUser(userId);
    }

    const applications = await ApplicationModel.find({ userId })
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();

    return applications.map(normalize);
  },

  async findApplicationById(id) {
    if (!isMongoEnabled()) {
      return memoryStore.findApplicationById(id);
    }

    const application = await ApplicationModel.findOne({ id }).lean();
    return normalize(application);
  },

  async updateApplication(id, updates) {
    if (!isMongoEnabled()) {
      return memoryStore.updateApplication(id, updates);
    }

    const updated = await ApplicationModel.findOneAndUpdate(
      { id },
      { $set: updates },
      { new: true }
    ).lean();

    return normalize(updated);
  },

  async deleteApplication(id) {
    if (!isMongoEnabled()) {
      return memoryStore.deleteApplication(id);
    }

    const deleted = await ApplicationModel.findOneAndDelete({ id }).lean();
    return normalize(deleted);
  },

  async createPromptRun(promptRun) {
    if (!isMongoEnabled()) {
      return memoryStore.createPromptRun(promptRun);
    }

    const created = await PromptRunModel.create(promptRun);
    return normalize(created);
  },

  async listPromptRunsByUser(userId, limit = 10) {
    if (!isMongoEnabled()) {
      return memoryStore.listPromptRunsByUser(userId, limit);
    }

    const promptRuns = await PromptRunModel.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return promptRuns.map(normalize);
  }
};
