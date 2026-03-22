import { useEffect, useState } from "react";
import { SectionCard } from "../components/SectionCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { applicationsApi } from "../services/api.js";

const applicationStatuses = [
  "saved",
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected"
];

export const ApplicationsPage = () => {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [savingId, setSavingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    applicationsApi
      .list(token)
      .then((payload) => {
        if (!ignore) {
          setItems(payload.items);
          setDrafts(
            payload.items.reduce((lookup, item) => {
              lookup[item.id] = {
                status: item.status,
                notes: item.notes || "",
                followUpDate: item.followUpDate || ""
              };
              return lookup;
            }, {})
          );
          setLoadError("");
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setLoadError(requestError.message);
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

  const handleDraftChange = (applicationId, field, value) => {
    setDrafts((current) => ({
      ...current,
      [applicationId]: {
        ...current[applicationId],
        [field]: value
      }
    }));
  };

  const handleSave = async (applicationId) => {
    try {
      setSavingId(applicationId);
      setActionError("");
      const payload = await applicationsApi.update(token, applicationId, drafts[applicationId]);
      setItems((current) =>
        current.map((item) => (item.id === applicationId ? payload.item : item))
      );
      setDrafts((current) => ({
        ...current,
        [applicationId]: {
          status: payload.item.status,
          notes: payload.item.notes || "",
          followUpDate: payload.item.followUpDate || ""
        }
      }));
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setSavingId("");
    }
  };

  const handleDelete = async (applicationId) => {
    try {
      setDeletingId(applicationId);
      setActionError("");
      await applicationsApi.remove(token, applicationId);
      setItems((current) => current.filter((item) => item.id !== applicationId));
      setDrafts((current) => {
        const next = { ...current };
        delete next[applicationId];
        return next;
      });
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setDeletingId("");
    }
  };

  if (loading) {
    return <div className="screen-state">Loading application tracker...</div>;
  }

  if (loadError) {
    return <div className="screen-state">{loadError}</div>;
  }

  return (
    <div className="page-grid">
      <SectionCard
        title="Application tracker"
        subtitle="Manage statuses, notes, and follow-ups across every saved or applied role"
      >
        {actionError ? <p className="error-copy">{actionError}</p> : null}
        {items.length ? (
          <div className="application-list">
            {items.map((item) => (
              <article className="application-card" key={item.id}>
                <div className="application-card-head">
                  <div>
                    <p className="eyebrow">{item.job.company}</p>
                    <h3>{item.job.title}</h3>
                    <p className="muted-copy">
                      {item.job.location} | {item.job.targetRole}
                    </p>
                  </div>
                  <span className="mode-badge">{drafts[item.id]?.status || item.status}</span>
                </div>

                <div className="application-form-grid">
                  <label className="search-field">
                    <span>Status</span>
                    <select
                      value={drafts[item.id]?.status || item.status}
                      onChange={(event) => handleDraftChange(item.id, "status", event.target.value)}
                    >
                      {applicationStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="search-field">
                    <span>Follow-up date</span>
                    <input
                      type="date"
                      value={drafts[item.id]?.followUpDate || ""}
                      onChange={(event) =>
                        handleDraftChange(item.id, "followUpDate", event.target.value)
                      }
                    />
                  </label>
                </div>

                <label className="search-field">
                  <span>Notes</span>
                  <textarea
                    rows={4}
                    value={drafts[item.id]?.notes || ""}
                    onChange={(event) => handleDraftChange(item.id, "notes", event.target.value)}
                    placeholder="Add recruiter notes, interview reminders, or next steps..."
                  />
                </label>

                <div className="application-footer">
                  <p className="muted-copy">
                    Last updated {new Date(item.updatedAt).toLocaleDateString()}
                  </p>
                  <div className="prompt-history-actions">
                    <button
                      className="primary-button"
                      disabled={savingId === item.id}
                      onClick={() => handleSave(item.id)}
                      type="button"
                    >
                      {savingId === item.id ? "Saving..." : "Save changes"}
                    </button>
                    <button
                      className="ghost-button danger-button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDelete(item.id)}
                      type="button"
                    >
                      {deletingId === item.id ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted-copy">No tracked jobs yet. Save or apply to a role from the job matches page first.</p>
        )}
      </SectionCard>
    </div>
  );
};
