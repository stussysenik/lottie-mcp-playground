import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { nimEnabled } from '../dist/nim.js';

const saved = { ...process.env };

beforeEach(() => {
  delete process.env.NIM_API_KEY;
  delete process.env.NVIDIA_API_CREDENTIALS;
});

afterEach(() => {
  for (const key of ['NIM_API_KEY', 'NVIDIA_API_CREDENTIALS']) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

describe('nimEnabled', () => {
  it('is false when no credential is set', () => {
    assert.equal(nimEnabled(), false);
  });

  it('accepts NIM_API_KEY', () => {
    process.env.NIM_API_KEY = 'nvapi-test';
    assert.equal(nimEnabled(), true);
  });

  it('falls back to NVIDIA_API_CREDENTIALS', () => {
    process.env.NVIDIA_API_CREDENTIALS = 'nvapi-local';
    assert.equal(nimEnabled(), true);
  });

  it('prefers NIM_API_KEY when both are set', () => {
    process.env.NIM_API_KEY = 'nvapi-primary';
    process.env.NVIDIA_API_CREDENTIALS = 'nvapi-secondary';
    assert.equal(nimEnabled(), true);
  });
});
