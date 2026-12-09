import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./app/App.jsx";
import { idbSet } from "./shared/lib/idb.js";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Opening Qasid clears the count on its icon (set by the service worker for new results)
const clearBadge = () => {
  if (document.hidden) return;
  navigator.clearAppBadge?.().catch?.(() => {});
  idbSet("badge", 0);
};
clearBadge();
document.addEventListener("visibilitychange", clearBadge);

// Service worker: offline shell + push notifications (installable app)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(err => console.warn("Service worker registration failed:", err));
  });
}
