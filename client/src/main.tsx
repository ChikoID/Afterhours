import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { MotionConfig } from "motion/react";

import "@fontsource/pixelify-sans/400.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";

import SocketProvider from "./contexts/SocketProvider";

import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <SocketProvider>
          <App />
        </SocketProvider>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
);
