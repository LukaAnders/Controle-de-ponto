import { useState } from "react";
import { Employee, Rec } from "../../../tipos";

interface PunchHistoryTableProps {
  recs: Rec[];
  employees: Employee[];
}

export default function PunchHistoryTable({
  recs,
  employees,
}: PunchHistoryTableProps) {
  const [kindTab, setKindTab] = useState<"all" | "ponto" | "acesso">("all");
  const [modFilter, setModFilter] = useState<string>("");

  const filteredRecs = recs.filter((r) => {
    const matchKind =
      kindTab === "all" ||
      (kindTab === "ponto" && r.kind === "Registro de ponto") ||
      (kindTab === "acesso" && r.kind === "Evento de acesso");
    const matchMod = !modFilter || r.modality === modFilter;
    return matchKind && matchMod;
  });

  const punchCount = recs.filter((r) => r.kind === "Registro de ponto").length;
  const accessCount = recs.filter((r) => r.kind === "Evento de acesso").length;

  return (
    <section
      className="surface-panel"
      aria-labelledby="punch-history-title"
    >
      <div className="surface-panel-header">
        <div className="surface-panel-title-group">
          <h2 id="punch-history-title">Histórico de registros e acessos</h2>
          <span className="surface-panel-subtitle">
            Auditoria separada entre marcações válidas de jornada e eventos
            físicos de portaria
          </span>
        </div>

        <div className="filter-controls">
          <div
            className="segmented-tabs"
            role="tablist"
            aria-label="Filtrar por tipo de evento"
          >
            <button
              type="button"
              role="tab"
              aria-selected={kindTab === "all"}
              className={`segmented-tab ${kindTab === "all" ? "active" : ""}`}
              onClick={() => setKindTab("all")}
            >
              <span>Todos</span>
              <span className="segmented-count">{recs.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={kindTab === "ponto"}
              className={`segmented-tab ${kindTab === "ponto" ? "active" : ""}`}
              onClick={() => setKindTab("ponto")}
            >
              <span>Ponto</span>
              <span className="segmented-count">{punchCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={kindTab === "acesso"}
              className={`segmented-tab ${
                kindTab === "acesso" ? "active" : ""
              }`}
              onClick={() => setKindTab("acesso")}
            >
              <span>Acesso físico</span>
              <span className="segmented-count">{accessCount}</span>
            </button>
          </div>

          <select
            aria-label="Filtrar por modalidade"
            value={modFilter}
            onChange={(ev) => setModFilter(ev.target.value)}
          >
            <option value="">Todas as modalidades</option>
            <option value="Digital">Ponto digital</option>
            <option value="Catraca">Catraca biométrica</option>
            <option value="Convencional">Relógio convencional</option>
          </select>
        </div>
      </div>

      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Funcionário</th>
              <th>Modalidade</th>
              <th>Natureza do evento</th>
              <th>Detalhamento</th>
              <th>Data e horário</th>
              <th>Situação</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecs.map((r) => {
              const empObj = employees.find((x) => x.id === r.empId);
              const isAccessOnly = r.kind === "Evento de acesso";
              return (
                <tr key={r.id}>
                  <td>
                    <strong>{empObj?.name ?? "Colaborador"}</strong>
                    {empObj && (
                      <div className="cell-sub">
                        Mat. {empObj.reg} · {empObj.dept}
                      </div>
                    )}
                  </td>
                  <td>{r.modality}</td>
                  <td>
                    <span className={`badge ${isAccessOnly ? "" : "info"}`}>
                      {r.kind}
                    </span>
                  </td>
                  <td className="muted-cell">
                    {r.detail ?? "Operação registrada"}
                  </td>
                  <td className="tabular" style={{ fontWeight: 500 }}>
                    {r.time}
                  </td>
                  <td>
                    <span className={`badge ${isAccessOnly ? "" : "ok"}`}>
                      <span className="status-dot" aria-hidden="true" />
                      {r.status}
                    </span>
                  </td>
                </tr>
              );
            })}
            {filteredRecs.length === 0 && (
              <tr>
                <td colSpan={6} className="empty-cell">
                  Nenhum registro encontrado para os filtros selecionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
