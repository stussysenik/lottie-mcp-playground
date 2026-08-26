import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { buildPreviewHtml } from './preview.js';
import { generateAnimation, listPresets, persistArtifact } from './tools.js';
import { validateLottie } from './validate.js';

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

  return server;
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
