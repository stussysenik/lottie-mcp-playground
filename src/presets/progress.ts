import {
  animatedProp,
  composition,
  fill,
  group,
  rect,
  shapeLayer,
  shapeTransform,
  staticProp,
} from '../lottie/builders.js';
import type { Keyframe } from '../lottie/types.js';
import type { PresetDefinition } from './types.js';

const TRACK_COLOR = '#E5E7EB';

export const progressPreset: PresetDefinition = {
  id: 'progress',
  title: 'Indeterminate Progress',
  summary:
    'Sliding shimmer bar inside a track (indeterminate loading), seamless loop.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const w = size * 0.72;
    const h = size * 0.07;
    const cx = size / 2;
    const cy = size / 2;
    const track = group('track', [
      rect(cx, cy, w, h, h / 2),
      fill(TRACK_COLOR),
      shapeTransform(staticProp([0, 0])),
    ]);
    const trackLayer = shapeLayer(1, 'track', [track], frames);

    const barW = w * 0.34;
    const travel = w / 2 - barW / 2 - h / 4;
    const bar = group('bar', [
      rect(0, 0, barW, h * 0.62, (h * 0.62) / 2),
      fill(colors[0]!),
      shapeTransform(staticProp([0, 0]), {
        p: animatedProp(slideKeyframes(cx, cy, travel, frames)),
        s: animatedProp(widthPulse(frames)),
      }),
    ]);
    const barLayer = shapeLayer(2, 'bar', [bar], frames);

    return composition('indeterminate-progress', size, size, fps, frames, [
      barLayer,
      trackLayer,
    ]);
  },
};

function slideKeyframes(
  cx: number,
  cy: number,
  travel: number,
  frames: number,
): Keyframe[] {
  const half = Math.round(frames / 2);
  return [
    { t: 0, s: [cx - travel, cy] },
    { t: half, s: [cx + travel, cy] },
    { t: Math.ceil(frames), s: [cx - travel, cy] },
  ];
}

function widthPulse(frames: number): Keyframe[] {
  const even = { x: 0.5, y: 0.5 };
  const half = Math.round(frames / 2);
  return [
    { t: 0, s: [78, 100, 100], e: [112, 100, 100], i: even, o: even },
    { t: half, s: [112, 100, 100], e: [78, 100, 100], i: even, o: even },
    { t: Math.ceil(frames), s: [78, 100, 100] },
  ];
}
