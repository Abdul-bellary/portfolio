import { evalCubicBezier, LINE_CURVES } from './curves';
import type { CanvasMetrics, EnergyPulse } from './types';

const INITIAL_PULSE_SPECS: ReadonlyArray<
  Pick<EnergyPulse, 'curveIndex' | 'progress' | 'speed' | 'direction' | 'shade'>
> = [
  { curveIndex: 0, progress: 0.18, speed: 0.18, direction: 1, shade: 'light' },
  { curveIndex: 0, progress: 0.82, speed: 0.16, direction: -1, shade: 'steel' },
  { curveIndex: 1, progress: 0.12, speed: 0.19, direction: 1, shade: 'steel' },
  { curveIndex: 1, progress: 0.74, speed: 0.17, direction: -1, shade: 'light' },
  { curveIndex: 2, progress: 0.34, speed: 0.2, direction: 1, shade: 'light' },
  { curveIndex: 2, progress: 0.88, speed: 0.16, direction: -1, shade: 'steel' },
];

export function createInitialPulses(): EnergyPulse[] {
  return INITIAL_PULSE_SPECS.map((spec, id) => ({
    id,
    ...spec,
    pauseTimer: 0,
    headX: 0,
    headY: 0,
    active: false,
  }));
}

function drawPulse(ctx: CanvasRenderingContext2D, pulse: EnergyPulse, metrics: CanvasMetrics) {
  const curve = LINE_CURVES[pulse.curveIndex];
  const t = pulse.progress;
  pulse.active = t >= 0.0 && t <= 1.0;
  if (!pulse.active) return;

  const [hx, hy] = evalCubicBezier(curve, t, metrics.width, metrics.height);
  pulse.headX = hx;
  pulse.headY = hy;

  const isLight = pulse.shade === 'light';
  const haloRadius = 5.2 * metrics.uiScale;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const halo = ctx.createRadialGradient(hx, hy, 0.4, hx, hy, haloRadius);
  halo.addColorStop(0, isLight ? 'rgba(228, 228, 231, 0.92)' : 'rgba(180, 184, 192, 0.85)');
  halo.addColorStop(0.45, 'rgba(130, 134, 142, 0.34)');
  halo.addColorStop(1, 'rgba(113, 113, 122, 0)');

  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(hx, hy, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isLight ? '#d4d4d8' : '#a1a1aa';
  ctx.beginPath();
  ctx.arc(hx, hy, 2.0 * metrics.uiScale, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function updateAndDrawPulses(
  ctx: CanvasRenderingContext2D,
  pulses: EnergyPulse[],
  metrics: CanvasMetrics,
  delta: number,
  now: number,
  pairCooldowns: Map<string, number>,
  onCollide: (x: number, y: number) => void,
) {
  for (const pulse of pulses) {
    if (pulse.pauseTimer > 0) {
      pulse.pauseTimer -= delta;
      pulse.active = false;
      continue;
    }

    pulse.progress += pulse.direction * pulse.speed * delta;

    if (pulse.direction === 1 && pulse.progress > 1.03) {
      pulse.progress = -0.03;
      pulse.pauseTimer = 0.25 + Math.random() * 0.9;
      pulse.speed = 0.15 + Math.random() * 0.1;
    } else if (pulse.direction === -1 && pulse.progress < -0.03) {
      pulse.progress = 1.03;
      pulse.pauseTimer = 0.25 + Math.random() * 0.9;
      pulse.speed = 0.15 + Math.random() * 0.1;
    }

    drawPulse(ctx, pulse, metrics);
  }

  const collisionRadius = 13 * metrics.uiScale;
  const collisionDistSq = collisionRadius * collisionRadius;

  for (let i = 0; i < pulses.length; i++) {
    const a = pulses[i];
    if (!a.active) continue;
    for (let j = i + 1; j < pulses.length; j++) {
      const b = pulses[j];
      if (!b.active) continue;

      const dx = a.headX - b.headX;
      const dy = a.headY - b.headY;
      if (dx * dx + dy * dy <= collisionDistSq) {
        const key = `${a.id}-${b.id}`;
        if (now - (pairCooldowns.get(key) ?? 0) > 650) {
          pairCooldowns.set(key, now);
          onCollide((a.headX + b.headX) * 0.5, (a.headY + b.headY) * 0.5);
        }
      }
    }
  }
}
