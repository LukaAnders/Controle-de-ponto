import { Bot, Trash2 } from "lucide-react";
import { roles, useApp } from "../../contexto/ContextoApp";
import PageHeader from "../../componentes/CabecalhoPagina/CabecalhoPagina";
import { useAssistantChat } from "./AssistantChatContext";
import ChatConversation from "./componentes/ChatConversation";
import "./Assistente.css";

export default function Assistant() {
  const { role } = useApp();
  const { history, isLoading, clearHistory } = useAssistantChat();

  return (
    <div className="page-stack assistant-workspace">
      <PageHeader
        title="Assistente"
        description="Orientação operacional sobre registro de ponto, banco de horas, justificativas e políticas de home office."
        actions={
          <>
            <span className="inline-indicator">
              <span className="inline-indicator-dot ok" />
              {roles[role].shortLabel}
            </span>
            {history.length > 0 && (
              <button
                type="button"
                className="btn sm"
                onClick={clearHistory}
                disabled={isLoading}
              >
                <Trash2 size={13} aria-hidden="true" />
                <span>Limpar conversa</span>
              </button>
            )}
          </>
        }
      />

      <section
        className="assistant-workspace-card"
        aria-label="Conversa com o assistente PontoNexo"
      >
        <div className="assistant-workspace-card-header">
          <div className="assistant-workspace-agent">
            <span className="assistant-workspace-agent-icon" aria-hidden="true">
              <Bot size={16} strokeWidth={1.85} />
            </span>
            <div>
              <strong>Assistente PontoNexo</strong>
              <span>
                {history.length > 0
                  ? `${history.length} ${
                      history.length === 1
                        ? "interação registrada"
                        : "interações registradas"
                    }`
                  : "Consultas operacionais e atalhos rápidos"}
              </span>
            </div>
          </div>
          <span className="badge">Apoio informativo</span>
        </div>

        <ChatConversation />
      </section>

      <p className="assistant-workspace-footnote">
        As respostas orientam o uso da plataforma. Deliberações, abonos e
        aprovações permanecem sob responsabilidade do RH e das lideranças.
      </p>
    </div>
  );
}
