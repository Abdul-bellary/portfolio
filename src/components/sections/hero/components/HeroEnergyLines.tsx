'use client';

import { useEffect, useRef } from 'react';
import { drawBaseLines } from './energy-lines/curves';
import { drawLineThunderSparks, spawnLineThunder } from './energy-lines/lineThunder';
import { drawMicroBlasts, spawnMicroBlast } from './energy-lines/microBlasts';
import { attachLinePointerThunder } from './energy-lines/pointerHandler';
import { createInitialPulses, updateAndDrawPulses } from './energy-lines/pulses';
import type { CanvasMetrics, LineThunderSpark, MicroBlast } from './energy-lines/types';

interface HeroEnergyLinesProps {
  className?: string;
}

export default function HeroEnergyLines({ className = '' }: HeroEnergyLinesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    const metrics: CanvasMetrics = {
      width: canvas.clientWidth || window.innerWidth,
      height: canvas.clientHeight || window.innerHeight,
      dpr: 1,
      uiScale: 1,
      lineOpacityBoost: 1,
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      metrics.width = Math.max(1, rect.width);
      metrics.height = Math.max(1, rect.height);
      metrics.dpr = Math.min(window.devicePixelRatio || 1, metrics.width < 768 ? 2 : 2.5);
      metrics.uiScale = metrics.width < 640 ? 0.85 : metrics.width < 1024 ? 0.92 : 1;
      metrics.lineOpacityBoost = metrics.width < 640 ? 1.25 : metrics.width < 1024 ? 1.12 : 1;
      canvas.width = Math.round(metrics.width * metrics.dpr);
      canvas.height = Math.round(metrics.height * metrics.dpr);
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pulses = createInitialPulses();
    const blasts: MicroBlast[] = [];
    const lineSparks: LineThunderSpark[] = [];
    const pairCooldowns = new Map<string, number>();

    const detachPointer = attachLinePointerThunder({
      canvas,
      getMetrics: () => metrics,
      reducedMotionQuery,
      onStrike: ({ curveIdx, nearestT, lineX, lineY, cursorX, cursorY }) => {
        spawnLineThunder(lineSparks, curveIdx, nearestT, lineX, lineY, cursorX, cursorY, metrics);
      },
    });

    let lastTime = performance.now();

    const render = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.setTransform(metrics.dpr, 0, 0, metrics.dpr, 0, 0);
      ctx.clearRect(0, 0, metrics.width, metrics.height);
      drawBaseLines(ctx, metrics);

      if (!reducedMotionQuery.matches) {
        updateAndDrawPulses(ctx, pulses, metrics, delta, now, pairCooldowns, (x, y) => {
          spawnMicroBlast(blasts, x, y, metrics.uiScale);
        });
        drawMicroBlasts(ctx, blasts, delta);
        drawLineThunderSparks(ctx, lineSparks, delta);
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      detachPointer();
      window.cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
