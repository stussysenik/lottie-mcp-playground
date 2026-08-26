import {
  LINEAR,
  animatedProp,
  composition,
  ellipse,
  group,
  shapeLayer,
  shapeTransform,
  staticProp,
  stroke,
  trimPath,
} from '../lottie/builders.js';
import type { Keyframe } from '../lottie/types.js';
import type { PresetDefinition } from './types.js';

function spinKeyframes(frames: number): Keyframe[] {
  return [
    {
      t: 0,
      s: [0],
      e: [360],
      i: { x: LINEAR.x, y: LINEAR.y },
      o: { x: LINEAR.x, y: LINEAR.y },
    },
    { t: frames, s: [360] },
  ];
}

export const spinnerPreset: PresetDefinition = {
  id: 'spinner',
  title: 'Arc Spinner',
  summary: 'Classic rotating arc segment (iOS-style activity indicator).',
  colorCount: 1,
  generate: ({ size, frames, fps, colors }) => {
    const radius = size * 0.3;
    const arc = [
      ellipse(0, 0, radius * 2, radius * 2),
      stroke(colors[0]!, size * 0.075),
      trimPath(staticProp(2), staticProp(28)),
      shapeTransform(staticProp([0, 0])),
    ];
    const layer = shapeLayer(1, 'spinner-arc', [group('arc', arc)], frames, {
      p: staticProp([size / 2, size / 2, 0]),
      r: animatedProp(spinKeyframes(frames)),
    });
    return composition('spinner', size, size, fps, frames, [layer]);
  },
};
