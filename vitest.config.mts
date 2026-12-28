import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: { alias: { "@": at("./src"), "server-only": at("./tests/server-only.ts") } },
  // The first run may need to download a MongoDB binary.
  test: { include: ["tests/**/*.test.ts"], hookTimeout: 180_000 },
});
