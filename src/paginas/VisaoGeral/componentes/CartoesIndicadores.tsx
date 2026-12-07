import {
  Users,
  Clock,
  AlertCircle,
  Fingerprint,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Page } from "../../../tipos";
import { DashboardAnalytics, formatHours } from "../dadosAnaliticos";

interface KpiCardsProps {
  analytics: DashboardAnalytics;
  go: (p: Page, q?: Record<string, string>) => void;
}

export default function KpiCards({ analytics, go }: KpiCardsProps) {
  const digMod = analytics.modalityUsage.find((m) => m.modality === "Digital");
  const catMod = analytics.modalityUsage.find((m) => m.modality === "Catraca");
  const convMod = analytics.modalityUsage.find(
    (m) => m.modality === "Convencional",
  );

  const attendanceValueTone =
    analytics.attendancePct >= analytics.attendanceTargetPct
      ? "tone-ok"
      : analytics.attendancePct >= 85
        ? ""
        : "tone-warn";

  const hasDelta = analytics.attendanceDeltaPct !== null;
  const delta = analytics.attendanceDeltaPct ?? 0;

  return (
    <section
      className="kpi-grid"
      aria-label="Indicadores principais do período"
    >
      {/* 1. Frequência */}
      <button
        type="button"
        className="kpi-card"
        onClick={() => go("employees")}
        title="Consultar quadro de funcionários"
      >
        <div className="kpi-card-top">
          <span className="kpi-card-label">Frequência</span>
          <span className="kpi-icon-box blue">
            <Users size={15} strokeWidth={1.9} aria-hidden="true" />
          </span>
        </div>

        <div className="kpi-card-main">
          <strong className={`kpi-card-value ${attendanceValueTone}`}>
            {analytics.attendancePct}%
          </strong>
          {hasDelta && (
            <span
              className={`kpi-delta-tag ${
                delta > 0 ? "up" : delta < 0 ? "down" : "flat"
              }`}
              title={`Referência anterior: ${analytics.previousAttendancePct}%`}
            >
              {delta > 0 ? (
                <ArrowUpRight size={13} aria-hidden="true" />
              ) : delta < 0 ? (
                <ArrowDownRight size={13} aria-hidden="true" />
              ) : null}
              {delta > 0 ? `+${delta} pp` : delta < 0 ? `${delta} pp` : "Estável"}
            </span>
          )}
        </div>

        <div className="kpi-card-foot">
          <span>
            Meta <strong>{analytics.attendanceTargetPct}%</strong>
          </span>
          <span>
            Em turno{" "}
            <strong>
              {analytics.inShiftCount}/{analytics.activeEmployeesCount}
            </strong>
          </span>
        </div>
      </button>

      {/* 2. Horas trabalhadas */}
      <button
        type="button"
        className="kpi-card"
        onClick={() => go("punch")}
        title="Abrir Central de ponto"
      >
        <div className="kpi-card-top">
          <span className="kpi-card-label">Horas trabalhadas</span>
          <span className="kpi-icon-box">
            <Clock size={15} strokeWidth={1.9} aria-hidden="true" />
          </span>
        </div>

        <div className="kpi-card-main">
          <strong className="kpi-card-value">
            {formatHours(analytics.totalWorkedHours)}
          </strong>
          <span className="kpi-inline-note">
            de {formatHours(analytics.totalExpectedHours)}
          </span>
        </div>

        <div className="kpi-card-foot">
          <span>
            Média <strong>{formatHours(analytics.avgWorkedHoursPerEmp)}</strong>
          </span>
          <span>
            Extras <strong>{formatHours(analytics.totalOvertimeHours)}</strong>
          </span>
        </div>
      </button>

      {/* 3. Ocorrências abertas */}
      <button
        type="button"
        className="kpi-card"
        onClick={() =>
          go("occurrences", analytics.openOccurrences > 0 ? { open: "1" } : {})
        }
        title="Gerenciar ocorrências"
      >
        <div className="kpi-card-top">
          <span className="kpi-card-label">Ocorrências abertas</span>
          <span
            className={`kpi-icon-box ${
              analytics.openOccurrences > 0 ? "warn" : "ok"
            }`}
          >
            <AlertCircle size={15} strokeWidth={1.9} aria-hidden="true" />
          </span>
        </div>

        <div className="kpi-card-main">
          <strong
            className={`kpi-card-value ${
              analytics.openOccurrences > 0 ? "tone-bad" : "tone-ok"
            }`}
          >
            {analytics.openOccurrences}
          </strong>
          <span className="kpi-inline-note">
            {analytics.resolvedOccurrences} resolvidas de{" "}
            {analytics.totalOccurrences}
          </span>
        </div>

        <div className="kpi-card-foot">
          <span>
            Incompletos <strong>{analytics.incompleteCount}</strong>
          </span>
          <span>
            Atrasos/faltas <strong>{analytics.delaysAndAbsencesCount}</strong>
          </span>
        </div>
      </button>

      {/* 4. Registros de ponto */}
      <button
        type="button"
        className="kpi-card"
        onClick={() => go("punch")}
        title="Consultar registros de ponto"
      >
        <div className="kpi-card-top">
          <span className="kpi-card-label">Registros de ponto</span>
          <span className="kpi-icon-box">
            <Fingerprint size={15} strokeWidth={1.9} aria-hidden="true" />
          </span>
        </div>

        <div className="kpi-card-main">
          <strong className="kpi-card-value">
            {analytics.totalPunchRecords}
          </strong>
          <span className="kpi-inline-note">
            +{analytics.totalAccessOnlyRecords} acessos físicos
          </span>
        </div>

        <div className="kpi-card-foot">
          <span>
            Dig. <strong>{digMod?.punchCount ?? 0}</strong>
          </span>
          <span>
            Catraca <strong>{catMod?.punchCount ?? 0}</strong>
          </span>
          <span>
            REP <strong>{convMod?.punchCount ?? 0}</strong>
          </span>
        </div>
      </button>
    </section>
  );
}
