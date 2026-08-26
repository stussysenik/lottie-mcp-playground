#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHILD = new URL('../dist/index.js', import.meta.url).pathname;
let nextId = 1;
const pending = new Map();
let buffer = '';

const child = spawn(process.execPath, [CHILD], {
  stdio: ['pipe', 'pipe', 'inherit'],
});
child.stdout.on('data', (chunk) => {
  buffer += chunk.toString();
  let idx;
  while ((idx = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  }
});

function rpc(method, params) {
  const id = nextId++;
  return new Promise((resolvePromise, rejectPromise) => {
    const timer = setTimeout(
      () => rejectPromise(new Error(`timeout on ${method}`)),
      15000,
    );
    pending.set(id, (msg) => {
      clearTimeout(timer);
      resolvePromise(msg);
    });
    child.stdin.write(
      JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n',
    );
  });
}

function assert(condition, label) {
  if (!condition) throw new Error(`FAIL: ${label}`);
  console.log(`ok - ${label}`);
}

const init = await rpc('initialize', {
  protocolVersion: '2024-11-05',
  capabilities: {},
  clientInfo: { name: 'smoke', version: '0' },
});
assert(init.result?.serverInfo?.name === 'lottie-mcp', 'initialize handshake');
child.stdin.write(
  JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) +
    '\n',
);

const listed = await rpc('tools/list', {});
const toolNames = listed.result.tools.map((t) => t.name);
for (const expected of [
  'license_status',
  'list_presets',
  'generate_animation',
  'export_preview',
  'validate_lottie',
]) {
  assert(toolNames.includes(expected), `tool registered: ${expected}`);
}

const catalog = await rpc('tools/call', {
  name: 'list_presets',
  arguments: {},
});
const presetIds = catalog.result.structuredContent.presets.map((p) => p.id);
assert(presetIds.length === 18, `18 presets exposed (${presetIds.join(', ')})`);

// Test OSS presets generate without license
const ossPresets = [
  'spinner',
  'bounce',
  'confetti',
  'pulse',
  'dots',
  'progress',
];
for (const preset of ossPresets) {
  const res = await rpc('tools/call', {
    name: 'generate_animation',
    arguments: { preset, colors: ['#FF0000', '#00FF00'] },
  });
  const anim = res.result.structuredContent.animation;
  assert(
    typeof anim.w === 'number' && anim.layers.length > 0,
    `${preset}: generates valid composition`,
  );
}

const spinner = await rpc('tools/call', {
  name: 'generate_animation',
  arguments: { preset: 'spinner', size: 128 },
});
const animation = spinner.result.structuredContent.animation;
assert(animation.w === 128, 'size option honored');

const validated = await rpc('tools/call', {
  name: 'validate_lottie',
  arguments: { animation },
});
assert(
  validated.result.structuredContent.valid === true,
  'spinner passes validate_lottie',
);

const bad = await rpc('tools/call', {
  name: 'validate_lottie',
  arguments: { animation: { w: 10 } },
});
assert(
  bad.result.structuredContent.valid === false,
  'garbage input rejected by validator',
);

const dir = await mkdtemp(join(tmpdir(), 'lottie-mcp-smoke-'));
const previewPath = join(dir, 'preview.html');
await rpc('tools/call', {
  name: 'export_preview',
  arguments: { preset: 'confetti', output_path: previewPath },
});
const html = await readFile(previewPath, 'utf8');
assert(
  html.includes('lottie.loadAnimation') && html.includes('"v"'),
  'preview HTML written and embeds animation',
);

// Pro presets should be listed but throw without license
const proPresets = [
  'success-check',
  'error-shake',
  'notification-bell',
  'heart-like',
  'download-arrow',
  'upload-cloud',
  'typing-dots',
  'skeleton-loader',
  'celebration-burst',
  'morph-shapes',
  'hourglass',
  'ripple-touch',
];
for (const preset of proPresets) {
  const res = await rpc('tools/call', {
    name: 'generate_animation',
    arguments: { preset, colors: ['#FF0000'] },
  });
  assert(res.result.isError === true, `${preset}: blocked without license`);
}

child.kill();
console.log('\nALL SMOKE TESTS PASSED');
process.exit(0);
