import { ArrowUpRight, ArrowDownRight } from "lucide-react";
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

  const attendanceDotTone =
    analytics.attendancePct >= analytics.attendanceTargetPct
      ? "ok"
      : analytics.attendancePct >= 85
        ? "blue"
        : "warn";

  const hasDelta = analytics.attendanceDeltaPct !== null;
  const delta = analytics.attendanceDeltaPct ?? 0;

  return (
    <section
      className="metric-strip"
      aria-label="Indicadores principais do período"
    >
      {/* 1. Frequência */}
      <button
        type="button"
        className="metric-cell"
        onClick={() => go("employees")}
        title="Consultar quadro de funcionários"
      >
        <span className="metric-label">
          <span className={`metric-dot ${attendanceDotTone}`} />
          Frequência
        </span>

        <div className="metric-value-row">
          <strong className="metric-value">{analytics.attendancePct}%</strong>
          {hasDelta && (
            <span
              className={`kpi-delta-tag ${
                delta > 0 ? "up" : delta < 0 ? "down" : "flat"
              }`}
              title={`Referência anterior: ${analytics.previousAttendancePct}%`}
            >
              {delta > 0 ? (
                <ArrowUpRight size={12} aria-hidden="true" />
              ) : delta < 0 ? (
                <ArrowDownRight size={12} aria-hidden="true" />
              ) : null}
              {delta > 0 ? `+${delta} pp` : delta < 0 ? `${delta} pp` : "Estável"}
            </span>
          )}
        </div>

        <span className="metric-sub">
          Meta <strong>{analytics.attendanceTargetPct}%</strong> ·{" "}
          <strong>
            {analytics.inShiftCount}/{analytics.activeEmployeesCount}
          </strong>{" "}
          em turno
        </span>
      </button>

      {/* 2. Horas trabalhadas */}
      <button
        type="button"
        className="metric-cell"
        onClick={() => go("punch")}
        title="Abrir Central de ponto"
      >
        <span className="metric-label">
          <span className="metric-dot blue" />
          Horas trabalhadas
        </span>

        <div className="metric-value-row">
          <strong className="metric-value">
            {formatHours(analytics.totalWorkedHours)}
          </strong>
        </div>

        <span className="metric-sub">
          de <strong>{formatHours(analytics.totalExpectedHours)}</strong>{" "}
          previstas · <strong>+{formatHours(analytics.totalOvertimeHours)}</strong>{" "}
          extras
        </span>
      </button>

      {/* 3. Ocorrências abertas */}
      <button
        type="button"
        className="metric-cell"
        onClick={() =>
          go("occurrences", analytics.openOccurrences > 0 ? { open: "1" } : {})
        }
        title="Gerenciar ocorrências"
      >
        <span className="metric-label">
          <span
            className={`metric-dot ${
              analytics.openOccurrences > 0 ? "bad" : "ok"
            }`}
          />
          Ocorrências abertas
        </span>

        <div className="metric-value-row">
          <strong className="metric-value">{analytics.openOccurrences}</strong>
          <span className="kpi-inline-note">
            {analytics.resolvedOccurrences} resolvida
            {analytics.resolvedOccurrences === 1 ? "" : "s"}
          </span>
        </div>

        <span className="metric-sub">
          <strong>{analytics.incompleteCount}</strong> incompletos ·{" "}
          <strong>{analytics.delaysAndAbsencesCount}</strong> atrasos/faltas
        </span>
      </button>

      {/* 4. Registros de ponto */}
      <button
        type="button"
        className="metric-cell"
        onClick={() => go("punch")}
        title="Consultar registros de ponto"
      >
        <span className="metric-label">
          <span className="metric-dot" />
          Registros de ponto
        </span>

        <div className="metric-value-row">
          <strong className="metric-value">
            {analytics.totalPunchRecords}
          </strong>
          <span className="kpi-inline-note">
            +{analytics.totalAccessOnlyRecords} acessos
          </span>
        </div>

        <span className="metric-sub">
          <strong>{digMod?.punchCount ?? 0}</strong> dig. ·{" "}
          <strong>{catMod?.punchCount ?? 0}</strong> catraca ·{" "}
          <strong>{convMod?.punchCount ?? 0}</strong> REP
        </span>
      </button>
    </section>
  );
}
