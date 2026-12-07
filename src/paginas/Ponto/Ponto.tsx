import { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { useApp, SELF } from "../../contexto/ContextoApp";
import { TODAY, now } from "../../dados/dadosSimulados";
import PageHeader from "../../componentes/CabecalhoPagina/CabecalhoPagina";
import EmployeeContextBar from "./componentes/BarraContextoFuncionario";
import DigitalPunchCard from "./componentes/CartaoPontoDigital";
import BiometricTurnstileCard from "./componentes/CartaoCatracaBiometrica";
import ConventionalClockCard from "./componentes/CartaoRelogioConvencional";
import PunchHistoryTable from "./componentes/TabelaHistoricoPonto";
import "./Ponto.css";

export default function Punch() {
  const { employees, recs, addRec, role, notify, go } = useApp();
  const [empId, setEmpId] = useState(
    role === "funcionario" ? SELF : employees[0]?.id || "e1",
  );

  useEffect(() => {
    if (role === "funcionario") {
      setEmpId(SELF);
    } else if (!employees.some((x) => x.id === empId) && employees[0]) {
      setEmpId(employees[0].id);
    }
  }, [role, employees, empId]);

  const selectedEmployee =
    employees.find((x) => x.id === empId) || employees[0];

  const isRemoteExpired = Boolean(
    selectedEmployee &&
      selectedEmployee.remote.allowed &&
      selectedEmployee.remote.until !== "" &&
      selectedEmployee.remote.until < TODAY,
  );
  const isRemoteValid = Boolean(
    selectedEmployee &&
      selectedEmployee.remote.allowed &&
      selectedEmployee.remote.until >= TODAY,
  );

  return (
    <div className="page-stack punch-page">
      <PageHeader
        title="Central de ponto"
        description={
          role === "funcionario"
            ? "Registre sua jornada na modalidade disponível e acompanhe seu histórico recente."
            : "Realize marcações de jornada por modalidade e consulte a auditoria de registros e acessos."
        }
        actions={
          <div
            className="server-clock-pill"
            aria-label="Horário oficial do servidor"
          >
            <Clock size={14} strokeWidth={1.9} aria-hidden="true" />
            <span>Horário oficial:</span>
            <strong className="tabular">{now()}</strong>
          </div>
        }
      />

      {/* Zona Operacional de Registro de Ponto */}
      {selectedEmployee && (
        <div className="punch-operation-zone">
          <EmployeeContextBar
            selectedEmployee={selectedEmployee}
            employees={employees}
            role={role}
            isRemoteValid={isRemoteValid}
            isRemoteExpired={isRemoteExpired}
            onSelectEmployee={setEmpId}
            go={go}
          />

          <div className="grid3 modalities-grid">
            <DigitalPunchCard
              employee={selectedEmployee}
              isRemoteValid={isRemoteValid}
              isRemoteExpired={isRemoteExpired}
              addRec={addRec}
              notify={notify}
            />

            <BiometricTurnstileCard
              employee={selectedEmployee}
              addRec={addRec}
              notify={notify}
            />

            <ConventionalClockCard
              employees={employees}
              addRec={addRec}
              notify={notify}
            />
          </div>
        </div>
      )}

      {/* Separação clara para Histórico Administrativo */}
      <div className="punch-history-zone">
        <PunchHistoryTable recs={recs} employees={employees} />
      </div>
    </div>
  );
}
