import { useState, useEffect, useMemo } from "react";
import {
  Download,
  FilePlus2,
  Clock,
  TrendingUp,
  AlertCircle,
  CalendarCheck,
} from "lucide-react";
import { useApp, SELF } from "../../contexto/ContextoApp";
import PageHeader from "../../componentes/CabecalhoPagina/CabecalhoPagina";
import "./BancoDeHoras.css";

interface TimeBankRow {
  date: string;
  weekday: string;
  modality: string;
  hours: string;
  debit: string;
  balance: string;
}

const TIME_BANK_BY_EMPLOYEE: Record<string, TimeBankRow[]> = {
  e1: [
    {
      date: "26/10/2026",
      weekday: "Seg",
      modality: "Ponto digital · Home office",
      hours: "08:02",
      debit: "00:00",
      balance: "+01:15",
    },
    {
      date: "25/10/2026",
      weekday: "Dom",
      modality: "Escala híbrida · Ajuste parcial",
      hours: "07:15",
      debit: "-00:45",
      balance: "+01:13",
    },
    {
      date: "24/10/2026",
      weekday: "Sáb",
      modality: "Catraca biométrica · Presencial",
      hours: "08:20",
      debit: "00:00",
      balance: "+01:58",
    },
    {
      date: "23/10/2026",
      weekday: "Sex",
      modality: "Ponto digital · Home office",
      hours: "08:00",
      debit: "00:00",
      balance: "+01:38",
    },
    {
      date: "22/10/2026",
      weekday: "Qui",
      modality: "Catraca biométrica · Presencial",
      hours: "07:42",
      debit: "-00:18",
      balance: "+01:38",
    },
    {
      date: "21/10/2026",
      weekday: "Qua",
      modality: "Catraca biométrica · Presencial",
      hours: "08:31",
      debit: "00:00",
      balance: "+01:56",
    },
    {
      date: "20/10/2026",
      weekday: "Ter",
      modality: "Ponto digital · Home office",
      hours: "09:25",
      debit: "00:00",
      balance: "+01:25",
    },
  ],
  e2: [
    {
      date: "26/10/2026",
      weekday: "Seg",
      modality: "Ponto digital · Entrada tardia",
      hours: "06:30",
      debit: "-01:30",
      balance: "-01:10",
    },
    {
      date: "24/10/2026",
      weekday: "Sáb",
      modality: "Ponto digital · Remoto",
      hours: "08:00",
      debit: "00:00",
      balance: "+00:20",
    },
    {
      date: "23/10/2026",
      weekday: "Sex",
      modality: "Ponto digital · Remoto",
      hours: "07:40",
      debit: "-00:20",
      balance: "+00:20",
    },
    {
      date: "22/10/2026",
      weekday: "Qui",
      modality: "Ponto digital · Remoto",
      hours: "08:15",
      debit: "00:00",
      balance: "+00:40",
    },
    {
      date: "21/10/2026",
      weekday: "Qua",
      modality: "Ponto digital · Remoto",
      hours: "08:25",
      debit: "00:00",
      balance: "+00:25",
    },
  ],
  e3: [
    {
      date: "26/10/2026",
      weekday: "Seg",
      modality: "Catraca biométrica · T-01",
      hours: "08:05",
      debit: "00:00",
      balance: "+00:48",
    },
    {
      date: "24/10/2026",
      weekday: "Sáb",
      modality: "Catraca biométrica · T-01",
      hours: "07:55",
      debit: "-00:05",
      balance: "+00:43",
    },
    {
      date: "23/10/2026",
      weekday: "Sex",
      modality: "Catraca biométrica · T-01",
      hours: "08:18",
      debit: "00:00",
      balance: "+00:48",
    },
    {
      date: "22/10/2026",
      weekday: "Qui",
      modality: "Catraca biométrica · T-01",
      hours: "07:18",
      debit: "-00:42",
      balance: "+00:30",
    },
    {
      date: "21/10/2026",
      weekday: "Qua",
      modality: "Catraca biométrica · T-01",
      hours: "08:12",
      debit: "00:00",
      balance: "+01:12",
    },
  ],
  e4: [
    {
      date: "26/10/2026",
      weekday: "Seg",
      modality: "Catraca biométrica · Presencial",
      hours: "07:45",
      debit: "-00:15",
      balance: "-00:35",
    },
    {
      date: "24/10/2026",
      weekday: "Sáb",
      modality: "Atividade externa comercial",
      hours: "08:00",
      debit: "00:00",
      balance: "-00:20",
    },
    {
      date: "23/10/2026",
      weekday: "Sex",
      modality: "Catraca biométrica · Presencial",
      hours: "07:30",
      debit: "-00:30",
      balance: "-00:20",
    },
    {
      date: "22/10/2026",
      weekday: "Qui",
      modality: "Catraca biométrica · Presencial",
      hours: "08:10",
      debit: "00:00",
      balance: "+00:10",
    },
  ],
  e5: [
    {
      date: "26/10/2026",
      weekday: "Seg",
      modality: "Relógio convencional · REP-02",
      hours: "08:04",
      debit: "00:00",
      balance: "+00:54",
    },
    {
      date: "25/10/2026",
      weekday: "Dom",
      modality: "Relógio convencional · REP-02",
      hours: "07:50",
      debit: "-00:10",
      balance: "+00:50",
    },
    {
      date: "24/10/2026",
      weekday: "Sáb",
      modality: "Relógio convencional · REP-02",
      hours: "08:15",
      debit: "00:00",
      balance: "+01:00",
    },
    {
      date: "23/10/2026",
      weekday: "Sex",
      modality: "Relógio convencional · REP-02",
      hours: "08:45",
      debit: "00:00",
      balance: "+00:45",
    },
  ],
};

