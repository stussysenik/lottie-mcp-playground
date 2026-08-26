import type {
  Animatable,
  EllipseShape,
  FillShape,
  GroupShape,
  Keyframe,
  LottieComposition,
  PathShape,
  PropValue,
  RectShape,
  Rgba,
  ShapeLayer,
  ShapeNode,
  ShapeTransform,
  StrokeShape,
  TrimPathShape,
} from './types.js';

export const EASE_IN_OUT = { x: 0.58, y: 0 } as const;
export const EASE_OUT_IN = { x: 0.42, y: 1 } as const;
export const LINEAR = { x: 0.167, y: 0.167 } as const;

export function hexToRgba(hex: string): Rgba {
  const h = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`Invalid hex color: ${hex}`);
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
  };
}

export function toLottieColor(hex: string, alpha = 1): number[] {
  const c = hexToRgba(hex);
  return [c.r, c.g, c.b, alpha];
}

export function staticProp(value: PropValue): Animatable {
  return { a: 0, k: value };
}

export function animatedProp(keyframes: readonly Keyframe[]): Animatable {
  if (keyframes.length === 0)
    throw new Error('animatedProp requires >=1 keyframe');
  return { a: 1, k: normalizeKeyframes(keyframes) };
}

// lottie-web requires, on every segment-start keyframe: an `e` end value,
// array-form easing (or `h:1` for holds). A keyframe missing easing collapses
// the whole property to a -999999 sentinel at render time. Easing arrays are
// padded to the value's dimension count so multi-component props interpolate.
function normalizeKeyframes(keyframes: readonly Keyframe[]): Keyframe[] {
  return keyframes.map((kf, index) => {
    const next = keyframes[index + 1];
    if (next === undefined) return kf;
    const dims = Array.isArray(kf.s) ? kf.s.length : 1;
    const end = kf.e ?? next.s;
    if (kf.i !== undefined || kf.o !== undefined) {
      return {
        ...kf,
        e: end,
        i: kf.i ? asArrayEasing(kf.i, dims) : linearEasing(dims),
        o: kf.o ? asArrayEasing(kf.o, dims) : linearEasing(dims),
      };
    }
    if (arraysEqual(kf.s, next.s)) {
      return { ...kf, e: end, h: 1 };
    }
    return { ...kf, e: end, i: linearEasing(dims), o: linearEasing(dims) };
  });
}

const LINEAR_VALUE = 0.167;

function linearEasing(dims: number): {
  x: number[];
  y: number[];
} {
  return {
    x: Array.from({ length: dims }, () => LINEAR_VALUE),
    y: Array.from({ length: dims }, () => LINEAR_VALUE),
  };
}

function arraysEqual(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function asArrayEasing(
  easing: { readonly x: number | number[]; readonly y: number | number[] },
  dims: number,
): { readonly x: number[]; readonly y: number[] } {
  return {
    x: padToDims(easing.x, dims),
    y: padToDims(easing.y, dims),
  };
}

function padToDims(value: number | readonly number[], dims: number): number[] {
  const arr = Array.isArray(value) ? [...value] : [value];
  while (arr.length < dims) arr.push(arr[arr.length - 1]!);
  return arr;
}

export function holdProp(value: readonly number[]): Animatable {
  return { a: 1, k: [{ t: 0, s: value }] };
}

function ease(t: number): Keyframe {
  return {
    t,
    s: [0],
    e: [100],
    i: { x: EASE_IN_OUT.x, y: EASE_IN_OUT.y },
    o: { x: LINEAR.x, y: LINEAR.y },
  };
}

export function cycle(
  from: number,
  to: number,
  durationFrames: number,
): Keyframe[] {
  return [ease(0), ease(durationFrames)].map((k, i) => ({
    ...k,
    s: [i === 0 ? from : to],
    e: [i === 0 ? to : from],
  }));
}

export function shapeTransform(
  defaultP: Animatable,
  overrides: Partial<Omit<ShapeTransform, 'ty'>> = {},
): ShapeTransform {
  return {
    ty: 'tr',
    p: overrides.p ?? defaultP,
    a: overrides.a ?? staticProp([0, 0]),
    s: overrides.s ?? staticProp([100, 100, 100]),
    r: overrides.r ?? staticProp(0),
    o: overrides.o ?? staticProp(100),
    sk: staticProp(0),
    sa: staticProp(0),
  };
}

export function group(name: string, items: readonly ShapeNode[]): GroupShape {
  return { ty: 'gr', nm: name, it: items };
}

export function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number | Animatable,
): RectShape {
  return {
    ty: 'rc',
    p: staticProp([x, y]),
    s: staticProp([w, h]),
    r: typeof radius === 'number' ? staticProp(radius) : radius,
  };
}

export function path(
  vertices: readonly (readonly [number, number])[],
  closed = false,
  tangents?: {
    readonly i?: readonly (readonly number[])[];
    readonly o?: readonly (readonly number[])[];
  },
): PathShape {
  const zero = vertices.map(() => [0, 0]);
  return {
    ty: 'sh',
    ks: {
      a: 0,
      k: {
        i: tangents?.i ?? zero,
        o: tangents?.o ?? zero,
        v: vertices.map(([x, y]) => [x, y]),
        c: closed,
      },
    },
  };
}

export function ellipse(
  x: number,
  y: number,
  w: number,
  h: number,
): EllipseShape {
  return { ty: 'el', p: staticProp([x, y]), s: staticProp([w, h]) };
}

export function fill(colorHex: string, opacity = 100): FillShape {
  return {
    ty: 'fl',
    c: staticProp(toLottieColor(colorHex)),
    o: staticProp(opacity),
    r: 1,
  };
}

export function stroke(
  colorHex: string,
  width: number,
  opacity = 100,
): StrokeShape {
  return {
    ty: 'st',
    c: staticProp(toLottieColor(colorHex)),
    o: staticProp(opacity),
    w: staticProp(width),
    lc: 2,
    lj: 2,
  };
}

export function trimPath(
  start: Animatable,
  end: Animatable,
  offset: Animatable = staticProp(0),
): TrimPathShape {
  return { ty: 'tm', s: start, e: end, o: offset, m: 1 };
}

export function shapeLayer(
  index: number,
  name: string,
  shapes: readonly ShapeNode[],
  durationFrames: number,
  transformOverrides: Partial<Omit<ShapeTransform, 'ty'>> = {},
): ShapeLayer {
  const center = transformOverrides.p ?? staticProp([0, 0, 0]);
  return {
    ddd: 0,
    ind: index,
    ty: 4,
    nm: name,
    sr: 1,
    ks: {
      o: transformOverrides.o ?? staticProp(100),
      r: transformOverrides.r ?? staticProp(0),
      p: center,
      a: transformOverrides.a ?? staticProp([0, 0, 0]),
      s: transformOverrides.s ?? staticProp([100, 100, 100]),
    },
    ao: 0,
    shapes,
    ip: 0,
    op: durationFrames,
    st: 0,
    bm: 0,
  };
}

export function composition(
  name: string,
  width: number,
  height: number,
  fps: number,
  durationFrames: number,
  layers: readonly ShapeLayer[],
): LottieComposition {
  return {
    v: '5.7.4',
    fr: fps,
    ip: 0,
    op: durationFrames,
    w: width,
    h: height,
    nm: name,
    ddd: 0,
    assets: [],
    layers,
    markers: [],
  };
}
