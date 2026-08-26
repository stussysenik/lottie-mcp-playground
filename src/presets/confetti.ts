import {
  animatedProp,
  composition,
  fill,
  group,
  rect,
  shapeLayer,
  shapeTransform,
  staticProp,
} from '../lottie/builders.js';
import type { Keyframe, ShapeNode } from '../lottie/types.js';
import type { PresetDefinition } from './types.js';

const EASE_OUT = { x: 0.16, y: 1 };

export const confettiPreset: PresetDefinition = {
  id: 'confetti',
  title: 'Confetti Burst',
  summary: 'One-shot celebratory burst of colored particles flying outward.',
  colorCount: 5,
  generate: ({ size, frames, fps, colors }) => {
    const count = 14;
    const rand = mulberry32(1337);
    const scaleUnit = size / 200;
    const particles: ShapeNode[] = [];

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + rand() * 0.5;
      const distance = size * (0.3 + rand() * 0.14);
      const w = (5 + rand() * 7) * scaleUnit;
      const hgt = (9 + rand() * 8) * scaleUnit;
      const spin = (180 + rand() * 360) * (rand() > 0.5 ? 1 : -1);
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;

      particles.push(
        group(`particle-${i}`, [
          rect(0, 0, w, hgt, 1),
          fill(colors[i % colors.length]!),
          shapeTransform(staticProp([0, 0]), {
            p: animatedProp(flyOut(dx, dy, frames)),
            r: animatedProp(spinKeyframes(spin, frames)),
            o: animatedProp(fadeOut(frames)),
          }),
        ]),
      );
    }

    const layer = shapeLayer(1, 'confetti', particles, frames, {
      p: staticProp([size / 2, size / 2, 0]),
    });
    return composition('confetti-burst', size, size, fps, frames, [layer]);
  },
};

function flyOut(dx: number, dy: number, frames: number): Keyframe[] {
  return [
    { t: 0, s: [0, 0], e: [dx, dy], i: EASE_OUT },
    { t: frames, s: [dx, dy] },
  ];
}

function spinKeyframes(endRotation: number, frames: number): Keyframe[] {
  return [
    { t: 0, s: [0], e: [endRotation] },
    { t: frames, s: [endRotation] },
  ];
}

function fadeOut(frames: number): Keyframe[] {
  const fadeStart = Math.round(frames * 0.55);
  return [
    { t: 0, s: [100] },
    { t: fadeStart, s: [95], e: [0] },
    { t: frames, s: [0] },
  ];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
