import assert from 'node:assert';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildSync } from 'esbuild';
import { satisfies } from 'semver';
import * as plugin from '../../lib';

const oxlintPackagePath = require.resolve('oxlint/package.json');
const { bin, engines } = JSON.parse(fs.readFileSync(oxlintPackagePath, 'utf8'));
const oxlintPath = path.join(path.dirname(oxlintPackagePath), bin.oxlint);

const config = {
  jsPlugins: [{ name: 'userscripts', specifier: './plugin.cjs' }],
  categories: { correctness: 'off' },
  rules: {
    ...plugin.configs.recommended.rules,
    'userscripts/compat-grant': ['error', { requireAllCompatible: true }],
    'userscripts/compat-headers': 'error'
  },
  settings: {
    userscriptVersions: { tampermonkey: '>=5.4', violentmonkey: '>=2.50.1' }
  }
};

const valid = `// ==UserScript==
// @name         Valid
// @description  A script without problems
// @version      1.0.0
// @match        *://example.com/*
// @grant        GM_setValue
// ==/UserScript==

GM_setValue('a', 1);
`;

// Along with a file that has no metadata, this has a problem for every rule
const invalid = `// ==UserScript==
//  @version beta
// @homepage https://example.com
// @updateURL https://example.com/a.meta.js
// @include *
// @unknown header
// @grant GM_unknown
// @grant GM_audio
// ==/UserScript==
run();
`;

describe('oxlint', function () {
  this.timeout(30_000);

  let directory: string;

  /** Lints a file and returns the reported problems as `rule:line` */
  function lint(filename: string, code: string, ...flags: string[]) {
    fs.writeFileSync(path.join(directory, filename), code);

    const { stdout, stderr } = spawnSync(
      process.execPath,
      [oxlintPath, '--format=json', ...flags, filename],
      { cwd: directory, encoding: 'utf8' }
    );

    let diagnostics: { code: string; labels: { span: { line: number } }[] }[];
    try {
      ({ diagnostics } = JSON.parse(stdout));
    } catch {
      throw new Error(`Oxlint failed to run:\n${stdout}${stderr}`);
    }

    return diagnostics.map(
      ({ code, labels }) =>
        `${/^userscripts\((.+)\)$/.exec(code)?.[1] ?? code}:${labels[0]?.span.line}`
    );
  }

  before(function () {
    // Oxlint supports fewer Node.js versions than this plugin
    if (!satisfies(process.version, engines.node)) {
      this.skip();
    }

    // ESLint can't be resolved from here, so this also checks that the plugin runs without it
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'userscripts-oxlint-'));
    buildSync({
      entryPoints: [path.join(__dirname, '../../lib/index.ts')],
      outfile: path.join(directory, 'plugin.cjs'),
      bundle: true,
      platform: 'node',
      external: ['eslint']
    });
    fs.writeFileSync(
      path.join(directory, '.oxlintrc.json'),
      JSON.stringify(config)
    );
  });

  after(() => {
    if (directory) {
      fs.rmSync(directory, { recursive: true });
    }
  });

  it('should not report a valid userscript', () => {
    assert.deepStrictEqual(lint('valid.user.js', valid), []);
  });

  it('should run every rule', () => {
    const problems = [
      ...lint('invalid.js', invalid),
      ...lint('no-metadata.user.js', 'run();\n')
    ];

    assert.deepStrictEqual(
      [...new Set(problems.map((problem) => problem.split(':')[0]))].sort(),
      Object.keys(plugin.rules).sort()
    );
  });

  it('should pass on rule options and settings', () => {
    // Only Tampermonkey has GM_audio, so this needs both the settings and requireAllCompatible
    assert.ok(lint('invalid.js', invalid).includes('compat-grant:8'));
  });

  it('should apply fixes', () => {
    lint(
      'fix.user.js',
      `// ==UserScript==
// @name Fix
// @description Has a fixable problem
// @version 1.0.0
// ==/UserScript==

run();
`,
      '--fix'
    );

    assert.strictEqual(
      fs.readFileSync(path.join(directory, 'fix.user.js'), 'utf8'),
      `// ==UserScript==
// @name         Fix
// @description  Has a fixable problem
// @version      1.0.0
// ==/UserScript==

run();
`
    );
  });
});
