import { LanguageProvider } from "@/i18n/LanguageProvider";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import "@fontsource/pixelify-sans/400.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import SocketProvider from "@/contexts/SocketProvider";
import { AuthProvider } from "@/contexts/AuthProvider";
import App from "@/App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <MotionConfig reducedMotion="user">
          <SocketProvider>
            <App />
          </SocketProvider>
        </MotionConfig>
      </AuthProvider>
    </LanguageProvider>
  </StrictMode>,
);
