# lottie-mcp

A Model Context Protocol server that lets AI agents **generate, validate, and preview production-ready Lottie animations** from a curated preset library. Describe what you want, get back a `.json` that drops straight into [lottie-web](https://github.com/airbnb/lottie-web), [lottie-ios](https://github.com/airbnb/lottie-ios), or [lottie-android](https://github.com/airbnb/lottie-android).

```bash
npx lottie-mcp
```

## Why

Most agents that try to hand-write Lottie JSON produce broken files — wrong keyframe easing, missing scale vectors, layers that don't loop. `lottie-mcp` ships presets that are **rendering-verified** against lottie-web 5.12.2, so the output just works.

## Tools

| Tool                 | What it does                                                                         |
| -------------------- | ------------------------------------------------------------------------------------ |
| `list_presets`       | List every available animation preset.                                               |
| `generate_animation` | Generate Lottie JSON from a preset (+ size, duration, fps, colors).                  |
| `export_preview`     | Write a self-contained, playable `.html` preview (lottie-web via CDN).               |
| `validate_lottie`    | Structurally validate any Lottie JSON; report errors, warnings, stats.               |
| `suggest_animation`  | **NIM-powered** — describe what you want in natural language, get a preset + params. |
| `verify_render`      | **NIM-powered** — VLM visual QA of a rendered frame (pass/fail + notes).             |

## Quick start

### Claude Code / Cursor / Windsurf

Add to your MCP config:

```json
{
  "mcpServers": {
    "lottie-mcp": {
      "command": "npx",
      "args": ["lottie-mcp"]
    }
  }
}
```

Then ask:

> "Generate a 200px indigo loading spinner and preview it"

The agent calls `generate_animation` → `export_preview`, and you get a playable file back.

### NVIDIA NIM (optional, for AI tier)

Set an API key to unlock the two intelligence tools:

```bash
export NIM_API_KEY=nvapi-...
```

- `suggest_animation` maps natural language → preset + params via `nvidia/nemotron-3-nano-30b-a3b`.
- `verify_render` does VLM visual QA via `nvidia/nemotron-nano-12b-v2-vl`.

Get a key at [build.nvidia.com](https://build.nvidia.com). Without it, the four core tools still work — the NIM tools return a helpful error pointing you to set the key.

## Presets

| Preset     | Look                                |
| ---------- | ----------------------------------- |
| `spinner`  | Rotating arc loader                 |
| `bounce`   | Bouncing ball with squash & stretch |
| `confetti` | Bursting confetti particles         |
| `pulse`    | Radar-style expanding rings         |
| `dots`     | Wave of jumping dots                |
| `progress` | Indeterminate progress bar          |

Each preset accepts `size` (32–2048), `duration` (0.4–30s), `fps` (8–120), and `colors` (1–8 hex values).

## Programmatic use

```ts
import { createServer } from 'lottie-mcp/server';

const server = createServer();
// drive it with any MCP transport
```

## Pro Presets ($29 one-time)

Unlock 12 premium animation presets — success-check, error-shake, notification-bell, heart-like, download-arrow, upload-cloud, typing-dots, skeleton-loader, celebration-burst, morph-shapes, hourglass, ripple-touch.

1. Purchase at [lottie.lemonsqueezy.com](https://lottie.lemonsqueezy.com)
2. You'll receive a license key (`lmp_...`) via email
3. Set it in your environment:

```bash
export LOTTIE_MCP_LICENSE=lmp_your_key_here
```

Or add to your MCP config:

```json
{
  "mcpServers": {
    "lottie-mcp": {
      "command": "npx",
      "args": ["lottie-mcp"],
      "env": {
        "LOTTIE_MCP_LICENSE": "lmp_your_key_here"
      }
    }
  }
}
```

Verify with the `license_status` tool.

## Monetization

- **Open source** core (this repo) — free forever, MIT licensed.
- **Pro presets pack** — $29 one-time, lifetime access, 12 premium presets.
- **NIM Cloud API** — hosted `suggest_animation` / `verify_render` with usage-based pricing via NVIDIA NIM ($0.01/call).

## License

MIT
