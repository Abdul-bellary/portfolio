import { useEffect, useRef, type RefObject } from 'react';

const OPEN_DURATION_MS = 850;
const CLOSE_DURATION_MS = 720;
const CLOSE_CURTAIN_DELAY_MS = 160;

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

export function buildCurtainPath(eased: number): string {
  if (eased <= 0) return 'M 0 0 L 100 0 L 100 0 Q 50 0 0 0 Z';
  if (eased >= 1) return 'M 0 0 L 100 0 L 100 100 Q 50 100 0 100 Z';

  const ySide = Math.pow(eased, 1.32) * 100;
  const yCenter = Math.pow(eased, 0.72) * 100;
  const yControl = 2 * yCenter - ySide;

  return `M 0 0 L 100 0 L 100 ${ySide.toFixed(2)} Q 50 ${yControl.toFixed(2)} 0 ${ySide.toFixed(2)} Z`;
}

export function getMenuRevealClass(isOpen: boolean, closeDurationClass = 'duration-300'): string {
  return `transition-[opacity,transform] will-change-[opacity,transform] ${
    isOpen
      ? 'translate-y-0 opacity-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
      : `translate-y-3 opacity-0 ${closeDurationClass} ease-out`
  }`;
}

function applyCurtainSnapshot(
  container: HTMLDivElement,
  path: SVGPathElement,
  progress: number,
  isOpen: boolean,
) {
  container.style.visibility = isOpen ? 'visible' : 'hidden';
  path.setAttribute('d', buildCurtainPath(progress));
  path.setAttribute('fill-opacity', isOpen ? '1' : '0');
}

export function useCurtainAnimation(
  containerRef: RefObject<HTMLDivElement | null>,
  pathRef: RefObject<SVGPathElement | null>,
  isOpen: boolean,
) {
  const progressRef = useRef(0);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const path = pathRef.current;
    if (!container || !path) return;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (!isOpen) {
        applyCurtainSnapshot(container, path, 0, false);
        return;
      }
    }

    const target = isOpen ? 1 : 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      progressRef.current = target;
      applyCurtainSnapshot(container, path, target, isOpen);
      return;
    }

    let rafId = 0;
    let delayTimerId: ReturnType<typeof setTimeout> | null = null;

    const startAnimation = () => {
      const from = progressRef.current;
      const delta = target - from;

      if (Math.abs(delta) < 0.001) {
        progressRef.current = target;
        applyCurtainSnapshot(container, path, target, isOpen);
        return;
      }

      const fullDuration = isOpen ? OPEN_DURATION_MS : CLOSE_DURATION_MS;
      const duration = Math.max(120, fullDuration * Math.abs(delta));
      let startTime: number | null = null;

      if (isOpen) container.style.visibility = 'visible';

      const step = (timestamp: number) => {
        if (startTime === null) startTime = timestamp;
        const linear = Math.min(1, (timestamp - startTime) / duration);
        const current = from + delta * linear;
        progressRef.current = current;

        const eased = easeInOutQuart(current);
        const fillOpacity = eased <= 0 ? 0 : Math.min(1, 0.35 + eased * 0.65);

        path.setAttribute('d', buildCurtainPath(eased));
        path.setAttribute('fill-opacity', fillOpacity.toFixed(3));

        if (linear < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          progressRef.current = target;
          applyCurtainSnapshot(container, path, target, isOpen);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    if (isOpen) {
      startAnimation();
    } else {
      delayTimerId = setTimeout(startAnimation, CLOSE_CURTAIN_DELAY_MS);
    }

    return () => {
      if (delayTimerId !== null) clearTimeout(delayTimerId);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [containerRef, pathRef, isOpen]);
}
