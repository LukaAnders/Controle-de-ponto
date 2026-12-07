import { Search, RotateCcw } from "lucide-react";
import { depts } from "../../../dados/dadosSimulados";
import { Role } from "../../../tipos";

interface EmployeeFiltersProps {
  q: string;
  setQ: (v: string) => void;
  d: string;
  setD: (v: string) => void;
  m: string;
  setM: (v: string) => void;
  s: string;
  setS: (v: string) => void;
  role: Role;
  onClear: () => void;
}

export default function EmployeeFilters({
  q,
  setQ,
  d,
  setD,
  m,
  setM,
  s,
  setS,
  role,
  onClear,
}: EmployeeFiltersProps) {
  const hasFilters = Boolean(q || d || m || s);

  return (
    <div className="toolbar-surface emp-filter-toolbar">
      <div className="search-input-wrap emp-search-primary">
        <Search size={15} className="search-input-icon" aria-hidden="true" />
        <input
          type="search"
          aria-label="Pesquisar por nome, matrícula, cargo ou departamento"
          placeholder="Pesquisar por nome, matrícula ou cargo..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="filter-controls">
        {role === "rh" && (
          <select
            aria-label="Filtrar por departamento"
            value={d}
            onChange={(e) => setD(e.target.value)}
          >
            <option value="">Todos os departamentos</option>
            {depts.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filtrar por modalidade de trabalho"
          value={m}
          onChange={(e) => setM(e.target.value)}
        >
          <option value="">Todas as modalidades</option>
          <option value="Presencial">Presencial</option>
          <option value="Híbrido">Híbrido</option>
          <option value="Remoto">Remoto</option>
        </select>

        <select
          aria-label="Filtrar por situação cadastral"
          value={s}
          onChange={(e) => setS(e.target.value)}
        >
          <option value="">Todas as situações</option>
          <option value="a">Ativos</option>
          <option value="i">Inativos</option>
        </select>

        {hasFilters && (
          <button type="button" className="btn sm" onClick={onClear}>
            <RotateCcw size={13} aria-hidden="true" />
            <span>Limpar</span>
          </button>
        )}
      </div>
    </div>
  );
}
