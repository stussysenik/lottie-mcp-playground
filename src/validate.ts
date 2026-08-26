export interface ValidationIssue {
  readonly severity: 'error' | 'warning';
  readonly path: string;
  readonly message: string;
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly stats: {
    readonly layers: number;
    readonly animatedProps: number;
    readonly durationSec: number | null;
  };
}

export function validateLottie(input: unknown): ValidationResult {
  const issues: ValidationIssue[] = [];
  let animatedProps = 0;

  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return {
      valid: false,
      issues: [
        {
          severity: 'error',
          path: '$',
          message: 'Animation must be a JSON object',
        },
      ],
      stats: { layers: 0, animatedProps: 0, durationSec: null },
    };
  }

  const anim = input as Record<string, unknown>;
  requireNumber(anim, 'fr', issues);
  requireNumber(anim, 'ip', issues);
  requireNumber(anim, 'op', issues);
  requireNumber(anim, 'w', issues);
  requireNumber(anim, 'h', issues);

  const fr = anim.fr;
  const ip = anim.ip;
  const op = anim.op;
  if (
    typeof fr === 'number' &&
    typeof ip === 'number' &&
    typeof op === 'number'
  ) {
    if (fr <= 0)
      issues.push({
        severity: 'error',
        path: '$.fr',
        message: 'Frame rate must be > 0',
      });
    if (op <= ip) {
      issues.push({
        severity: 'error',
        path: '$.op',
        message: `op (${op}) must be greater than ip (${ip})`,
      });
    }
    if (op - ip > 60 * 60 * 10) {
      issues.push({
        severity: 'warning',
        path: '$.op',
        message: 'Animation is unusually long (>10 min)',
      });
    }
  }

  const layers = Array.isArray(anim.layers) ? anim.layers : undefined;
  if (!layers || layers.length === 0) {
    issues.push({
      severity: 'error',
      path: '$.layers',
      message: 'At least one layer is required',
    });
  } else {
    layers.forEach((layer, i) => inspectLayer(layer, `$.layers[${i}]`, issues));
  }

  animatedProps += countAnimatedProps(anim.layers);

  const duration =
    typeof fr === 'number' &&
    typeof ip === 'number' &&
    typeof op === 'number' &&
    fr > 0
      ? (op - ip) / fr
      : null;

  return {
    valid: !issues.some((i) => i.severity === 'error'),
    issues,
    stats: {
      layers: layers?.length ?? 0,
      animatedProps,
      durationSec: duration,
    },
  };
}

function requireNumber(
  obj: Record<string, unknown>,
  key: string,
  issues: ValidationIssue[],
): void {
  if (typeof obj[key] !== 'number') {
    issues.push({
      severity: 'error',
      path: `$.${key}`,
      message: `Missing or non-numeric "${key}"`,
    });
  }
}

function inspectLayer(
  layer: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (typeof layer !== 'object' || layer === null) {
    issues.push({
      severity: 'error',
      path,
      message: 'Layer must be an object',
    });
    return;
  }
  const l = layer as Record<string, unknown>;
  if (typeof l.ty !== 'number') {
    issues.push({
      severity: 'error',
      path: `${path}.ty`,
      message: 'Layer missing numeric type (ty)',
    });
  }
  if (typeof l.ks !== 'object' || l.ks === null) {
    issues.push({
      severity: 'error',
      path: `${path}.ks`,
      message: 'Layer missing transform (ks)',
    });
  }
  if (!Array.isArray(l.shapes)) {
    issues.push({
      severity: 'warning',
      path: `${path}.shapes`,
      message: 'Layer has no shapes array',
    });
  }
}

function countAnimatedProps(node: unknown): number {
  let count = 0;
  const walk = (n: unknown): void => {
    if (Array.isArray(n)) {
      n.forEach(walk);
      return;
    }
    if (typeof n !== 'object' || n === null) return;
    const obj = n as Record<string, unknown>;
    if (obj.a === 1 && Array.isArray(obj.k)) count++;
    Object.values(obj).forEach(walk);
  };
  walk(node);
  return count;
}
