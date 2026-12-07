import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { DashboardAnalytics } from "../dadosAnaliticos";

interface ResumoDiscussaoPeriodoProps {
  analytics: DashboardAnalytics;
}

export default function ResumoDiscussaoPeriodo({
  analytics,
}: ResumoDiscussaoPeriodoProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      className="surface-panel complementary-panel"
      aria-labelledby="results-discussion-heading"
    >
      <button
        type="button"
        className="complementary-toggle-header"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <div className="surface-panel-title-group">
          <h2 id="results-discussion-heading">
            Síntese analítica do período
          </h2>
          <span className="surface-panel-subtitle">
            Interpretação consolidada dos indicadores para apoio à decisão do RH
          </span>
        </div>

        <div className="row" style={{ gap: 10 }}>
          <span className="badge">
            {analytics.discussionInsights.length} apontamentos
          </span>
          <ChevronDown
            size={16}
            className={`complementary-chevron ${expanded ? "open" : ""}`}
            aria-hidden="true"
          />
        </div>
      </button>

      {expanded && (
        <div className="discussion-list">
          {analytics.discussionInsights.map((insight, idx) => (
            <div key={idx} className="discussion-item">
              <div className="discussion-item-head">
                <span
                  className={`discussion-dot ${insight.tone}`}
                  aria-hidden="true"
                />
                <strong>{insight.title}</strong>
              </div>
              <p className="discussion-item-text">{insight.text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
