import {
  animatedProp,
  composition,
  ellipse,
  group,
  shapeLayer,
  shapeTransform,
  staticProp,
  stroke,
} from '../lottie/builders.js';
import type { Keyframe } from '../lottie/types.js';
import type { PresetDefinition } from './types.js';

const START_SCALE = 16;
const PEAK_OPACITY = 85;

export const pulsePreset: PresetDefinition = {
  id: 'pulse',
  title: 'Pulse Rings',
  summary: 'Radar-style rings expanding and fading in a seamless loop.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const rings = 3;
    const radius = size * 0.36;
    const cycleLen = frames / rings;
    const layers = [];

    for (let j = 0; j < rings; j++) {
      const phase = j * cycleLen;
      const shape = group(`ring-${j}`, [
        ellipse(0, 0, radius * 2, radius * 2),
        stroke(colors[0]!, size * 0.02),
        shapeTransform(staticProp([0, 0])),
      ]);
      layers.push(
        shapeLayer(j + 1, `ring-${j}`, [shape], frames, {
          p: staticProp([size / 2, size / 2, 0]),
          s: animatedProp(scaleKeyframes(phase, cycleLen)),
          o: animatedProp(opacityKeyframes(phase, cycleLen)),
        }),
      );
    }
    return composition('pulse-rings', size, size, fps, frames, layers);
  },
};

function scaleKeyframes(phase: number, cycleLen: number): Keyframe[] {
  return [
    {
      t: Math.round(phase),
      s: [START_SCALE, START_SCALE, 100],
      e: [100, 100, 100],
    },
    { t: Math.round(phase + cycleLen), s: [100, 100, 100] },
  ];
}

function opacityKeyframes(phase: number, cycleLen: number): Keyframe[] {
  const end = Math.round(phase + cycleLen);
  if (phase === 0) {
    return [
      { t: 0, s: [PEAK_OPACITY], e: [0] },
      { t: end, s: [0] },
    ];
  }
  return [
    { t: 0, s: [0] },
    { t: Math.round(phase), s: [0], e: [PEAK_OPACITY] },
    { t: end, s: [0] },
  ];
}
