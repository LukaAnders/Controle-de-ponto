import { useState, useEffect } from "react";
import {
  Plus,
  ClipboardList,
  Clock,
  SearchCheck,
  CheckCircle2,
} from "lucide-react";
import { useApp, SELF } from "../../contexto/ContextoApp";
import { isTerminalStatus } from "./regrasOcorrencia";
import PageHeader from "../../componentes/CabecalhoPagina/CabecalhoPagina";
import OccurrenceFilters from "./componentes/FiltrosOcorrencia";
import OccurrenceTable from "./componentes/TabelaOcorrencias";
import OccurrenceDetailPanel from "./componentes/PainelDetalheOcorrencia";
import NewOccurrenceModal from "./componentes/ModalNovaOcorrencia";
import "./Ocorrencias.css";

export default function Occurrences() {
  const { occs, employees, query, actOcc, addOcc, role } = useApp();
  const [st, setSt] = useState(query.open ? "abertas" : "");
  const [ty, setTy] = useState(query.type || "");
  const [deptFilter, setDeptFilter] = useState("");
  const [prioFilter, setPrioFilter] = useState("");
  const [search, setSearch] = useState("");
  const [sel, setSel] = useState(query.sel || "");
  const [showNewModal, setShowNewModal] = useState(false);

  useEffect(() => {
    if (query.type !== undefined) setTy(query.type);
    if (query.open) setSt("abertas");
    if (query.sel) {
      setSel(query.sel);
      if (!query.open) setSt("");
    }
  }, [query]);

  const getEmp = (id: string) => employees.find((e) => e.id === id);

  const pendingCount = occs.filter((o) => o.status === "Pendente").length;
  const inAnalysisCount = occs.filter(
    (o) =>
      o.status === "Em análise" || o.status === "Encaminhada para revisão",
  ).length;
  const resolvedCount = occs.filter((o) => isTerminalStatus(o.status)).length;
  const highOpenCount = occs.filter(
    (o) => !isTerminalStatus(o.status) && o.priority === "Alta",
  ).length;
  const approvedCount = occs.filter((o) => o.status === "Aprovada").length;
  const rejectedCount = occs.filter((o) => o.status === "Rejeitada").length;

  const list = occs.filter((o) => {
    const emp = getEmp(o.empId);
    const matchStatus =
      !st ||
      (st === "abertas"
        ? o.status === "Pendente" || o.status === "Em análise"
        : st === "analise"
          ? o.status === "Em análise" ||
            o.status === "Encaminhada para revisão"
          : st === "resolvidas"
            ? isTerminalStatus(o.status)
            : o.status === st);
    const matchType = !ty || o.type === ty;
    const matchDept = !deptFilter || emp?.dept === deptFilter;
    const matchPrio = !prioFilter || o.priority === prioFilter;
    const matchSearch =
      !search ||
      `${emp?.name ?? ""} ${emp?.reg ?? ""} ${o.summary} ${o.justification}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchStatus && matchType && matchDept && matchPrio && matchSearch;
  });

  const hasActiveFilters = Boolean(
    search || st || ty || deptFilter || prioFilter,
  );

  const clearFilters = () => {
    setSt("");
    setTy("");
    setDeptFilter("");
    setPrioFilter("");
    setSearch("");
  };

  const selectedOcc = occs.find((x) => x.id === sel) || null;
  const selectedEmp = selectedOcc ? getEmp(selectedOcc.empId) : undefined;

  return (
    <div className="page-stack occurrences-page">
      {/* 1. Título e botão de nova ocorrência */}
      <PageHeader
        title="Ocorrências"
        description={
          role === "funcionario"
            ? "Acompanhe suas solicitações de ajuste, justificativas e autorizações de home office."
            : "Central administrativa de análise, validação e deliberação de ocorrências de jornada."
        }
        actions={
          <button
            type="button"
            className="btn primary"
            onClick={() => setShowNewModal(true)}
          >
            <Plus size={15} strokeWidth={2.1} aria-hidden="true" />
            <span>Nova ocorrência</span>
          </button>
        }
      />

      {/* 2. Indicadores de situação (diferenciando Total, Pendentes, Em análise e Resolvidas) */}
      <section
        className="kpi-grid"
        aria-label="Indicadores de situação das ocorrências"
      >
        <button
          type="button"
          className={`kpi-card ${!hasActiveFilters ? "active" : ""}`}
          onClick={clearFilters}
        >
          <div className="kpi-card-top">
            <span className="kpi-card-label">Total registradas</span>
            <span className="kpi-icon-box">
              <ClipboardList size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>
          </div>
          <div className="kpi-card-main">
            <strong className="kpi-card-value">{occs.length}</strong>
          </div>
          <div className="kpi-card-foot">
            <span>Prioridade alta em aberto</span>
            <strong style={{ color: highOpenCount > 0 ? "var(--bad-tx)" : undefined }}>
              {highOpenCount}
            </strong>
          </div>
        </button>

        <button
          type="button"
          className={`kpi-card ${st === "Pendente" ? "active" : ""}`}
          onClick={() => {
            setSt(st === "Pendente" ? "" : "Pendente");
            setPrioFilter("");
          }}
        >
          <div className="kpi-card-top">
            <span className="kpi-card-label">Pendentes</span>
            <span className="kpi-icon-box warn">
              <Clock size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>
          </div>
          <div className="kpi-card-main">
            <strong
              className={`kpi-card-value ${
                pendingCount > 0 ? "tone-warn" : ""
              }`}
            >
              {pendingCount}
            </strong>
          </div>
          <div className="kpi-card-foot">
            <span>Aguardando triagem inicial</span>
            <strong>Fila imediata</strong>
          </div>
        </button>

        <button
          type="button"
          className={`kpi-card ${st === "analise" ? "active" : ""}`}
          onClick={() => {
            setSt(st === "analise" ? "" : "analise");
            setPrioFilter("");
          }}
        >
          <div className="kpi-card-top">
            <span className="kpi-card-label">Em análise</span>
            <span className="kpi-icon-box blue">
              <SearchCheck size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>
          </div>
          <div className="kpi-card-main">
            <strong
              className={`kpi-card-value ${
                inAnalysisCount > 0 ? "tone-blue" : ""
              }`}
            >
              {inAnalysisCount}
            </strong>
          </div>
          <div className="kpi-card-foot">
            <span>Em verificação ou revisão</span>
            <strong>RH / Liderança</strong>
          </div>
        </button>

        <button
          type="button"
          className={`kpi-card ${st === "resolvidas" ? "active" : ""}`}
          onClick={() => {
            setSt(st === "resolvidas" ? "" : "resolvidas");
            setPrioFilter("");
          }}
        >
          <div className="kpi-card-top">
            <span className="kpi-card-label">Resolvidas</span>
            <span className="kpi-icon-box ok">
              <CheckCircle2 size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>
          </div>
          <div className="kpi-card-main">
            <strong className="kpi-card-value tone-ok">{resolvedCount}</strong>
          </div>
          <div className="kpi-card-foot">
            <span>
              Aprovadas <strong>{approvedCount}</strong>
            </span>
            <span>
              Rejeitadas <strong>{rejectedCount}</strong>
            </span>
          </div>
        </button>
      </section>

      {/* 3. Filtros organizados */}
      <OccurrenceFilters
        allOccs={occs}
        filteredCount={list.length}
        search={search}
        setSearch={setSearch}
        st={st}
        setSt={setSt}
        ty={ty}
        setTy={setTy}
        deptFilter={deptFilter}
        setDeptFilter={setDeptFilter}
        prioFilter={prioFilter}
        setPrioFilter={setPrioFilter}
        role={role}
        onClear={clearFilters}
      />

      {/* 4. Tabela de ocorrências + 5. Painel de detalhes */}
      <div className="split">
        <OccurrenceTable
          list={list}
          employees={employees}
          selectedId={selectedOcc?.id}
          onSelect={setSel}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />

        {selectedOcc && (
          <OccurrenceDetailPanel
            occurrence={selectedOcc}
            employee={selectedEmp}
            role={role}
            onClose={() => setSel("")}
            actOcc={actOcc}
          />
        )}
      </div>

      <NewOccurrenceModal
        open={showNewModal}
        targetEmpId={role === "funcionario" ? SELF : employees[0]?.id || SELF}
        onClose={() => setShowNewModal(false)}
        addOcc={addOcc}
      />
    </div>
  );
}
