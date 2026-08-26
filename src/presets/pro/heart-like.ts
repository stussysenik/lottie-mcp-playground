import {
  animatedProp,
  composition,
  fill,
  group,
  path,
  shapeLayer,
  shapeTransform,
  staticProp,
  stroke,
} from '../../lottie/builders.js';
import type { Keyframe } from '../../lottie/types.js';
import type { PresetDefinition } from '../types.js';

const EASE_OUT = { x: 0.16, y: 1 };

// Classic heart bezier (100x80 box, origin top-left), on-curve points with
// relative handles.
const HEART_V: readonly (readonly [number, number])[] = [
  [50, 30],
  [30, 10],
  [10, 30],
  [50, 75],
  [90, 30],
  [70, 10],
];
const HEART_O: readonly (readonly [number, number])[] = [
  [0, -10],
  [-15, 0],
  [0, 15],
  [25, -20],
  [0, -8],
  [-10, 0],
];
const HEART_I: readonly (readonly [number, number])[] = [
  [0, -10],
  [10, 0],
  [0, -8],
  [-25, -20],
  [0, 15],
  [15, 0],
];

export const heartLikePreset: PresetDefinition = {
  id: 'heart-like',
  title: 'Heart Like',
  summary:
    'A heart fills with color and pops with a bounce — the classic "like" animation.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const cx = size / 2;
    const cy = size / 2;
    const k = (size * 0.3) / 50;
    const pt = ([x, y]: readonly [number, number]): [number, number] => [
      (x - 50) * k,
      (y - 42.5) * k,
    ];
    const vec = ([x, y]: readonly [number, number]): [number, number] => [
      x * k,
      y * k,
    ];

    const heartPath = () =>
      path(HEART_V.map(pt), true, {
        o: HEART_O.map(vec),
        i: HEART_I.map(vec),
      });

    // Pop scale animation
    const popIn = Math.round(frames * 0.3);
    const popOut = Math.round(frames * 0.5);
    const settle = Math.round(frames * 0.7);
    const scale: Keyframe[] = [
      { t: 0, s: [100, 100, 100], e: [130, 130, 100], i: EASE_OUT },
      { t: popIn, s: [130, 130, 100], e: [85, 85, 100], i: EASE_OUT },
      { t: popOut, s: [85, 85, 100], e: [108, 108, 100], i: EASE_OUT },
      { t: settle, s: [108, 108, 100], e: [100, 100, 100], i: EASE_OUT },
      { t: frames, s: [100, 100, 100] },
    ];

    // Outline heart (stroked, fades out as the filled heart pops in)
    const outline = group('heart-outline', [
      heartPath(),
      stroke(colors[0]!, size * 0.02),
      shapeTransform(staticProp([0, 0])),
    ]);

    const outlineLayer = shapeLayer(1, 'heart-outline', [outline], frames, {
      p: staticProp([cx, cy, 0]),
      o: animatedProp([
        { t: 0, s: [100] },
        { t: popIn, s: [100], e: [0], i: EASE_OUT },
        { t: Math.round(popIn + (popOut - popIn) * 0.5), s: [0] },
        { t: frames, s: [0] },
      ]),
    });

    const filled = group('heart-filled', [
      heartPath(),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0])),
    ]);
    const filledLayer = shapeLayer(2, 'heart-filled', [filled], frames, {
      p: staticProp([cx, cy, 0]),
      s: animatedProp(scale),
      o: animatedProp([
        { t: 0, s: [0] },
        { t: popIn, s: [0], e: [100], i: EASE_OUT },
        { t: Math.round(popIn + 2), s: [100] },
        { t: frames, s: [100] },
      ]),
    });

    return composition('heart-like', size, size, fps, frames, [
      outlineLayer,
      filledLayer,
    ]);
  },
};
