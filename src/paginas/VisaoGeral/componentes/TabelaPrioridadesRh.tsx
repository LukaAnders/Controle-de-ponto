import {
  AlertOctagon,
  FileClock,
  ClockAlert,
  Laptop,
  ArrowRight,
} from "lucide-react";
import { Occ, OccType, Page } from "../../../tipos";

interface PendencyCategory {
  id: string;
  type: OccType;
  title: string;
  subtitle: string;
  tone: "bad" | "warn" | "info";
  icon: typeof AlertOctagon;
  filter: (o: Occ) => boolean;
}

const pendingCategories: PendencyCategory[] = [
  {
    id: "incompleto",
    type: "incompleto",
    title: "Registros incompletos",
    subtitle: "Marcações sem entrada, pausa ou saída",
    tone: "bad",
    icon: AlertOctagon,
    filter: (o) => o.type === "incompleto",
  },
  {
    id: "justificativa-pendente",
    type: "justificativa",
    title: "Justificativas pendentes",
    subtitle: "Solicitações aguardando deliberação",
    tone: "warn",
    icon: FileClock,
    filter: (o) => o.type === "justificativa" && o.status === "Pendente",
  },
  {
    id: "atrasos-analise",
    type: "justificativa",
    title: "Ocorrências em análise",
    subtitle: "Casos em verificação com liderança",
    tone: "warn",
    icon: ClockAlert,
    filter: (o) => o.type === "justificativa" && o.status === "Em análise",
  },
  {
    id: "outras-solicitacoes",
    type: "homeoffice",
    title: "Autorizações remotas",
    subtitle: "Pedidos de home office em aberto",
    tone: "info",
    icon: Laptop,
    filter: (o) => o.type === "homeoffice",
  },
];

interface RhPrioritiesTableProps {
  openOccs: Occ[];
  go: (p: Page, q?: Record<string, string>) => void;
}

export default function RhPrioritiesTable({
  openOccs,
  go,
}: RhPrioritiesTableProps) {
  return (
    <section
      className="surface-panel"
      aria-labelledby="rh-pendencies-heading"
    >
      <div className="surface-panel-header">
        <div className="surface-panel-title-group">
          <h2 id="rh-pendencies-heading">Pendências prioritárias do RH</h2>
          <span className="surface-panel-subtitle">
            Itens que aguardam análise ou deliberação administrativa
          </span>
        </div>

        <button
          type="button"
          className="btn-link"
          onClick={() => go("occurrences", { open: "1" })}
        >
          <span>Ver fila completa ({openOccs.length})</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>

      <div className="priority-strip">
        {pendingCategories.map((item) => {
          const Icon = item.icon;
          const cases = openOccs.filter(item.filter);
          const count = cases.length;
          const uniqueEmpCount = new Set(cases.map((o) => o.empId)).size;
          const hasItems = count > 0;

          return (
            <button
              key={item.id}
              type="button"
              className={`priority-strip-item ${
                hasItems ? `has-${item.tone}` : "is-clear"
              }`}
              onClick={() =>
                go("occurrences", { type: item.type, open: "1" })
              }
            >
              <div className="priority-item-head">
                <span className={`priority-item-icon ${hasItems ? item.tone : "ok"}`}>
                  <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <strong className="priority-item-count tabular">{count}</strong>
                <span className="priority-item-meta">
                  {hasItems
                    ? `${uniqueEmpCount} ${
                        uniqueEmpCount === 1 ? "colab." : "colabs."
                      }`
                    : "Em dia"}
                </span>
              </div>

              <div className="priority-item-copy">
                <strong>{item.title}</strong>
                <span>{item.subtitle}</span>
              </div>

              <span className="priority-item-cta">
                {hasItems ? "Analisar" : "Consultar"}
                <ArrowRight size={13} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
