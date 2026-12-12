import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const { ESLint } = require("eslint") as typeof import("eslint");
const ts = require("typescript") as typeof import("typescript");
const root = join(import.meta.dirname, "../..");

for (const preset of ["library", "react-internal", "next"]) {
  test(`ESLint ${preset} checks a consumer file`, async () => {
    const eslint = new ESLint({
      cwd: root,
      useEslintrc: false,
      overrideConfig: {
        extends: [require.resolve(`@repo/eslint-config/${preset}.js`)],
      },
    });
    const options = { filePath: "tests/shared-configs/consumer.js", warnIgnored: true };
    const [valid] = await eslint.lintText("/* global input */\ninput();\n", options);
    assert.ok(valid, "the fixture must be linted");
    assert.deepEqual(valid.messages, []);
    const [invalid] = await eslint.lintText("missingIdentifier();\n", options);
    assert.ok(invalid, "the negative control must be linted");
    assert.deepEqual(
      invalid.messages.map(({ ruleId, severity }) => ({ ruleId, severity })),
      [{ ruleId: "no-undef", severity: 1 }],
    );
    if (preset === "library") {
      const [undeclared] = await eslint.lintText(
        "module.exports = process.env.CONFIG_FIXTURE_UNDECLARED;\n",
        options,
      );
      assert.ok(undeclared);
      assert.deepEqual(undeclared.messages.map(({ ruleId }) => ruleId), [
        "turbo/no-undeclared-env-vars",
      ]);
    }
  });
}

for (const preset of ["base", "react-library", "nextjs"]) {
  test(`TypeScript ${preset} accepts valid code and rejects a null assignment`, () => {
    const parsed = ts.parseJsonConfigFileContent(
      { extends: `@repo/typescript-config/${preset}.json`, files: ["consumer.ts"] },
      ts.sys,
      import.meta.dirname,
      { noEmit: true },
    );
    assert.deepEqual(parsed.errors, []);
    assert.equal(parsed.fileNames.length, 1);

    const check = (contents: string) => {
      const host = ts.createCompilerHost(parsed.options);
      const readFile = host.readFile.bind(host);
      host.readFile = (path) => path === parsed.fileNames[0] ? contents : readFile(path);
      const program = ts.createProgram(parsed.fileNames, parsed.options, host);
      return ts.getPreEmitDiagnostics(program).map(({ code }) => code);
    };

    assert.deepEqual(check('export const label: string = "ready";'), []);
    assert.deepEqual(check("export const label: string = null;"), [2322]);
  });
}
