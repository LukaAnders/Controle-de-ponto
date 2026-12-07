import {
  Clock,
  DoorOpen,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { Page } from "../../../tipos";
import { RecentActivityItem } from "../dadosAnaliticos";

interface AtividadesRecentesProps {
  activities: RecentActivityItem[];
  go: (p: Page, q?: Record<string, string>) => void;
}

const categoryIcon: Record<RecentActivityItem["category"], typeof Clock> = {
  ponto: Clock,
  acesso: DoorOpen,
  solicitacao: FileText,
  aprovacao: CheckCircle2,
  reprovacao: XCircle,
  correcao: AlertTriangle,
};

export default function AtividadesRecentes({
  activities,
  go,
}: AtividadesRecentesProps) {
  return (
    <section
      className="surface-panel"
      aria-labelledby="recent-activities-heading"
    >
      <div className="surface-panel-header">
        <div className="surface-panel-title-group">
          <h2 id="recent-activities-heading">Atividades recentes</h2>
          <span className="surface-panel-subtitle">
            Últimas marcações de ponto, solicitações e deliberações registradas
          </span>
        </div>

        <button
          type="button"
          className="btn-link"
          onClick={() => go("punch")}
        >
          <span>Histórico completo</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>

      {activities.length === 0 ? (
        <div className="empty-state">
          <p>Nenhuma movimentação registrada para os filtros atuais.</p>
        </div>
      ) : (
        <ul className="activities-grid-feed">
          {activities.map((item) => {
            const Icon = categoryIcon[item.category];
            return (
              <li key={item.id} className="activity-feed-cell">
                <button
                  type="button"
                  className="activity-row"
                  onClick={() => go(item.targetPage, item.targetQuery)}
                >
                  <span className={`activity-icon tone-${item.tone}`}>
                    <Icon size={15} strokeWidth={1.85} aria-hidden="true" />
                  </span>

                  <div className="activity-main">
                    <div className="activity-top-line">
                      <span className="activity-type">{item.typeLabel}</span>
                      <span className="activity-time tabular">{item.time}</span>
                    </div>
                    <p className="activity-desc">{item.description}</p>
                  </div>

                  <div className="activity-right">
                    <span
                      className={`badge ${
                        item.tone === "neutral" ? "" : item.tone
                      }`}
                    >
                      {item.status}
                    </span>
                    <ChevronRight
                      size={14}
                      className="activity-arrow"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
