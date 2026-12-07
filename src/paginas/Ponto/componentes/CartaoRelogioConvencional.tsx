import { useState } from "react";
import { Clock3 } from "lucide-react";
import { now } from "../../../dados/dadosSimulados";
import { Employee, Rec } from "../../../tipos";

interface ConventionalClockCardProps {
  employees: Employee[];
  addRec: (r: Omit<Rec, "id" | "time">[]) => void;
  notify: (m: string) => void;
}

export default function ConventionalClockCard({
  employees,
  addRec,
  notify,
}: ConventionalClockCardProps) {
  const [code, setCode] = useState("1001");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "bad";
    text: string;
  } | null>(null);

  const handleConventional = () => {
    const cleanCode = code.trim();
    const found = employees.find((x) => x.reg === cleanCode);
    if (!found) {
      setFeedback({
        type: "bad",
        text: `Matrícula "${
          cleanCode || "vazia"
        }" não localizada no escopo do seu perfil.`,
      });
      return;
    }
    if (!found.active) {
      setFeedback({
        type: "bad",
        text: `Matrícula ${found.reg} (${found.name}) está com cadastro inativo.`,
      });
      return;
    }
    addRec([
      {
        empId: found.id,
        modality: "Convencional",
        kind: "Registro de ponto",
        detail: `Comprovante emitido · Matrícula ${found.reg} (REP-02)`,
        status: "Registrado",
      },
    ]);
    setFeedback({
      type: "ok",
      text: `Comprovante emitido: ${found.name} (Mat. ${found.reg}) às ${now()}.`,
    });
    notify(`Relógio convencional: ponto registrado para ${found.name}.`);
  };

  return (
    <section className="card modality-card" aria-labelledby="mod-conv-title">
      <div className="modality-card-body">
        <div className="modality-head">
          <div className="modality-title-row">
            <span className="modality-icon-box" aria-hidden="true">
              <Clock3 size={16} strokeWidth={1.85} />
            </span>
            <div>
              <span className="modality-tag">Equipamento Físico</span>
              <h2 id="mod-conv-title">Relógio convencional</h2>
            </div>
          </div>
          <span className="badge">REP-02</span>
        </div>

        <p className="modality-desc">
          Marcação rápida por matrícula em coletor fixo de parede utilizado nas
          áreas operacionais e administrativas.
        </p>

        <div className="rep-display">
          <small>COLETOR HOMOLOGADO · REP-02</small>
          <div className="rep-time tabular">{now()}</div>
        </div>

        <label htmlFor="rep-code-input">
          Matrícula do colaborador
          <input
            id="rep-code-input"
            placeholder="Digite a matrícula (ex.: 1001)"
            value={code}
            onChange={(ev) => setCode(ev.target.value)}
            onKeyDown={(ev) => ev.key === "Enter" && handleConventional()}
          />
        </label>

        <div
          className="quick-codes"
          aria-label="Atalhos de matrículas disponíveis"
        >
          <span>Atalhos:</span>
          {employees.slice(0, 4).map((emp) => (
            <button
              key={emp.id}
              type="button"
              className={`chip-btn ${code === emp.reg ? "active" : ""}`}
              onClick={() => setCode(emp.reg)}
            >
              {emp.reg} · {emp.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="modality-card-footer">
        <button
          type="button"
          className="btn navy-outline full-btn"
          onClick={handleConventional}
        >
          Registrar por matrícula
        </button>

        {feedback && (
          <div className={`feedback-banner ${feedback.type}`} role="status">
            {feedback.text}
          </div>
        )}
      </div>
    </section>
  );
}
