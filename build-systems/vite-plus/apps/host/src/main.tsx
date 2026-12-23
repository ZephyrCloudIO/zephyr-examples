import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@store/gear/store.css";
import App from "./App";
import { registerRemotes } from "@module-federation/runtime";
import { entries } from "../../../federation";

// Register every remote before Zephyr resolves the first request.
registerRemotes(entries(import.meta.env.DEV));
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
