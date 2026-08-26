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

export const downloadArrowPreset: PresetDefinition = {
  id: 'download-arrow',
  title: 'Download Arrow',
  summary:
    'An arrow slides down into a tray — indicates a download in progress or complete.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const cx = size / 2;
    const arrowColor = colors[0]!;
    const trayColor = '#E5E7EB';

    // Arrow: a rect (shaft) + rect (head, rotated)
    const shaftW = size * 0.08;
    const shaftH = size * 0.22;
    const headW = size * 0.2;
    const headH = size * 0.14;

    const arrow = group('arrow', [
      rect(0, -shaftH / 2 - headH * 0.3, shaftW, shaftH, 0),
      rect(0, shaftH / 2 - headH * 0.1, headW, headH, 0),
      fill(arrowColor),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Tray at the bottom
    const tray = group('tray', [
      rect(cx, size * 0.78, size * 0.4, size * 0.04, size * 0.02),
      rect(cx, size * 0.72, size * 0.04, size * 0.12, size * 0.02),
      rect(
        cx + size * 0.18,
        size * 0.72,
        size * 0.04,
        size * 0.12,
        size * 0.02,
      ),
      fill(trayColor),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Arrow slides down
    const slideStart = size * 0.18;
    const slideEnd = size * 0.52;
    const slideFrames = Math.round(frames * 0.6);
    const arrowY: Keyframe[] = [
      { t: 0, s: [cx, slideStart, 0], e: [cx, slideEnd, 0], i: EASE },
      { t: slideFrames, s: [cx, slideEnd, 0] },
      { t: frames, s: [cx, slideEnd, 0] },
    ];

    const arrowLayer = shapeLayer(1, 'arrow', [arrow], frames, {
      p: animatedProp(arrowY),
    });
    const trayLayer = shapeLayer(2, 'tray', [tray], frames);

    return composition('download-arrow', size, size, fps, frames, [
      trayLayer,
      arrowLayer,
    ]);
  },
};
