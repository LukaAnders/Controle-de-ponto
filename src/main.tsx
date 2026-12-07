import "./estilos/index.css";
import { createRoot } from "react-dom/client";
import { Provider } from "./contexto/ContextoApp";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <Provider>
    <App />
  </Provider>,
);
