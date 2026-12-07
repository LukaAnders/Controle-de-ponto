import { X, Pencil, Power, ArrowRight } from "lucide-react";
import { TODAY, formatDateBR, typeLabel } from "../../../dados/dadosSimulados";
import { Employee, Occ, Page, Rec, Role } from "../../../tipos";

interface EmployeeDetailPanelProps {
  employee: Employee;
  empRecs: Rec[];
  empOccs: Occ[];
  role: Role;
  onClose: () => void;
  onEdit: (e: Employee) => void;
  onToggleActive: (e: Employee) => void;
  go: (p: Page, q?: Record<string, string>) => void;
}

export default function EmployeeDetailPanel({
  employee,
  empRecs,
  empOccs,
  role,
  onClose,
  onEdit,
  onToggleActive,
  go,
}: EmployeeDetailPanelProps) {
  return (
    <aside
      className="card panel emp-detail-panel"
      aria-label={`Ficha de ${employee.name}`}
    >
      <div className="panel-header">
        <div>
          <span className="modality-tag">Ficha do colaborador</span>
          <h2 style={{ marginTop: 2, fontSize: 17 }}>{employee.name}</h2>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <span className={`badge ${employee.active ? "ok" : ""}`}>
            <span className="status-dot" aria-hidden="true" />
            {employee.active ? "Ativo" : "Inativo"}
          </span>
          <button
            type="button"
            className="btn sm icon-only"
            aria-label="Fechar ficha"
            onClick={onClose}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="detail-grid">
        <div>
          <small>Matrícula</small>
          <strong className="tabular">{employee.reg}</strong>
        </div>
        <div>
          <small>Departamento</small>
          <strong>{employee.dept}</strong>
        </div>
        <div>
          <small>Cargo</small>
          <strong>{employee.role}</strong>
        </div>
        <div>
          <small>Modalidade</small>
          <strong>{employee.mode}</strong>
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <small>Escala contratual</small>
          <strong>{employee.schedule}</strong>
        </div>
      </div>

      <div className="info-box">
        <div className="section-header">
          <strong>Permissão de Home Office</strong>
          {employee.remote.allowed ? (
            employee.remote.until >= TODAY ? (
              <span className="badge ok">
                Válida até {formatDateBR(employee.remote.until)}
              </span>
            ) : (
              <span className="badge bad">
                Vencida em {formatDateBR(employee.remote.until)}
              </span>
            )
          ) : (
            <span className="badge">Sem permissão</span>
          )}
        </div>
        <p>
          {employee.remote.allowed
            ? `Autorizado por ${employee.remote.by}.`
            : "Sem autorização ativa para registro de ponto digital fora da empresa."}
        </p>

        {role === "rh" && (
          <div className="row" style={{ marginTop: 12 }}>
            <button
              type="button"
              className="btn sm primary-outline"
              onClick={() => onEdit(employee)}
            >
              <Pencil size={13} aria-hidden="true" />
              <span>Editar cadastro</span>
            </button>
            <button
              type="button"
              className="btn sm"
              onClick={() => onToggleActive(employee)}
            >
              <Power size={13} aria-hidden="true" />
              <span>
                {employee.active ? "Desativar cadastro" : "Reativar cadastro"}
              </span>
            </button>
          </div>
        )}
      </div>

      <div className="detail-block">
        <h3>Últimos registros ({empRecs.length})</h3>
        {empRecs.length > 0 ? (
          <div className="emp-chip-list">
            {empRecs.slice(0, 4).map((r) => (
              <span key={r.id} className="emp-record-chip">
                <b className="tabular">{r.time.split(" ")[1]}</b> · {r.modality}{" "}
                ({r.kind})
              </span>
            ))}
          </div>
        ) : (
          <p className="sub">Nenhum registro recente no histórico.</p>
        )}
      </div>

      <div className="detail-block">
        <h3>Ocorrências vinculadas ({empOccs.length})</h3>
        {empOccs.length > 0 ? (
          <ul className="compact-list">
            {empOccs.map((o) => (
              <li key={o.id}>
                <div style={{ minWidth: 0 }}>
                  <strong>{o.summary}</strong>
                  <div className="cell-sub">
                    {formatDateBR(o.date)} · {typeLabel[o.type]}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => go("occurrences", { sel: o.id })}
                >
                  <span>{o.status}</span>
                  <ArrowRight size={12} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="sub">Nenhuma ocorrência vinculada.</p>
        )}
      </div>
    </aside>
  );
}
