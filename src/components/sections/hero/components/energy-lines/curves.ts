import type { CanvasMetrics, CubicCurveDef } from './types';

// 3-way braided diagonal Bezier curves aligned across the hero viewport
export const LINE_CURVES: CubicCurveDef[] = [
  {
    p0: [-0.02, 0.865],
    p1: [0.3267, 0.5993],
    p2: [0.6733, 0.3344],
    p3: [1.02, 0.189],
    opacity: 0.095,
  },
  {
    p0: [0.04, 1.0168],
    p1: [0.3667, 0.3519],
    p2: [0.6933, 0.1374],
    p3: [1.02, 0.0931],
    opacity: 0.09,
  },
  {
    p0: [-0.02, 0.9337],
    p1: [0.3133, 0.9017],
    p2: [0.6467, 0.5318],
    p3: [0.98, -0.0319],
    opacity: 0.105,
  },
];

export function evalCubicBezier(
  curve: CubicCurveDef,
  t: number,
  width: number,
  height: number,
): [number, number] {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const a = mt2 * mt;
  const b = 3 * mt2 * t;
  const c = 3 * mt * t2;
  const d = t2 * t;

  return [
    (a * curve.p0[0] + b * curve.p1[0] + c * curve.p2[0] + d * curve.p3[0]) * width,
    (a * curve.p0[1] + b * curve.p1[1] + c * curve.p2[1] + d * curve.p3[1]) * height,
  ];
}

export function buildFractal2DBolt(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  depth: number,
  spread: number,
): Array<[number, number]> {
  let pts: Array<[number, number]> = [
    [x0, y0],
    [x1, y1],
  ];
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  let amp = spread;
  for (let level = 0; level < depth; level++) {
    const next: Array<[number, number]> = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const offset = (Math.random() - 0.5) * 2 * amp;
      next.push([(ax + bx) * 0.5 + nx * offset, (ay + by) * 0.5 + ny * offset], [bx, by]);
    }
    pts = next;
    amp *= 0.55;
  }

  return pts;
}

export function drawBaseLines(ctx: CanvasRenderingContext2D, metrics: CanvasMetrics) {
  const { width, height, lineOpacityBoost } = metrics;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = 1;

  for (const curve of LINE_CURVES) {
    const [x0, y0] = [curve.p0[0] * width, curve.p0[1] * height];
    const [x1, y1] = [curve.p1[0] * width, curve.p1[1] * height];
    const [x2, y2] = [curve.p2[0] * width, curve.p2[1] * height];
    const [x3, y3] = [curve.p3[0] * width, curve.p3[1] * height];
    const baseOpacity = curve.opacity * lineOpacityBoost;

    const grad = ctx.createLinearGradient(x0, y0, x3, y3);
    grad.addColorStop(0, `rgba(255, 255, 255, ${(baseOpacity * 0.35).toFixed(3)})`);
    grad.addColorStop(0.25, `rgba(255, 255, 255, ${baseOpacity.toFixed(3)})`);
    grad.addColorStop(0.75, `rgba(255, 255, 255, ${(baseOpacity * 1.15).toFixed(3)})`);
    grad.addColorStop(1, `rgba(255, 255, 255, ${(baseOpacity * 0.4).toFixed(3)})`);

    ctx.strokeStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3);
    ctx.stroke();
  }

  ctx.restore();
}
