import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxy /api to Nest backend on port from env or default 4000
// In Docker, use service name 'backend' instead of 'localhost'
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // Important for Docker
    proxy: {
      "/api": {
        target:
          process.env.VITE_API_URL ||
          `http://localhost:${process.env.VITE_BACKEND_PORT || 4000}`,
        changeOrigin: true,
      },
    },
  },
});
