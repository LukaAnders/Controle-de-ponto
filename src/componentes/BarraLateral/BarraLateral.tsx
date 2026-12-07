import { useState, useRef, useEffect, FocusEvent, MouseEvent } from "react";
import {
  LayoutDashboard,
  Clock,
  CalendarClock,
  Users,
  ClipboardList,
  Bot,
  ShieldCheck,
  RotateCcw,
  Settings,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  LucideIcon,
} from "lucide-react";
import { useApp, roles } from "../../contexto/ContextoApp";
import { Page } from "../../tipos";
import "./BarraLateral.css";

export const navPageLabels: Record<Page, string> = {
  overview: "Visão geral",
  punch: "Central de ponto",
  timebank: "Banco de horas",
  employees: "Funcionários",
  occurrences: "Ocorrências",
  assistant: "Assistente",
};

export const navPageGroups: {
  id: string;
  label: string;
  items: Page[];
}[] = [
  {
    id: "operacao",
    label: "OPERAÇÃO",
    items: ["overview", "punch", "timebank"],
  },
  {
    id: "gestao",
    label: "GESTÃO",
    items: ["employees", "occurrences"],
  },
  {
    id: "outros",
    label: "OUTROS",
    items: ["assistant"],
  },
];

const pageIcons: Record<Page, LucideIcon> = {
  overview: LayoutDashboard,
  punch: Clock,
  timebank: CalendarClock,
  employees: Users,
  occurrences: ClipboardList,
  assistant: Bot,
};

interface TooltipState {
  text: string;
  top: number;
  left: number;
}

interface SidebarProps {
  onOpenPrivacy: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  onOpenPrivacy,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const {
    role,
    page,
    go,
    occs,
    sidebarCollapsed,
    toggleSidebar,
    resetDemoData,
  } = useApp();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  const openOccsCount = occs.filter(
    (o) => o.status === "Pendente" || o.status === "Em análise",
  ).length;

  const allowedPages = roles[role].pages;

  useEffect(() => {
    setTooltip(null);
    setSettingsOpen(false);
  }, [sidebarCollapsed, mobileOpen]);

