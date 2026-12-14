import { defineConfig, globalIgnores } from "eslint/config";  
import nextVitals from "eslint-config-next/core-web-vitals";  
import nextTs from "eslint-config-next/typescript"; 
 
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".tmp-*.cjs",
  ]),
  {
    files: ["scripts/**/*.js"],
    rules: {
      // package.json uses Node's default CommonJS mode for these runnable scripts.
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/exhaustive-deps": "off",
    },
  },
]);

export default eslintConfig;
