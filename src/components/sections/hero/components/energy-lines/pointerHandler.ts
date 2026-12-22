import { evalCubicBezier, LINE_CURVES } from './curves';
import type { CanvasMetrics } from './types';

export interface LineStrikeHit {
  curveIdx: number;
  nearestT: number;
  lineX: number;
  lineY: number;
  cursorX: number;
  cursorY: number;
}

export function attachLinePointerThunder(params: {
  canvas: HTMLCanvasElement;
  getMetrics: () => CanvasMetrics;
  reducedMotionQuery: MediaQueryList;
  onStrike: (hit: LineStrikeHit) => void;
}) {
  const { canvas, getMetrics, reducedMotionQuery, onStrike } = params;
  let lastLineStrikeTime = 0;
  let lastMoveX = -9999;
  let lastMoveY = -9999;

  const trigger = (e: PointerEvent, isTap: boolean) => {
    if (reducedMotionQuery.matches) return;

    const targetEl = e.target instanceof Element ? e.target : null;
    if (targetEl?.closest('[role="dialog"]')) return;
    if (isTap && targetEl?.closest('a, button')) return;

    if (!isTap && Math.hypot(e.clientX - lastMoveX, e.clientY - lastMoveY) < 4) return;

    const now = performance.now();
    if (now - lastLineStrikeTime < (isTap ? 75 : 95)) return;

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    if (mx < 0 || mx > rect.width || my < 0 || my > rect.height) return;

    const { width, height } = getMetrics();
    const threshold = e.pointerType === 'touch' ? 40 : isTap ? 32 : 26;
    let bestCurveIdx = -1;
    let bestT = 0;
    let bestX = 0;
    let bestY = 0;
    let bestDistSq = threshold * threshold;

    const samples = 48;
    for (let c = 0; c < LINE_CURVES.length; c++) {
      const curve = LINE_CURVES[c];
      for (let s = 0; s <= samples; s++) {
        const t = s / samples;
        const [px, py] = evalCubicBezier(curve, t, width, height);
        const dSq = (mx - px) ** 2 + (my - py) ** 2;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestCurveIdx = c;
          bestT = t;
          bestX = px;
          bestY = py;
        }
      }
    }

    if (bestCurveIdx !== -1) {
      lastLineStrikeTime = now;
      lastMoveX = e.clientX;
      lastMoveY = e.clientY;
      onStrike({
        curveIdx: bestCurveIdx,
        nearestT: bestT,
        lineX: bestX,
        lineY: bestY,
        cursorX: mx,
        cursorY: my,
      });
    }
  };

  const handlePointerMove = (e: PointerEvent) => trigger(e, false);
  const handlePointerDown = (e: PointerEvent) => trigger(e, true);

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });

  return () => {
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerdown', handlePointerDown);
  };
}
