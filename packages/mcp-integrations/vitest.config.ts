import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    alias: {
      "server-only": fileURLToPath(new URL("./test/serverOnlyStub.ts", import.meta.url)),
    },
  },
});
