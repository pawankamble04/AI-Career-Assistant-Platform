import { useEffect, useState } from "react";
import { SectionCard } from "../components/SectionCard.jsx";
import { roleOptions } from "../constants/roles.js";
import { jobsApi } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const emptyJobForm = {
  title: "",
  company: "",
  location: "",
  targetRole: roleOptions[0],
  requiredSkills: "",
  preferredSkills: "",
  description: ""
};

export const RecruiterJobsPage = () => {
  const { token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyJobForm);
  const [editingJobId, setEditingJobId] = useState("");
  const [editingDraft, setEditingDraft] = useState(emptyJobForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const loadJobs = async () => {
    const payload = await jobsApi.list(token, { status: "all" });
    setJobs(payload.jobs);
  };

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    loadJobs()
      .catch((requestError) => {
        if (!ignore) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [token]);

  const handleFormChange = (field, value, mode = "create") => {
    if (mode === "edit") {
      setEditingDraft((current) => ({
        ...current,
        [field]: value
      }));
      return;
    }

    setForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  const shapeJobPayload = (values) => ({
    ...values,
    requiredSkills: values.requiredSkills,
    preferredSkills: values.preferredSkills,
    status: "active"
  });

  const beginEdit = (job) => {
    setEditingJobId(job.id);
    setEditingDraft({
      title: job.title,
      company: job.company,
      location: job.location,
      targetRole: job.targetRole,
      requiredSkills: job.requiredSkills.join(", "),
      preferredSkills: job.preferredSkills.join(", "),
      description: job.description
    });
  };

  const cancelEdit = () => {
    setEditingJobId("");
    setEditingDraft(emptyJobForm);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = await jobsApi.create(token, shapeJobPayload(form));
      setJobs((current) => [payload.job, ...current]);
      setForm(emptyJobForm);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (jobId) => {
    try {
      setSubmitting(true);
      const payload = await jobsApi.update(token, jobId, shapeJobPayload(editingDraft));
      setJobs((current) => current.map((job) => (job.id === jobId ? payload.job : job)));
      cancelEdit();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (jobId) => {
    try {
      setDeletingId(jobId);
      await jobsApi.remove(token, jobId);
      setJobs((current) => current.filter((job) => job.id !== jobId));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingId("");
    }
  };

  const handleSeed = async () => {
    try {
      setSeeding(true);
      await jobsApi.seed(token);
      await loadJobs();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return <div className="screen-state">Loading recruiter job console...</div>;
  }

  if (error && !jobs.length) {
    return <div className="screen-state">{error}</div>;
  }

  return (
    <div className="page-grid">
      <SectionCard
        title="Recruiter jobs console"
        subtitle="Seed the catalog, post openings, and keep role requirements current for candidates"
        actions={
          <button className="ghost-button" disabled={seeding} onClick={handleSeed} type="button">
            {seeding ? "Seeding..." : "Seed default jobs"}
          </button>
        }
      >
        <form className="form-stack" onSubmit={handleCreate}>
          <div className="recruiter-form-grid">
            <label className="search-field">
              <span>Job title</span>
              <input
                value={form.title}
                onChange={(event) => handleFormChange("title", event.target.value)}
                type="text"
                required
              />
            </label>
            <label className="search-field">
              <span>Company</span>
              <input
                value={form.company}
                onChange={(event) => handleFormChange("company", event.target.value)}
                type="text"
                required
              />
            </label>
            <label className="search-field">
              <span>Location</span>
              <input
                value={form.location}
                onChange={(event) => handleFormChange("location", event.target.value)}
                type="text"
              />
            </label>
            <label className="search-field">
              <span>Target role</span>
              <select
                value={form.targetRole}
                onChange={(event) => handleFormChange("targetRole", event.target.value)}
              >
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="search-field">
            <span>Required skills</span>
            <input
              value={form.requiredSkills}
              onChange={(event) => handleFormChange("requiredSkills", event.target.value)}
              placeholder="react, javascript, css"
              type="text"
              required
            />
          </label>
          <label className="search-field">
            <span>Preferred skills</span>
            <input
              value={form.preferredSkills}
              onChange={(event) => handleFormChange("preferredSkills", event.target.value)}
              placeholder="typescript, testing"
              type="text"
            />
          </label>
          <label className="search-field">
            <span>Description</span>
            <textarea
              rows={4}
              value={form.description}
              onChange={(event) => handleFormChange("description", event.target.value)}
              required
            />
          </label>
          {error ? <p className="error-copy">{error}</p> : null}
          <button className="primary-button" disabled={submitting} type="submit">
            {submitting ? "Posting..." : "Post job"}
          </button>
        </form>
      </SectionCard>

      <SectionCard title="Live job catalog" subtitle={`${jobs.length} roles currently available in the workspace`}>
        {jobs.length ? (
          <div className="recruiter-job-list">
            {jobs.map((job) => (
              <article className="recruiter-job-card" key={job.id}>
                <div className="recruiter-job-head">
                  <div>
                    <p className="eyebrow">{job.company}</p>
                    <h3>{job.title}</h3>
                    <p className="muted-copy">
                      {job.location || "Remote"} | {job.targetRole} | {job.source}
                    </p>
                  </div>
                  <span className="mode-badge">{job.status}</span>
                </div>

                {editingJobId === job.id ? (
                  <div className="prompt-edit-stack">
                    <div className="recruiter-form-grid">
                      <label className="search-field">
                        <span>Job title</span>
                        <input
                          value={editingDraft.title}
                          onChange={(event) => handleFormChange("title", event.target.value, "edit")}
                          type="text"
                        />
                      </label>
                      <label className="search-field">
                        <span>Company</span>
                        <input
                          value={editingDraft.company}
                          onChange={(event) => handleFormChange("company", event.target.value, "edit")}
                          type="text"
                        />
                      </label>
                      <label className="search-field">
                        <span>Location</span>
                        <input
                          value={editingDraft.location}
                          onChange={(event) => handleFormChange("location", event.target.value, "edit")}
                          type="text"
                        />
                      </label>
                      <label className="search-field">
                        <span>Target role</span>
                        <select
                          value={editingDraft.targetRole}
                          onChange={(event) => handleFormChange("targetRole", event.target.value, "edit")}
                        >
                          {roleOptions.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="search-field">
                      <span>Required skills</span>
                      <input
                        value={editingDraft.requiredSkills}
                        onChange={(event) => handleFormChange("requiredSkills", event.target.value, "edit")}
                        type="text"
                      />
                    </label>
                    <label className="search-field">
                      <span>Preferred skills</span>
                      <input
                        value={editingDraft.preferredSkills}
                        onChange={(event) => handleFormChange("preferredSkills", event.target.value, "edit")}
                        type="text"
                      />
                    </label>
                    <label className="search-field">
                      <span>Description</span>
                      <textarea
                        rows={4}
                        value={editingDraft.description}
                        onChange={(event) => handleFormChange("description", event.target.value, "edit")}
                      />
                    </label>
                    <div className="prompt-history-actions">
                      <button className="primary-button" onClick={() => handleUpdate(job.id)} type="button">
                        Save changes
                      </button>
                      <button className="ghost-button" onClick={cancelEdit} type="button">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p>{job.description}</p>
                    <div className="job-detail-block">
                      <strong>Required skills</strong>
                      <p className="muted-copy">{job.requiredSkills.join(", ")}</p>
                    </div>
                    <div className="job-detail-block">
                      <strong>Preferred skills</strong>
                      <p className="muted-copy">
                        {job.preferredSkills.length ? job.preferredSkills.join(", ") : "None"}
                      </p>
                    </div>
                    <div className="prompt-history-actions">
                      <button className="ghost-button" onClick={() => beginEdit(job)} type="button">
                        Edit
                      </button>
                      <button
                        className="ghost-button danger-button"
                        disabled={deletingId === job.id}
                        onClick={() => handleDelete(job.id)}
                        type="button"
                      >
                        {deletingId === job.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="muted-copy">No jobs yet. Seed the defaults or post the first opening above.</p>
        )}
      </SectionCard>
    </div>
  );
};
