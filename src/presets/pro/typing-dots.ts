import {
  animatedProp,
  composition,
  ellipse,
  fill,
  group,
  shapeLayer,
  shapeTransform,
  staticProp,
} from '../../lottie/builders.js';
import type { Keyframe } from '../../lottie/types.js';
import type { PresetDefinition } from '../types.js';

const EASE = { x: 0.42, y: 0 };

export const typingDotsPreset: PresetDefinition = {
  id: 'typing-dots',
  title: 'Typing Indicator',
  summary: 'Three dots cycling in a seamless wave — signals someone is typing.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const count = 3;
    const radius = size * 0.06;
    const span = size * 0.35;
    const spacing = span / (count - 1);
    const cy = size / 2;
    const windowLen = frames / (count + 1);
    const layers = [];

    for (let i = 0; i < count; i++) {
      const x = size / 2 - span / 2 + i * spacing;
      const dot = group(`dot-${i}`, [
        ellipse(0, 0, radius * 2, radius * 2),
        fill(colors[i % colors.length]!),
        shapeTransform(staticProp([0, 0])),
      ]);

      const delay = i * (windowLen / count);
      const liftAt = Math.round(delay + windowLen * 0.3);
      const peakAt = Math.round(delay + windowLen * 0.55);
      const fallAt = Math.round(delay + windowLen * 0.8);

      const kfs: Keyframe[] = [
        { t: 0, s: [x, cy, 0] },
        { t: liftAt, s: [x, cy, 0], e: [x, cy - size * 0.08, 0], i: EASE },
        { t: peakAt, s: [x, cy - size * 0.08, 0], e: [x, cy, 0], i: EASE },
        { t: fallAt, s: [x, cy, 0] },
        { t: frames, s: [x, cy, 0] },
      ];

      layers.push(
        shapeLayer(i + 1, `dot-${i}`, [dot], frames, {
          p: animatedProp(kfs),
        }),
      );
    }

    return composition('typing-dots', size, size, fps, frames, layers);
  },
};
