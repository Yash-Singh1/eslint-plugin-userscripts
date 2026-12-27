import { createValidator } from '../utils/createValidator';
import { compatMap } from '../data/compat-headers';
import { intersects } from 'semver';
import { cleanupRange } from '../utils/cleanupRange';

export default createValidator({
  name: 'headers',
  description:
    'ensures compatibility across targeted userscript managers when using headers',
  required: false,
  validator: ({ attrVal, context }) => {
    const userscriptVersions = context.settings.userscriptVersions as
      Record<string, string> | undefined;
    if (!userscriptVersions) {
      return;
    }

    const headerName = attrVal.key;
    const allRequired =
      context.options[0] && context.options[0].requireAllCompatible;

    const nonLocaleHeaderName = headerName.split(':')[0];

    let allVersionsSupport = true;
    let allVersionsDontSupport = true;

    if (
      headerName.includes(':') &&
      Object.hasOwn(compatMap.localized, nonLocaleHeaderName)
    ) {
      for (const versionConstraint in userscriptVersions) {
        const foundAssertion = compatMap.localized[nonLocaleHeaderName]!.find(
          (constraint) => constraint.type === versionConstraint
        );
        const supported = foundAssertion
          ? intersects(
              cleanupRange(userscriptVersions[versionConstraint]),
              cleanupRange(foundAssertion.versionConstraint)
            )
          : false;
        if (supported) {
          allVersionsDontSupport = false;
        } else {
          allVersionsSupport = false;
        }
      }
    } else if (Object.hasOwn(compatMap.unlocalized, headerName)) {
      for (const versionConstraint in userscriptVersions) {
        const foundAssertion = compatMap.unlocalized[headerName]!.find(
          (constraint) => constraint.type === versionConstraint
        );
        const supported = foundAssertion
          ? intersects(
              cleanupRange(userscriptVersions[versionConstraint]),
              cleanupRange(foundAssertion.versionConstraint),
              true
            )
          : false;
        if (supported) {
          allVersionsDontSupport = false;
        } else {
          allVersionsSupport = false;
        }
      }
    } else if (Object.hasOwn(compatMap.nonFunctional, headerName)) {
      return;
    }

    if (allRequired && !allVersionsSupport) {
      context.report({
        loc: {
          start: {
            line: attrVal.loc.start.line,
            column: 0
          },
          end: attrVal.loc.end
        },
        messageId: 'allNotSupportingCompatHeader',
        data: { headerName }
      });
    } else if (
      (!allRequired && allVersionsDontSupport) ||
      !(
        Object.hasOwn(compatMap.nonFunctional, headerName) ||
        Object.hasOwn(compatMap.unlocalized, headerName) ||
        Object.hasOwn(compatMap.localized, nonLocaleHeaderName)
      )
    ) {
      context.report({
        loc: {
          start: {
            line: attrVal.loc.start.line,
            column: 0
          },
          end: attrVal.loc.end
        },
        messageId: 'noSupportingCompatHeader',
        data: { headerName }
      });
    }
  },
  messages: {
    noSupportingCompatHeader:
      "None of your target versions support '{{ headerName }}'",
    allNotSupportingCompatHeader:
      "All of your target versions don't support '{{ headerName }}'"
  },
  regexMatch: /./, // match every header
  schema: [
    {
      type: 'object',
      properties: {
        requireAllCompatible: {
          type: 'boolean',
          default: false
        }
      },
      default: {}
    }
  ]
});
