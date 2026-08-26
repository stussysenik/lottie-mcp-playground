import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { LottieComposition } from './lottie/types.js';
import { findPreset, PRESETS } from './presets/registry.js';
import { resolveConfig } from './presets/types.js';
import type { PresetInput } from './presets/types.js';

export interface PresetCatalogEntry {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly suggestedColors: number;
}

export function listPresets(): readonly PresetCatalogEntry[] {
  return PRESETS.map((p) => ({
    id: p.id,
    title: p.title,
    summary: p.summary,
    suggestedColors: p.colorCount,
  }));
}

export class PresetNotFoundError extends Error {
  constructor(id: string) {
    super(
      `Unknown preset "${id}". Available: ${PRESETS.map((p) => p.id).join(', ')}`,
    );
    this.name = 'PresetNotFoundError';
  }
}

export function generateAnimation(
  presetId: string,
  input: PresetInput,
): LottieComposition {
  const preset = findPreset(presetId);
  if (!preset) throw new PresetNotFoundError(presetId);
  return preset.generate(resolveConfig(input));
}

export async function persistArtifact(
  outputPath: string | undefined,
  defaultName: string,
  contents: string,
): Promise<string | null> {
  if (!outputPath) return null;
  const target = resolve(outputPath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents, 'utf8');
  return target;
}
