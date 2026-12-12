import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { applyConcept, readConcept } from "./theme";
import "./styles.css";

applyConcept(readConcept(import.meta.env.VITE_DEMO !== "false"), false);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

void (async () => {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (!Capacitor.isNativePlatform()) return;
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    const { SplashScreen } = await import("@capacitor/splash-screen");
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: "#F6F1E9" });
    await SplashScreen.hide();
  } catch {
    // Browser preview has no native status bar.
  }
})();
