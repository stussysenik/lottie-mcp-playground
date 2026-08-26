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
} from '../../lottie/builders.js';
import type { Keyframe } from '../../lottie/types.js';
import type { PresetDefinition } from '../types.js';

export const errorShakePreset: PresetDefinition = {
  id: 'error-shake',
  title: 'Error Shake',
  summary:
    'An exclamation mark inside a circle that shakes — signals validation errors.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.34;

    // Shake keyframes: oscillate position with decreasing amplitude
    const shake = (baseX: number, amplitude: number): Keyframe[] => {
      const kf: Keyframe[] = [];
      const totalShake = Math.round(frames * 0.6);
      const cycles = 6;
      for (let i = 0; i <= cycles; i++) {
        const t = Math.round((i / cycles) * totalShake);
        const decay = 1 - i / cycles;
        const offset = (i % 2 === 0 ? 1 : -1) * amplitude * decay;
        kf.push({ t, s: [baseX + offset, cy, 0] });
      }
      kf.push({ t: frames, s: [baseX, cy, 0] });
      return kf;
    };

    const circle = group('circle', [
      ellipse(0, 0, r * 2, r * 2),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0])),
    ]);

    const barW = size * 0.06;
    const barH = size * 0.22;
    const dotSize = size * 0.06;
    const exBar = group('exclamation', [
      rect(0, -barH / 2 - size * 0.06, barW, barH, barW / 2),
      fill('#FFFFFF'),
      shapeTransform(staticProp([0, 0])),
    ]);
    const exDot = group('exclamation-dot', [
      ellipse(0, barH / 2 + size * 0.06 + dotSize / 2, dotSize, dotSize),
      fill('#FFFFFF'),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Exclamation groups precede the circle: Lottie paints the first
    // array item on top, so the marks must come first to stay visible.
    const layer = shapeLayer(1, 'error-shake', [exBar, exDot, circle], frames, {
      p: animatedProp(shake(cx, size * 0.04)),
    });
    return composition('error-shake', size, size, fps, frames, [layer]);
  },
};
