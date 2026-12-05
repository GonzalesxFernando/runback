import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import App from "./App";
import { EventsProvider } from "./context/EventsContext";
import "./index.css";

// HashRouter is only for static hosting (npm run build:pages)
const Router = import.meta.env.VITE_HASH_ROUTER === "true" ? HashRouter : BrowserRouter;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Router>
      <EventsProvider>
        <App />
      </EventsProvider>
    </Router>
  </StrictMode>
);
