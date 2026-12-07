import { Settings2 } from "lucide-react";
import { formatDateBR } from "../../../dados/dadosSimulados";
import { Employee, Page, Role } from "../../../tipos";

interface EmployeeContextBarProps {
  selectedEmployee: Employee;
  employees: Employee[];
  role: Role;
  isRemoteValid: boolean;
  isRemoteExpired: boolean;
  onSelectEmployee: (id: string) => void;
  go: (p: Page, q?: Record<string, string>) => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export default function EmployeeContextBar({
  selectedEmployee,
  employees,
  role,
  isRemoteValid,
  isRemoteExpired,
  onSelectEmployee,
  go,
}: EmployeeContextBarProps) {
  return (
    <section
      className="punch-context-bar"
      aria-label="Contexto do colaborador para registro"
    >
      <div className="punch-context-primary">
        <span className="emp-avatar" aria-hidden="true">
          {getInitials(selectedEmployee.name)}
        </span>

        {role === "funcionario" ? (
          <div className="punch-context-static">
            <span className="punch-context-label">Colaborador identificado</span>
            <strong>
              {selectedEmployee.name} · Matrícula {selectedEmployee.reg}
            </strong>
          </div>
        ) : (
          <div className="punch-context-select">
            <label htmlFor="punch-emp-select">
              Colaborador em operação (Ponto Digital e Catraca)
            </label>
            <select
              id="punch-emp-select"
              value={selectedEmployee.id}
              onChange={(ev) => onSelectEmployee(ev.target.value)}
            >
              {employees.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name} · Mat. {x.reg} ({x.dept} — {x.mode})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="punch-context-meta">
        <div className="punch-meta-col">
          <small>Regime e escala</small>
          <strong>
            {selectedEmployee.mode} · {selectedEmployee.schedule.split(" (")[0]}
          </strong>
        </div>

        <div className="punch-meta-col">
          <small>Autorização Home Office</small>
          <div>
            {isRemoteValid ? (
              <span className="inline-indicator">
                <span className="inline-indicator-dot ok" />
                Ativa até {formatDateBR(selectedEmployee.remote.until)}
              </span>
            ) : isRemoteExpired ? (
              <span className="inline-indicator">
                <span className="inline-indicator-dot bad" />
                Vencida em {formatDateBR(selectedEmployee.remote.until)}
              </span>
            ) : (
              <span className="inline-indicator">
                <span className="inline-indicator-dot warn" />
                Sem permissão remota
              </span>
            )}
          </div>
        </div>

        {role === "rh" && (
          <button
            type="button"
            className="btn sm"
            onClick={() => go("employees")}
          >
            <Settings2 size={13} aria-hidden="true" />
            <span>Permissões</span>
          </button>
        )}
      </div>
    </section>
  );
}
