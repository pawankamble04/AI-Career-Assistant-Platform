import { useEffect, useState } from "react";
import { SectionCard } from "../components/SectionCard.jsx";
import { TagList } from "../components/TagList.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { historyApi } from "../services/api.js";
import { downloadBlob } from "../utils/download.js";

export const HistoryPage = () => {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [exportingId, setExportingId] = useState("");

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    historyApi
      .list(token)
      .then((payload) => {
        if (!ignore) {
          setItems(payload.items);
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

  const handleExport = async (item) => {
    setExportingId(item.id);
    setActionError("");

    try {
      const { blob, fileName } = await historyApi.exportReport(token, item.id);
      downloadBlob(
        blob,
        fileName || `${item.targetRole.toLowerCase().replace(/\s+/g, "-")}-analysis-report.pdf`
      );
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setExportingId("");
    }
  };

  if (loading) {
    return <div className="screen-state">Loading analysis history...</div>;
  }

  if (loadError) {
    return <div className="screen-state">{loadError}</div>;
  }

  return (
    <div className="page-grid">
      <SectionCard
        title="Analysis history"
        subtitle="Track how your resume changes over time and which gaps keep appearing"
      >
        {actionError ? <p className="error-copy">{actionError}</p> : null}
        {items.length ? (
          <div className="history-list">
            {items.map((item) => (
              <article className="history-card" key={item.id}>
                <div className="history-header">
                  <div>
                    <p className="eyebrow">{new Date(item.createdAt).toLocaleString()}</p>
                    <h3>{item.targetRole}</h3>
                    <span className="mode-badge">
                      {item.mode === "openai-live" ? "OpenAI live" : "Offline guidance"}
                    </span>
                  </div>
                  <div className="history-score">{item.score}/100</div>
                </div>
                <p>{item.resumePreview}...</p>
                <div className="history-card-actions">
                  <button
                    className="ghost-button"
                    disabled={exportingId === item.id}
                    onClick={() => handleExport(item)}
                    type="button"
                  >
                    {exportingId === item.id ? "Preparing PDF..." : "Export PDF report"}
                  </button>
                </div>
                <div className="history-columns">
                  <div>
                    <strong>Detected skills</strong>
                    <TagList items={item.detectedSkills} />
                  </div>
                  <div>
                    <strong>Missing skills</strong>
                    <TagList items={item.missingSkills} muted />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted-copy">No saved analyses yet. Run the resume lab to create the first entry.</p>
        )}
      </SectionCard>
    </div>
  );
};