  useEffect(() => {
    if (!settingsOpen) return;
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [settingsOpen]);

  const showTooltip = (text: string, target: HTMLElement) => {
    if (!sidebarCollapsed || mobileOpen) return;
    if (window.innerWidth <= 960) return;
    const rect = target.getBoundingClientRect();
    setTooltip({
      text,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  };

  const hideTooltip = () => setTooltip(null);

  const handleMouseEnter = (text: string) => (e: MouseEvent<HTMLElement>) => {
    showTooltip(text, e.currentTarget);
  };

  const handleFocus = (text: string) => (e: FocusEvent<HTMLElement>) => {
    showTooltip(text, e.currentTarget);
  };

  const handleNavigate = (targetPage: Page) => {
    hideTooltip();
    go(targetPage);
    onCloseMobile?.();
  };

  const isCollapsedDesktop = sidebarCollapsed && !mobileOpen;

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`sidebar ${isCollapsedDesktop ? "collapsed" : ""} ${
          mobileOpen ? "mobile-open" : ""
        }`}
        aria-label="Navegação principal"
      >
        {/* Marca PontoNexo e Controle de Recolhimento */}
        <div className="sidebar-brand-bar">
          <button
            type="button"
            className="sidebar-brand"
            onClick={() => handleNavigate(allowedPages[0])}
            onMouseEnter={handleMouseEnter("PontoNexo · Início")}
            onMouseLeave={hideTooltip}
            title="PontoNexo — Gestão de Jornada"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo-icon.png`}
              alt=""
              className="sidebar-brand-logo"
            />
            <span className="sidebar-brand-text">
              <strong>PontoNexo</strong>
              <small>Gestão de Jornada</small>
            </span>
          </button>

          <button
            type="button"
            className="sidebar-collapse-btn desktop-only"
            onClick={() => {
              hideTooltip();
              toggleSidebar();
            }}
            aria-label={
              sidebarCollapsed ? "Expandir barra lateral" : "Recolher barra lateral"
            }
            onMouseEnter={handleMouseEnter(
              sidebarCollapsed ? "Expandir menu" : "Recolher menu",
            )}
            onMouseLeave={hideTooltip}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen size={17} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={17} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="sidebar-collapse-btn mobile-only"
            onClick={onCloseMobile}
            aria-label="Fechar menu"
          >
            <X size={18} strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>

        {/* Grupos de Navegação */}
        <nav className="sidebar-nav" aria-label="Seções do sistema">
          {navPageGroups.map((group) => {
            const visibleItems = group.items.filter((p) =>
              allowedPages.includes(p),
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.id} className="nav-group">
                <div className="nav-section-label">{group.label}</div>
                <div className="nav-list">
                  {visibleItems.map((p) => {
                    const Icon = pageIcons[p];
                    const isActive = p === page;
                    const label = navPageLabels[p];
                    const hasCounter = p === "occurrences" && openOccsCount > 0;
                    const tooltipText = hasCounter
                      ? `${label} (${openOccsCount} pendentes)`
                      : label;

                    return (
                      <button
                        key={p}
                        type="button"
                        className={`nav-btn ${isActive ? "active" : ""}`}
                        aria-current={isActive ? "page" : undefined}
                        aria-label={isCollapsedDesktop ? tooltipText : undefined}
                        onClick={() => handleNavigate(p)}
                        onMouseEnter={handleMouseEnter(tooltipText)}
                        onMouseLeave={hideTooltip}
                        onFocus={handleFocus(tooltipText)}
                        onBlur={hideTooltip}
                      >
                        <span className="nav-btn-left">
                          <span className="nav-icon-wrap">
                            <Icon size={18} strokeWidth={1.85} aria-hidden="true" />
                            {isCollapsedDesktop && hasCounter && (
                              <span
                                className="nav-counter-dot"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <span className="nav-label">{label}</span>
                        </span>
                        {hasCounter && (
                          <span
                            className="nav-counter"
                            title={`${openOccsCount} ocorrências aguardando análise`}
                          >
                            {openOccsCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Rodapé da Sidebar: Configurações, Privacidade e LGPD, Usuário Logado */}
        <div className="sidebar-footer" ref={settingsRef}>
          <div className="sidebar-footer-actions">
            {/* Configurações */}
            <div className="nav-settings-wrap">
              <button
                type="button"
                className={`nav-btn nav-footer-btn ${settingsOpen ? "open" : ""}`}
                aria-expanded={settingsOpen}
                aria-label={isCollapsedDesktop ? "Configurações" : undefined}
                onClick={() => {
                  hideTooltip();
                  setSettingsOpen((prev) => !prev);
                }}
                onMouseEnter={handleMouseEnter("Configurações")}
                onMouseLeave={hideTooltip}
                onFocus={handleFocus("Configurações")}
                onBlur={hideTooltip}
              >
                <span className="nav-btn-left">
                  <span className="nav-icon-wrap">
                    <Settings size={17} strokeWidth={1.85} aria-hidden="true" />
                  </span>
                  <span className="nav-label">Configurações</span>
                </span>
                {!isCollapsedDesktop && (
                  <ChevronDown
                    size={15}
                    strokeWidth={1.9}
                    className="nav-dropdown-chevron"
                    aria-hidden="true"
                  />
                )}
              </button>

              {settingsOpen && (
                <div
                  className={
                    isCollapsedDesktop
                      ? "nav-collapsed-popover"
                      : "nav-settings-panel"
                  }
                  role="menu"
                  aria-label="Opções de configurações"
                >
                  {isCollapsedDesktop && (
                    <div className="nav-collapsed-popover-title">
                      Configurações
                    </div>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    className="nav-sub-btn"
                    onClick={() => {
                      setSettingsOpen(false);
                      resetDemoData();
                      onCloseMobile?.();
                    }}
                    title="Restaurar cadastros, registros de ponto e ocorrências iniciais"
                  >
                    <RotateCcw size={15} strokeWidth={1.85} aria-hidden="true" />
                    <span>Restaurar dados iniciais</span>
                  </button>
                </div>
              )}
            </div>

            {/* Privacidade e LGPD */}
            <button
              type="button"
              className="nav-btn nav-footer-btn"
              aria-label={isCollapsedDesktop ? "Privacidade e LGPD" : undefined}
              onClick={() => {
                hideTooltip();
                setSettingsOpen(false);
                onOpenPrivacy();
                onCloseMobile?.();
              }}
              onMouseEnter={handleMouseEnter("Privacidade e LGPD")}
              onMouseLeave={hideTooltip}
              onFocus={handleFocus("Privacidade e LGPD")}
              onBlur={hideTooltip}
            >
              <span className="nav-btn-left">
                <span className="nav-icon-wrap">
                  <ShieldCheck size={17} strokeWidth={1.85} aria-hidden="true" />
                </span>
                <span className="nav-label">Privacidade e LGPD</span>
              </span>
            </button>
          </div>

          {/* Usuário Logado */}
          <div
            className="sidebar-user"
            aria-label={`Usuário logado: ${roles[role].user} — ${roles[role].label}`}
            onMouseEnter={handleMouseEnter(
              `${roles[role].user} · ${roles[role].shortLabel}`,
            )}
            onMouseLeave={hideTooltip}
          >
            <div className="sidebar-user-avatar" aria-hidden="true">
              {roles[role].avatar}
              <span className="sidebar-user-status" />
            </div>
            <div className="sidebar-user-copy">
              <strong>{roles[role].user}</strong>
              <small>{roles[role].shortLabel}</small>
            </div>
          </div>
        </div>

        {isCollapsedDesktop && tooltip && (
          <div
            className="sidebar-tooltip"
            role="tooltip"
            style={{ top: `${tooltip.top}px`, left: `${tooltip.left}px` }}
          >
            {tooltip.text}
          </div>
        )}
      </aside>
    </>
  );
}
