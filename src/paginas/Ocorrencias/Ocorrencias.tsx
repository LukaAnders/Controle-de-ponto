import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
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
            : "Triagem, análise e deliberação administrativa de ocorrências de jornada."
        }
        actions={
          <button
            type="button"
            className="btn primary"
            onClick={() => setShowNewModal(true)}
          >
            <Plus size={14} strokeWidth={2.1} aria-hidden="true" />
            <span>Nova ocorrência</span>
          </button>
        }
      />

      {/* 2. Faixa unificada de indicadores (sem caixas pesadas ou bordas chamativas) */}
      <section
        className="metric-strip"
        aria-label="Indicadores de situação das ocorrências"
      >
        <button
          type="button"
          className={`metric-cell ${!hasActiveFilters ? "active" : ""}`}
          onClick={clearFilters}
        >
          <span className="metric-label">
            <span className="metric-dot" />
            Total registradas
          </span>
          <div className="metric-value-row">
            <strong className="metric-value">{occs.length}</strong>
          </div>
          <span className="metric-sub">
            <strong>{highOpenCount}</strong> de prioridade alta em aberto
          </span>
        </button>

        <button
          type="button"
          className={`metric-cell ${st === "Pendente" ? "active" : ""}`}
          onClick={() => {
            setSt(st === "Pendente" ? "" : "Pendente");
            setPrioFilter("");
          }}
        >
          <span className="metric-label">
            <span className="metric-dot warn" />
            Pendentes
          </span>
          <div className="metric-value-row">
            <strong className="metric-value">{pendingCount}</strong>
          </div>
          <span className="metric-sub">Aguardando triagem inicial</span>
        </button>

        <button
          type="button"
          className={`metric-cell ${st === "analise" ? "active" : ""}`}
          onClick={() => {
            setSt(st === "analise" ? "" : "analise");
            setPrioFilter("");
          }}
        >
          <span className="metric-label">
            <span className="metric-dot blue" />
            Em análise
          </span>
          <div className="metric-value-row">
            <strong className="metric-value">{inAnalysisCount}</strong>
          </div>
          <span className="metric-sub">Em verificação pelo RH / gestão</span>
        </button>

        <button
          type="button"
          className={`metric-cell ${st === "resolvidas" ? "active" : ""}`}
          onClick={() => {
            setSt(st === "resolvidas" ? "" : "resolvidas");
            setPrioFilter("");
          }}
        >
          <span className="metric-label">
            <span className="metric-dot ok" />
            Resolvidas
          </span>
          <div className="metric-value-row">
            <strong className="metric-value">{resolvedCount}</strong>
          </div>
          <span className="metric-sub">
            <strong>{approvedCount}</strong> aprovada
            {approvedCount === 1 ? "" : "s"} · <strong>{rejectedCount}</strong>{" "}
            rejeitada{rejectedCount === 1 ? "" : "s"}
          </span>
        </button>
      </section>

      {/* 3. Superfície única: Abas + Filtros alinhados + Tabela + Painel lateral */}
      <div className="split">
        <div className="surface-panel">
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

          <OccurrenceTable
            list={list}
            employees={employees}
            selectedId={selectedOcc?.id}
            onSelect={setSel}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />
        </div>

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
