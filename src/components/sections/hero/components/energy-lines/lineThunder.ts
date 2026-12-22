import { buildFractal2DBolt, evalCubicBezier, LINE_CURVES } from './curves';
import type { CanvasMetrics, LineThunderSpark } from './types';

function strokePolyline(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let k = 1; k < pts.length; k++) {
    ctx.lineTo(pts[k][0], pts[k][1]);
  }
  ctx.stroke();
}

export function spawnLineThunder(
  lineSparks: LineThunderSpark[],
  curveIdx: number,
  nearestT: number,
  lineX: number,
  lineY: number,
  cursorX: number,
  cursorY: number,
  metrics: CanvasMetrics,
) {
  if (lineSparks.length > 10) return;

  const { width, height, uiScale } = metrics;
  const curve = LINE_CURVES[curveIdx];
  const branches: Array<Array<[number, number]>> = [];

  const span = 0.032 + Math.random() * 0.035;
  const tA = Math.max(0, nearestT - span * (0.4 + Math.random() * 0.6));
  const tB = Math.min(1, nearestT + span * (0.4 + Math.random() * 0.6));
  const [ax, ay] = evalCubicBezier(curve, tA, width, height);
  const [bx, by] = evalCubicBezier(curve, tB, width, height);
  branches.push(buildFractal2DBolt(ax, ay, bx, by, 3, 9 * uiScale));

  const pullX = lineX + (cursorX - lineX) * (0.65 + Math.random() * 0.35);
  const pullY = lineY + (cursorY - lineY) * (0.65 + Math.random() * 0.35);
  branches.push(buildFractal2DBolt(lineX, lineY, pullX, pullY, 3, 7 * uiScale));

  if (Math.random() < 0.7) {
    const angle = Math.random() * Math.PI * 2;
    const dist = (16 + Math.random() * 24) * uiScale;
    branches.push(
      buildFractal2DBolt(
        lineX,
        lineY,
        lineX + Math.cos(angle) * dist,
        lineY + Math.sin(angle) * dist,
        2,
        6 * uiScale,
      ),
    );
  }

  lineSparks.push({
    branches,
    impactX: lineX,
    impactY: lineY,
    age: 0,
    lifetime: 0.21 + Math.random() * 0.08,
  });
}

export function drawLineThunderSparks(
  ctx: CanvasRenderingContext2D,
  lineSparks: LineThunderSpark[],
  delta: number,
) {
  if (lineSparks.length === 0) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = lineSparks.length - 1; i >= 0; i--) {
    const spark = lineSparks[i];
    spark.age += delta;
    const p = spark.age / spark.lifetime;

    if (p >= 1) {
      lineSparks.splice(i, 1);
      continue;
    }

    const flicker = p < 0.45 ? (Math.random() > 0.2 ? 1 : 0.45) : 1;
    const fade = Math.pow(1 - p, 1.4) * flicker;

    const glowR = 9 + (1 - p) * 11;
    const touchGlow = ctx.createRadialGradient(
      spark.impactX,
      spark.impactY,
      0.5,
      spark.impactX,
      spark.impactY,
      glowR,
    );
    touchGlow.addColorStop(0, `rgba(230, 243, 252, ${(fade * 0.85).toFixed(3)})`);
    touchGlow.addColorStop(0.4, `rgba(16, 79, 129, ${(fade * 0.72).toFixed(3)})`);
    touchGlow.addColorStop(1, 'rgba(16, 79, 129, 0)');
    ctx.fillStyle = touchGlow;
    ctx.beginPath();
    ctx.arc(spark.impactX, spark.impactY, glowR, 0, Math.PI * 2);
    ctx.fill();

    for (let bIdx = 0; bIdx < spark.branches.length; bIdx++) {
      const pts = spark.branches[bIdx];
      if (pts.length < 2) continue;
      const isMain = bIdx === 0;

      ctx.shadowColor = 'rgba(16, 79, 129, 1)';
      ctx.shadowBlur = isMain ? 11 : 7;
      ctx.strokeStyle = `rgba(16, 79, 129, ${(fade * (isMain ? 0.96 : 0.82)).toFixed(3)})`;
      ctx.lineWidth = isMain ? 2.6 : 1.9;
      strokePolyline(ctx, pts);

      ctx.shadowBlur = 3;
      ctx.strokeStyle = `rgba(230, 243, 252, ${(fade * Math.max(0, 1 - p * 0.5)).toFixed(3)})`;
      ctx.lineWidth = isMain ? 1.0 : 0.7;
      strokePolyline(ctx, pts);
    }
  }

  ctx.restore();
}
