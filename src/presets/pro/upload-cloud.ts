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

const EASE = { x: 0.42, y: 0 };

export const uploadCloudPreset: PresetDefinition = {
  id: 'upload-cloud',
  title: 'Upload Cloud',
  summary: 'An arrow rises into a cloud — the universal "uploading" indicator.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const cx = size / 2;
    const arrowColor = colors[0]!;
    const cloudColor = '#E5E7EB';

    // Arrow pointing up
    const shaftW = size * 0.08;
    const shaftH = size * 0.2;
    const headW = size * 0.2;
    const headH = size * 0.14;

    const arrow = group('arrow', [
      rect(0, -headH * 0.3, shaftW, shaftH, 0),
      rect(0, -shaftH - headH * 0.3, headW, headH, 0),
      fill(arrowColor),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Cloud shape (three ellipses)
    const cloud = group('cloud', [
      ellipse(-size * 0.12, 0, size * 0.3, size * 0.18),
      ellipse(size * 0.12, 0, size * 0.3, size * 0.18),
      ellipse(0, -size * 0.06, size * 0.36, size * 0.22),
      fill(cloudColor),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Arrow slides up into the cloud
    const cloudY = size * 0.35;
    const arrowStart = size * 0.68;
    const arrowEnd = size * 0.36;
    const slideFrames = Math.round(frames * 0.55);
    const arrowY: Keyframe[] = [
      { t: 0, s: [cx, arrowStart, 0], e: [cx, arrowEnd, 0], i: EASE },
      { t: slideFrames, s: [cx, arrowEnd, 0] },
      { t: frames, s: [cx, arrowEnd, 0] },
    ];

    // Opacity fades as arrow enters cloud
    const arrowOpacity: Keyframe[] = [
      { t: 0, s: [100] },
      { t: slideFrames, s: [100], e: [30], i: EASE },
      { t: Math.round(slideFrames + (frames - slideFrames) * 0.5), s: [30] },
      { t: frames, s: [30] },
    ];

    const cloudLayer = shapeLayer(1, 'cloud', [cloud], frames, {
      p: staticProp([cx, cloudY, 0]),
    });
    const arrowLayer = shapeLayer(2, 'arrow', [arrow], frames, {
      p: animatedProp(arrowY),
      o: animatedProp(arrowOpacity),
    });

    return composition('upload-cloud', size, size, fps, frames, [
      cloudLayer,
      arrowLayer,
    ]);
  },
};
