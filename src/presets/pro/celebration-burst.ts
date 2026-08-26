import {
  animatedProp,
  composition,
  ellipse,
  fill,
  group,
  rect,
  shapeLayer,
  shapeTransform,
  staticProp,
  stroke,
} from '../../lottie/builders.js';
import type { PresetDefinition } from '../types.js';

const EASE_OUT = { x: 0.16, y: 1 };

export const celebrationBurstPreset: PresetDefinition = {
  id: 'celebration-burst',
  title: 'Celebration Burst',
  summary:
    'Stars and confetti explode outward in a one-shot celebration animation.',
  colorCount: 4,
  generate: ({ size, frames, fps, colors }) => {
    const count = 12;
    const rand = mulberry32(42);
    const scaleUnit = size / 200;
    const particles = [];

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + rand() * 0.3;
      const distance = size * (0.25 + rand() * 0.2);
      const w = (4 + rand() * 6) * scaleUnit;
      const h = (4 + rand() * 6) * scaleUnit;
      const spin = (90 + rand() * 270) * (rand() > 0.5 ? 1 : -1);
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      const color = colors[i % colors.length]!;

      particles.push(
        group(`particle-${i}`, [
          rect(0, 0, w, h, 1),
          fill(color),
          shapeTransform(staticProp([0, 0]), {
            p: animatedProp([
              { t: 0, s: [0, 0], e: [dx, dy], i: EASE_OUT },
              {
                t: Math.round(frames * 0.7),
                s: [dx, dy],
                e: [dx * 1.1, dy * 1.1],
                i: EASE_OUT,
              },
              { t: frames, s: [dx * 0.9, dy * 0.9] },
            ]),
            r: animatedProp([
              { t: 0, s: [0], e: [spin] },
              { t: frames, s: [spin] },
            ]),
            o: animatedProp([
              { t: 0, s: [0], e: [100], i: EASE_OUT },
              { t: Math.round(frames * 0.15), s: [100] },
              { t: Math.round(frames * 0.65), s: [100], e: [0], i: EASE_OUT },
              { t: frames, s: [0] },
            ]),
          }),
        ]),
      );
    }

    // Central ring burst: expands and fades in the first half
    const ringEnd = Math.round(frames * 0.5);
    const ring = group('ring', [
      ellipse(0, 0, size * 0.2, size * 0.2),
      stroke(colors[0]!, size * 0.015),
      shapeTransform(staticProp([0, 0])),
    ]);
    const ringLayer = shapeLayer(1, 'center-ring', [ring], frames, {
      p: staticProp([size / 2, size / 2, 0]),
      s: animatedProp([
        { t: 0, s: [30, 30, 100], e: [160, 160, 100], i: EASE_OUT },
        { t: ringEnd, s: [160, 160, 100] },
      ]),
      o: animatedProp([
        { t: 0, s: [100], e: [0], i: EASE_OUT },
        { t: ringEnd, s: [0] },
      ]),
    });

    const layer = shapeLayer(2, 'celebration', particles, frames, {
      p: staticProp([size / 2, size / 2, 0]),
    });

    return composition('celebration-burst', size, size, fps, frames, [
      layer,
      ringLayer,
    ]);
  },
};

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
