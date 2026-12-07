import { ArrowRight, ChevronRight } from "lucide-react";
import { Occ, OccType, Page } from "../../../tipos";

interface PendencyCategory {
  id: string;
  type: OccType;
  title: string;
  tone: "bad" | "warn" | "blue";
  filter: (o: Occ) => boolean;
}

const pendingCategories: PendencyCategory[] = [
  {
    id: "incompleto",
    type: "incompleto",
    title: "Registros incompletos",
    tone: "bad",
    filter: (o) => o.type === "incompleto",
  },
  {
    id: "justificativa-pendente",
    type: "justificativa",
    title: "Justificativas pendentes",
    tone: "warn",
    filter: (o) => o.type === "justificativa" && o.status === "Pendente",
  },
  {
    id: "atrasos-analise",
    type: "justificativa",
    title: "Ocorrências em análise",
    tone: "blue",
    filter: (o) => o.type === "justificativa" && o.status === "Em análise",
  },
  {
    id: "outras-solicitacoes",
    type: "homeoffice",
    title: "Autorizações remotas",
    tone: "warn",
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
      className="triage-bar-section"
      aria-labelledby="rh-pendencies-heading"
    >
      <div className="triage-bar-head">
        <div className="triage-bar-title">
          <h2 id="rh-pendencies-heading">Pendências prioritárias do RH</h2>
          <span>Fila ativa para triagem e deliberação</span>
        </div>

        <button
          type="button"
          className="btn-link"
          onClick={() => go("occurrences", { open: "1" })}
        >
          <span>Abrir todas ({openOccs.length})</span>
          <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>

      <div className="triage-strip">
        {pendingCategories.map((item) => {
          const cases = openOccs.filter(item.filter);
          const count = cases.length;
          const uniqueEmpCount = new Set(cases.map((o) => o.empId)).size;
          const hasItems = count > 0;

          return (
            <button
              key={item.id}
              type="button"
              className="triage-item"
              onClick={() =>
                go("occurrences", { type: item.type, open: "1" })
              }
            >
              <div className="triage-item-left">
                <span
                  className={`metric-dot ${hasItems ? item.tone : "ok"}`}
                  aria-hidden="true"
                />
                <div className="triage-item-copy">
                  <strong>{item.title}</strong>
                  <small>
                    {hasItems
                      ? `${uniqueEmpCount} ${
                          uniqueEmpCount === 1
                            ? "colaborador"
                            : "colaboradores"
                        }`
                      : "Regularizado"}
                  </small>
                </div>
              </div>

              <div className="triage-item-right">
                <span
                  className={`triage-count tabular ${
                    hasItems && item.tone === "bad" ? "is-urgent" : ""
                  }`}
                >
                  {count}
                </span>
                <ChevronRight
                  size={14}
                  className="triage-chevron"
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
