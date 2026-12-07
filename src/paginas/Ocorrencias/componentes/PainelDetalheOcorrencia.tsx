import { useState, useEffect } from "react";
import {
  X,
  Check,
  XCircle,
  MessageSquareMore,
  Forward,
  Info,
  Clock,
} from "lucide-react";
import { formatDateBR, typeLabel } from "../../../dados/dadosSimulados";
import { Employee, Occ, OccStatus, Role } from "../../../tipos";
import { effectiveResponsibility, isTerminalStatus } from "../regrasOcorrencia";
import {
  priorityBadgeClass,
  stageLabel,
  statusBadgeClass,
} from "./TabelaOcorrencias";

const actionsList: {
  label: string;
  nextStatus: OccStatus;
  variant: string;
  icon: typeof Check;
}[] = [
  {
    label: "Aprovar",
    nextStatus: "Aprovada",
    variant: "primary",
    icon: Check,
  },
  {
    label: "Rejeitar",
    nextStatus: "Rejeitada",
    variant: "danger",
    icon: XCircle,
  },
  {
    label: "Solicitar info",
    nextStatus: "Em análise",
    variant: "",
    icon: MessageSquareMore,
  },
  {
    label: "Encaminhar revisão",
    nextStatus: "Encaminhada para revisão",
    variant: "",
    icon: Forward,
  },
];

interface OccurrenceDetailPanelProps {
  occurrence: Occ;
  employee?: Employee;
  role: Role;
  onClose: () => void;
  actOcc: (id: string, s: OccStatus, label: string, note?: string) => void;
}

export default function OccurrenceDetailPanel({
  occurrence,
  employee,
  role,
  onClose,
  actOcc,
}: OccurrenceDetailPanelProps) {
  const [pendAction, setPendAction] = useState<{
    label: string;
    nextStatus: OccStatus;
  } | null>(null);
  const [actionNote, setActionNote] = useState("");

  useEffect(() => {
    setPendAction(null);
    setActionNote("");
  }, [occurrence.id]);

  const responsibility = effectiveResponsibility(occurrence);
  const isClosed = isTerminalStatus(occurrence.status);

  return (
    <aside
      className="card panel occ-detail-panel"
      aria-label={`Detalhes da ocorrência ${occurrence.id}`}
    >
      <div className="panel-header">
        <div className="occ-detail-header-copy">
          <div className="occ-detail-badges">
            <span className="modality-tag">{typeLabel[occurrence.type]}</span>
            <span className={`badge ${statusBadgeClass(occurrence.status)}`}>
              <span className="status-dot" aria-hidden="true" />
              {occurrence.status}
            </span>
            <span
              className={`badge ${priorityBadgeClass(occurrence.priority)}`}
            >
              Prioridade {occurrence.priority}
            </span>
          </div>
          <h2 style={{ fontSize: 16.5, marginTop: 4 }}>{occurrence.summary}</h2>
        </div>

        <button
          type="button"
          className="btn sm icon-only"
          aria-label="Fechar painel de detalhes"
          onClick={onClose}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      {/* 1. Dados essenciais para decisão */}
      <div className="detail-grid">
        <div>
          <small>Funcionário</small>
          <strong>
            {employee?.name ?? "—"}
            {employee ? ` · Mat. ${employee.reg}` : ""}
          </strong>
        </div>
        <div>
          <small>Departamento</small>
          <strong>{employee?.dept ?? "—"}</strong>
        </div>
        <div>
          <small>Data e referência</small>
          <strong className="tabular">
            {formatDateBR(occurrence.date)} · {occurrence.relatedTime}
          </strong>
        </div>
        <div>
          <small>Etapa atual</small>
          <strong>
            {responsibility
              ? `Com ${stageLabel[responsibility.current]}`
              : "Deliberação concluída"}
          </strong>
        </div>
      </div>

      {/* 2. Justificativa e Marcações do Dia */}
      <div className="detail-block">
        <h3>Justificativa apresentada</h3>
        <blockquote className="quote-box">
          “{occurrence.justification}”
        </blockquote>
        {occurrence.notes && (
          <p className="occ-notes-inline">
            <strong>Contexto cadastral:</strong> {occurrence.notes}
          </p>
        )}
      </div>

      <div className="detail-block">
        <h3>Marcações registradas na data</h3>
        <div className="record-chips">
          {occurrence.involvedRecords.map((rec, idx) => (
            <span key={idx} className="record-chip">
              <Clock size={12} aria-hidden="true" />
              <span>{rec}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. Deliberação Administrativa em Destaque (RH / Gestor) */}
      {role !== "funcionario" && (
        <div className="occ-decision-zone">
          <div className="occ-decision-head">
            <h3>Deliberação administrativa</h3>
            <span className="occ-requested-at">
              Aberta em {occurrence.requestedAt}
            </span>
          </div>

          {isClosed ? (
            <div className="feedback-banner info">
              Esta ocorrência encontra-se finalizada com status{" "}
              <strong>{occurrence.status}</strong>.
            </div>
          ) : pendAction ? (
            <div
              className="confirm-box"
              role="region"
              aria-label="Confirmação de deliberação"
            >
              <strong>Confirmar ação: {pendAction.label}</strong>
              <label style={{ margin: "8px 0 10px" }}>
                Parecer / observação no histórico (opcional)
                <input
                  autoFocus
                  placeholder="Ex.: Comprovante validado pela liderança"
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                />
              </label>
              <div className="row">
                <button
                  type="button"
                  className="btn sm primary"
                  onClick={() => {
                    actOcc(
                      occurrence.id,
                      pendAction.nextStatus,
                      pendAction.label,
                      actionNote,
                    );
                    setPendAction(null);
                    setActionNote("");
                  }}
                >
                  Confirmar decisão
                </button>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => {
                    setPendAction(null);
                    setActionNote("");
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="occ-actions-grid">
              {actionsList.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.label}
                    type="button"
                    className={`btn ${act.variant}`}
                    onClick={() => setPendAction(act)}
                  >
                    <Icon size={14} strokeWidth={2} aria-hidden="true" />
                    <span>{act.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. Síntese de apoio à análise */}
      <div className="ai-support-box">
        <div className="ai-support-header">
          <span className="ai-title-with-icon">
            <Info size={14} aria-hidden="true" />
            <strong>Síntese para conferência</strong>
          </span>
          <span className="badge info">Apoio informativo</span>
        </div>
        <p className="ai-compact-text">{occurrence.aiAnalysis.problemSummary}</p>
        <div className="ai-sub-points">
          <span>
            <b>Verificar:</b> {occurrence.aiAnalysis.toVerify}
          </span>
          <span>
            <b>Recomendação:</b> {occurrence.aiAnalysis.nextSteps}
          </span>
        </div>
      </div>

      {/* 5. Histórico de Auditoria */}
      <div className="detail-block">
        <h3>Histórico de tramitação ({occurrence.history.length})</h3>
        <ul className="audit-timeline">
          {occurrence.history.map((h, i) => (
            <li key={i}>
              <div>
                <strong>{h.action}</strong>
                <div className="cell-sub">
                  Por {h.by}
                  {h.note ? ` — “${h.note}”` : ""}
                </div>
              </div>
              <span className="audit-time tabular">{h.at}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
