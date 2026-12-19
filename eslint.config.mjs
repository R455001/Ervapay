import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";

// Server code is protected by `import "server-only"` in every server module:
// importing it from a client component fails the build.
const eslintConfig = defineConfig([
  ...nextVitals,
  prettier,
  {
    // JS, no type checker: a missing import is otherwise only found at runtime.
    rules: { "no-undef": "error" },
  },
  {
    // Playwright fixtures call `use()` — not a React hook.
    files: ["e2e/**"],
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "src/server/db/migrations/**"]),
]);

export default eslintConfig;
