# lottie-mcp-playground

Lottie JSON from six verified presets, generated and previewed by an MCP server.

**Reviewed 2026-11-27** · 2026-08-26 → 2026-11-16 · 13 commits

- **What it is** — MCP server exposing generation, validation, preview and preset suggestion to coding agents
- **Focus** — Hand-written Lottie files that break on easing, scale vectors or looping
- **Learning outcome** — Describe an animation in chat and get a playable `.json` plus a standalone HTML preview
- **Innovation** — Presets are render-verified against lottie-web 5.12.2, so one file works across lottie-web, -ios and -android
- **Build** — 82 days, 13 commits

## Screenshots / evidence

![QA gallery of generated presets](.qa-shots/gallery.png)
Committed QA gallery frame from the repo's `.qa-shots/` set

## Run

```bash
npx lottie-mcp
export NIM_API_KEY=nvapi-...
export LOTTIE_MCP_LICENSE=lmp_your_key_here
```

## Details

`validate_lottie` reports errors, warnings and stats; `verify_render` runs VLM visual QA. The four core tools work without a NIM key.
