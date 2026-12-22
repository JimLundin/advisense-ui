// Lint rules for the library source. Run: npm run lint
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import unusedImports from "eslint-plugin-unused-imports";

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**", "src/styles/**"] },
  {
    files: ["src/**/*.{ts,tsx}", "demo/**/*.tsx"],
    extends: [tseslint.configs.recommended],
    plugins: { "react-hooks": reactHooks, "unused-imports": unusedImports },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "unused-imports/no-unused-imports": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", ignoreRestSiblings: true }],
      // Base UI's generic item types reach the public API in a few places; each use is marked where it happens.
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
);
