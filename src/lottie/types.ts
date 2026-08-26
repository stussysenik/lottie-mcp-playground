export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export interface Rgba {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a?: number;
}

export type PropValue = number | readonly number[];

export interface Keyframe {
  readonly t: number;
  readonly s: readonly number[];
  readonly e?: readonly number[];
  readonly i?: { readonly x: number | number[]; readonly y: number | number[] };
  readonly o?: { readonly x: number | number[]; readonly y: number | number[] };
  readonly h?: 1;
}

export interface Animatable {
  readonly a: 0 | 1;
  readonly k: PropValue | readonly Keyframe[];
}

export interface ShapeTransform {
  readonly ty: 'tr';
  readonly p: Animatable;
  readonly a: Animatable;
  readonly s: Animatable;
  readonly r: Animatable;
  readonly o: Animatable;
  readonly sk: Animatable;
  readonly sa: Animatable;
}

export interface GroupShape {
  readonly ty: 'gr';
  readonly nm?: string;
  readonly it: readonly ShapeNode[];
  readonly np?: number;
  readonly hd?: boolean;
}

export interface RectShape {
  readonly ty: 'rc';
  readonly p: Animatable;
  readonly s: Animatable;
  readonly r: Animatable;
  readonly d?: 1 | 2 | 3;
}

export interface EllipseShape {
  readonly ty: 'el';
  readonly p: Animatable;
  readonly s: Animatable;
  readonly d?: 1 | 2 | 3;
}

export interface BezierVertices {
  readonly i: readonly (readonly number[])[];
  readonly o: readonly (readonly number[])[];
  readonly v: readonly (readonly number[])[];
  readonly c: boolean;
}

export interface PathShape {
  readonly ty: 'sh';
  readonly ks: { readonly a: 0; readonly k: BezierVertices };
}

export interface FillShape {
  readonly ty: 'fl';
  readonly c: Animatable;
  readonly o: Animatable;
  readonly r: 1 | 2;
}

export interface StrokeShape {
  readonly ty: 'st';
  readonly c: Animatable;
  readonly o: Animatable;
  readonly w: Animatable;
  readonly lc: 1 | 2 | 3;
  readonly lj: 1 | 2 | 3;
}

export interface TrimPathShape {
  readonly ty: 'tm';
  readonly s: Animatable;
  readonly e: Animatable;
  readonly o: Animatable;
  readonly m: 1 | 2;
}

export type ShapeNode =
  | GroupShape
  | RectShape
  | EllipseShape
  | PathShape
  | FillShape
  | StrokeShape
  | TrimPathShape
  | ShapeTransform;

export interface LayerTransform {
  readonly o: Animatable;
  readonly r: Animatable;
  readonly p: Animatable;
  readonly a: Animatable;
  readonly s: Animatable;
}

export interface ShapeLayer {
  readonly ddd: 0;
  readonly ind: number;
  readonly ty: 4;
  readonly nm: string;
  readonly sr: 1;
  readonly ks: LayerTransform;
  readonly ao: 0;
  readonly shapes: readonly ShapeNode[];
  readonly ip: number;
  readonly op: number;
  readonly st: 0;
  readonly bm: 0;
}

export interface LottieComposition {
  readonly v: string;
  readonly fr: number;
  readonly ip: number;
  readonly op: number;
  readonly w: number;
  readonly h: number;
  readonly nm: string;
  readonly ddd: 0;
  readonly assets: readonly never[];
  readonly layers: readonly ShapeLayer[];
  readonly markers: readonly never[];
}
