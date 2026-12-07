import { useState } from "react";
import { useApp } from "./contexto/ContextoApp";
import Sidebar from "./componentes/BarraLateral/BarraLateral";
import Header from "./componentes/Cabecalho/Cabecalho";
import Toast from "./componentes/AvisoFlutuante/AvisoFlutuante";
import PrivacyModal from "./componentes/ModalPrivacidade/ModalPrivacidade";
import Overview from "./paginas/VisaoGeral/VisaoGeral";
import Punch from "./paginas/Ponto/Ponto";
import TimeBank from "./paginas/BancoDeHoras/BancoDeHoras";
import Employees from "./paginas/Funcionarios/Funcionarios";
import Occurrences from "./paginas/Ocorrencias/Ocorrencias";
import Assistant from "./paginas/Assistente/Assistente";
import AssistantWidget from "./paginas/Assistente/AssistantWidget";
import { AssistantChatProvider } from "./paginas/Assistente/AssistantChatContext";

export default function App() {
  return (
    <AssistantChatProvider>
      <AppContent />
    </AssistantChatProvider>
  );
}

function AppContent() {
  const { page } = useApp();
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const CurrentPage = {
    overview: Overview,
    punch: Punch,
    timebank: TimeBank,
    employees: Employees,
    occurrences: Occurrences,
    assistant: Assistant,
  }[page];

  return (
    <div className="shell">
      <Sidebar
        onOpenPrivacy={() => setShowPrivacyModal(true)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="shell-main">
        <Header onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main className="page-container">
          <CurrentPage />
        </main>
      </div>

      <Toast />
      <AssistantWidget />
      <PrivacyModal
        open={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
      />
    </div>
  );
}
