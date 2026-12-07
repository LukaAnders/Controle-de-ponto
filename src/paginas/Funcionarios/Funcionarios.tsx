import { useState } from "react";
import {
  UserPlus,
  Users,
  UserCheck,
  Laptop,
  AlertTriangle,
} from "lucide-react";
import { useApp, roles } from "../../contexto/ContextoApp";
import { depts, TODAY } from "../../dados/dadosSimulados";
import { Employee } from "../../tipos";
import PageHeader from "../../componentes/CabecalhoPagina/CabecalhoPagina";
import EmployeeFilters from "./componentes/FiltrosFuncionario";
import EmployeeTable from "./componentes/TabelaFuncionarios";
import EmployeeScheduleGrid from "./componentes/GradeEscalaFuncionario";
import EmployeeDetailPanel from "./componentes/PainelDetalheFuncionario";
import EmployeeFormModal from "./componentes/ModalFormularioFuncionario";
import BancoDeHoras from "../BancoDeHoras/BancoDeHoras";
import "./Funcionarios.css";

const blank = (): Employee => ({
  id: "e" + Date.now(),
  name: "",
  reg: "",
  dept: depts[0],
  role: "",
  mode: "Presencial",
  schedule: "08:00 às 17:00 (1h intervalo)",
  active: true,
  remote: {
    allowed: false,
    until: "2026-12-31",
    by: "Marina Costa (RH)",
  },
});

