/**
 * Converts four-part versions, which semver can't parse, into prereleases of the next patch.
 *
 * Userscript managers number their betas after the preceding stable release, for example
 * Violentmonkey went 2.13.0 -> 2.13.0.1 -> ... -> 2.13.0.26 -> 2.13.1. So `2.13.0.10` has to sort
 * after `2.13.0` and before `2.13.1`, which makes it `2.13.1-beta.10`.
 */
export function cleanupRange(range: string) {
  return range.replaceAll(
    /(\d+\.\d+)\.(\d+)\.(\d+)/g,
    (_, majorMinor: string, patch: string, build: string) =>
      `${majorMinor}.${Number(patch) + 1}-beta.${build}`
  );
}
