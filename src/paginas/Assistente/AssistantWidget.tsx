import { useState } from "react";
import { Bot, MessageSquare, X, ArrowUpRight } from "lucide-react";
import { useApp } from "../../contexto/ContextoApp";
import ChatConversation from "./componentes/ChatConversation";
import "./AssistantWidget.css";

export default function AssistantWidget() {
  const { page, go } = useApp();
  const [open, setOpen] = useState(false);

  if (page === "assistant") return null;

  return (
    <div className="assistant-widget-root">
      {open && (
        <section
          className="assistant-widget-panel"
          aria-label="Chat do assistente PontoNexo"
        >
          <header className="assistant-widget-header">
            <div className="assistant-widget-avatar" aria-hidden="true">
              <Bot size={17} strokeWidth={1.9} />
            </div>
            <div className="assistant-widget-heading">
              <strong>Assistente PontoNexo</strong>
              <span>
                <i aria-hidden="true" /> Orientação operacional
              </span>
            </div>
            <button
              type="button"
              className="btn sm icon-only"
              aria-label="Fechar assistente"
              onClick={() => setOpen(false)}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </header>

          <ChatConversation compact />

          <button
            className="assistant-widget-full-link"
            type="button"
            onClick={() => {
              setOpen(false);
              go("assistant");
            }}
          >
            <span>Abrir página completa do assistente</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </button>
        </section>
      )}

      <button
        type="button"
        className={`assistant-widget-launcher${open ? " is-open" : ""}`}
        aria-label={open ? "Fechar assistente" : "Abrir assistente"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? (
          <X size={18} strokeWidth={1.9} aria-hidden="true" />
        ) : (
          <>
            <MessageSquare size={16} strokeWidth={1.9} aria-hidden="true" />
            <span>Assistente</span>
          </>
        )}
      </button>
    </div>
  );
}
