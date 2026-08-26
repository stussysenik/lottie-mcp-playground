import type { PresetDefinition } from './types.js';
import { bouncePreset } from './bounce.js';
import { confettiPreset } from './confetti.js';
import { dotsPreset } from './dots.js';
import { progressPreset } from './progress.js';
import { pulsePreset } from './pulse.js';
import { spinnerPreset } from './spinner.js';
import { isProUnlocked, PRO_FEATURE_NOTE } from '../license.js';
import { successCheckPreset } from './pro/success-check.js';
import { errorShakePreset } from './pro/error-shake.js';
import { notificationBellPreset } from './pro/notification-bell.js';
import { heartLikePreset } from './pro/heart-like.js';
import { downloadArrowPreset } from './pro/download-arrow.js';
import { uploadCloudPreset } from './pro/upload-cloud.js';
import { typingDotsPreset } from './pro/typing-dots.js';
import { skeletonLoaderPreset } from './pro/skeleton-loader.js';
import { celebrationBurstPreset } from './pro/celebration-burst.js';
import { morphShapesPreset } from './pro/morph-shapes.js';
import { hourglassPreset } from './pro/hourglass.js';
import { rippleTouchPreset } from './pro/ripple-touch.js';

const OSS_PRESETS: readonly PresetDefinition[] = [
  spinnerPreset,
  bouncePreset,
  confettiPreset,
  pulsePreset,
  dotsPreset,
  progressPreset,
];

const PRO_PRESETS: readonly PresetDefinition[] = [
  successCheckPreset,
  errorShakePreset,
  notificationBellPreset,
  heartLikePreset,
  downloadArrowPreset,
  uploadCloudPreset,
  typingDotsPreset,
  skeletonLoaderPreset,
  celebrationBurstPreset,
  morphShapesPreset,
  hourglassPreset,
  rippleTouchPreset,
];

function withProGate(preset: PresetDefinition): PresetDefinition {
  const original = preset.generate;
  return {
    ...preset,
    generate: (config) => {
      if (!isProUnlocked()) throw new Error(PRO_FEATURE_NOTE);
      return original(config);
    },
  };
}

export const PRESETS: readonly PresetDefinition[] = [
  ...OSS_PRESETS,
  ...(isProUnlocked() ? PRO_PRESETS : PRO_PRESETS.map(withProGate)),
];

export function findPreset(id: string): PresetDefinition | undefined {
  const id_ = id.toLowerCase().trim();
  return PRESETS.find((p) => p.id === id_);
}

export function isProPreset(id: string): boolean {
  return PRO_PRESETS.some((p) => p.id === id.toLowerCase().trim());
}
