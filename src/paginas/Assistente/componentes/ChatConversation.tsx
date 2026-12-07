import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  Bot,
  ArrowUpRight,
  ArrowRight,
  SendHorizontal,
  Trash2,
  Clock,
  FileText,
  AlertCircle,
  Laptop,
} from "lucide-react";
import { roles, useApp } from "../../../contexto/ContextoApp";
import { useAssistantChat, ChatItem } from "../AssistantChatContext";

const suggestionItems = [
  {
    icon: Clock,
    category: "Registro de jornada",
    question: "Como registro meu ponto?",
  },
  {
    icon: FileText,
    category: "Solicitações",
    question: "Como envio uma justificativa?",
  },
  {
    icon: AlertCircle,
    category: "Inconsistências",
    question: "Por que meu registro está incompleto?",
  },
  {
    icon: Laptop,
    category: "Trabalho remoto",
    question: "Minha autorização de Home Office está ativa?",
  },
];

interface ChatConversationProps {
  compact?: boolean;
  onNavigate?: () => void;
}

function MessagePair({ item }: { item: ChatItem }) {
  const { go, role } = useApp();

  return (
    <article className="assistant-message-pair">
      <div className="assistant-user-row">
        <div className="assistant-user-message">{item.question}</div>
        <span className="assistant-user-avatar" aria-hidden="true">
          {roles[role].avatar}
        </span>
      </div>

      <div className="assistant-bot-row">
        <span className="assistant-bot-avatar" aria-hidden="true">
          <Bot size={15} strokeWidth={1.9} />
        </span>
        <div className="assistant-bot-message">
          <strong>{item.response.intent}</strong>
          <p>{item.response.generalGuidance}</p>
          {item.response.userContextInfo && (
            <small>{item.response.userContextInfo}</small>
          )}
          {!!item.response.links?.length && (
            <div className="assistant-message-links">
              {item.response.links.map((link, index) => (
                <button
                  key={`${link.page}-${index}`}
                  type="button"
                  className="btn sm primary-outline"
                  onClick={() => go(link.page, link.query)}
                >
                  <span>{link.label}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ChatConversation({
  compact = false,
  onNavigate,
}: ChatConversationProps) {
  const { role } = useApp();
  const { history, isLoading, sendMessage, clearHistory } = useAssistantChat();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const shownHistory = [...history].reverse();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [history, isLoading]);

  const submit = async (question: string) => {
    const value = question.trim();
    if (!value || sending || isLoading) return;
    setDraft("");
    setSending(true);
    onNavigate?.();
    try {
      await sendMessage(value);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit(draft);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit(draft);
    }
  };

  return (
    <div
      className={`assistant-chat-conversation${compact ? " is-compact" : ""}`}
    >
      <div className="assistant-chat-messages" aria-live="polite">
        {shownHistory.length === 0 ? (
          <div className="assistant-chat-welcome">
            <div className="assistant-welcome-mark" aria-hidden="true">
              <Bot size={22} strokeWidth={1.85} />
            </div>
            <h2>Olá, {roles[role].user.split(" ")[0]}</h2>
            <p>
              Selecione um tema frequente abaixo ou descreva sua dúvida sobre
              ponto, jornada e ocorrências.
            </p>

            <div className="assistant-suggestion-list">
              {suggestionItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.question}
                    type="button"
                    className="assistant-suggestion-card"
                    onClick={() => void submit(item.question)}
                    disabled={sending || isLoading}
                  >
                    <span className="assistant-suggestion-icon" aria-hidden="true">
                      <Icon size={15} strokeWidth={1.85} />
                    </span>
                    <div className="assistant-suggestion-copy">
                      <small>{item.category}</small>
                      <strong>{item.question}</strong>
                    </div>
                    <ArrowUpRight
                      size={15}
                      className="assistant-suggestion-arrow"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="assistant-chat-thread">
            {shownHistory.map((item) => (
              <MessagePair key={item.id} item={item} />
            ))}
            {(isLoading || sending) && (
              <div className="assistant-typing" role="status">
                <span />
                <span />
                <span />
                <small>Consultando orientações...</small>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Área de Entrada Destacada */}
      <form className="assistant-chat-composer" onSubmit={handleSubmit}>
        {shownHistory.length > 0 && !compact && (
          <div className="assistant-quick-prompts">
            {suggestionItems.map((item) => (
              <button
                key={item.question}
                type="button"
                className="assistant-prompt-chip"
                disabled={sending || isLoading}
                onClick={() => void submit(item.question)}
              >
                {item.question}
              </button>
            ))}
          </div>
        )}

        <div className="assistant-composer-box">
          <textarea
            aria-label="Escreva sua dúvida"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Digite sua pergunta sobre ponto, banco de horas ou ocorrências..."
            rows={compact ? 2 : 2}
            disabled={sending || isLoading}
          />
          <button
            type="submit"
            className="assistant-send-button"
            aria-label="Enviar mensagem"
            disabled={!draft.trim() || sending || isLoading}
          >
            <SendHorizontal size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="assistant-composer-bar">
          <span className="assistant-composer-hint">
            Enter para enviar · Shift + Enter para quebrar linha
          </span>
          {compact && history.length > 0 && (
            <button
              className="assistant-clear-inline"
              type="button"
              onClick={clearHistory}
              disabled={sending || isLoading}
            >
              <Trash2 size={12} aria-hidden="true" />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
