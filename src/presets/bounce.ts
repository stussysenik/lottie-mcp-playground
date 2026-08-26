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
import type { PresetDefinition } from './types.js';

const SMOOTH_IN = { x: 0.42, y: 0 };
const SMOOTH_OUT = { x: 0.58, y: 1 };

export const bouncePreset: PresetDefinition = {
  id: 'bounce',
  title: 'Bouncing Ball',
  summary: 'Ball bouncing with squash-and-stretch at the impact point.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const r = size * 0.11;
    const cx = size / 2;
    const topY = size * 0.32;
    const impactY = size * 0.74 - r;
    const half = Math.round(frames / 2);
    const squashIn = Math.round(half * 0.86);
    const squashOut = Math.round(half * 1.14);

    const position = animatedProp([
      {
        t: 0,
        s: [cx, topY, 0],
        e: [cx, impactY, 0],
        i: SMOOTH_IN,
        o: SMOOTH_IN,
      },
      {
        t: half,
        s: [cx, impactY, 0],
        e: [cx, topY, 0],
        i: SMOOTH_OUT,
        o: SMOOTH_OUT,
      },
      { t: Math.ceil(frames), s: [cx, topY, 0] },
    ]);
    const scale = animatedProp([
      { t: 0, s: [100, 100, 100] },
      {
        t: squashIn,
        s: [100, 104, 100],
        e: [116, 84, 100],
        i: SMOOTH_IN,
        o: SMOOTH_IN,
      },
      {
        t: half,
        s: [116, 84, 100],
        e: [96, 106, 100],
        i: SMOOTH_IN,
        o: SMOOTH_IN,
      },
      {
        t: squashOut,
        s: [96, 106, 100],
        e: [100, 100, 100],
        i: SMOOTH_IN,
        o: SMOOTH_IN,
      },
      { t: Math.ceil(frames), s: [100, 100, 100] },
    ]);

    const ball = group('ball', [
      ellipse(0, 0, r * 2, r * 2),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0])),
    ]);
    const layer = shapeLayer(1, 'bouncy-ball', [ball], Math.ceil(frames), {
      p: position,
      a: staticProp([0, r, 0]),
      s: scale,
    });
    return composition('bounce', size, size, fps, Math.ceil(frames), [layer]);
  },
};
