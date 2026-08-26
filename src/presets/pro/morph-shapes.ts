import {
  animatedProp,
  composition,
  fill,
  group,
  rect,
  shapeLayer,
  shapeTransform,
  staticProp,
} from '../../lottie/builders.js';
import type { Keyframe } from '../../lottie/types.js';
import type { PresetDefinition } from '../types.js';

const EASE = { x: 0.42, y: 0 };

export const morphShapesPreset: PresetDefinition = {
  id: 'morph-shapes',
  title: 'Morphing Shapes',
  summary:
    'A circle morphs into a square, then a triangle — playful shape-shifting animation.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const cx = size / 2;
    const cy = size / 2;
    const shapeSize = size * 0.3;
    const third = Math.round(frames / 3);

    // We simulate morphing by scaling width/height, rotating, and rounding corners
    const scaleX: Keyframe[] = [
      { t: 0, s: [100, 100, 100], e: [100, 100, 100] },
      { t: third, s: [100, 100, 100], e: [120, 120, 100], i: EASE },
      { t: third * 2, s: [120, 120, 100], e: [90, 90, 100], i: EASE },
      { t: frames, s: [90, 90, 100], e: [100, 100, 100], i: EASE },
      { t: frames, s: [100, 100, 100] },
    ];

    const rotation: Keyframe[] = [
      { t: 0, s: [0], e: [90], i: EASE },
      { t: third, s: [90], e: [180], i: EASE },
      { t: third * 2, s: [180], e: [270], i: EASE },
      { t: frames, s: [270], e: [360], i: EASE },
    ];

    // Border radius animation: circle -> square -> slightly rounded
    const radius: Keyframe[] = [
      { t: 0, s: [50], e: [50] },
      { t: third, s: [50], e: [0], i: EASE },
      { t: third * 2, s: [0], e: [15], i: EASE },
      { t: frames, s: [15], e: [50], i: EASE },
    ];

    const shape = group('morph', [
      rect(0, 0, shapeSize, shapeSize, animatedProp(radius)),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0])),
    ]);

    const layer = shapeLayer(1, 'morph', [shape], frames, {
      p: staticProp([cx, cy, 0]),
      s: animatedProp(scaleX),
      r: animatedProp(rotation),
    });

    return composition('morph-shapes', size, size, fps, frames, [layer]);
  },
};
