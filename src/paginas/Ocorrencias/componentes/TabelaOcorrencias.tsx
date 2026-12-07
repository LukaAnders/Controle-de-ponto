import {
  AlertOctagon,
  FileText,
  Laptop,
  ChevronRight,
  X,
  Inbox,
} from "lucide-react";
import { formatDateBR, typeLabel } from "../../../dados/dadosSimulados";
import {
  Employee,
  Occ,
  OccStatus,
  OccType,
  Priority,
  ResponsibilityStage,
} from "../../../tipos";
import { effectiveResponsibility, isTerminalStatus } from "../regrasOcorrencia";

export const statusBadgeClass = (s: OccStatus) => {
  switch (s) {
    case "Aprovada":
      return "ok";
    case "Rejeitada":
      return "bad";
    case "Pendente":
      return "warn";
    case "Em análise":
    case "Encaminhada para revisão":
      return "info";
  }
};

export const priorityBadgeClass = (p: Priority) => {
  switch (p) {
    case "Alta":
      return "bad";
    case "Média":
      return "warn";
    case "Baixa":
      return "";
  }
};

export const stageLabel: Record<ResponsibilityStage, string> = {
  colaborador: "Colaborador",
  gestor: "Gestor",
  rh: "RH",
  "supervisao-administrativa": "Supervisão",
};

const typeIcon: Record<OccType, typeof FileText> = {
  incompleto: AlertOctagon,
  justificativa: FileText,
  homeoffice: Laptop,
};

interface OccurrenceTableProps {
  list: Occ[];
  employees: Employee[];
  selectedId?: string;
  onSelect: (id: string) => void;
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
}

export default function OccurrenceTable({
  list,
  employees,
  selectedId,
  onSelect,
  hasActiveFilters,
  onClearFilters,
}: OccurrenceTableProps) {
  const getEmp = (id: string) => employees.find((e) => e.id === id);

  const getInitials = (name: string) =>
    name
      .split(" ")
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase();

  return (
    <div className="surface-panel">
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Funcionário</th>
              <th>Ocorrência</th>
              <th>Data e referência</th>
              <th>Prioridade</th>
              <th>Situação</th>
              <th style={{ textAlign: "right" }}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {list.map((x, idx) => {
              const emp = getEmp(x.empId);
              const isSelected = selectedId === x.id;
              const TypeIcon = typeIcon[x.type];
              const responsibility = effectiveResponsibility(x);
              const isOpen = !isTerminalStatus(x.status);
              const isUrgentOpen = x.priority === "Alta" && isOpen;

              return (
                <tr
                  key={x.id}
                  className={`${isSelected ? "selected-row" : ""} ${
                    isUrgentOpen ? "occ-row-urgent" : ""
                  }`}
                  style={{ cursor: "pointer" }}
                  onClick={() => onSelect(isSelected ? "" : x.id)}
                >
                  <td>
                    <div className="emp-cell">
                      <div className={`emp-avatar alt-${idx % 4}`}>
                        {getInitials(emp?.name ?? "CO")}
                      </div>
                      <div className="emp-cell-copy">
                        <strong>{emp?.name ?? "—"}</strong>
                        {emp && (
                          <div className="cell-sub">
                            {emp.dept} · Mat. {emp.reg}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="occ-title-cell">
                      <span className={`occ-type-icon type-${x.type}`}>
                        <TypeIcon
                          size={14}
                          strokeWidth={1.9}
                          aria-hidden="true"
                        />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <strong className="occ-summary-title">
                          {x.summary}
                        </strong>
                        <div className="cell-sub">{typeLabel[x.type]}</div>
                      </div>
                    </div>
                  </td>

                  <td>
                    <strong className="tabular">{formatDateBR(x.date)}</strong>
                    <div className="cell-sub">{x.relatedTime}</div>
                  </td>

                  <td>
                    <span className={`badge ${priorityBadgeClass(x.priority)}`}>
                      {x.priority}
                    </span>
                  </td>

                  <td>
                    <div className="occ-status-cell">
                      <span className={`badge ${statusBadgeClass(x.status)}`}>
                        <span className="status-dot" aria-hidden="true" />
                        {x.status}
                      </span>
                      {responsibility && (
                        <span className="occ-stage-sub">
                          Com <strong>{stageLabel[responsibility.current]}</strong>
                        </span>
                      )}
                    </div>
                  </td>

                  <td
                    style={{ textAlign: "right" }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className={`btn sm ${
                        isSelected
                          ? "primary-outline"
                          : isOpen
                            ? ""
                            : ""
                      }`}
                      onClick={() => onSelect(isSelected ? "" : x.id)}
                    >
                      {isSelected ? (
                        <>
                          <X size={13} aria-hidden="true" />
                          <span>Fechar</span>
                        </>
                      ) : (
                        <>
                          <span>{isOpen ? "Analisar" : "Detalhes"}</span>
                          <ChevronRight size={13} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
            {!list.length && (
              <tr>
                <td colSpan={6} className="empty-cell">
                  <div className="empty-state">
                    <span className="empty-state-icon" aria-hidden="true">
                      <Inbox size={18} />
                    </span>
                    <strong>Nenhuma ocorrência encontrada</strong>
                    <p>
                      Não há registros correspondentes aos filtros aplicados.
                    </p>
                    {hasActiveFilters && onClearFilters && (
                      <button
                        type="button"
                        className="btn sm"
                        onClick={onClearFilters}
                      >
                        Limpar filtros
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
