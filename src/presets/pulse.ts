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
const PULSES_PER_RING = 2;

export const pulsePreset: PresetDefinition = {
  id: 'pulse',
  title: 'Pulse Rings',
  summary: 'Radar-style rings expanding and fading in a seamless loop.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const rings = 3;
    const radius = size * 0.36;
    const cycleLen = frames / PULSES_PER_RING;
    const layers = [];

    for (let j = 0; j < rings; j++) {
      const shape = group(`ring-${j}`, [
        ellipse(0, 0, radius * 2, radius * 2),
        stroke(colors[0]!, size * 0.02),
        shapeTransform(staticProp([0, 0])),
      ]);
      layers.push(
        shapeLayer(j + 1, `ring-${j}`, [shape], frames, {
          p: staticProp([size / 2, size / 2, 0]),
          s: animatedProp(scaleKeyframes(j, rings, cycleLen, frames)),
          o: animatedProp(opacityKeyframes(j, rings, cycleLen, frames)),
        }),
      );
    }
    return composition('pulse-rings', size, size, fps, frames, layers);
  },
};

function pulseStarts(
  ringIndex: number,
  ringCount: number,
  cycleLen: number,
  total: number,
): number[] {
  const stagger = cycleLen / ringCount;
  const starts = [];
  for (let k = 0; k < PULSES_PER_RING; k++) {
    const start = ringIndex * stagger + k * cycleLen;
    if (start + cycleLen <= total + 0.001) starts.push(start);
  }
  return starts;
}

function scaleKeyframes(
  ringIndex: number,
  ringCount: number,
  cycleLen: number,
  total: number,
): Keyframe[] {
  const kfs: Keyframe[] = [{ t: 0, s: [START_SCALE, START_SCALE, 100] }];
  for (const start of pulseStarts(ringIndex, ringCount, cycleLen, total)) {
    kfs.push({ t: Math.round(start), s: [START_SCALE, START_SCALE, 100] });
    kfs.push({ t: Math.round(start + cycleLen), s: [100, 100, 100] });
  }
  kfs.push({ t: Math.ceil(total), s: [100, 100, 100] });
  return kfs;
}

function opacityKeyframes(
  ringIndex: number,
  ringCount: number,
  cycleLen: number,
  total: number,
): Keyframe[] {
  const ramp = Math.max(1, Math.round(cycleLen * 0.06));
  const kfs: Keyframe[] = [{ t: 0, s: [0] }];
  for (const start of pulseStarts(ringIndex, ringCount, cycleLen, total)) {
    kfs.push({ t: Math.round(start), s: [0] });
    kfs.push({ t: Math.round(start) + ramp, s: [PEAK_OPACITY] });
    kfs.push({ t: Math.round(start + cycleLen), s: [0] });
  }
  kfs.push({ t: Math.ceil(total), s: [0] });
  return kfs;
}