export default function Employees() {
  const { employees, recs, occs, saveEmployee, go, role } = useApp();
  const [viewMode, setViewMode] = useState<"table" | "schedule" | "timebank">(
    "table",
  );
  const [q, setQ] = useState("");
  const [d, setD] = useState("");
  const [s, setS] = useState("");
  const [m, setM] = useState("");
  const [ed, setEd] = useState<Employee | null>(null);
  const [detailId, setDetailId] = useState<string>("");
  const [err, setErr] = useState("");

  const list = employees.filter(
    (e) =>
      (e.name + " " + e.reg + " " + e.role + " " + e.dept)
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (!d || e.dept === d) &&
      (!m || e.mode === m) &&
      (!s || (s === "a") === e.active),
  );

  const selectedEmp = employees.find((e) => e.id === detailId) || null;
  const activeEmployees = list.filter((e) => e.active);
  const remoteAuthorized = activeEmployees.filter(
    (e) =>
      (e.mode === "Remoto" || e.mode === "Híbrido") &&
      e.remote.allowed &&
      e.remote.until >= TODAY,
  );
  const pendingRemote = activeEmployees.filter(
    (e) =>
      (e.mode === "Remoto" || e.mode === "Híbrido") &&
      (!e.remote.allowed || e.remote.until < TODAY),
  );
  const empRecs = selectedEmp
    ? recs.filter((r) => r.empId === selectedEmp.id)
    : [];
  const empOccs = selectedEmp
    ? occs.filter((o) => o.empId === selectedEmp.id)
    : [];

  const handleOpenEdit = (e: Employee) => {
    setErr("");
    setEd({
      ...e,
      remote: {
        allowed: e.remote.allowed,
        until: e.remote.until || "2026-12-31",
        by: e.remote.by || `${roles[role].user} (RH)`,
      },
    });
  };

  const save = () => {
    if (!ed) return;
    if (!ed.name.trim() || !ed.reg.trim() || !ed.role.trim()) {
      setErr("Preencha todos os campos obrigatórios: Nome, Matrícula e Cargo.");
      return;
    }
    const duplicateReg = employees.some(
      (x) => x.reg.trim() === ed.reg.trim() && x.id !== ed.id,
    );
    if (duplicateReg) {
      setErr(
        `A matrícula ${ed.reg} já pertence a outro funcionário cadastrado.`,
      );
      return;
    }
    if (ed.remote.allowed && (!ed.remote.until || !ed.remote.by.trim())) {
      setErr(
        "Para conceder permissão de registro remoto, informe a data de validade e o responsável pela autorização.",
      );
      return;
    }
    saveEmployee(ed);
    setDetailId(ed.id);
    setEd(null);
    setErr("");
  };

  return (
    <div className="page-stack employees-page">
      {/* 1. Cabeçalho com título, alternador de visão e botão de cadastrar */}
      <PageHeader
        title="Funcionários"
        description={
          role === "gestor"
            ? "Gestão de colaboradores, escalas semanais e jornada do setor de Tecnologia."
            : "Administração cadastral, regimes de trabalho, escalas e autorizações remotas."
        }
        actions={
          <>
            <div
              className="segmented-tabs"
              role="tablist"
              aria-label="Modo de visualização"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "table"}
                className={`segmented-tab ${
                  viewMode === "table" ? "active" : ""
                }`}
                onClick={() => setViewMode("table")}
              >
                <span>Quadro</span>
                <span className="segmented-count">{list.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "schedule"}
                className={`segmented-tab ${
                  viewMode === "schedule" ? "active" : ""
                }`}
                onClick={() => setViewMode("schedule")}
              >
                <span>Escala semanal</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "timebank"}
                className={`segmented-tab ${
                  viewMode === "timebank" ? "active" : ""
                }`}
                onClick={() => setViewMode("timebank")}
              >
                <span>Banco de horas</span>
              </button>
            </div>

            {role === "rh" && (
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  setErr("");
                  setEd(blank());
                }}
              >
                <UserPlus size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>Cadastrar funcionário</span>
              </button>
            )}
          </>
        }
      />

      {viewMode === "timebank" ? (
        <BancoDeHoras embedded />
      ) : (
        <>
          {/* 2. Indicadores resumidos */}
          <section className="kpi-grid" aria-label="Resumo do quadro">
            <div className="kpi-card">
              <div className="kpi-card-top">
                <span className="kpi-card-label">Colaboradores filtrados</span>
                <span className="kpi-icon-box">
                  <Users size={15} strokeWidth={1.9} aria-hidden="true" />
                </span>
              </div>
              <div className="kpi-card-main">
                <strong className="kpi-card-value">{list.length}</strong>
              </div>
              <div className="kpi-card-foot">
                <span>No escopo do perfil</span>
                <strong>{employees.length} total</strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-card-top">
                <span className="kpi-card-label">Cadastros ativos</span>
                <span className="kpi-icon-box ok">
                  <UserCheck size={15} strokeWidth={1.9} aria-hidden="true" />
                </span>
              </div>
              <div className="kpi-card-main">
                <strong className="kpi-card-value tone-ok">
                  {activeEmployees.length}
                </strong>
              </div>
              <div className="kpi-card-foot">
                <span>Inativos</span>
                <strong>{list.length - activeEmployees.length}</strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-card-top">
                <span className="kpi-card-label">Home office autorizado</span>
                <span className="kpi-icon-box blue">
                  <Laptop size={15} strokeWidth={1.9} aria-hidden="true" />
                </span>
              </div>
              <div className="kpi-card-main">
                <strong className="kpi-card-value">
                  {remoteAuthorized.length}
                </strong>
              </div>
              <div className="kpi-card-foot">
                <span>Regimes híbrido/remoto</span>
                <strong>Com vigência ativa</strong>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-card-top">
                <span className="kpi-card-label">Revisar permissão</span>
                <span
                  className={`kpi-icon-box ${
                    pendingRemote.length > 0 ? "warn" : "ok"
                  }`}
                >
                  <AlertTriangle
                    size={15}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </span>
              </div>
              <div className="kpi-card-main">
                <strong
                  className={`kpi-card-value ${
                    pendingRemote.length > 0 ? "tone-warn" : ""
                  }`}
                >
                  {pendingRemote.length}
                </strong>
              </div>
              <div className="kpi-card-foot">
                <span>Sem autorização ou vencida</span>
                <strong>{pendingRemote.length > 0 ? "Atenção" : "Em dia"}</strong>
              </div>
            </div>
          </section>

          {/* 3. Barra de pesquisa e filtros organizados */}
          <EmployeeFilters
            q={q}
            setQ={setQ}
            d={d}
            setD={setD}
            m={m}
            setM={setM}
            s={s}
            setS={setS}
            role={role}
            onClear={() => {
              setQ("");
              setD("");
              setS("");
              setM("");
            }}
          />

          {/* 4. Tabela essencial + Painel lateral de detalhes */}
          <div className="split">
            {viewMode === "table" ? (
              <EmployeeTable
                list={list}
                detailId={detailId}
                role={role}
                onSelectDetail={setDetailId}
                onEdit={handleOpenEdit}
              />
            ) : (
              <EmployeeScheduleGrid
                list={list}
                detailId={detailId}
                onSelectDetail={setDetailId}
              />
            )}

            {selectedEmp && (
              <EmployeeDetailPanel
                employee={selectedEmp}
                empRecs={empRecs}
                empOccs={empOccs}
                role={role}
                onClose={() => setDetailId("")}
                onEdit={handleOpenEdit}
                onToggleActive={(e) => saveEmployee({ ...e, active: !e.active })}
                go={go}
              />
            )}
          </div>
        </>
      )}

      {ed && (
        <EmployeeFormModal
          ed={ed}
          isEditing={employees.some((x) => x.id === ed.id)}
          err={err}
          onChange={(p) => setEd({ ...ed, ...p })}
          onSave={save}
          onClose={() => {
            setEd(null);
            setErr("");
          }}
        />
      )}
    </div>
  );
}
