import type { LottieComposition } from '../lottie/types.js';

export interface PresetInput {
  readonly size?: number | undefined;
  readonly duration?: number | undefined;
  readonly fps?: number | undefined;
  readonly colors?: readonly string[] | undefined;
}

export interface ResolvedConfig {
  readonly size: number;
  readonly fps: number;
  readonly frames: number;
  readonly colors: readonly string[];
}

export interface PresetDefinition {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly colorCount: number;
  readonly generate: (config: ResolvedConfig) => LottieComposition;
}

export const DEFAULT_PALETTE: readonly string[] = [
  '#6366F1',
  '#22D3EE',
  '#F59E0B',
  '#EC4899',
  '#34D399',
];

export function resolveConfig(
  input: PresetInput,
  minDuration = 0.4,
): ResolvedConfig {
  const size = clamp(input.size ?? 200, 32, 2048);
  const fps = clamp(Math.round(input.fps ?? 60), 8, 120);
  const duration = clamp(input.duration ?? 1.2, minDuration, 30);
  return {
    size,
    fps,
    frames: Math.max(2, Math.round(duration * fps)),
    colors:
      input.colors && input.colors.length > 0 ? input.colors : DEFAULT_PALETTE,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
