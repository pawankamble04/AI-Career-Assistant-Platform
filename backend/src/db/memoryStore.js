const store = {
  users: [],
  analyses: [],
  prompts: [],
  jobs: [],
  applications: [],
  promptRuns: []
};

export const memoryStore = {
  createUser(user) {
    store.users.push(user);
    return user;
  },
  findUserByEmail(email) {
    return store.users.find((user) => user.email === email.toLowerCase()) || null;
  },
  findUserById(userId) {
    return store.users.find((user) => user.id === userId) || null;
  },
  createAnalysis(analysis) {
    store.analyses.push(analysis);
    return analysis;
  },
  listAnalysesByUser(userId) {
    return store.analyses
      .filter((analysis) => analysis.userId === userId)
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  },
  findAnalysisById(id) {
    return store.analyses.find((analysis) => analysis.id === id) || null;
  },
  createPrompt(prompt) {
    store.prompts.push(prompt);
    return prompt;
  },
  findPromptById(id) {
    return store.prompts.find((prompt) => prompt.id === id) || null;
  },
  updatePrompt(id, updates) {
    const index = store.prompts.findIndex((prompt) => prompt.id === id);

    if (index === -1) {
      return null;
    }

    store.prompts[index] = {
      ...store.prompts[index],
      ...updates
    };

    return store.prompts[index];
  },
  deletePrompt(id) {
    const index = store.prompts.findIndex((prompt) => prompt.id === id);

    if (index === -1) {
      return null;
    }

    const [deletedPrompt] = store.prompts.splice(index, 1);
    return deletedPrompt;
  },
  listPromptsByUser(userId, limit = 10) {
    return store.prompts
      .filter((prompt) => prompt.userId === userId)
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
      .slice(0, limit);
  },
  createJobs(jobs) {
    const existingIds = new Set(store.jobs.map((job) => job.id));
    const nextJobs = jobs.filter((job) => !existingIds.has(job.id));
    store.jobs.push(...nextJobs);
    return nextJobs;
  },
  createJob(job) {
    store.jobs.push(job);
    return job;
  },
  listJobs({ targetRole, status } = {}) {
    return store.jobs
      .filter((job) => !targetRole || job.targetRole === targetRole)
      .filter((job) => !status || job.status === status)
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  },
  countJobs() {
    return store.jobs.length;
  },
  findJobById(id) {
    return store.jobs.find((job) => job.id === id) || null;
  },
  updateJob(id, updates) {
    const index = store.jobs.findIndex((job) => job.id === id);

    if (index === -1) {
      return null;
    }

    store.jobs[index] = {
      ...store.jobs[index],
      ...updates
    };

    return store.jobs[index];
  },
  deleteJob(id) {
    const index = store.jobs.findIndex((job) => job.id === id);

    if (index === -1) {
      return null;
    }

    const [deletedJob] = store.jobs.splice(index, 1);
    return deletedJob;
  },
  createApplication(application) {
    store.applications.push(application);
    return application;
  },
  listApplicationsByUser(userId) {
    return store.applications
      .filter((application) => application.userId === userId)
      .sort((left, right) => new Date(right.updatedAt || right.createdAt) - new Date(left.updatedAt || left.createdAt));
  },
  findApplicationById(id) {
    return store.applications.find((application) => application.id === id) || null;
  },
  updateApplication(id, updates) {
    const index = store.applications.findIndex((application) => application.id === id);

    if (index === -1) {
      return null;
    }

    store.applications[index] = {
      ...store.applications[index],
      ...updates
    };

    return store.applications[index];
  },
  deleteApplication(id) {
    const index = store.applications.findIndex((application) => application.id === id);

    if (index === -1) {
      return null;
    }

    const [deletedApplication] = store.applications.splice(index, 1);
    return deletedApplication;
  },
  createPromptRun(promptRun) {
    store.promptRuns.push(promptRun);
    return promptRun;
  },
  listPromptRunsByUser(userId, limit = 10) {
    return store.promptRuns
      .filter((run) => run.userId === userId)
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
      .slice(0, limit);
  }
};
