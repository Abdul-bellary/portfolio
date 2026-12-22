export interface CubicCurveDef {
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  p3: [number, number];
  opacity: number;
}

export interface EnergyPulse {
  id: number;
  curveIndex: number;
  progress: number;
  speed: number;
  direction: 1 | -1;
  shade: 'light' | 'steel';
  pauseTimer: number;
  headX: number;
  headY: number;
  active: boolean;
}

export interface BlastSpark {
  vx: number;
  vy: number;
  size: number;
  color: string;
}

export interface MicroBlast {
  x: number;
  y: number;
  age: number;
  lifetime: number;
  maxRingRadius: number;
  tint: string;
  sparks: BlastSpark[];
}

export interface LineThunderSpark {
  branches: Array<Array<[number, number]>>;
  impactX: number;
  impactY: number;
  age: number;
  lifetime: number;
}

export interface CanvasMetrics {
  width: number;
  height: number;
  dpr: number;
  uiScale: number;
  lineOpacityBoost: number;
}
