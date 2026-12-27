import assert from 'node:assert';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';
import 'should';

import * as plugin from '../../lib';

describe('config', () => {
  it('should have all rules', () => {
    Object.keys(plugin.configs.recommended.rules)
      .map((ruleOption) => ruleOption.split('/')[1])
      .sort()
      .should.deepEqual(
        fs
          .readdirSync('lib/rules')
          .map((filename) => filename.split('.ts')[0])
          .sort()
      );
  });
});

describe('flat config', () => {
  // `import * as plugin` makes a copy, but this is the object that users get from
  // `import plugin from 'eslint-plugin-userscripts'`
  const userscripts: typeof plugin = createRequire(__filename)('../../lib');
  const preset = userscripts.configs['flat/recommended'];
  const files = ['**/*.user.js'];

  const usages: Record<string, () => Linter.Config[]> = {
    directly: () => [preset],
    'when spread': () => [{ ...preset, files }],
    'with extends': () => defineConfig({ files, extends: [preset] }),
    'with extends by name': () =>
      defineConfig({
        files,
        plugins: { userscripts },
        extends: ['userscripts/recommended']
      }),
    'next to the plugin itself': () => [
      preset,
      { plugins: { userscripts }, rules: { 'userscripts/compat-grant': 'off' } }
    ]
  };

  for (const [name, getConfig] of Object.entries(usages)) {
    it(`should work ${name}`, () => {
      const problems = new Linter().verify(
        `// ==UserScript==
// @name         Name
// @description  Description
// @version      1.0.0
// @unknown      value
// ==/UserScript==

run();
`,
        getConfig(),
        { filename: 'file.user.js' }
      );
      assert.deepStrictEqual(
        problems.map(({ ruleId, line }) => `${ruleId}:${line}`),
        ['userscripts/no-invalid-headers:5']
      );
    });
  }

  it('should have the same rules as the legacy config', () => {
    assert.deepStrictEqual(preset.rules, userscripts.configs.recommended.rules);
  });
});

describe('rules', () => {
  it('should have meta.docs.url', () => {
    plugin.rules[Object.keys(plugin.rules)[0]].meta!.docs!.url!.should.be
      .String;
  });
});
