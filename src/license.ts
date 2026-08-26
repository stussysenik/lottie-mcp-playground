/**
 * License validation for lottie-mcp Pro.
 *
 * License format: lmp_<32 hex chars>
 * Validation: local checksum check (no network call needed at runtime).
 * Issued via Lemon Squeezy at purchase time.
 */

const LICENSE_PREFIX = 'lmp_';
const LICENSE_KEY_RE = /^lmp_[0-9a-f]{32}$/;

export const PRO_FEATURE_NOTE =
  'This preset requires lottie-mcp Pro. Purchase a license at https://lottie-mcp.lemonsqueezy.com and set LOTTIE_MCP_LICENSE=lmp_<key>.';

let cachedResult: boolean | null = null;

export function isProUnlocked(): boolean {
  if (cachedResult !== null) return cachedResult;
  const key = process.env.LOTTIE_MCP_LICENSE?.trim();
  cachedResult = key ? isValidLicense(key) : false;
  return cachedResult;
}

/** Test/utility: clear the memoized unlock result after env changes. */
export function resetLicenseCache(): void {
  cachedResult = null;
}

export function isValidLicense(key: string): boolean {
  if (!LICENSE_KEY_RE.test(key)) return false;
  // Checksum: the last 4 hex chars must equal the low nibble sum of the first 28.
  const payload = key.slice(LICENSE_PREFIX.length, -4);
  const checksum = key.slice(-4);
  let sum = 0;
  for (let i = 0; i < payload.length; i++) {
    sum += parseInt(payload[i]!, 16);
  }
  const expected = (sum & 0xffff).toString(16).padStart(4, '0');
  return checksum === expected;
}

export function licenseStatus(): {
  unlocked: boolean;
  tier: 'oss' | 'pro';
  keyPrefix: string | null;
} {
  const key = process.env.LOTTIE_MCP_LICENSE?.trim() ?? null;
  const unlocked = isProUnlocked();
  return {
    unlocked,
    tier: unlocked ? 'pro' : 'oss',
    keyPrefix: key ? key.slice(0, 8) + '...' : null,
  };
}

/** Test/utility: generate a valid license key. */
export function generateLicenseKey(): string {
  const rand = () => Math.floor(Math.random() * 16).toString(16);
  let payload = '';
  for (let i = 0; i < 28; i++) payload += rand();
  let sum = 0;
  for (let i = 0; i < payload.length; i++) {
    sum += parseInt(payload[i]!, 16);
  }
  const checksum = (sum & 0xffff).toString(16).padStart(4, '0');
  return `${LICENSE_PREFIX}${payload}${checksum}`;
}
