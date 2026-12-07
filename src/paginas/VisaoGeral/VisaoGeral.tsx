import { useState } from "react";
import { Clock, ClipboardCheck, Calendar, RotateCcw } from "lucide-react";
import { useApp } from "../../contexto/ContextoApp";
import { depts } from "../../dados/dadosSimulados";
import PageHeader from "../../componentes/CabecalhoPagina/CabecalhoPagina";
import KpiCards from "./componentes/CartoesIndicadores";
import RhPrioritiesTable from "./componentes/TabelaPrioridadesRh";
import PainelGraficosAnaliticos from "./componentes/PainelGraficosAnaliticos";
import AtividadesRecentes from "./componentes/AtividadesRecentes";
import LiveTeamSidebar from "./componentes/PainelEquipeAoVivo";
import ResumoDiscussaoPeriodo from "./componentes/ResumoDiscussaoPeriodo";
import SecaoRelatoriosDisponiveis from "./componentes/SecaoRelatoriosDisponiveis";
import { PeriodKey, computeDashboardAnalytics } from "./dadosAnaliticos";
import "./VisaoGeral.css";

export default function Overview() {
  const { occs, employees, recs, go, role, notify } = useApp();
  const [period, setPeriod] = useState<PeriodKey>("semana");
  const [deptFilter, setDeptFilter] = useState("");
  const [modeFilter, setModeFilter] = useState("");

  const filteredEmployees = employees.filter(
    (e) =>
      (!deptFilter || e.dept === deptFilter) &&
      (!modeFilter || e.mode === modeFilter),
  );

  const visibleEmpIds = new Set(filteredEmployees.map((e) => e.id));

  const openOccs = occs.filter(
    (o) =>
      visibleEmpIds.has(o.empId) &&
      (o.status === "Pendente" || o.status === "Em análise"),
  );

  const analytics = computeDashboardAnalytics(
    filteredEmployees,
    occs,
    recs,
    period,
  );

  return (
    <div className="page-stack overview-page">
      {/* 1. Título e descrição objetiva */}
      <PageHeader
        title="Visão geral"
        description={
          role === "gestor"
            ? "Acompanhamento consolidado de frequência, jornada e pendências do setor de Tecnologia."
            : "Panorama operacional de jornada, frequência, ocorrências e registros de ponto da organização."
        }
        actions={
          <>
            <button type="button" className="btn" onClick={() => go("punch")}>
              <Clock size={15} strokeWidth={1.85} aria-hidden="true" />
              <span>Central de ponto</span>
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => go("occurrences", { open: "1" })}
            >
              <ClipboardCheck size={15} strokeWidth={1.9} aria-hidden="true" />
              <span>Resolver pendências ({openOccs.length})</span>
            </button>
          </>
        }
      />

      {/* 2. Filtros de período e setor */}
      <div className="toolbar-surface overview-toolbar">
        <div className="overview-period-group">
          <div
            className="segmented-tabs"
            role="tablist"
            aria-label="Selecionar período de análise"
          >
            <button
              type="button"
              role="tab"
              aria-selected={period === "dia"}
              className={`segmented-tab ${period === "dia" ? "active" : ""}`}
              onClick={() => setPeriod("dia")}
            >
              Hoje
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === "semana"}
              className={`segmented-tab ${period === "semana" ? "active" : ""}`}
              onClick={() => setPeriod("semana")}
            >
              Semana
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === "mes"}
              className={`segmented-tab ${period === "mes" ? "active" : ""}`}
              onClick={() => setPeriod("mes")}
            >
              Mês
            </button>
          </div>

          <span className="overview-range-label">
            <Calendar size={13} strokeWidth={1.85} aria-hidden="true" />
            <span>{analytics.periodRangeLabel}</span>
          </span>
        </div>

        <div className="filter-controls">
          <select
            id="overview-dept-filter"
            aria-label="Filtrar por setor"
            value={deptFilter}
            disabled={role === "gestor"}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="">Todos os setores</option>
            {depts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            id="overview-mode-filter"
            aria-label="Filtrar por modalidade"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
          >
            <option value="">Todas as modalidades</option>
            <option value="Presencial">Presencial</option>
            <option value="Híbrido">Híbrido</option>
            <option value="Remoto">Remoto</option>
          </select>

          {(deptFilter || modeFilter) && (
            <button
              type="button"
              className="btn sm"
              onClick={() => {
                setDeptFilter("");
                setModeFilter("");
              }}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. Indicadores principais */}
      <KpiCards analytics={analytics} go={go} />

      {/* 4. Pendências prioritárias do RH */}
      <RhPrioritiesTable openOccs={openOccs} go={go} />

      {/* 5. Gráficos analíticos */}
      <PainelGraficosAnaliticos analytics={analytics} go={go} />

      {/* 6. Atividades recentes */}
      <AtividadesRecentes activities={analytics.recentActivities} go={go} />

      {/* 7. Situação da equipe */}
      <LiveTeamSidebar
        employees={filteredEmployees}
        recs={recs}
        openOccs={openOccs}
        go={go}
      />

      {/* 8. Relatórios e análises complementares */}
      <div className="overview-complementary-zone">
        <div className="complementary-divider">
          <span>Relatórios e análises complementares</span>
        </div>

        <ResumoDiscussaoPeriodo analytics={analytics} />

        <SecaoRelatoriosDisponiveis
          employees={employees}
          occs={occs}
          recs={recs}
          initialPeriod={period}
          initialDept={deptFilter}
          initialMode={modeFilter}
          role={role}
          notify={notify}
        />
      </div>
    </div>
  );
}
