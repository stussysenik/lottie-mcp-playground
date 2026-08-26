/**
 * NVIDIA NIM client (OpenAI-compatible, fetch-based).
 * Gracefully disabled when NIM_API_KEY is absent or invalid.
 */

const NIM_BASE = 'https://integrate.api.nvidia.com/v1';
export const TEXT_MODEL = 'nvidia/nemotron-3-nano-30b-a3b';
export const VISION_MODEL = 'nvidia/nemotron-nano-12b-v2-vl';

function apiKey(): string | null {
  return process.env.NIM_API_KEY ?? process.env.NVIDIA_API_CREDENTIALS ?? null;
}

export function nimEnabled(): boolean {
  return apiKey() !== null;
}

export interface NIMMessage {
  role: 'user' | 'system' | 'assistant';
  content: string | NIMContentPart[];
}

export type NIMContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export async function nimChat(
  messages: NIMMessage[],
  options: { model?: string; maxTokens?: number; json?: boolean } = {},
): Promise<{ text: string; model: string; error?: string }> {
  const key = apiKey();
  if (!key) return { text: '', model: '', error: 'NIM_API_KEY not set' };

  const model = options.model ?? TEXT_MODEL;
  try {
    const res = await fetch(`${NIM_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: options.maxTokens ?? 512,
        ...(options.json ? { response_format: { type: 'json_object' } } : {}),
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      return {
        text: '',
        model,
        error: `NIM ${res.status}: ${detail.slice(0, 200)}`,
      };
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      model?: string;
    };
    const text = data.choices?.[0]?.message?.content ?? '';
    return { text, model: data.model ?? model };
  } catch (err) {
    return {
      text: '',
      model,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export function imageDataUrlToPart(dataUrl: string): NIMContentPart {
  return { type: 'image_url', image_url: { url: dataUrl } };
}
