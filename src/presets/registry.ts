import type { PresetDefinition } from "./types.js";
import { bouncePreset } from "./bounce.js";
import { confettiPreset } from "./confetti.js";
import { dotsPreset } from "./dots.js";
import { progressPreset } from "./progress.js";
import { pulsePreset } from "./pulse.js";
import { spinnerPreset } from "./spinner.js";

export const PRESETS: readonly PresetDefinition[] = [
  spinnerPreset,
  bouncePreset,
  confettiPreset,
  pulsePreset,
  dotsPreset,
  progressPreset,
];

export function findPreset(id: string): PresetDefinition | undefined {
  const id_ = id.toLowerCase().trim();
  return PRESETS.find((p) => p.id === id_);
}
