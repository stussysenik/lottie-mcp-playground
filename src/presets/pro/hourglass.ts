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
const FRAME_COLOR = '#374151';

export const hourglassPreset: PresetDefinition = {
  id: 'hourglass',
  title: 'Hourglass',
  summary:
    'Sand falls from top to bottom bulb — a classic "time passing" indicator.',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const cx = size / 2;
    const cy = size / 2;
    const hgW = size * 0.28;
    const hgH = size * 0.4;
    const sandColor = colors[0]!;

    // Hourglass frame (two triangles approximated with rotated rects)
    const frame = group('frame', [
      rect(cx, cy - hgH * 0.28, hgW * 0.9, hgW * 0.12, 0),
      rect(cx, cy + hgH * 0.28, hgW * 0.9, hgW * 0.12, 0),
      rect(cx - hgW * 0.4, cy, hgW * 0.08, hgH * 0.56, 0),
      rect(cx + hgW * 0.4, cy, hgW * 0.08, hgH * 0.56, 0),
      fill(FRAME_COLOR),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Top sand (shrinks) — drawn at local origin so the layer transform
    // scales it in place (anchor [0,0] = shape center)
    const topSand = group('top-sand', [
      rect(0, 0, hgW * 0.6, hgH * 0.2, 0),
      fill(sandColor),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Bottom sand (grows) — full-height rect revealed by scale-Y
    const bottomSand = group('bottom-sand', [
      rect(0, 0, hgW * 0.6, hgH * 0.2, 0),
      fill(sandColor),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Stream (thin line in the middle)
    const stream = group('stream', [
      rect(cx, cy, hgW * 0.04, hgH * 0.12, 0),
      fill(sandColor),
      shapeTransform(staticProp([0, 0])),
    ]);

    // Top sand scale Y shrinks
    const topScale: Keyframe[] = [
      { t: 0, s: [100, 100, 100], e: [100, 0, 100], i: EASE },
      { t: Math.round(frames * 0.85), s: [100, 0, 100] },
      { t: frames, s: [100, 0, 100] },
    ];

    // Bottom sand scale Y grows
    const bottomScale: Keyframe[] = [
      { t: 0, s: [100, 0, 100], e: [100, 100, 100], i: EASE },
      { t: Math.round(frames * 0.85), s: [100, 100, 100] },
      { t: frames, s: [100, 100, 100] },
    ];

    // Stream opacity
    const streamOpacity: Keyframe[] = [
      { t: 0, s: [100] },
      { t: Math.round(frames * 0.85), s: [100], e: [0], i: EASE },
      { t: frames, s: [0] },
    ];

    const frameLayer = shapeLayer(1, 'frame', [frame], frames);
    const topLayer = shapeLayer(2, 'top-sand', [topSand], frames, {
      p: staticProp([cx, cy - hgH * 0.18, 0]),
      s: animatedProp(topScale),
    });
    const bottomLayer = shapeLayer(3, 'bottom-sand', [bottomSand], frames, {
      p: staticProp([cx, cy + hgH * 0.2, 0]),
      s: animatedProp(bottomScale),
    });
    const streamLayer = shapeLayer(4, 'stream', [stream], frames, {
      p: staticProp([cx, cy, 0]),
      o: animatedProp(streamOpacity),
    });

    return composition('hourglass', size, size, fps, frames, [
      frameLayer,
      topLayer,
      bottomLayer,
      streamLayer,
    ]);
  },
};
