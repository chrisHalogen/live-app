// // frontend/vite.config.js
// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     host: "0.0.0.0", // Required for Docker
//     port: 5173,
//     proxy: {
//       "/api": {
//         target: "http://django:8000",
//         changeOrigin: true,
//       },
//     },
//   },
// });

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: true, // <-- Add this line to allow Ngrok tunnels
    proxy: {
      "/api": {
        target: "http://django:8000",
        changeOrigin: true,
      },
    },
  },
});
