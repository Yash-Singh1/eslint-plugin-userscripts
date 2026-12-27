# `eslint-plugin-userscripts`

Implements rules for userscripts in `eslint`. It also works in `oxlint`.

## Installation

You'll first need to install [ESLint](http://eslint.org), or
[Oxlint](https://oxc.rs/docs/guide/usage/linter) if you use that instead:

```shell
npm install eslint --save-dev
```

Next, install `eslint-plugin-userscripts`:

```shell
npm install eslint-plugin-userscripts --save-dev
```

## Usage in legacy config

Add `userscripts` to the plugins section of your `.eslintrc` configuration file:

```json
{
  "extends": ["plugin:userscripts/recommended"]
}
```

## Usage in recent flat config

Extend the recommended config in your `eslint.config.*` file:

```js
const { defineConfig } = require('eslint/config');
const userscripts = require('eslint-plugin-userscripts');

module.exports = defineConfig([
  // other configs
  {
    files: ['**/*.user.js'],
    extends: [userscripts.configs['flat/recommended']],
    settings: {
      userscriptVersions: {
        violentmonkey: '*'
      }
    }
  }
]);
```

ESLint versions before 9.22 don't have `defineConfig`. There, spread the config
into the object instead of using `extends`:

```js
const userscripts = require('eslint-plugin-userscripts');

module.exports = [
  // other configs
  {
    ...userscripts.configs['flat/recommended'],
    files: ['**/*.user.js']
  }
];
```

## Usage in Oxlint

All of the rules, their options and their fixes also work in
[Oxlint](https://oxc.rs/docs/guide/usage/linter), and you don't need ESLint
installed. Oxlint's [support for JS plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins)
is still in alpha.

To use the recommended rules, create an `oxlint.config.ts` file. This needs
Node.js v22.18+ or v24+:

```ts
import { defineConfig } from 'oxlint';
import userscripts from 'eslint-plugin-userscripts';

export default defineConfig({
  jsPlugins: ['eslint-plugin-userscripts'],
  settings: {
    userscriptVersions: {
      violentmonkey: '*'
    }
  },
  overrides: [
    {
      files: ['*.user.js'],
      rules: {
        ...userscripts.configs.recommended.rules
      }
    }
  ]
});
```

`.oxlintrc.json` can't load the recommended rules, so list the ones you want:

```json
{
  "jsPlugins": ["eslint-plugin-userscripts"],
  "settings": {
    "userscriptVersions": {
      "violentmonkey": "*"
    }
  },
  "overrides": [
    {
      "files": ["*.user.js"],
      "rules": {
        "userscripts/no-invalid-headers": "error",
        "userscripts/no-invalid-grant": "error",
        "userscripts/align-attributes": ["error", 2]
      }
    }
  ]
}
```

`oxlint --fix` only makes one pass over each file. When several rules fix the
same lines, run it again until nothing changes.

## Supported Rules

| Rule                                                                             | Description                                                            | Recommended |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | :---------: |
| [`filename-user`](docs/rules/filename-user.md)                                   | Ensures userscripts end with .user.js                                  |     ✅      |
| [`no-invalid-grant`](docs/rules/no-invalid-grant.md)                             | Ensures the argument passed to `@grant` is valid                       |     ✅      |
| [`no-invalid-metadata`](docs/rules/no-invalid-metadata.md)                       | Ensures userscripts have valid metadata                                |     ✅      |
| [`require-name`](docs/rules/require-name.md)                                     | Ensures userscripts have a name                                        |     ✅      |
| [`require-description`](docs/rules/require-description.md)                       | Ensures userscripts have a description                                 |     ✅      |
| [`require-version`](docs/rules/require-version.md)                               | Ensures userscripts have a valid version                               |     ✅      |
| [`use-homepage-and-url`](docs/rules/use-homepage-and-url.md)                     | Ensures that for each `homepage` attribute, `homepageURL` is also used |     ✅      |
| [`require-download-url`](docs/rules/require-download-url.md)                     | Ensures that for each `downloadURL` there is a `updateURL`             |     ✅      |
| [`align-attributes`](docs/rules/align-attributes.md)                             | Ensures that attributes are spaced out and aligned                     |     ✅      |
| [`require-attribute-space-prefix`](docs/rules/require-attribute-space-prefix.md) | Ensure that attributes are prefixed by one space                       |     ✅      |
| [`metadata-spacing`](docs/rules/metadata-spacing.md)                             | Ensures there is a newline between the metadata and the code           |     ✅      |
| [`no-invalid-headers`](docs/rules/no-invalid-headers.md)                         | Ensures userscripts have valid headers                                 |     ✅      |
| [`compat-grant`](docs/rules/compat-grant.md)                                     | Ensures your `@grant` permissions are supported                        |             |
| [`compat-headers`](docs/rules/compat-headers.md)                                 | Ensures your headers are supported                                     |             |
| [`better-use-match`](docs/rules/better-use-match.md)                             | Prefers `@match` over `@include`                                       |     ✅      |
