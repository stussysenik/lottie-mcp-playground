import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  animatedProp,
  hexToRgba,
  holdProp,
  path,
  rect,
  toLottieColor,
} from '../dist/lottie/builders.js';

describe('hexToRgba / toLottieColor', () => {
  it('converts hex channels to 0-1 range', () => {
    assert.deepEqual(hexToRgba('#FF0000'), { r: 1, g: 0, b: 0 });
    assert.deepEqual(hexToRgba('#000000'), { r: 0, g: 0, b: 0 });
    assert.deepEqual(hexToRgba('#FFFFFF'), { r: 1, g: 1, b: 1 });
  });

  it('rejects malformed hex', () => {
    assert.throws(() => hexToRgba('#FFF'));
    assert.throws(() => hexToRgba('nothex'));
  });

  it('toLottieColor appends alpha', () => {
    assert.deepEqual(toLottieColor('#808080'), [
      128 / 255,
      128 / 255,
      128 / 255,
      1,
    ]);
    assert.deepEqual(toLottieColor('#808080', 0.5)[3], 0.5);
  });
});

describe('animatedProp keyframe normalization', () => {
  const k = animatedProp([
    { t: 0, s: [10], e: [20] },
    { t: 30, s: [20] },
  ]);

  it('requires at least one keyframe', () => {
    assert.throws(() => animatedProp([]));
  });

  it('marks the property animated', () => {
    assert.equal(k.a, 1);
  });

  it('fills missing end values from next start value', () => {
    const first = k.k[0]!;
    assert.deepEqual(first.e, [20]);
  });

  it('adds array-form linear easing when none given and values differ', () => {
    const first = k.k[0] as { i?: { x: number[] }; o?: { x: number[] } };
    assert.ok(Array.isArray(first.i?.x));
    assert.ok(Array.isArray(first.o?.x));
    assert.equal(first.h, undefined);
  });

  it('emits holds for adjacent identical values instead of fake tweens', () => {
    const prop = animatedProp([
      { t: 0, s: [5, 5, 100] },
      { t: 10, s: [5, 5, 100] },
      { t: 20, s: [9, 9, 100] },
    ]);
    const first = prop.k[0] as { h?: 1 };
    assert.equal(first.h, 1);
  });

  it('pads scalar easing arrays to the value dimension count', () => {
    const prop = animatedProp([
      { t: 0, s: [1, 2, 3], e: [4, 5, 6], i: { x: 0.42, y: 0 } },
      { t: 12, s: [4, 5, 6] },
    ]);
    const first = prop.k[0] as { i: { x: number[]; y: number[] } };
    assert.equal(first.i.x.length, 3);
    assert.equal(first.i.y.length, 3);
    assert.deepEqual(first.i.x, [0.42, 0.42, 0.42]);
  });

  it('keeps one-sided easing (i without o) instead of discarding both', () => {
    const prop = animatedProp([
      { t: 0, s: [0], e: [1], i: { x: 0.16, y: 1 } },
      { t: 8, s: [1] },
    ]);
    const first = prop.k[0] as {
      i: { x: number[] };
      o: { x: number[] };
    };
    assert.deepEqual(first.i.x, [0.16]);
    assert.deepEqual(first.o.x, [0.167]);
  });

  it('leaves the final keyframe untouched', () => {
    const last = k.k[k.k.length - 1]!;
    assert.equal(last.e, undefined);
    assert.equal(last.h, undefined);
  });
});

describe('holdProp', () => {
  it('produces a static-valued animated property', () => {
    const p = holdProp([50, 50, 100]);
    assert.equal(p.a, 1);
    assert.deepEqual((p.k[0] as { s: number[] }).s, [50, 50, 100]);
  });
});

describe('rect builder', () => {
  it('accepts a static numeric radius', () => {
    const r = rect(0, 0, 10, 10, 5);
    assert.deepEqual(r.r, { a: 0, k: 5 });
  });

  it('accepts an animatable radius for morphing corners', () => {
    const r = rect(0, 0, 10, 10, {
      a: 1,
      k: [
        { t: 0, s: [50] },
        { t: 10, s: [0] },
      ],
    });
    assert.equal(r.r.a, 1);
  });
});

describe('path builder', () => {
  it('emits an open bezier path with zero-tangent straight segments', () => {
    const p = path([
      [-1, 0],
      [0, 1],
      [1, 0],
    ]);
    assert.equal(p.ty, 'sh');
    assert.equal(p.ks.a, 0);
    assert.equal(p.ks.k.c, false);
    assert.equal(p.ks.k.v.length, 3);
    assert.deepEqual(p.ks.k.i[0], [0, 0]);
    assert.deepEqual(p.ks.k.o[2], [0, 0]);
  });

  it('supports closed paths', () => {
    const p = path(
      [
        [0, 0],
        [2, 0],
        [1, 2],
      ],
      true,
    );
    assert.equal(p.ks.k.c, true);
  });
});
