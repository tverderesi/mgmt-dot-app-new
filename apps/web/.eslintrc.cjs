module.exports = {
  root: true,
  extends: ["@repo/eslint-config/react-internal.js"],
  parser: "@typescript-eslint/parser",
  plugins: ["@typescript-eslint", "react"],
  rules: { "no-unused-vars": "off", "@typescript-eslint/no-unused-vars": "error", "react/jsx-uses-vars": "error" },
  parserOptions: { project: true, tsconfigRootDir: __dirname },
  env: { browser: true, node: true },
};
