import { X } from "lucide-react";
import { depts } from "../../../dados/dadosSimulados";
import { Employee, Mode } from "../../../tipos";

interface EmployeeFormModalProps {
  ed: Employee;
  isEditing: boolean;
  err: string;
  onChange: (p: Partial<Employee>) => void;
  onSave: () => void;
  onClose: () => void;
}

export default function EmployeeFormModal({
  ed,
  isEditing,
  err,
  onChange,
  onSave,
  onClose,
}: EmployeeFormModalProps) {
  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        aria-label="Formulário de Funcionário"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>
              {isEditing
                ? `Editar funcionário: ${ed.name}`
                : "Cadastrar novo funcionário"}
            </h2>
            <p className="sub">
              Preencha os dados cadastrais, jornada e permissões de acesso.
            </p>
          </div>
          <button
            type="button"
            className="btn sm icon-only"
            aria-label="Fechar"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {err && (
          <div className="alert" role="alert">
            {err}
          </div>
        )}

        <div className="form-grid">
          <label>
            Nome completo *
            <input
              placeholder="Ex.: Lucas Ferreira"
              value={ed.name}
              onChange={(e) => onChange({ name: e.target.value })}
            />
          </label>

          <label>
            Matrícula *
            <input
              placeholder="Ex.: 1009"
              value={ed.reg}
              onChange={(e) => onChange({ reg: e.target.value })}
            />
          </label>

          <label>
            Cargo *
            <input
              placeholder="Ex.: Analista de Produto"
              value={ed.role}
              onChange={(e) => onChange({ role: e.target.value })}
            />
          </label>

          <label>
            Departamento
            <select
              value={ed.dept}
              onChange={(e) => onChange({ dept: e.target.value })}
            >
              {depts.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>

          <label>
            Modalidade de trabalho
            <select
              value={ed.mode}
              onChange={(e) => onChange({ mode: e.target.value as Mode })}
            >
              {["Presencial", "Híbrido", "Remoto"].map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>

          <label>
            Escala contratual
            <input
              value={ed.schedule}
              onChange={(e) => onChange({ schedule: e.target.value })}
            />
          </label>
        </div>

        <div className="info-box">
          <strong>Autorização de Ponto Digital em Home Office</strong>
          <p style={{ marginBottom: 10 }}>
            Impacta diretamente o registro externo na Central de Ponto. Sem
            autorização vigente, marcações em modo Home Office ficam bloqueadas.
          </p>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={ed.remote.allowed}
              onChange={(e) =>
                onChange({
                  remote: { ...ed.remote, allowed: e.target.checked },
                })
              }
            />
            <span>
              Autorizar registro de ponto digital fora das dependências da
              empresa
            </span>
          </label>

          {ed.remote.allowed && (
            <div className="form-grid" style={{ marginTop: 12 }}>
              <label>
                Validade da autorização *
                <input
                  type="date"
                  value={ed.remote.until}
                  onChange={(e) =>
                    onChange({
                      remote: { ...ed.remote, until: e.target.value },
                    })
                  }
                />
              </label>
              <label>
                Responsável pela autorização *
                <input
                  placeholder="Ex.: Marina Costa (RH)"
                  value={ed.remote.by}
                  onChange={(e) =>
                    onChange({
                      remote: { ...ed.remote, by: e.target.value },
                    })
                  }
                />
              </label>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="btn primary" onClick={onSave}>
            {isEditing ? "Salvar alterações" : "Concluir cadastro"}
          </button>
        </div>
      </div>
    </div>
  );
}
