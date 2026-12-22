import { createRoot } from "react-dom/client";
import type { ReactNode } from "react";
import "./store.css";

export { defaultKit as ui } from "./components";

export function renderRemote(title: string, content: ReactNode) {
  createRoot(document.getElementById("root")!).render(
    <main className="standalone remote" data-ds="v1">
      <h1>{title}</h1>
      {content}
    </main>,
  );
}
