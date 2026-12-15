import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  base: mode === "production" ? "/Finale/" : "/",
  plugins: [react()],
  test: {
    environment: "node",
  },
}));
