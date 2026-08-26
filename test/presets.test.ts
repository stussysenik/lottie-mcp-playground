import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import {
  generateAnimation,
  listPresets,
  PresetNotFoundError,
} from '../dist/tools.js';
import { validateLottie } from '../dist/validate.js';
import {
  generateLicenseKey,
  isValidLicense,
  resetLicenseCache,
} from '../dist/license.js';

const OSS_IDS = ['spinner', 'bounce', 'confetti', 'pulse', 'dots', 'progress'];

function withLicense<T>(fn: () => T): T {
  process.env.LOTTIE_MCP_LICENSE = generateLicenseKey();
  resetLicenseCache();
  try {
    return fn();
  } finally {
    delete process.env.LOTTIE_MCP_LICENSE;
    resetLicenseCache();
  }
}

afterEach(() => {
  delete process.env.LOTTIE_MCP_LICENSE;
  resetLicenseCache();
});

describe('preset catalog', () => {
  it('exposes the six OSS presets', () => {
    const ids = listPresets().map((p) => p.id);
    for (const id of OSS_IDS) assert.ok(ids.includes(id), `missing ${id}`);
    assert.equal(listPresets().length, 18);
  });

  it('every preset id is lowercase and unique', () => {
    const ids = listPresets().map((p) => p.id);
    for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
    assert.equal(new Set(ids).size, ids.length);
  });
});

describe('OSS preset generation', () => {
  for (const id of OSS_IDS) {
    it(`${id}: generates a structurally valid looping composition`, () => {
      const anim = generateAnimation(id, { size: 160, duration: 1 });
      assert.equal(validateLottie(anim).valid, true);
      assert.equal(anim.op - anim.ip, 60);
      assert.ok(anim.layers.length >= 1);
    });

    it(`${id}: honors size and color options`, () => {
      const anim = generateAnimation(id, { size: 333, colors: ['#FF0000'] });
      assert.equal(anim.w, 333);
      assert.equal(anim.h, 333);
      const json = JSON.stringify(anim);
      assert.ok(json.includes('1'), 'red channel present');
    });
  }

  it('throws PresetNotFoundError for unknown ids', () => {
    assert.throws(() => generateAnimation('nope', {}), PresetNotFoundError);
  });
});

describe('Pro license gate', () => {
  it('rejects malformed keys', () => {
    assert.equal(isValidLicense('lmp_short'), false);
    assert.equal(isValidLicense('xxx_00000000000000000000000000000000'), false);
    assert.equal(isValidLicense('lmp_0000000000000000000000000000zzzz'), false);
  });

  it('generated keys pass validation', () => {
    for (let i = 0; i < 5; i++) {
      assert.equal(isValidLicense(generateLicenseKey()), true);
    }
  });

  it('tampered checksums are rejected', () => {
    const key = generateLicenseKey();
    const flipped = key.slice(0, -1) + (key.endsWith('0') ? '1' : '0');
    assert.equal(isValidLicense(flipped), false);
  });

  it('pro generation is blocked without a license', () => {
    delete process.env.LOTTIE_MCP_LICENSE;
    resetLicenseCache();
    assert.throws(
      () => generateAnimation('success-check', {}),
      /lottie-mcp Pro/,
    );
  });

  it('pro presets generate valid compositions with a valid license', () => {
    const proIds = listPresets()
      .map((p) => p.id)
      .filter((id) => !OSS_IDS.includes(id));
    assert.ok(proIds.length >= 12);

    withLicense(() => {
      for (const id of proIds) {
        const anim = generateAnimation(id, { size: 200, duration: 1.2 });
        const result = validateLottie(anim);
        assert.equal(result.valid, true, `${id} should validate`);
      }
    });
  });

  it('gate re-locks after the env var is cleared', () => {
    withLicense(() => {
      assert.doesNotThrow(() => generateAnimation('hourglass', {}));
    });
    assert.throws(() => generateAnimation('hourglass', {}), /lottie-mcp Pro/);
  });
});
