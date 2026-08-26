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

const SHIMMER_COLOR = '#E5E7EB';
const HIGHLIGHT_COLOR = '#F3F4F6';

export const skeletonLoaderPreset: PresetDefinition = {
  id: 'skeleton-loader',
  title: 'Skeleton Loader',
  summary:
    'Shimmering placeholder blocks that pulse — the modern loading skeleton pattern.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors: _colors }) => {
    void _colors;
    const cx = size / 2;
    const blockW = size * 0.6;
    const blockH = size * 0.08;
    const gap = size * 0.04;
    const totalH = blockH * 3 + gap * 2;
    const startY = size / 2 - totalH / 2 + blockH / 2;

    const blocks: ReturnType<typeof group>[] = [];
    for (let i = 0; i < 3; i++) {
      const w = i === 2 ? blockW * 0.6 : blockW;
      const y = startY + i * (blockH + gap);
      blocks.push(
        group(`block-${i}`, [
          rect(cx, y, w, blockH, blockH / 2),
          fill(SHIMMER_COLOR),
          shapeTransform(staticProp([0, 0])),
        ]),
      );
    }

    // Shimmer highlight that sweeps across
    const sweepWidth = size * 0.3;
    const shimmer = group('shimmer', [
      rect(0, 0, sweepWidth, size * 0.8, 0),
      fill(HIGHLIGHT_COLOR),
      shapeTransform(staticProp([0, 0])),
    ]);

    const shimmerX: Keyframe[] = [
      { t: 0, s: [-sweepWidth, size / 2, 0], e: [size, size / 2, 0] },
      { t: frames, s: [size, size / 2, 0] },
    ];

    const shimmerLayer = shapeLayer(1, 'shimmer', [shimmer], frames, {
      p: animatedProp(shimmerX),
      o: animatedProp([
        { t: 0, s: [0], e: [60] },
        { t: Math.round(frames * 0.5), s: [60], e: [0] },
        { t: frames, s: [0] },
      ]),
    });

    const blockLayer = shapeLayer(2, 'blocks', blocks, frames);

    return composition('skeleton-loader', size, size, fps, frames, [
      blockLayer,
      shimmerLayer,
    ]);
  },
};
