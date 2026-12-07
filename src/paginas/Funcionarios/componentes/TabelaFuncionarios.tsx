import { ChevronRight, Users } from "lucide-react";
import { TODAY } from "../../../dados/dadosSimulados";
import { Employee, Role } from "../../../tipos";

interface EmployeeTableProps {
  list: Employee[];
  detailId: string;
  role: Role;
  onSelectDetail: (id: string) => void;
  onEdit: (e: Employee) => void;
}

export default function EmployeeTable({
  list,
  detailId,
  role,
  onSelectDetail,
  onEdit,
}: EmployeeTableProps) {
  const getInitials = (name: string) =>
    name
      .split(" ")
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase();

  const needsRemoteAttention = (e: Employee) =>
    e.active &&
    (e.mode === "Remoto" || e.mode === "Híbrido") &&
    (!e.remote.allowed || e.remote.until < TODAY);

  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>Funcionário</th>
            <th>Matrícula</th>
            <th>Departamento</th>
            <th>Cargo</th>
            <th>Modalidade</th>
            <th>Situação</th>
            <th style={{ textAlign: "right" }}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {list.map((e) => {
            const isSelected = detailId === e.id;
            const warnRemote = needsRemoteAttention(e);

            return (
              <tr
                key={e.id}
                className={isSelected ? "selected-row" : ""}
                style={{ cursor: "pointer" }}
                onClick={() => onSelectDetail(isSelected ? "" : e.id)}
              >
                <td>
                  <div className="emp-cell">
                    <div className="emp-avatar">{getInitials(e.name)}</div>
                    <div className="emp-cell-copy">
                      <strong>{e.name}</strong>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="emp-reg-text tabular">{e.reg}</span>
                </td>
                <td className="muted-cell">{e.dept}</td>
                <td className="muted-cell">{e.role}</td>
                <td>
                  <span
                    className="inline-indicator"
                    title={
                      warnRemote
                        ? "Permissão remota pendente ou vencida — verifique na ficha"
                        : `Modalidade ${e.mode}`
                    }
                  >
                    <span
                      className={`inline-indicator-dot ${
                        warnRemote
                          ? "warn"
                          : e.mode === "Presencial"
                            ? ""
                            : "blue"
                      }`}
                    />
                    {e.mode}
                  </span>
                </td>
                <td>
                  <span className={`badge ${e.active ? "ok" : ""}`}>
                    <span className="status-dot" aria-hidden="true" />
                    {e.active ? "Ativo" : "Inativo"}
                  </span>
                </td>
                <td
                  style={{ textAlign: "right" }}
                  onClick={(ev) => ev.stopPropagation()}
                >
                  <div
                    className="row"
                    style={{ justifyContent: "flex-end", gap: 4 }}
                  >
                    {role === "rh" && (
                      <button
                        type="button"
                        className="btn row-action"
                        onClick={() => onEdit(e)}
                        title={`Editar ${e.name}`}
                      >
                        <span>Editar</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className={`btn ${
                        isSelected ? "sm primary-outline" : "row-action"
                      }`}
                      onClick={() => onSelectDetail(isSelected ? "" : e.id)}
                    >
                      <span>{isSelected ? "Fechar" : "Ficha"}</span>
                      {!isSelected && (
                        <ChevronRight size={13} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {!list.length && (
            <tr>
              <td colSpan={7} className="empty-cell">
                <div className="empty-state">
                  <span className="empty-state-icon" aria-hidden="true">
                    <Users size={17} />
                  </span>
                  <strong>Nenhum funcionário encontrado</strong>
                  <p>
                    Ajuste os termos de pesquisa ou limpe os filtros ativos.
                  </p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
