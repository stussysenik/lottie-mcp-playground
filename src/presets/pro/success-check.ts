import {
  animatedProp,
  composition,
  ellipse,
  group,
  path,
  shapeLayer,
  shapeTransform,
  staticProp,
  stroke,
  trimPath,
} from '../../lottie/builders.js';
import type { PresetDefinition } from '../types.js';

const EASE_OUT = { x: 0.16, y: 1 };

export const successCheckPreset: PresetDefinition = {
  id: 'success-check',
  title: 'Success Checkmark',
  summary:
    'A checkmark draws itself then the circle completes — perfect for success confirmations.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const strokeW = size * 0.06;
    const r = size * 0.32;
    const cx = size / 2;
    const cy = size / 2;

    // Circle ring draws from 0 to 100%
    const circleDrawFrames = Math.round(frames * 0.55);
    const circle = group('circle', [
      ellipse(0, 0, r * 2, r * 2),
      stroke(colors[0]!, strokeW),
      trimPath(
        staticProp(0),
        animatedProp([
          { t: 0, s: [0], e: [100], i: EASE_OUT },
          { t: circleDrawFrames, s: [100] },
        ]),
      ),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Checkmark draws after circle completes
    const checkStart = circleDrawFrames;
    const checkEnd = Math.round(frames * 0.85);
    const check = group('checkmark', [
      path([
        [-r * 0.45, r * 0.05],
        [-r * 0.1, r * 0.38],
        [r * 0.5, -r * 0.35],
      ]),
      stroke(colors[0]!, strokeW),
      trimPath(
        staticProp(0),
        animatedProp([
          { t: checkStart, s: [0], e: [50], i: EASE_OUT },
          { t: checkEnd, s: [50] },
        ]),
        animatedProp([
          { t: checkStart, s: [0], e: [0] },
          { t: checkEnd, s: [0], e: [100], i: EASE_OUT },
          { t: frames, s: [100] },
        ]),
      ),
      shapeTransform(staticProp([0, 0])),
    ]);

    const layer = shapeLayer(1, 'success', [circle, check], frames, {
      p: staticProp([cx, cy, 0]),
    });
    return composition('success-check', size, size, fps, frames, [layer]);
  },
};
