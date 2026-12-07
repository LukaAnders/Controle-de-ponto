import { Search, RotateCcw } from "lucide-react";
import { depts, typeLabel } from "../../../dados/dadosSimulados";
import { Occ, OccType, Role } from "../../../tipos";
import { isTerminalStatus } from "../regrasOcorrencia";

interface OccurrenceFiltersProps {
  allOccs: Occ[];
  filteredCount: number;
  search: string;
  setSearch: (v: string) => void;
  st: string;
  setSt: (v: string) => void;
  ty: string;
  setTy: (v: string) => void;
  deptFilter: string;
  setDeptFilter: (v: string) => void;
  prioFilter: string;
  setPrioFilter: (v: string) => void;
  role: Role;
  onClear: () => void;
}

export default function OccurrenceFilters({
  allOccs,
  filteredCount,
  search,
  setSearch,
  st,
  setSt,
  ty,
  setTy,
  deptFilter,
  setDeptFilter,
  prioFilter,
  setPrioFilter,
  role,
  onClear,
}: OccurrenceFiltersProps) {
  const hasFilters = Boolean(search || st || ty || deptFilter || prioFilter);

  const counts = {
    all: allOccs.length,
    open: allOccs.filter(
      (o) => o.status === "Pendente" || o.status === "Em análise",
    ).length,
    pending: allOccs.filter((o) => o.status === "Pendente").length,
    analise: allOccs.filter(
      (o) =>
        o.status === "Em análise" || o.status === "Encaminhada para revisão",
    ).length,
    resolvidas: allOccs.filter((o) => isTerminalStatus(o.status)).length,
  };

  return (
    <div className="toolbar-surface occ-toolbar">
      <div
        className="segmented-tabs"
        role="tablist"
        aria-label="Filtrar por situação da ocorrência"
      >
        <button
          type="button"
          role="tab"
          aria-selected={st === ""}
          className={`segmented-tab ${st === "" ? "active" : ""}`}
          onClick={() => setSt("")}
        >
          <span>Todas</span>
          <span className="segmented-count">{counts.all}</span>
        </button>

        {st === "abertas" && (
          <button
            type="button"
            role="tab"
            aria-selected
            className="segmented-tab active"
            onClick={() => setSt("abertas")}
          >
            <span>Em aberto</span>
            <span className="segmented-count">{counts.open}</span>
          </button>
        )}

        <button
          type="button"
          role="tab"
          aria-selected={st === "Pendente"}
          className={`segmented-tab ${st === "Pendente" ? "active" : ""}`}
          onClick={() => setSt("Pendente")}
        >
          <span>Pendentes</span>
          <span className="segmented-count">{counts.pending}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={st === "analise"}
          className={`segmented-tab ${st === "analise" ? "active" : ""}`}
          onClick={() => setSt("analise")}
        >
          <span>Em análise</span>
          <span className="segmented-count">{counts.analise}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={st === "resolvidas"}
          className={`segmented-tab ${st === "resolvidas" ? "active" : ""}`}
          onClick={() => setSt("resolvidas")}
        >
          <span>Resolvidas</span>
          <span className="segmented-count">{counts.resolvidas}</span>
        </button>
      </div>

      <div className="filter-controls occ-filter-controls">
        <div className="search-input-wrap">
          <Search size={15} className="search-input-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label="Buscar por funcionário, matrícula ou motivo"
            placeholder="Buscar colaborador ou motivo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          aria-label="Filtrar por tipo de ocorrência"
          value={ty}
          onChange={(e) => setTy(e.target.value)}
        >
          <option value="">Todos os tipos</option>
          {(Object.keys(typeLabel) as OccType[]).map((t) => (
            <option key={t} value={t}>
              {typeLabel[t]}
            </option>
          ))}
        </select>

        {role === "rh" && (
          <select
            aria-label="Filtrar por departamento"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="">Todos os setores</option>
            {depts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filtrar por prioridade"
          value={prioFilter}
          onChange={(e) => setPrioFilter(e.target.value)}
        >
          <option value="">Todas as prioridades</option>
          <option value="Alta">Prioridade Alta</option>
          <option value="Média">Prioridade Média</option>
          <option value="Baixa">Prioridade Baixa</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            className="btn sm"
            onClick={onClear}
            title="Limpar filtros ativos"
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Limpar</span>
          </button>
        )}

        <span className="occ-results-counter tabular">
          {filteredCount} de {allOccs.length}
        </span>
      </div>
    </div>
  );
}
