#!/usr/bin/env node
import { createServer, runStdio } from './server.js';
export { createServer, runStdio };
export { isProUnlocked, licenseStatus, generateLicenseKey } from './license.js';

// Only run CLI when invoked directly (not when imported)
if (import.meta.url === `file://${process.argv[1]}`) {
  runStdio().catch((error: unknown) => {
    process.stderr.write(`lottie-mcp failed to start: ${String(error)}\n`);
    process.exit(1);
  });
}
