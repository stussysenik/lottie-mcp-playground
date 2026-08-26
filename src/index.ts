#!/usr/bin/env node
import { runStdio } from './server.js';

runStdio().catch((error: unknown) => {
  process.stderr.write(`lottie-mcp failed to start: ${String(error)}\n`);
  process.exit(1);
});
