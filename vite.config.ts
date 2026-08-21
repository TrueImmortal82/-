import { defineConfig } from "vitest/config";

export default defineConfig({
  server: {
    port: 5173,
  },
  build: {
    target: "es2020",
  },
  test: {
    globals: true,
    environment: "jsdom",
    include: ["tests/**/*.test.ts"],
  },
});
