import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PetProvider } from "./store";
import { App } from "./App";
import "./styles.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PetProvider>
      <App />
    </PetProvider>
  </StrictMode>,
);
