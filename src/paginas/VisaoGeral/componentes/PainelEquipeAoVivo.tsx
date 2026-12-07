import { useState } from "react";
import { Search, ArrowRight, ChevronRight } from "lucide-react";
import { Employee, Occ, Page, Rec } from "../../../tipos";

interface LiveTeamSidebarProps {
  employees: Employee[];
  recs: Rec[];
  openOccs?: Occ[];
  go: (p: Page, q?: Record<string, string>) => void;
}

type EmpSituationKey = "all" | "jornada" | "intervalo" | "pendente" | "fora";

interface EmpOperationalRow {
  emp: Employee;
  lastTime: string;
  modalityLabel: string;
  situationKey: Exclude<EmpSituationKey, "all">;
  situationLabel: string;
  statusTone: "ok" | "warn" | "bad" | "neutral";
  hasOpenOcc: boolean;
}

const MODALITY_NAME: Record<Rec["modality"], string> = {
  Digital: "Ponto digital",
  Catraca: "Catraca biométrica",
  Convencional: "Relógio convencional",
};

const DEFAULT_PUNCH_BY_EMP: Record<
  string,
  {
    time: string;
    modality: string;
    defaultSituation?: Exclude<EmpSituationKey, "all">;
  }
> = {
  e1: { time: "08:02", modality: "Ponto digital", defaultSituation: "jornada" },
  e2: { time: "11:31", modality: "Ponto digital", defaultSituation: "jornada" },
  e3: {
    time: "12:04",
    modality: "Catraca biométrica",
    defaultSituation: "intervalo",
  },
  e4: {
    time: "08:30",
    modality: "Catraca biométrica",
    defaultSituation: "jornada",
  },
  e5: {
    time: "07:31",
    modality: "Relógio convencional",
    defaultSituation: "pendente",
  },
  e6: {
    time: "—",
    modality: "Relógio convencional",
    defaultSituation: "fora",
  },
  e7: {
    time: "09:00",
    modality: "Ponto digital",
    defaultSituation: "pendente",
  },
  e8: { time: "08:05", modality: "Ponto digital", defaultSituation: "jornada" },
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export default function LiveTeamSidebar({
  employees,
  recs,
  openOccs = [],
  go,
}: LiveTeamSidebarProps) {
  const [statusFilter, setStatusFilter] = useState<EmpSituationKey>("all");
  const [search, setSearch] = useState("");

  const buildRow = (emp: Employee): EmpOperationalRow => {
    const empPunchRecs = recs.filter(
      (r) => r.empId === emp.id && r.kind === "Registro de ponto",
    );
    const latestRec = empPunchRecs[0];
    const fallback = DEFAULT_PUNCH_BY_EMP[emp.id];

    const empOpenOccs = openOccs.filter((o) => o.empId === emp.id);
    const hasCriticalPending = empOpenOccs.some(
      (o) =>
        (o.type === "incompleto" && emp.id === "e5") ||
        (o.type === "homeoffice" && emp.id === "e7"),
    );

    const lastTime = latestRec
      ? latestRec.time.split(" ")[1] || latestRec.time
      : fallback?.time || (emp.active ? "08:00" : "—");

    const modalityLabel = latestRec
      ? MODALITY_NAME[latestRec.modality]
      : fallback?.modality ||
        (emp.mode === "Remoto"
          ? "Ponto digital"
          : emp.dept === "Operações"
            ? "Relógio convencional"
            : "Catraca biométrica");

    let situationKey: Exclude<EmpSituationKey, "all"> = "jornada";

    if (!emp.active) {
      situationKey = "fora";
    } else if (
      latestRec &&
      latestRec.detail?.toLowerCase().includes("intervalo")
    ) {
      situationKey = "intervalo";
    } else if (hasCriticalPending) {
      situationKey = "pendente";
    } else if (fallback?.defaultSituation === "intervalo") {
      situationKey = "intervalo";
    } else {
      situationKey = "jornada";
    }

    const situationMap: Record<
      Exclude<EmpSituationKey, "all">,
      { label: string; tone: "ok" | "warn" | "bad" | "neutral" }
    > = {
      jornada: { label: "Em jornada", tone: "ok" },
      intervalo: { label: "Em intervalo", tone: "warn" },
      pendente: { label: "Registro pendente", tone: "bad" },
      fora: { label: "Fora da jornada", tone: "neutral" },
    };

    return {
      emp,
      lastTime,
      modalityLabel,
      situationKey,
      situationLabel: situationMap[situationKey].label,
      statusTone: situationMap[situationKey].tone,
      hasOpenOcc: empOpenOccs.length > 0,
    };
  };

  const allRows = employees.map(buildRow);

  const counts = {
    all: allRows.length,
    jornada: allRows.filter((r) => r.situationKey === "jornada").length,
    intervalo: allRows.filter((r) => r.situationKey === "intervalo").length,
    pendente: allRows.filter((r) => r.situationKey === "pendente").length,
    fora: allRows.filter((r) => r.situationKey === "fora").length,
  };

  const visibleRows = allRows.filter((row) => {
    const matchesStatus =
      statusFilter === "all" || row.situationKey === statusFilter;
    const queryText =
      `${row.emp.name} ${row.emp.reg} ${row.emp.dept} ${row.modalityLabel}`.toLowerCase();
    const matchesSearch = !search || queryText.includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const tabs: { key: EmpSituationKey; label: string; count: number }[] = [
    { key: "all", label: "Todos", count: counts.all },
    { key: "jornada", label: "Em jornada", count: counts.jornada },
    { key: "intervalo", label: "Em intervalo", count: counts.intervalo },
    { key: "pendente", label: "Com pendência", count: counts.pendente },
    { key: "fora", label: "Fora da jornada", count: counts.fora },
  ];

  return (
    <section
      className="surface-panel"
      aria-labelledby="employee-situation-heading"
    >
      <div className="surface-panel-header">
        <div className="surface-panel-title-group">
          <h2 id="employee-situation-heading">Situação da equipe</h2>
          <span className="surface-panel-subtitle">
            Estado operacional da jornada e último registro nominal
          </span>
        </div>

        <button
          type="button"
          className="btn-link"
          onClick={() => go("employees")}
        >
          <span>Quadro completo</span>
          <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>

      <div className="table-tabs-bar">
        <div
          className="underline-tabs"
          role="tablist"
          aria-label="Filtrar equipe por situação"
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.key}
              className={`underline-tab ${
                statusFilter === tab.key ? "active" : ""
              }`}
              onClick={() => setStatusFilter(tab.key)}
            >
              <span>{tab.label}</span>
              <span className="underline-tab-count">{tab.count}</span>
            </button>
          ))}
        </div>

        <div className="search-input-wrap" style={{ margin: "6px 0" }}>
          <Search size={14} className="search-input-icon" aria-hidden="true" />
          <input
            type="search"
            placeholder="Buscar colaborador ou matrícula..."
            aria-label="Filtrar equipe por nome, matrícula ou setor"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Funcionário</th>
              <th>Departamento</th>
              <th>Último registro</th>
              <th>Modalidade</th>
              <th>Situação</th>
              <th style={{ textAlign: "right" }}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.emp.id}>
                <td>
                  <div className="emp-cell">
                    <span className="emp-avatar">
                      {getInitials(row.emp.name)}
                    </span>
                    <div className="emp-cell-copy">
                      <strong>{row.emp.name}</strong>
                      <span className="cell-sub">
                        Mat. {row.emp.reg} · {row.emp.role}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="muted-cell">{row.emp.dept}</td>
                <td>
                  <span className="tabular" style={{ fontWeight: 500 }}>
                    {row.lastTime}
                  </span>
                </td>
                <td>
                  <span className="muted-cell">{row.modalityLabel}</span>
                  <span className="cell-sub"> · {row.emp.mode}</span>
                </td>
                <td>
                  <span
                    className={`badge ${
                      row.statusTone === "neutral" ? "" : row.statusTone
                    }`}
                  >
                    <span className="status-dot" aria-hidden="true" />
                    {row.situationLabel}
                  </span>
                </td>
                <td style={{ textAlign: "right" }}>
                  {row.situationKey === "pendente" ? (
                    <button
                      type="button"
                      className="btn sm primary-outline"
                      onClick={() => go("occurrences", { open: "1" })}
                    >
                      <span>Verificar</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn row-action"
                      onClick={() => go("employees")}
                    >
                      <span>Consultar</span>
                      <ChevronRight size={13} aria-hidden="true" />
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={6} className="empty-cell">
                  Nenhum funcionário encontrado para os filtros selecionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
