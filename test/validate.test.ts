import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateLottie } from '../dist/validate.js';
import { generateAnimation } from '../dist/tools.js';

const validSpinner = () => generateAnimation('spinner', { size: 100 });

describe('validateLottie', () => {
  it('accepts a generated composition with zero errors', () => {
    const result = validateLottie(validSpinner());
    assert.equal(result.valid, true);
    assert.equal(result.issues.filter((i) => i.severity === 'error').length, 0);
  });

  it('reports stats for a generated composition', () => {
    const result = validateLottie(validSpinner());
    assert.ok(result.stats.layers >= 1);
    assert.ok(result.stats.animatedProps >= 1);
    assert.ok(
      result.stats.durationSec !== null && result.stats.durationSec > 0,
    );
  });

  it('rejects non-objects', () => {
    for (const garbage of [null, 42, 'x', [], undefined]) {
      const result = validateLottie(garbage);
      assert.equal(result.valid, false);
      assert.match(result.issues[0]!.message, /JSON object/);
    }
  });

  it('requires the core header fields', () => {
    const result = validateLottie({});
    const messages = result.issues.map((i) => i.message).join(' ');
    for (const field of ['fr', 'ip', 'op', 'w', 'h']) {
      assert.match(messages, new RegExp(`"${field}"`));
    }
    assert.equal(result.valid, false);
  });

  it('rejects op <= ip and fr <= 0', () => {
    const anim = { ...validSpinner(), ip: 10, op: 10 };
    assert.equal(validateLottie(anim).valid, false);
    assert.equal(validateLottie({ ...validSpinner(), fr: 0 }).valid, false);
  });

  it('requires at least one layer', () => {
    const anim = { ...validSpinner(), layers: [] };
    const result = validateLottie(anim);
    assert.equal(result.valid, false);
    assert.ok(result.issues.some((i) => i.path === '$.layers'));
  });

  it('flags layers missing transforms as errors', () => {
    const anim = { ...validSpinner() };
    const broken = {
      ...anim,
      layers: [{ ty: 4, shapes: [] }],
    };
    const result = validateLottie(broken);
    assert.equal(result.valid, false);
    assert.ok(result.issues.some((i) => i.path.endsWith('.ks')));
  });
});
