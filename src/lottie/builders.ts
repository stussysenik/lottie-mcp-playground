import type {
  Animatable,
  EllipseShape,
  FillShape,
  GroupShape,
  Keyframe,
  LottieComposition,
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
  if (h.length !== 6) throw new Error(`Invalid hex color: ${hex}`);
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
  return { a: 1, k: keyframes };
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
  radius: number,
): RectShape {
  return {
    ty: 'rc',
    p: staticProp([x, y]),
    s: staticProp([w, h]),
    r: staticProp(radius),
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
