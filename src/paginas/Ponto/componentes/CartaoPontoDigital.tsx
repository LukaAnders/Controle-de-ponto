import { useState, useEffect } from "react";
import { Laptop, ScanFace, CheckCircle2 } from "lucide-react";
import { formatDateBR, now } from "../../../dados/dadosSimulados";
import { Employee, Rec } from "../../../tipos";

interface DigitalPunchCardProps {
  employee: Employee;
  isRemoteValid: boolean;
  isRemoteExpired: boolean;
  addRec: (r: Omit<Rec, "id" | "time">[]) => void;
  notify: (m: string) => void;
}

export default function DigitalPunchCard({
  employee,
  isRemoteValid,
  isRemoteExpired,
  addRec,
  notify,
}: DigitalPunchCardProps) {
  const [loc, setLoc] = useState<"empresa" | "home">("empresa");
  const [faceStep, setFaceStep] = useState<
    "idle" | "scanning" | "done" | "blocked"
  >("idle");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "bad" | "info";
    text: string;
  } | null>(null);

  useEffect(() => {
    setFaceStep("idle");
    setFeedback(null);
  }, [employee.id]);

  const canPunchDigital = loc === "empresa" || isRemoteValid;

  const handleDigitalPunch = () => {
    if (!employee.active) {
      setFaceStep("blocked");
      setFeedback({
        type: "bad",
        text: `Operação impedida: o cadastro de ${employee.name} encontra-se inativo.`,
      });
      return;
    }

    if (loc === "home" && !isRemoteValid) {
      setFaceStep("blocked");
      const reason = isRemoteExpired
        ? `a autorização remota de ${employee.name} venceu em ${formatDateBR(
            employee.remote.until,
          )}.`
        : `${employee.name} não possui autorização de home office ativa.`;
      setFeedback({
        type: "bad",
        text: `Registro bloqueado: ${reason} Solicite liberação ao RH ou altere o local para "Na empresa".`,
      });
      return;
    }

    setFaceStep("scanning");
    setFeedback({
      type: "info",
      text: "Validando verificação facial simulada (nenhuma câmera real é utilizada)…",
    });

    setTimeout(() => {
      setFaceStep("done");
      const detailText =
        loc === "home"
          ? `Ponto web (${employee.mode} · Home office autorizado até ${formatDateBR(
              employee.remote.until,
            )})`
          : "Ponto web (Rede corporativa)";
      addRec([
        {
          empId: employee.id,
          modality: "Digital",
          kind: "Registro de ponto",
          detail: detailText,
          status: "Registrado",
        },
      ]);
      setFeedback({
        type: "ok",
        text: `Ponto digital registrado para ${employee.name} às ${now()} (${
          loc === "home" ? "Home office" : "Presencial"
        }).`,
      });
      notify(`Ponto digital registrado para ${employee.name}.`);
    }, 850);
  };

  return (
    <section
      className="card modality-card modality-primary"
      aria-labelledby="mod-digital-title"
    >
      <div className="modality-card-body">
        <div className="modality-head">
          <div className="modality-title-row">
            <span className="modality-icon-box primary" aria-hidden="true">
              <Laptop size={17} strokeWidth={1.9} />
            </span>
            <div>
              <span className="modality-tag">Web & Aplicativo</span>
              <h2 id="mod-digital-title">Ponto digital</h2>
            </div>
          </div>
          <span className={`badge ${canPunchDigital ? "ok" : "bad"}`}>
            {canPunchDigital ? "Liberado" : "Restrito"}
          </span>
        </div>

        <p className="modality-desc">
          Marcação online com verificação facial demonstrativa. Registros
          externos exigem permissão de home office vigente.
        </p>

        <div className="modality-kv-box">
          <div className="modality-kv-row">
            <span>Colaborador</span>
            <strong>
              {employee.name} (Mat. {employee.reg})
            </strong>
          </div>
          <div className="modality-kv-row">
            <span>Horário de referência</span>
            <strong className="tabular">{now()}</strong>
          </div>
        </div>

        <label>
          Local de registro
          <select
            value={loc}
            onChange={(ev) => {
              setLoc(ev.target.value as "empresa" | "home");
              setFaceStep("idle");
              setFeedback(null);
            }}
          >
            <option value="empresa">Na empresa (Rede corporativa)</option>
            <option value="home">Em Home Office (Acesso remoto)</option>
          </select>
        </label>

        <div className={`face-sim-box ${faceStep}`}>
          <span className="face-sim-icon" aria-hidden="true">
            {faceStep === "done" ? (
              <CheckCircle2 size={22} strokeWidth={1.85} />
            ) : (
              <ScanFace size={22} strokeWidth={1.85} />
            )}
          </span>
          <div className="face-sim-text">
            <strong>Validação biométrica simulada</strong>
            <small>
              {faceStep === "scanning"
                ? "Conferindo parâmetros de sessão..."
                : faceStep === "done"
                  ? "Identidade validada localmente (sem captura de imagem)"
                  : faceStep === "blocked"
                    ? "Operação interrompida pela regra de acesso"
                    : "Pronto para validação — sem acesso à câmera"}
            </small>
          </div>
        </div>
      </div>

      <div className="modality-card-footer">
        <button
          type="button"
          className="btn primary full-btn"
          disabled={faceStep === "scanning"}
          onClick={handleDigitalPunch}
        >
          {faceStep === "scanning"
            ? "Validando registro..."
            : "Registrar ponto digital"}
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
