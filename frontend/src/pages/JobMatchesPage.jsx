import { Link } from "react-router-dom";
import { useDeferredValue, useEffect, useState } from "react";
import { SectionCard } from "../components/SectionCard.jsx";
import { TagList } from "../components/TagList.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { applicationsApi, jobsApi } from "../services/api.js";

export const JobMatchesPage = () => {
  const { token } = useAuth();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [payload, setPayload] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [savingJobId, setSavingJobId] = useState("");

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    Promise.all([jobsApi.recommendations(token), applicationsApi.list(token)])
      .then(([response, applicationPayload]) => {
        if (!ignore) {
          setPayload(response);
          setApplications(applicationPayload.items);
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

  const normalizedQuery = deferredQuery.toLowerCase().trim();
  const filteredMatches = !payload?.matches
    ? []
    : !normalizedQuery
      ? payload.matches
      : payload.matches.filter((match) =>
          [match.title, match.company, ...match.requiredSkills]
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery)
        );

  const applicationsByJobId = applications.reduce((lookup, item) => {
    lookup[item.job.jobId] = item;
    return lookup;
  }, {});

  const handleTrackJob = async (jobId, status) => {
    try {
      setSavingJobId(`${jobId}-${status}`);
      setActionError("");
      const response = await applicationsApi.create(token, {
        jobId,
        analysisId: payload?.analysisId || "",
        status,
        source: "recommendation"
      });

      setApplications((current) => {
        const next = current.filter((item) => item.id !== response.item.id && item.job.jobId !== jobId);
        return [response.item, ...next];
      });
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setSavingJobId("");
    }
  };

  if (loading) {
    return <div className="screen-state">Scoring job matches...</div>;
  }

  if (loadError) {
    return <div className="screen-state">{loadError}</div>;
  }

  if (!payload?.matches?.length) {
    return <div className="screen-state">Run a resume analysis first to unlock job recommendations.</div>;
  }

  return (
    <div className="page-grid">
      <SectionCard
        title="Ranked job matches"
        subtitle={`Recommendations for ${payload.targetRole}`}
        actions={
          <Link className="ghost-button" to="/applications">
            Open tracker
          </Link>
        }
      >
        {actionError ? <p className="error-copy">{actionError}</p> : null}
        <label className="search-field">
          <span>Filter results</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, company, or skill"
            type="text"
          />
        </label>
      </SectionCard>

      <div className="job-grid">
        {filteredMatches.map((match) => {
          const trackedApplication = applicationsByJobId[match.id];

          return (
            <article className="job-card" key={match.id}>
              <div className="job-card-head">
                <div>
                  <p className="eyebrow">{match.company}</p>
                  <h3>{match.title}</h3>
                </div>
                <div className="match-chip">{match.matchPercentage}%</div>
              </div>
              <p className="muted-copy">{match.location}</p>
              <p>{match.description}</p>

              {trackedApplication ? (
                <div className="job-tracker-banner">
                  <div>
                    <strong>Tracked in pipeline</strong>
                    <p>Status: {trackedApplication.status}</p>
                  </div>
                  <Link className="ghost-button" to="/applications">
                    Manage
                  </Link>
                </div>
              ) : (
                <div className="job-card-actions">
                  <button
                    className="ghost-button"
                    disabled={savingJobId === `${match.id}-saved`}
                    onClick={() => handleTrackJob(match.id, "saved")}
                    type="button"
                  >
                    {savingJobId === `${match.id}-saved` ? "Saving..." : "Save job"}
                  </button>
                  <button
                    className="primary-button"
                    disabled={savingJobId === `${match.id}-applied`}
                    onClick={() => handleTrackJob(match.id, "applied")}
                    type="button"
                  >
                    {savingJobId === `${match.id}-applied` ? "Adding..." : "Mark applied"}
                  </button>
                </div>
              )}

              <div className="job-detail-block">
                <strong>Matched skills</strong>
                <TagList items={match.matchedSkills} />
              </div>
              <div className="job-detail-block">
                <strong>Still missing</strong>
                <TagList items={match.missingSkills} muted />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
