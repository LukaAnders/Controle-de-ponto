import { useState } from "react";
import { Fingerprint, DoorOpen } from "lucide-react";
import { now } from "../../../dados/dadosSimulados";
import { Employee, Rec } from "../../../tipos";

interface BiometricTurnstileCardProps {
  employee: Employee;
  addRec: (r: Omit<Rec, "id" | "time">[]) => void;
  notify: (m: string) => void;
}

export default function BiometricTurnstileCard({
  employee,
  addRec,
  notify,
}: BiometricTurnstileCardProps) {
  const [feedback, setFeedback] = useState<string>(
    "Aguardando seleção no terminal da recepção.",
  );

  const handleCatraca = (withAttendance: boolean) => {
    if (!employee.active) {
      setFeedback(`Acesso negado: cadastro de ${employee.name} está inativo.`);
      return;
    }

    if (withAttendance) {
      addRec([
        {
          empId: employee.id,
          modality: "Catraca",
          kind: "Registro de ponto",
          detail: "Marcação de jornada no terminal biométrico",
          status: "Ponto validado",
        },
        {
          empId: employee.id,
          modality: "Catraca",
          kind: "Evento de acesso",
          detail: "Passagem física associada ao registro de ponto",
          status: "Acesso físico",
        },
      ]);
      setFeedback(
        `Confirmado: registro de jornada gravado + passagem física liberada para ${employee.name}.`,
      );
      notify("Catraca: Registro de ponto + Evento de acesso criados.");
    } else {
      addRec([
        {
          empId: employee.id,
          modality: "Catraca",
          kind: "Evento de acesso",
          detail: "Apenas entrada/saída física (sem impacto na jornada)",
          status: "Acesso físico",
        },
      ]);
      setFeedback(
        `Acesso liberado para ${employee.name}: registrado apenas evento físico (sem gerar batida de ponto).`,
      );
      notify("Catraca: Apenas evento de acesso registrado (sem ponto).");
    }
  };

  return (
    <section className="card modality-card" aria-labelledby="mod-catraca-title">
      <div className="modality-card-body">
        <div className="modality-head">
          <div className="modality-title-row">
            <span className="modality-icon-box" aria-hidden="true">
              <Fingerprint size={17} strokeWidth={1.9} />
            </span>
            <div>
              <span className="modality-tag">Controle de Portaria</span>
              <h2 id="mod-catraca-title">Catraca biométrica</h2>
            </div>
          </div>
          <span className="badge info">Terminal T-01</span>
        </div>

        <p className="modality-desc">
          Distingue a batida oficial de jornada da simples circulação física na
          portaria, evitando registros indevidos na folha.
        </p>

        <div className="terminal-screen">
          <div className="terminal-top">
            <span>PORTARIA PRINCIPAL · T-01</span>
            <span className="tabular">{now().split(" ")[1]}</span>
          </div>
          <div className="terminal-user">
            Colaborador: <strong>{employee.name}</strong> (Mat. {employee.reg})
          </div>
          <div className="terminal-msg">{feedback}</div>
        </div>
      </div>

      <div className="modality-card-footer">
        <button
          type="button"
          className="btn primary full-btn"
          onClick={() => handleCatraca(true)}
        >
          Registrar ponto e liberar catraca
        </button>
        <button
          type="button"
          className="btn full-btn"
          onClick={() => handleCatraca(false)}
        >
          <DoorOpen size={15} strokeWidth={1.85} aria-hidden="true" />
          <span>Apenas circulação física (sem ponto)</span>
        </button>
      </div>
    </section>
  );
}
