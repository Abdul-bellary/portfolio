import type { BlastSpark, MicroBlast } from './types';

const SPARK_COLORS = ['#f4f4f5', '#d4d4d8', '#a1a1aa', '#71717a'] as const;

export function spawnMicroBlast(blasts: MicroBlast[], x: number, y: number, uiScale: number) {
  const sparkCount = 8;
  const sparks: BlastSpark[] = [];

  for (let i = 0; i < sparkCount; i++) {
    const angle = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const speed = (34 + Math.random() * 44) * uiScale;
    sparks.push({
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: (0.85 + Math.random() * 0.85) * uiScale,
      color: SPARK_COLORS[i % SPARK_COLORS.length],
    });
  }

  blasts.push({
    x,
    y,
    age: 0,
    lifetime: 0.32,
    maxRingRadius: (13 + Math.random() * 5) * uiScale,
    tint: 'rgba(180, 184, 192,',
    sparks,
  });
}

export function drawMicroBlasts(
  ctx: CanvasRenderingContext2D,
  blasts: MicroBlast[],
  delta: number,
) {
  if (blasts.length === 0) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (let i = blasts.length - 1; i >= 0; i--) {
    const b = blasts[i];
    b.age += delta;
    const p = b.age / b.lifetime;

    if (p >= 1) {
      blasts.splice(i, 1);
      continue;
    }

    const easeOut = 1 - Math.pow(1 - p, 3);
    const fade = Math.pow(1 - p, 1.6);

    const flashR = 2.5 + (1 - p) * 5.5;
    const flashGrad = ctx.createRadialGradient(b.x, b.y, 0.2, b.x, b.y, flashR);
    flashGrad.addColorStop(0, `rgba(255, 255, 255, ${(fade * 0.95).toFixed(3)})`);
    flashGrad.addColorStop(0.45, `${b.tint} ${(fade * 0.55).toFixed(3)})`);
    flashGrad.addColorStop(1, `${b.tint} 0)`);

    ctx.fillStyle = flashGrad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, flashR, 0, Math.PI * 2);
    ctx.fill();

    const ringR = 2 + easeOut * b.maxRingRadius;
    ctx.strokeStyle = `${b.tint} ${(fade * 0.65).toFixed(3)})`;
    ctx.lineWidth = Math.max(0.5, 1.2 * (1 - p));
    ctx.beginPath();
    ctx.arc(b.x, b.y, ringR, 0, Math.PI * 2);
    ctx.stroke();

    const drag = 1 - easeOut * 0.45;
    for (const s of b.sparks) {
      const sx = b.x + s.vx * b.age * drag;
      const sy = b.y + s.vy * b.age * drag;
      ctx.globalAlpha = fade * 0.9;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, s.size * (1 - p * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
