import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    assetsInlineLimit: (filePath) => (filePath.endsWith(".svg") ? false : undefined),
  },
  server: {
    proxy: {
      "/api": "http://localhost:3333",
    },
  },
});
