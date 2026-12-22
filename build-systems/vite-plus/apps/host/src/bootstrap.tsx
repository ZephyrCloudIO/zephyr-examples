import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "@store/gear/store.css";

import type { Entries } from "./entries";

export function render(entries: Entries) {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App entries={entries} />
    </StrictMode>,
  );
}
