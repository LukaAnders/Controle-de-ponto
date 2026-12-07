import { useState, useRef, useEffect } from "react";
import { Menu, Bell, ChevronRight, PanelLeft } from "lucide-react";
import { useApp, roles } from "../../contexto/ContextoApp";
import { typeLabel } from "../../dados/dadosSimulados";
import { Page, Role } from "../../tipos";
import { navPageGroups, navPageLabels } from "../BarraLateral/BarraLateral";
import "./Cabecalho.css";

const roleNavLabels: Record<Role, string> = {
  rh: "RH",
  gestor: "Gestor",
  funcionario: "Funcionário",
};

const groupDisplayLabels: Record<string, string> = {
  operacao: "Operação",
  gestao: "Gestão",
  outros: "Outros",
};

function getBreadcrumbGroup(page: Page): string {
  const found = navPageGroups.find((g) => g.items.includes(page));
  return found ? groupDisplayLabels[found.id] || found.label : "PontoNexo";
}

interface HeaderProps {
  onOpenMobileNav: () => void;
}

export default function Header({ onOpenMobileNav }: HeaderProps) {
  const {
    role,
    setRole,
    page,
    go,
    occs,
    employees,
    sidebarCollapsed,
    toggleSidebar,
  } = useApp();
  const [showNotif, setShowNotif] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const openOccs = occs.filter(
    (o) => o.status === "Pendente" || o.status === "Em análise",
  );
  const highPriorityOccs = openOccs.filter((o) => o.priority === "Alta");

  useEffect(() => {
    if (!showNotif) return;
    const handleOutside = (ev: globalThis.MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(ev.target as Node)) {
        setShowNotif(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [showNotif]);

  const getEmpName = (empId: string) =>
    employees.find((e) => e.id === empId)?.name ?? "Colaborador";

  const currentGroup = getBreadcrumbGroup(page);
  const currentPageLabel = navPageLabels[page];

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="header-icon-btn header-mobile-trigger"
          onClick={onOpenMobileNav}
          aria-label="Abrir menu de navegação"
        >
          <Menu size={18} strokeWidth={1.85} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="header-icon-btn header-desktop-trigger"
          onClick={toggleSidebar}
          aria-label={
            sidebarCollapsed
              ? "Expandir menu lateral"
              : "Recolher menu lateral"
          }
          title={
            sidebarCollapsed
              ? "Expandir barra lateral"
              : "Recolher barra lateral"
          }
        >
          <PanelLeft size={16} strokeWidth={1.85} aria-hidden="true" />
        </button>

        <span className="header-left-sep" aria-hidden="true" />

        <nav className="header-breadcrumb" aria-label="Localização atual">
          <span className="header-breadcrumb-section">{currentGroup}</span>
          <ChevronRight
            size={13}
            strokeWidth={1.8}
            className="header-breadcrumb-sep"
            aria-hidden="true"
          />
          <span className="header-breadcrumb-current">{currentPageLabel}</span>
        </nav>
      </div>

      <div className="header-right">
        <div
          className="header-role-switcher"
          role="group"
          aria-label="Alternar perfil de acesso"
        >
          {(Object.keys(roles) as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              className={`header-role-btn ${role === r ? "active" : ""}`}
              onClick={() => {
                setShowNotif(false);
                setRole(r);
              }}
              title={`Visão: ${roles[r].label} — ${roles[r].scopeNote}`}
            >
              {roleNavLabels[r]}
            </button>
          ))}
        </div>

        <div className="notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className={`header-notif-trigger ${showNotif ? "active" : ""}`}
            aria-label={`Notificações (${openOccs.length} pendentes)`}
            aria-expanded={showNotif}
            title="Notificações de pendências"
            onClick={() => setShowNotif((v) => !v)}
          >
            <Bell size={15.5} strokeWidth={1.85} aria-hidden="true" />
            {openOccs.length > 0 && (
              <span className="header-notif-count tabular">
                {openOccs.length}
              </span>
            )}
          </button>

          {showNotif && (
            <div
              className="notif-popover"
              role="region"
              aria-label="Notificações de pendências"
            >
              <div className="notif-header">
                <div>
                  <strong>Pendências em aberto</strong>
                  <span className="notif-count-sub">
                    {openOccs.length}{" "}
                    {openOccs.length === 1 ? "registro" : "registros"}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => {
                    setShowNotif(false);
                    go("occurrences", { open: "1" });
                  }}
                >
                  Ver todas
                </button>
              </div>

              <div className="notif-list">
                {(highPriorityOccs.length > 0 ? highPriorityOccs : openOccs)
                  .slice(0, 4)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="notif-item"
                      onClick={() => {
                        setShowNotif(false);
                        go("occurrences", { sel: item.id });
                      }}
                    >
                      <div className="notif-item-top">
                        <span className="inline-indicator">
                          <span
                            className={`inline-indicator-dot ${
                              item.priority === "Alta"
                                ? "bad"
                                : item.priority === "Média"
                                  ? "warn"
                                  : ""
                            }`}
                          />
                          {item.priority}
                        </span>
                        <small>· {typeLabel[item.type]}</small>
                      </div>
                      <div className="notif-item-title">
                        <strong>{getEmpName(item.empId)}</strong> —{" "}
                        {item.summary}
                      </div>
                    </button>
                  ))}
                {openOccs.length === 0 && (
                  <div className="notif-empty">
                    Nenhuma pendência aberta para o perfil atual.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="header-divider" aria-hidden="true" />

        <div
          className="header-user-pill"
          title={`${roles[role].user} (${roles[role].shortLabel}) — ${roles[role].scopeNote}`}
        >
          <span className="header-user-avatar" aria-hidden="true">
            {roles[role].avatar}
          </span>
          <span className="header-user-name">{roles[role].user}</span>
        </div>
      </div>
    </header>
  );
}
