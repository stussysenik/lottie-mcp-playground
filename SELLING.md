# How to start charging for lottie-mcp

## Step 1: Create Lemon Squeezy store

1. Sign up at [lemonsqueezy.com](https://lemonsqueezy.com) (free, acts as merchant of record)
2. Create a product: "lottie-mcp Pro"
3. Set price: $29 one-time
4. Upload the `pro-pack/` ZIP as the digital download
5. Enable "License Keys" in product settings → set to auto-generate

## Step 2: Configure license key format

Lemon Squeezy generates keys like `lk_xxxx`. You need to map them to the `lmp_` format your server validates.

**Option A**: Use the Lemon Squeezy API to validate keys server-side (more secure, requires API call)
**Option B**: Pre-generate `lmp_` keys and upload them as the license key list in Lemon Squeezy

For Option B:

```bash
node -e "import { generateLicenseKey } from './dist/license.js'; for (let i=0;i<100;i++) console.log(generateLicenseKey())" > keys.txt
```

Upload `keys.txt` to Lemon Squeezy's license key management.

## Step 3: Wire up the purchase link

Update the landing page CTA URL with your actual Lemon Squeezy checkout URL.

## Step 4: Deploy

1. Push to main → GitHub Actions deploys the landing page
2. Create a GitHub release → npm publish workflow fires
3. Share on social / product hunt

## Step 5: Deliver the pro pack

When someone buys:

- They get the ZIP download immediately
- They receive a license key via email
- They set `LOTTIE_MCP_LICENSE=lmp_...` in their MCP config
- All 12 pro presets unlock instantly

## Revenue projection

At $29 one-time:

- 10 sales/day = $290/day = $8,700/month
- 50 sales/day = $1,450/day = $43,500/month

No per-call costs — the server runs locally on the user's machine.
