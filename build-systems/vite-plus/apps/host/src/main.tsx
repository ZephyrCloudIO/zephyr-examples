import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@store/gear/store.css";
import App from "./App";
import { resolveEntries } from "./entries";

const entries = await resolveEntries();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App entries={entries} />
  </StrictMode>,
);
