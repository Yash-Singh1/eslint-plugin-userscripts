import { validRange } from 'semver';
import { cleanupRange } from '../../lib/utils/cleanupRange';

/** Whether the rules can compare against this version constraint */
export function isValidRange(versionConstraint: string) {
  return validRange(cleanupRange(versionConstraint), true) !== null;
}
