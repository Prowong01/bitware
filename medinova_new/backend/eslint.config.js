import globals from "globals";
import pluginJs from "@eslint/js";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";
import { includeIgnoreFile } from "@eslint/compat";
import { fileURLToPath } from "node:url";
const gitignorePath = fileURLToPath(new URL("./.gitignore", import.meta.url));

/** @type {import('eslint').Linter.Config[]} */
export default [
  includeIgnoreFile(gitignorePath),
  { files: ["**/*.{js,mjs,cjs,ts}"] },
  { languageOptions: { globals: globals.node } },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    rules: {
      "no-unused-vars": "off", // Disable unused variables
      "no-console": "off", // Allow console logs in Express API
      eqeqeq: "error", // Enforce strict equality
      curly: "error", // Require curly braces for control statements
      semi: ["error", "always"], // Require semicolons
      // quotes: ["error", "single"], // Enforce double quotes
      "@typescript-eslint/no-explicit-any": "off", // Allow any type
      "@typescript-eslint/no-non-null-assertion": "off", // Allow non-null assertion
      "@typescript-eslint/no-unused-vars": "warn", // Warn on unused variables
      "@typescript-eslint/no-unused-expressions": "off", // Warn on unused expressions
    },
  },
];
