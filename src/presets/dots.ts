import {
  animatedProp,
  composition,
  ellipse,
  fill,
  group,
  shapeLayer,
  shapeTransform,
  staticProp,
} from '../lottie/builders.js';
import type { Keyframe } from '../lottie/types.js';
import type { PresetDefinition } from './types.js';

const LIFT = 0.25;
const PEAK = 0.5;

export const dotsPreset: PresetDefinition = {
  id: 'dots',
  title: 'Wave Dots',
  summary: 'Typing-indicator dots bouncing in a staggered wave, seamless loop.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const count = 5;
    const radius = size * 0.05;
    const restY = size / 2 + size * 0.04;
    const peakY = size / 2 - size * 0.12;
    const span = size * 0.52;
    const spacing = span / (count - 1);
    const windowLen = frames / count;
    const layers = [];

    for (let i = 0; i < count; i++) {
      const x = size / 2 - span / 2 + i * spacing;
      const dot = group(`dot-${i}`, [
        ellipse(0, 0, radius * 2, radius * 2),
        fill(colors[i % colors.length]!),
        shapeTransform(staticProp([0, 0])),
      ]);
      layers.push(
        shapeLayer(i + 1, `dot-${i}`, [dot], frames, {
          p: animatedProp(
            bounceKeyframes(x, restY, peakY, i, windowLen, frames),
          ),
        }),
      );
    }
    return composition('wave-dots', size, size, fps, frames, layers);
  },
};

function bounceKeyframes(
  x: number,
  restY: number,
  peakY: number,
  dotIndex: number,
  windowLen: number,
  totalFrames: number,
): Keyframe[] {
  const kfs: Keyframe[] = [{ t: 0, s: [x, restY, 0] }];
  for (let j = 0; j < Math.ceil(totalFrames / windowLen); j++) {
    const liftAt = Math.round(j * windowLen + windowLen * LIFT);
    const fallAt = Math.round(j * windowLen + windowLen * PEAK);
    if (j === dotIndex) {
      kfs.push({ t: liftAt, s: [x, restY, 0], e: [x, peakY, 0] });
      kfs.push({ t: fallAt, s: [x, peakY, 0], e: [x, restY, 0] });
    } else {
      kfs.push({ t: liftAt, s: [x, restY, 0] });
      kfs.push({ t: fallAt, s: [x, restY, 0] });
    }
  }
  kfs.push({ t: Math.ceil(totalFrames), s: [x, restY, 0] });
  return kfs;
}
