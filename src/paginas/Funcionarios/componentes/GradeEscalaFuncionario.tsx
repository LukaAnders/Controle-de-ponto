import { TODAY } from "../../../dados/dadosSimulados";
import { Employee } from "../../../tipos";

const weekDays = [
  { day: "Seg", date: "26 Out" },
  { day: "Ter", date: "27 Out" },
  { day: "Qua", date: "28 Out" },
  { day: "Qui", date: "29 Out" },
  { day: "Sex", date: "30 Out" },
];

interface EmployeeScheduleGridProps {
  list: Employee[];
  detailId: string;
  onSelectDetail: (id: string) => void;
}

export default function EmployeeScheduleGrid({
  list,
  detailId,
  onSelectDetail,
}: EmployeeScheduleGridProps) {
  const getInitials = (name: string) =>
    name
      .split(" ")
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase();

  return (
    <div aria-label="Escala semanal da equipe">
      <div className="schedule-subbar">
        <span>Semana de 26 a 30 de outubro de 2026</span>
        <div className="schedule-legend" aria-label="Legenda da escala">
          <span>
            <i className="schedule-dot presencial" />
            Presencial
          </span>
          <span>
            <i className="schedule-dot remoto" />
            Home office
          </span>
          <span>
            <i className="schedule-dot alerta" />
            Sem permissão
          </span>
        </div>
      </div>

      <div className="scroll">
        <table className="schedule-grid-table">
          <thead>
            <tr>
              <th className="schedule-employee-heading" style={{ minWidth: 210 }}>
                Funcionário
              </th>
              {weekDays.map((w, dayIdx) => (
                <th key={w.day} className={dayIdx === 0 ? "current-day" : ""}>
                  <div className="day-col-header">
                    <strong>{w.day}</strong>
                    <small>{w.date}</small>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((e) => {
              const isRemoteValid = e.remote.allowed && e.remote.until >= TODAY;
              const times =
                e.schedule.split(" ")[0] + " - " + e.schedule.split(" ")[2];

              return (
                <tr
                  key={e.id}
                  className={detailId === e.id ? "selected-row" : ""}
                  style={{ cursor: "pointer" }}
                  onClick={() => onSelectDetail(detailId === e.id ? "" : e.id)}
                >
                  <td>
                    <div className="emp-cell">
                      <div className="emp-avatar">{getInitials(e.name)}</div>
                      <div className="emp-cell-copy">
                        <strong>{e.name}</strong>
                        <div className="cell-sub">
                          {e.dept} · {e.mode}
                        </div>
                      </div>
                    </div>
                  </td>

                  {weekDays.map((w, dayIdx) => {
                    if (!e.active) {
                      return (
                        <td
                          key={w.day}
                          className={dayIdx === 0 ? "current-day" : ""}
                        >
                          <div className="shift-pill inativo">
                            Inativo
                            <small>Sem turno</small>
                          </div>
                        </td>
                      );
                    }

                    const isRemoteDay =
                      e.mode === "Remoto" ||
                      (e.mode === "Híbrido" && (dayIdx === 0 || dayIdx === 4));
                    const pillClass = isRemoteDay
                      ? isRemoteValid
                        ? "remoto"
                        : "alerta"
                      : "presencial";
                    const modeLabel = isRemoteDay
                      ? isRemoteValid
                        ? "Home office"
                        : "Sem permissão"
                      : "Presencial";

                    return (
                      <td
                        key={w.day}
                        className={dayIdx === 0 ? "current-day" : ""}
                      >
                        <div className={`shift-pill tabular ${pillClass}`}>
                          {times || "08:00 - 17:00"}
                          <small>{modeLabel}</small>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {!list.length && (
              <tr>
                <td colSpan={6} className="empty-cell">
                  Nenhum colaborador encontrado para montar esta escala.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
