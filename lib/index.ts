'use strict';

import alignAttributes from './rules/align-attributes';
import betterUseMatch from './rules/better-use-match';
import compatGrant from './rules/compat-grant';
import compatHeaders from './rules/compat-headers';
import filenameUser from './rules/filename-user';
import metadataSpacing from './rules/metadata-spacing';
import noInvalidGrant from './rules/no-invalid-grant';
import noInvalidHeaders from './rules/no-invalid-headers';
import noInvalidMetadata from './rules/no-invalid-metadata';
import requireAttributeSpacePrefix from './rules/require-attribute-space-prefix';
import requireDescription from './rules/require-description';
import requireDownloadUrl from './rules/require-download-url';
import requireName from './rules/require-name';
import requireVersion from './rules/require-version';
import useHomepageAndUrl from './rules/use-homepage-and-url';
import type { ESLint, Linter, Rule } from 'eslint';

const rules = Object.fromEntries(
  Object.entries({
    'align-attributes': alignAttributes,
    'better-use-match': betterUseMatch,
    'compat-grant': compatGrant,
    'compat-headers': compatHeaders,
    'filename-user': filenameUser,
    'metadata-spacing': metadataSpacing,
    'no-invalid-grant': noInvalidGrant,
    'no-invalid-headers': noInvalidHeaders,
    'no-invalid-metadata': noInvalidMetadata,
    'require-attribute-space-prefix': requireAttributeSpacePrefix,
    'require-description': requireDescription,
    'require-download-url': requireDownloadUrl,
    'require-name': requireName,
    'require-version': requireVersion,
    'use-homepage-and-url': useHomepageAndUrl
  }).map(([ruleName, ruleMeta]: [string, Rule.RuleModule]) => {
    if (ruleMeta.meta?.docs) {
      ruleMeta.meta.docs.url = `https://yash-singh1.github.io/eslint-plugin-userscripts/#/rules/${ruleName}`;
    }
    return [ruleName, ruleMeta];
  })
) satisfies ESLint.Plugin['rules'];

const recommendedRules = {
  'userscripts/filename-user': ['error', 'always'],
  'userscripts/no-invalid-metadata': ['error', { top: 'required' }],
  'userscripts/require-name': ['error', 'required'],
  'userscripts/require-description': ['error', 'required'],
  'userscripts/require-version': ['error', 'required'],
  'userscripts/require-attribute-space-prefix': 'error',
  'userscripts/use-homepage-and-url': 'error',
  'userscripts/require-download-url': 'error',
  'userscripts/align-attributes': ['error', 2],
  'userscripts/metadata-spacing': 'error',
  'userscripts/no-invalid-headers': 'error',
  'userscripts/no-invalid-grant': 'error',
  'userscripts/compat-grant': 'off',
  'userscripts/compat-headers': 'off',
  'userscripts/better-use-match': 'warn'
} satisfies Linter.RulesRecord;

const configs = {
  recommended: {
    plugins: ['userscripts'],
    rules: recommendedRules
  },
  'flat/recommended': {
    name: 'userscripts/flat/recommended',
    plugins: {
      // ESLint only accepts a plugin twice if it's the same object, so this has to be what users import
      userscripts: module.exports as ESLint.Plugin
    },
    rules: recommendedRules
  }
} satisfies ESLint.Plugin['configs'];

export { rules, configs };
