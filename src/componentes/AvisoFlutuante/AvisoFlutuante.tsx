import { CheckCircle2 } from "lucide-react";
import { useApp } from "../../contexto/ContextoApp";
import "./AvisoFlutuante.css";

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <CheckCircle2
        size={17}
        strokeWidth={2}
        className="toast-icon"
        aria-hidden="true"
      />
      <span>{toast}</span>
    </div>
  );
}