const DEFAULT_ROWS: TimeBankRow[] = [
  {
    date: "26/10/2026",
    weekday: "Seg",
    modality: "Ponto digital · Validado",
    hours: "08:00",
    debit: "00:00",
    balance: "+00:30",
  },
  {
    date: "24/10/2026",
    weekday: "Sáb",
    modality: "Catraca biométrica · T-01",
    hours: "07:45",
    debit: "-00:15",
    balance: "+00:30",
  },
  {
    date: "23/10/2026",
    weekday: "Sex",
    modality: "Ponto digital · Validado",
    hours: "08:15",
    debit: "00:00",
    balance: "+00:45",
  },
  {
    date: "22/10/2026",
    weekday: "Qui",
    modality: "Catraca biométrica · T-01",
    hours: "08:30",
    debit: "00:00",
    balance: "+00:30",
  },
];

function parseMinutes(hhmm: string): number {
  const clean = hhmm.replace(/[+-]/g, "");
  const [h, m] = clean.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatMinutes(totalMin: number, withSign = false): string {
  const abs = Math.abs(totalMin);
  const h = String(Math.floor(abs / 60)).padStart(2, "0");
  const m = String(abs % 60).padStart(2, "0");
  if (!withSign) return `${h}:${m}`;
  if (totalMin === 0) return "00:00";
  return `${totalMin < 0 ? "-" : "+"}${h}:${m}`;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

interface BancoDeHorasProps {
  embedded?: boolean;
}

export default function BancoDeHoras({ embedded = false }: BancoDeHorasProps) {
  const { employees, role, go, notify } = useApp();
  const [empId, setEmpId] = useState(
    role === "funcionario" ? SELF : employees[0]?.id || SELF,
  );
  const [filterMode, setFilterMode] = useState<"all" | "debit" | "extra">(
    "all",
  );

  useEffect(() => {
    if (role === "funcionario") {
      setEmpId(SELF);
    } else if (!employees.some((e) => e.id === empId) && employees[0]) {
      setEmpId(employees[0].id);
    }
  }, [role, employees, empId]);

  const selectedEmployee =
    employees.find((e) => e.id === empId) || employees[0];

  const allRows = TIME_BANK_BY_EMPLOYEE[empId] || DEFAULT_ROWS;

  const filteredRows = useMemo(() => {
    if (filterMode === "debit") {
      return allRows.filter((r) => r.debit !== "00:00");
    }
    if (filterMode === "extra") {
      return allRows.filter((r) => parseMinutes(r.hours) > 480);
    }
    return allRows;
  }, [allRows, filterMode]);

  const summary = useMemo(() => {
    const totalWorkedMin = allRows.reduce(
      (acc, r) => acc + parseMinutes(r.hours),
      0,
    );
    const totalDebitMin = allRows.reduce(
      (acc, r) => acc + parseMinutes(r.debit),
      0,
    );
    const debitDays = allRows.filter((r) => r.debit !== "00:00").length;
    const extraDays = allRows.filter((r) => parseMinutes(r.hours) > 480).length;
    const currentBalance = allRows[0]?.balance || "+00:00";

    return {
      totalWorked: formatMinutes(totalWorkedMin),
      totalDebit:
        totalDebitMin > 0 ? `-${formatMinutes(totalDebitMin)}` : "00:00",
      debitDays,
      extraDays,
      currentBalance,
      isNegative: currentBalance.startsWith("-"),
    };
  }, [allRows]);

  const handleExportCsv = () => {
    const empName = selectedEmployee?.name || "Colaborador";
    const lines = [
      "Data;Dia;Modalidade;Hora;Debito;Saldo",
      ...filteredRows.map(
        (r) =>
          `${r.date};${r.weekday};${r.modality};${r.hours};${r.debit};${r.balance}`,
      ),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `banco-de-horas-${empName
      .toLowerCase()
      .replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Extrato de banco de horas de ${empName} exportado em CSV.`);
  };

  return (
    <div className="page-stack tb-page">
      {!embedded && (
        <PageHeader
          title="Banco de horas"
          description="Extrato individual de compensação, horas registradas, débitos e evolução diária do saldo."
          actions={
            <>
              <button
                type="button"
                className="btn"
                onClick={() => go("occurrences")}
              >
                <FilePlus2 size={15} strokeWidth={1.85} aria-hidden="true" />
                <span>Solicitar ajuste</span>
              </button>
              <button
                type="button"
                className="btn primary"
                onClick={handleExportCsv}
              >
                <Download size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>Exportar CSV</span>
              </button>
            </>
          }
        />
      )}

      {/* 1. Identificação do Funcionário */}
      {selectedEmployee && (
        <section className="tb-identity-bar" aria-label="Colaborador selecionado">
          <div className="tb-emp-profile">
            <div className="tb-emp-avatar" aria-hidden="true">
              {getInitials(selectedEmployee.name)}
            </div>
            <div className="tb-emp-info">
              <div className="tb-emp-name-row">
                <strong>{selectedEmployee.name}</strong>
                <span className="badge info">{selectedEmployee.mode}</span>
              </div>
              <div className="tb-emp-meta">
                <span>Matrícula {selectedEmployee.reg}</span>
                <span className="tb-dot-sep">·</span>
                <span>{selectedEmployee.dept}</span>
                <span className="tb-dot-sep">·</span>
                <span>{selectedEmployee.role}</span>
                <span className="tb-dot-sep">·</span>
                <span>Escala {selectedEmployee.schedule}</span>
              </div>
            </div>
          </div>

          <div className="row">
            {role !== "funcionario" && employees.length > 1 && (
              <label className="inline-filter">
                <span>Colaborador:</span>
                <select
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  aria-label="Selecionar colaborador"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} (Mat. {e.reg})
                    </option>
                  ))}
                </select>
              </label>
            )}
            {embedded && (
              <button
                type="button"
                className="btn sm primary-outline"
                onClick={handleExportCsv}
              >
                <Download size={14} aria-hidden="true" />
                <span>Exportar CSV</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* 2. Indicadores do Banco de Horas (Saldo Acumulado como destaque principal) */}
      <section className="tb-metrics-layout" aria-label="Resumo do banco de horas">
        {/* Destaque Principal: Saldo Acumulado */}
        <div className="kpi-card featured tb-hero-balance">
          <div className="kpi-card-top">
            <span className="kpi-card-label">Saldo acumulado</span>
            <span
              className={`tb-hero-status ${
                summary.isNegative ? "negative" : "positive"
              }`}
            >
              {summary.isNegative ? "Saldo devedor" : "Saldo positivo"}
            </span>
          </div>

          <div className="kpi-card-main">
            <strong className="tb-hero-balance-value tabular">
              {summary.currentBalance}
            </strong>
          </div>

          <div className="kpi-card-foot">
            <span>Posição consolidada em 26/10/2026</span>
            <strong>Outubro / 2026</strong>
          </div>
        </div>

        {/* Indicadores Secundários Limpos */}
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-card-label">Horas registradas</span>
            <span className="kpi-icon-box blue">
              <Clock size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>
          </div>
          <div className="kpi-card-main">
            <strong className="kpi-card-value">{summary.totalWorked}</strong>
          </div>
          <div className="kpi-card-foot">
            <span>Base 08:00/dia</span>
            <strong>{allRows.length} dias apurados</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-card-label">Débitos no período</span>
            <span
              className={`kpi-icon-box ${
                summary.debitDays > 0 ? "warn" : "ok"
              }`}
            >
              <AlertCircle size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>
          </div>
          <div className="kpi-card-main">
            <strong
              className={`kpi-card-value ${
                summary.debitDays > 0 ? "tone-bad" : ""
              }`}
            >
              {summary.totalDebit}
            </strong>
          </div>
          <div className="kpi-card-foot">
            <span>Ocorrências de débito</span>
            <strong>
              {summary.debitDays} {summary.debitDays === 1 ? "dia" : "dias"}
            </strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-card-label">Ciclo de compensação</span>
            <span className="kpi-icon-box ok">
              <CalendarCheck size={15} strokeWidth={1.9} aria-hidden="true" />
            </span>
          </div>
          <div className="kpi-card-main">
            <strong className="kpi-card-value">31/12/2026</strong>
          </div>
          <div className="kpi-card-foot">
            <span>Fechamento trimestral</span>
            <strong>Vigente</strong>
          </div>
        </div>
      </section>

      {/* 3. Movimentações Diárias */}
      <section className="surface-panel">
        <div className="surface-panel-header">
          <div className="surface-panel-title-group">
            <h2>Movimentações diárias</h2>
            <span className="surface-panel-subtitle">
              Horas cumpridas, variações negativas e saldo progressivo por data
            </span>
          </div>

          <div
            className="segmented-tabs"
            role="tablist"
            aria-label="Filtrar movimentações"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === "all"}
              className={`segmented-tab ${filterMode === "all" ? "active" : ""}`}
              onClick={() => setFilterMode("all")}
            >
              <span>Todos</span>
              <span className="segmented-count">{allRows.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === "debit"}
              className={`segmented-tab ${
                filterMode === "debit" ? "active" : ""
              }`}
              onClick={() => setFilterMode("debit")}
            >
              <span>Com débito</span>
              <span className="segmented-count">{summary.debitDays}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === "extra"}
              className={`segmented-tab ${
                filterMode === "extra" ? "active" : ""
              }`}
              onClick={() => setFilterMode("extra")}
            >
              <span>Horas extras</span>
              <span className="segmented-count">{summary.extraDays}</span>
            </button>
          </div>
        </div>

        <div className="scroll">
          <table className="tb-table" aria-label="Movimentações do banco de horas">
            <thead>
              <tr>
                <th>Data</th>
                <th>Modalidade e origem</th>
                <th>Horas cumpridas</th>
                <th>Débito</th>
                <th style={{ textAlign: "right" }}>Saldo acumulado</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    Nenhuma movimentação encontrada para o filtro selecionado.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, idx) => {
                  const workedMin = parseMinutes(row.hours);
                  const pct = Math.min(100, Math.round((workedMin / 480) * 100));
                  const hasDebit = row.debit !== "00:00";
                  const isExtra = workedMin > 480;
                  const isNegativeBalance = row.balance.startsWith("-");

                  return (
                    <tr key={`${row.date}-${idx}`}>
                      <td>
                        <div className="tb-date-cell">
                          <strong className="tabular">{row.date}</strong>
                          <span className="tb-weekday-tag">{row.weekday}</span>
                        </div>
                      </td>

                      <td className="muted-cell">{row.modality}</td>

                      <td>
                        <div className="tb-hours-cell">
                          <div className="tb-hours-top">
                            <strong className="tabular">{row.hours}</strong>
                            <small>de 08:00</small>
                          </div>
                          <div className="tb-hours-bar" aria-hidden="true">
                            <div
                              className={`tb-hours-fill ${
                                hasDebit
                                  ? "is-short"
                                  : isExtra
                                    ? "is-extra"
                                    : ""
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        {hasDebit ? (
                          <span className="badge bad tabular">{row.debit}</span>
                        ) : (
                          <span className="tb-zero-val tabular">00:00</span>
                        )}
                      </td>

                      <td style={{ textAlign: "right" }}>
                        <span
                          className={`badge tabular ${
                            isNegativeBalance ? "bad" : "ok"
                          }`}
                        >
                          <TrendingUp size={11} aria-hidden="true" />
                          {row.balance}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>
                  Total consolidado ({allRows.length} dias apurados)
                </td>
                <td className="tabular">{summary.totalWorked} cumpridas</td>
                <td className="tabular">{summary.totalDebit}</td>
                <td className="tabular" style={{ textAlign: "right" }}>
                  Saldo: {summary.currentBalance}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
