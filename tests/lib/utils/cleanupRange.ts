import assert from 'node:assert';
import { cleanupRange } from '../../../lib/utils/cleanupRange';

describe('cleanupRange', () => {
  it('should sort four-part versions after the release they follow', () => {
    assert.strictEqual(cleanupRange('>=2.13.0.10'), '>=2.13.1-beta.10');
  });

  it('should convert every version in the range', () => {
    assert.strictEqual(
      cleanupRange('>=2.13.0.3 <2.13.0.10'),
      '>=2.13.1-beta.3 <2.13.1-beta.10'
    );
  });

  it('should leave other versions alone', () => {
    for (const range of ['*', '>=5.3', '>=4.11.6113', '0.8.1 - 0.9.22']) {
      assert.strictEqual(cleanupRange(range), range);
    }
  });
});
