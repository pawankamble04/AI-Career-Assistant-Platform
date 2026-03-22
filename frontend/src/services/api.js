import { clearSession } from "../utils/storage.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";
export const AUTH_UNAUTHORIZED_EVENT = "career-ai:unauthorized";

const notifyUnauthorized = () => {
  clearSession();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT));
  }
};

const createNetworkError = () =>
  new Error("Could not reach the API. Check that the backend is running and VITE_API_BASE_URL is correct.");

const parseFileName = (contentDisposition) => {
  if (!contentDisposition) {
    return "";
  }

  const utfMatch = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);

  if (utfMatch?.[1]) {
    return decodeURIComponent(utfMatch[1]);
  }

  const simpleMatch = contentDisposition.match(/filename="?([^"]+)"?/i);
  return simpleMatch?.[1] || "";
};

const request = async (path, { method = "GET", token = "", body, formData } = {}) => {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body) {
    headers["Content-Type"] = "application/json";
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: formData || (body ? JSON.stringify(body) : undefined)
    });
  } catch {
    throw createNetworkError();
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token) {
      notifyUnauthorized();
    }

    throw new Error(payload.message || "Request failed.");
  }

  return payload;
};

const downloadRequest = async (path, { method = "GET", token = "" } = {}) => {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers
    });
  } catch {
    throw createNetworkError();
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));

    if (response.status === 401 && token) {
      notifyUnauthorized();
    }

    throw new Error(payload.message || "Download failed.");
  }

  return {
    blob: await response.blob(),
    fileName: parseFileName(response.headers.get("content-disposition"))
  };
};

export const authApi = {
  login: (credentials) =>
    request("/auth/login", { method: "POST", body: credentials }),
  register: (payload) =>
    request("/auth/register", { method: "POST", body: payload }),
  me: (token) => request("/auth/me", { token })
};

export const resumeApi = {
  parsePdf: (token, file) => {
    const formData = new FormData();
    formData.append("resume", file);

    return request("/resumes/parse", {
      method: "POST",
      token,
      formData
    });
  },
  analyzePdf: (token, { file, targetRole }) => {
    const formData = new FormData();
    formData.append("resume", file);
    formData.append("targetRole", targetRole);

    return request("/resumes/analyze-pdf", {
      method: "POST",
      token,
      formData
    });
  },
  analyze: (token, payload) =>
    request("/resumes/analyze", { method: "POST", token, body: payload })
};

export const jobsApi = {
  list: (token, query = {}) => {
    const params = new URLSearchParams();

    if (query.targetRole) {
      params.set("targetRole", query.targetRole);
    }

    if (query.status) {
      params.set("status", query.status);
    }

    return request(`/jobs${params.size ? `?${params.toString()}` : ""}`, {
      token
    });
  },
  recommendations: (token, analysisId) =>
    request(`/jobs/recommendations${analysisId ? `?analysisId=${analysisId}` : ""}`, {
      token
    }),
  create: (token, payload) =>
    request("/jobs", { method: "POST", token, body: payload }),
  update: (token, jobId, payload) =>
    request(`/jobs/${jobId}`, { method: "PUT", token, body: payload }),
  remove: (token, jobId) =>
    request(`/jobs/${jobId}`, { method: "DELETE", token }),
  seed: (token) =>
    request("/jobs/seed", { method: "POST", token })
};

export const applicationsApi = {
  list: (token) => request("/applications", { token }),
  create: (token, payload) =>
    request("/applications", { method: "POST", token, body: payload }),
  update: (token, applicationId, payload) =>
    request(`/applications/${applicationId}`, { method: "PUT", token, body: payload }),
  remove: (token, applicationId) =>
    request(`/applications/${applicationId}`, { method: "DELETE", token })
};

export const interviewApi = {
  questions: (token, payload) =>
    request("/interview/questions", { method: "POST", token, body: payload })
};

export const historyApi = {
  list: (token) => request("/history", { token }),
  summary: (token) => request("/history/summary", { token }),
  exportReport: (token, analysisId) =>
    downloadRequest(`/history/${analysisId}/export`, { token })
};

export const promptApi = {
  list: (token, limit = 8) => request(`/prompts?limit=${limit}`, { token }),
  save: (token, payload) =>
    request("/prompts", { method: "POST", token, body: payload }),
  run: (token, payload) =>
    request("/prompts/run", { method: "POST", token, body: payload }),
  runSaved: (token, promptId) =>
    request(`/prompts/${promptId}/run`, { method: "POST", token }),
  update: (token, promptId, payload) =>
    request(`/prompts/${promptId}`, { method: "PUT", token, body: payload }),
  remove: (token, promptId) =>
    request(`/prompts/${promptId}`, { method: "DELETE", token })
};
