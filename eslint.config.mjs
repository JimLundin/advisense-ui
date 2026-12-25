// Lint rules. Run: npm run lint
import stylistic from "@stylistic/eslint-plugin";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import unusedImports from "eslint-plugin-unused-imports";

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**", "src/styles/**"] },
  {
    // Everything: the library, the demos, the scripts and the tests.
    files: ["**/*.{ts,tsx,mjs}"],
    extends: [tseslint.configs.recommended],
    plugins: { "unused-imports": unusedImports, "@stylistic": stylistic },
    rules: {
      "unused-imports/no-unused-imports": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", ignoreRestSiblings: true }],
      // Base UI's generic item types reach the public API in a few places; each use is marked where it happens.
      "@typescript-eslint/no-explicit-any": "error",
      // Spacing only. Where a line ends is left to whoever writes it: a line is as long as the thing it says.
      "@stylistic/no-multi-spaces": "error",
      "@stylistic/no-multiple-empty-lines": ["error", { max: 1, maxBOF: 0, maxEOF: 0 }],
      "@stylistic/no-trailing-spaces": "error",
      "@stylistic/eol-last": "error",
      "@stylistic/comma-spacing": "error",
      "@stylistic/keyword-spacing": "error",
      "@stylistic/semi": "error",
      "@stylistic/quotes": ["error", "double", { avoidEscape: true, allowTemplateLiterals: "always" }],
    },
  },
  {
    // What an app runs. These rules read the types.
    files: ["src/**/*.{ts,tsx}", "demo/**/*.{ts,tsx}"],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
    },
  },
);
