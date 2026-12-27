import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import eslintPluginEslintPlugin from 'eslint-plugin-eslint-plugin';
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import unicornPlugin from 'eslint-plugin-unicorn';
import babelParser from '@babel/eslint-parser';
import globals from 'globals';

/** @type {import('eslint').Linter.FlatConfig[] | import('eslint').Linter.Config} */
export default [
  ...[
    eslint.configs.recommended,
    eslintPluginEslintPlugin.configs.recommended,
    comments.recommended,
    unicornPlugin.configs.recommended
  ].map((config) => ({
    ...config,
    ignores: ['dist/**/*', 'coverage/**/*']
  })),

  {
    ignores: ['dist/**/*', 'coverage/**/*'],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        ecmaVersion: 2023
      },
      globals: {
        ...globals.node
      }
    },
    rules: {
      'eslint-plugin/test-case-property-ordering': 'error',
      'eslint-plugin/test-case-shorthand-strings': 'error',
      'unicorn/prefer-module': 'off',
      'unicorn/filename-case': 'off',
      'unicorn/no-array-reduce': 'off',
      'unicorn/no-nested-ternary': 'off',
      'unicorn/prefer-array-find': 'error',
      'unicorn/no-null': 'off',
      'unicorn/prefer-at': 'off',
      'unicorn/name-replacements': 'off',
      'unicorn/consistent-boolean-name': 'off',
      'unicorn/no-array-sort': 'off',
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
      'unicorn/no-computed-property-existence-check': 'off',
      'unicorn/no-declarations-before-early-exit': 'off',
      'unicorn/no-duplicate-loops': 'off',
      'unicorn/no-negated-array-predicate': 'off',
      'unicorn/no-this-outside-of-class': 'off',
      'unicorn/no-unnecessary-string-trim': 'off',
      'unicorn/no-unreadable-for-of-expression': 'off',
      'unicorn/no-unsafe-string-replacement': 'off',
      'unicorn/prefer-array-from-map': 'off',
      'unicorn/prefer-continue': 'off',
      'unicorn/prefer-early-return': 'off',
      'unicorn/prefer-global-number-constants': 'off',
      'unicorn/prefer-iterator-to-array': 'off',
      'unicorn/prefer-simple-condition-first': 'off',
      'unicorn/prefer-smaller-scope': 'off',
      'unicorn/prefer-split-limit': 'off',
      'unicorn/prefer-string-raw': 'off',
      'unicorn/require-array-sort-compare': 'off',
      'unicorn/single-line-block-comment-style': 'off',
      '@eslint-community/eslint-comments/no-unused-disable': 'error'
    }
  },
  ...tseslint.config(...tseslint.configs.recommended).flatMap((config) => ({
    ...config,
    files: ['**/*.ts']
  })),
  {
    files: ['tests/**/*.ts'],
    languageOptions: {
      globals: {
        ...globals.mocha
      }
    },
    rules: {
      '@typescript-eslint/no-unused-expressions': 'off' // Typescript-eslint errors on should.js expressions
    }
  }
];
