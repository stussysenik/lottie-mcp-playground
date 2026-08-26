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

export const notificationBellPreset: PresetDefinition = {
  id: 'notification-bell',
  title: 'Notification Bell',
  summary:
    'A bell rings with its clapper swinging — draws attention to new notifications.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const cx = size / 2;
    const cy = size * 0.42;
    const bellW = size * 0.3;
    const bellH = size * 0.3;

    // Bell body — ellipse and band in SEPARATE groups: sharing one fill
    // across overlapping opposite-winding paths punches a hole (nonzero rule).
    const body = group('bell-body', [
      ellipse(0, 0, bellW, bellH),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0])),
    ]);
    const band = group('bell-band', [
      rect(0, -bellH * 0.15, bellW * 0.5, bellH * 0.3, 0),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Clapper
    const clapper = group('clapper', [
      rect(0, bellH * 0.38, size * 0.03, size * 0.12, size * 0.015),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Top knob
    const knob = group('knob', [
      ellipse(0, -bellH * 0.48, size * 0.06, size * 0.06),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Ring animation: rotate back and forth
    const ringFrames = Math.round(frames * 0.7);
    const ring = (axis: 'left' | 'right'): Keyframe[] => {
      const dir = axis === 'left' ? -1 : 1;
      return [
        { t: 0, s: [0], e: [dir * 18], i: { x: 0.34, y: 1.56 } },
        {
          t: Math.round(ringFrames * 0.25),
          s: [dir * 18],
          e: [dir * -14],
          i: { x: 0.34, y: 1.56 },
        },
        {
          t: Math.round(ringFrames * 0.5),
          s: [dir * -14],
          e: [dir * 8],
          i: { x: 0.34, y: 1.56 },
        },
        {
          t: Math.round(ringFrames * 0.75),
          s: [dir * 8],
          e: [0],
          i: { x: 0.34, y: 1.56 },
        },
        { t: frames, s: [0] },
      ];
    };

    const layer = shapeLayer(1, 'bell', [band, body, knob, clapper], frames, {
      p: staticProp([cx, cy - bellH * 0.48, 0]),
      r: animatedProp(ring('right')),
      a: staticProp([0, -bellH * 0.48, 0]),
    });
    return composition('notification-bell', size, size, fps, frames, [layer]);
  },
};
