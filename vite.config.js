import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  // "pages" mode uses relative paths + HashRouter so it works on GitHub Pages
  base: mode === "pages" ? "./" : "/",
}));
