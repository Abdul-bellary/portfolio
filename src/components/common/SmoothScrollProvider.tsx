'use client';

import { useEffect } from 'react';

const WHEEL_MULTIPLIER = 0.65;
const LERP_FACTOR = 0.08;
const SETTLE_EPSILON_PX = 0.5;

function normalizeWheelDelta(event: WheelEvent): number {
  if (event.deltaMode === 1) {
    return event.deltaY * 16;
  }
  if (event.deltaMode === 2) {
    return event.deltaY * window.innerHeight;
  }
  return event.deltaY;
}

function hasScrollableParent(target: EventTarget | null): boolean {
  let node = target instanceof HTMLElement ? target : null;

  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    const isScrollable =
      (overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight;

    if (isScrollable) {
      return true;
    }
    node = node.parentElement;
  }

  return false;
}

export default function SmoothScrollProvider() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReducedMotion || isCoarsePointer) return;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId: number | null = null;
    let isDrivingScroll = false;

    const getMaxScrollY = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stopAnimation = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      isDrivingScroll = false;
    };

    const tick = () => {
      const diff = targetY - currentY;

      if (Math.abs(diff) <= SETTLE_EPSILON_PX) {
        currentY = targetY;
        isDrivingScroll = true;
        window.scrollTo(0, currentY);
        rafId = null;
        window.requestAnimationFrame(() => {
          isDrivingScroll = false;
        });
        return;
      }

      currentY += diff * LERP_FACTOR;
      isDrivingScroll = true;
      window.scrollTo(0, currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const startAnimation = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleWheel = (event: WheelEvent) => {
      // Allow browser zoom (pinch / Ctrl+wheel) and horizontal scrolling
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      // Respect body scroll lock (e.g. when NavigationMenu is open)
      const bodyOverflowY = window.getComputedStyle(document.body).overflowY;
      if (bodyOverflowY === 'hidden' || hasScrollableParent(event.target)) return;

      event.preventDefault();

      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      const delta = normalizeWheelDelta(event) * WHEEL_MULTIPLIER;
      targetY = Math.min(getMaxScrollY(), Math.max(0, targetY + delta));
      startAnimation();
    };

    const handleScroll = () => {
      if (isDrivingScroll) return;
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!target) return;

      const href = target.getAttribute('href');
      if (!href || href === '#') return;

      const destination = document.querySelector(href);
      if (!destination) return;

      event.preventDefault();
      currentY = window.scrollY;
      const destinationTop = destination.getBoundingClientRect().top + window.scrollY;
      targetY = Math.min(getMaxScrollY(), Math.max(0, destinationTop));
      window.history.pushState(null, '', href);
      startAnimation();
    };

    const handleResize = () => {
      const maxScroll = getMaxScrollY();
      targetY = Math.min(targetY, maxScroll);
      currentY = Math.min(currentY, maxScroll);
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('click', handleAnchorClick);

    return () => {
      stopAnimation();
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('click', handleAnchorClick);
    };
  }, []);

  return null;
}
