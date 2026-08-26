import type { LottieComposition } from "./lottie/types.js";

const TEMPLATE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>__TITLE__</title>
<style>
  html,body{margin:0;height:100%;display:grid;place-items:center;background:#0b0d12;font-family:ui-sans-serif,system-ui,sans-serif}
  #stage{background:#ffffff;border-radius:24px;padding:24px;box-shadow:0 24px 80px rgba(0,0,0,.45)}
  p{position:fixed;bottom:12px;left:0;right:0;text-align:center;color:#64748b;font-size:12px;margin:0}
</style>
</head>
<body>
<div id="stage"></div>
<p>lottie-mcp preview</p>
<script src="https://cdn.jsdelivr.net/npm/lottie-web@5.12.2/build/player/lottie.min.js"></script>
<script>
  lottie.loadAnimation({
    container: document.getElementById('stage'),
    renderer: 'svg',
    loop: true,
    autoplay: true,
    animationData: __ANIMATION__,
  });
</script>
</body>
</html>
`;

export function buildPreviewHtml(animation: LottieComposition): string {
  const json = JSON.stringify(normalizeForEmbedding(animation));
  return TEMPLATE.replace("__TITLE__", escapeHtml(animation.nm)).replace(
    "__ANIMATION__",
    json,
  );
}

function normalizeForEmbedding(animation: LottieComposition): unknown {
  return JSON.parse(JSON.stringify(animation)) as unknown;
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => {
    switch (c) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}
