import path from "path"
import { defineConfig } from "vitest/config"

function plasmoDataBase64Stub() {
  return {
    name: "plasmo-data-base64-stub",
    enforce: "pre" as const,
    resolveId(id: string) {
      if (id.startsWith("data-base64:")) {
        return `\0${id}`
      }
      return null
    },
    load(id: string) {
      if (id.startsWith("\0data-base64:")) {
        return 'export default "data:image/png;base64,TEST_STUB"'
      }
      return null
    }
  }
}

export default defineConfig({
  plugins: [plasmoDataBase64Stub()],
  esbuild: {
    jsx: "automatic"
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
    exclude: ["node_modules", "dist", "build", ".plasmo", "e2e/**"]
  },
  resolve: {
    alias: [
      {
        find: /^~(.*)$/,
        replacement: `${path.resolve(__dirname, "src")}/$1`
      }
    ]
  }
})
