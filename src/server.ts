import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { buildPreviewHtml } from './preview.js';
import { generateAnimation, listPresets, persistArtifact } from './tools.js';
import { validateLottie } from './validate.js';
import {
  nimChat,
  nimEnabled,
  TEXT_MODEL,
  VISION_MODEL,
  type NIMMessage,
} from './nim.js';
import { licenseStatus, PRO_FEATURE_NOTE } from './license.js';
import { isProPreset } from './presets/registry.js';

const presetOptions = {
  size: z
    .number()
    .int()
    .min(32)
    .max(2048)
    .optional()
    .describe('Canvas size in px (square). Default 200.'),
  duration: z
    .number()
    .min(0.4)
    .max(30)
    .optional()
    .describe('Loop duration in seconds. Default 1.2.'),
  fps: z
    .number()
    .int()
    .min(8)
    .max(120)
    .optional()
    .describe('Frames per second. Default 60.'),
  colors: z
    .array(z.string())
    .min(1)
    .max(8)
    .optional()
    .describe("Hex colors like '#6366F1'."),
};

export function createServer(): McpServer {
  const server = new McpServer({ name: 'lottie-mcp', version: '0.1.0' });

  server.registerTool(
    'license_status',
    {
      title: 'Check license status',
      description:
        'Returns the current license tier (oss or pro) and whether Pro presets are unlocked. No license key is revealed.',
      inputSchema: {},
    },
    async () => {
      const status = licenseStatus();
      return {
        content: [{ type: 'text', text: JSON.stringify(status, null, 2) }],
        structuredContent: status as unknown as Record<string, unknown>,
      };
    },
  );

  server.registerTool(
    'list_presets',
    {
      title: 'List animation presets',
      description:
        'List every Lottie animation preset this server can generate (spinner, bounce, confetti, pulse, dots, progress). Call before generate_animation to pick an id.',
      inputSchema: {},
    },
    async () => ({
      content: [{ type: 'text', text: JSON.stringify(listPresets(), null, 2) }],
      structuredContent: { presets: listPresets() },
    }),
  );

  server.registerTool(
    'generate_animation',
    {
      title: 'Generate a Lottie animation',
      description:
        'Generate production-ready Lottie JSON from a preset. Returns the full animation JSON; optionally writes it to output_path. Pair with export_preview to get a playable HTML file.',
      inputSchema: {
        preset: z.string().describe('Preset id from list_presets.'),
        ...presetOptions,
        output_path: z
          .string()
          .optional()
          .describe(
            'Optional absolute or relative path to save the .json file.',
          ),
      },
    },
    async ({ preset, size, duration, fps, colors, output_path }) => {
      // Check pro gating before generating
      if (isProPreset(preset)) {
        const status = licenseStatus();
        if (!status.unlocked) {
          return errorResult(
            `"${preset}" is a Pro preset. ${PRO_FEATURE_NOTE}`,
          );
        }
      }
      const animation = generateAnimation(preset, {
        size,
        duration,
        fps,
        colors,
      });
      const saved = await persistArtifact(
        output_path,
        `${preset}.json`,
        JSON.stringify(animation),
      );
      return {
        content: [{ type: 'text', text: JSON.stringify(animation) }],
        structuredContent: {
          animation,
          savedTo: saved,
          note: 'Feed this JSON to lottie-web / lottie-ios / lottie-android, or call export_preview.',
        },
      };
    },
  );

  server.registerTool(
    'export_preview',
    {
      title: 'Export playable HTML preview',
      description:
        'Write a self-contained HTML file that plays the animation (uses lottie-web from CDN). Provide either `animation` (Lottie JSON you already have) or `preset` (+ options) to generate one.',
      inputSchema: {
        animation: z
          .unknown()
          .optional()
          .describe('Existing Lottie JSON object to preview.'),
        preset: z.string().optional(),
        ...presetOptions,
        output_path: z
          .string()
          .optional()
          .describe('Where to write the .html file. Defaults to a temp path.'),
      },
    },
    async ({ animation, preset, size, duration, fps, colors, output_path }) => {
      if (!animation && !preset) {
        return errorResult(
          'Provide either `animation` (Lottie JSON) or `preset` (id from list_presets).',
        );
      }
      const anim =
        animation ??
        generateAnimation(preset!, { size, duration, fps, colors });
      const html = buildPreviewHtml(
        anim as Parameters<typeof buildPreviewHtml>[0],
      );
      const fallbackName = `${typeof anim === 'object' && anim !== null && 'nm' in anim ? String((anim as { nm: unknown }).nm) : 'preview'}.html`;
      const saved = await persistArtifact(
        output_path ?? undefined,
        fallbackName,
        html,
      );
      return {
        content: [
          {
            type: 'text',
            text: saved
              ? `Preview written to ${saved}`
              : 'Preview generated but not saved',
          },
        ],
        structuredContent: { savedTo: saved, bytes: html.length },
      };
    },
  );

  server.registerTool(
    'validate_lottie',
    {
      title: 'Validate Lottie JSON',
      description:
        'Structurally validate a Lottie JSON object and report errors/warnings plus stats (layers, animated properties, duration).',
      inputSchema: {
        animation: z.unknown().describe('The Lottie JSON object to validate.'),
      },
    },
    async ({ animation }) => {
      const result = validateLottie(animation);
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        structuredContent: result as unknown as Record<string, unknown>,
      };
    },
  );

  const nimNote = nimEnabled()
    ? 'NVIDIA NIM connected.'
    : 'NVIDIA NIM disabled (set NIM_API_KEY to enable suggest_animation and verify_render).';

  server.registerTool(
    'suggest_animation',
    {
      title: 'Suggest animation from description',
      description:
        'Describe what you want in natural language (e.g. "a looping loading spinner in brand purple") and get back a preset id, recommended parameters, and a ready-to-use generate_animation call. Requires NIM_API_KEY.',
      inputSchema: {
        description: z
          .string()
          .describe('Natural-language description of the desired animation.'),
      },
    },
    async ({ description }) => {
      if (!nimEnabled()) {
        return errorResult(
          'suggest_animation needs NIM_API_KEY. Set it, then retry — or call list_presets + generate_animation directly.',
        );
      }
      const presets = listPresets();
      const system =
        'You are an animation-design assistant. Given a user description, choose the best preset from the list and recommend parameters. ' +
        'Respond with STRICT JSON only: {"preset": "<id>", "params": {"size"?: number, "duration"?: number, "fps"?: number, "colors"?: [string]}, "reason": "<one sentence>"}. ' +
        'Available presets: ' +
        presets.map((p) => `${p.id} (${p.title}: ${p.summary})`).join('; ') +
        '.';
      const messages: NIMMessage[] = [
        { role: 'system', content: system },
        { role: 'user', content: description },
      ];
      const { text, error } = await nimChat(messages, {
        model: TEXT_MODEL,
        maxTokens: 256,
        json: true,
      });
      if (error) return errorResult(`suggest_animation failed: ${error}`);

      const suggestion = parseSuggestion(
        text,
        presets.map((p) => p.id),
      );
      if (!suggestion.ok) {
        return errorResult(
          `suggest_animation returned an unusable response (${suggestion.reason}): ${text}`,
        );
      }
      return {
        content: [
          {
            type: 'text',
            text:
              `Preset: ${suggestion.value.preset}. ${suggestion.value.reason}\n` +
              `Next call: generate_animation { preset: "${suggestion.value.preset}"` +
              (Object.keys(suggestion.value.params).length
                ? `, ${JSON.stringify(suggestion.value.params).slice(1, -1)}`
                : '') +
              ' }',
          },
        ],
        structuredContent: {
          ...suggestion.value,
          note: nimNote,
        } as Record<string, unknown>,
      };
    },
  );

  server.registerTool(
    'verify_render',
    {
      title: 'Verify a rendered animation frame',
      description:
        'Upload a screenshot (data URL or local path) of a rendered Lottie frame and get a VLM pass/fail verdict plus notes on whether it matches the intended animation. Requires NIM_API_KEY.',
      inputSchema: {
        image: z
          .string()
          .describe(
            'Image of the rendered frame: a data URL (data:image/...) or a local file path / public URL.',
          ),
        expected: z
          .string()
          .optional()
          .describe(
            'What the animation should look like (e.g. "purple spinner, mid-rotation").',
          ),
      },
    },
    async ({ image, expected }) => {
      if (!nimEnabled()) {
        return errorResult(
          'verify_render needs NIM_API_KEY. Set it, then retry.',
        );
      }
      let imageUrl: string;
      if (image.startsWith('data:') || /^https?:\/\//.test(image)) {
        imageUrl = image;
      } else {
        try {
          const { readFile } = await import('node:fs/promises');
          const { extname } = await import('node:path');
          const buf = await readFile(image);
          const ext = extname(image).slice(1) || 'png';
          imageUrl = `data:image/${ext};base64,${buf.toString('base64')}`;
        } catch (err) {
          return errorResult(
            `Could not read image file: ${err instanceof Error ? err.message : err}`,
          );
        }
      }
      const messages: NIMMessage[] = [
        {
          role: 'system',
          content:
            'You are a visual QA reviewer for Lottie animations. Inspect the rendered frame and judge whether it animates/renders correctly. ' +
            'Respond with STRICT JSON only: {"pass": boolean, "confidence": number 0-1, "notes": "<what you see>", "issues": ["<problem>"|"none"]}.',
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text:
                (expected ? `Expected: ${expected}. ` : '') +
                'Does this frame render the animation correctly? Any glitches, wrong colors, missing elements?',
            },
            { type: 'image_url', image_url: { url: imageUrl } },
          ],
        },
      ];
      const { text, error } = await nimChat(messages, {
        model: VISION_MODEL,
        maxTokens: 300,
        json: true,
      });
      if (error) return errorResult(`verify_render failed: ${error}`);
      return {
        content: [{ type: 'text', text }],
        structuredContent: { raw: text, note: nimNote } as Record<
          string,
          unknown
        >,
      };
    },
  );

  return server;
}

interface Suggestion {
  preset: string;
  params: { size?: number; duration?: number; fps?: number; colors?: string[] };
  reason: string;
}

function parseSuggestion(
  text: string,
  validPresetIds: readonly string[],
): { ok: true; value: Suggestion } | { ok: false; reason: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not strict JSON' };
  }
  if (typeof raw !== 'object' || raw === null)
    return { ok: false, reason: 'response is not an object' };
  const obj = raw as Record<string, unknown>;
  const preset = obj.preset;
  if (typeof preset !== 'string' || !validPresetIds.includes(preset))
    return {
      ok: false,
      reason: `unknown or missing preset id (expected one of: ${validPresetIds.join(', ')})`,
    };
  const params =
    typeof obj.params === 'object' && obj.params !== null
      ? (obj.params as Suggestion['params'])
      : {};
  return {
    ok: true,
    value: {
      preset,
      params,
      reason: typeof obj.reason === 'string' ? obj.reason : '',
    },
  };
}

function errorResult(message: string) {
  return {
    isError: true as const,
    content: [{ type: 'text' as const, text: message }],
  };
}

export async function runStdio(): Promise<void> {
  const server = createServer();
  await server.connect(new StdioServerTransport());
}
