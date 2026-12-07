import { ArrowRight } from "lucide-react";
import { DashboardAnalytics } from "../dadosAnaliticos";
import { Page } from "../../../tipos";

interface ModalityDistributionProps {
  analytics: DashboardAnalytics;
  go: (p: Page, q?: Record<string, string>) => void;
}

export default function ModalityDistribution({
  analytics,
  go,
}: ModalityDistributionProps) {
  return (
    <div className="chart-cell" aria-labelledby="modalities-heading">
      <div className="chart-cell-header">
        <div>
          <h3 id="modalities-heading" className="chart-title">
            Registros por modalidade
          </h3>
          <span className="chart-subtitle">
            Meios de marcação de jornada ({analytics.totalPunchRecords} batidas
            no período)
          </span>
        </div>
        <button
          type="button"
          className="btn-link"
          onClick={() => go("punch")}
        >
          <span>Central de ponto</span>
          <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>

      <div className="modality-bars">
        {analytics.modalityUsage.map((item) => (
          <div key={item.modality} className="modality-bar-item">
            <div className="modality-bar-header">
              <div className="modality-bar-title">
                <strong>{item.label}</strong>
                {item.description && (
                  <span className="modality-bar-desc">
                    {" "}
                    · {item.description}
                  </span>
                )}
              </div>
              <div className="modality-metrics-right tabular">
                <span className="modality-count-text">
                  {item.punchCount} reg.
                </span>
                <strong className="modality-pct">{item.pct}%</strong>
              </div>
            </div>

            <div className="bar-track" aria-hidden="true">
              <div
                className="bar-fill"
                style={{
                  width: `${Math.max(item.pct, item.punchCount > 0 ? 4 : 0)}%`,
                  background: item.color,
                }}
              />
            </div>

            {item.accessOnlyCount > 0 && (
              <div className="modality-access-note">
                +{item.accessOnlyCount} eventos exclusivos de acesso físico
                (portaria) separados da jornada.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
