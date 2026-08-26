import {
  animatedProp,
  composition,
  ellipse,
  fill,
  group,
  shapeLayer,
  shapeTransform,
  staticProp,
  stroke,
} from '../../lottie/builders.js';
import type { Keyframe } from '../../lottie/types.js';
import type { PresetDefinition } from '../types.js';

const EASE_OUT = { x: 0.16, y: 1 };

export const rippleTouchPreset: PresetDefinition = {
  id: 'ripple-touch',
  title: 'Ripple Touch',
  summary:
    'Material-design touch ripple — expanding circles that fade out from a tap point.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const cx = size / 2;
    const cy = size / 2;
    const dotR = size * 0.06;
    const maxR = size * 0.42;

    // Center dot
    const dot = group('dot', [
      ellipse(0, 0, dotR * 2, dotR * 2),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0])),
    ]);
    const dotLayer = shapeLayer(0, 'tap-dot', [dot], frames, {
      p: staticProp([cx, cy, 0]),
    });

    // Ripple rings
    const ringCount = 3;
    const layers = [];

    for (let i = 0; i < ringCount; i++) {
      const delay = Math.round((frames / (ringCount + 1)) * i);
      const ring = group(`ripple-${i}`, [
        ellipse(0, 0, dotR * 2, dotR * 2),
        stroke(colors[0]!, size * 0.012),
        shapeTransform(staticProp([0, 0])),
      ]);

      const scale: Keyframe[] = [
        { t: delay, s: [100, 100, 100] },
        {
          t: delay + 1,
          s: [100, 100, 100],
          e: [(maxR * 100) / dotR, (maxR * 100) / dotR, 100],
          i: EASE_OUT,
        },
        { t: frames, s: [(maxR * 100) / dotR, (maxR * 100) / dotR, 100] },
      ];

      const opacity: Keyframe[] = [
        { t: delay, s: [80] },
        { t: delay + 1, s: [80], e: [0], i: EASE_OUT },
        { t: frames, s: [0] },
      ];

      layers.push(
        shapeLayer(i + 1, `ripple-${i}`, [ring], frames, {
          p: staticProp([cx, cy, 0]),
          s: animatedProp(scale),
          o: animatedProp(opacity),
        }),
      );
    }

    return composition('ripple-touch', size, size, fps, frames, [
      dotLayer,
      ...layers,
    ]);
  },
};
