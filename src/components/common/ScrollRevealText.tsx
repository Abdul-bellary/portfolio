'use client';

import { useEffect, useRef } from 'react';

const MIN_CHAR_OPACITY = 0.14;
const REVEAL_EDGE_CHARS = 18;
const SCROLL_LERP_FACTOR = 0.065;
const SETTLE_EPSILON = 0.0004;

interface ScrollRevealTextProps {
  text: string;
  className?: string;
  onProgress?: (progress: number) => void;
}

export default function ScrollRevealText({ text, className, onProgress }: ScrollRevealTextProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  const words = text.split(' ');
  const wordTokens: Array<{ word: string; startIndex: number }> = [];
  let runningCharIndex = 0;

  for (const word of words) {
    wordTokens.push({ word, startIndex: runningCharIndex });
    runningCharIndex += word.length;
  }

  const totalChars = runningCharIndex;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      for (let i = 0; i < totalChars; i += 1) {
        const charEl = charRefs.current[i];
        if (charEl) charEl.style.opacity = '1';
      }
      onProgressRef.current?.(1);
      return;
    }

    let rafId: number | null = null;
    let currentProgress = 0;
    let targetProgress = 0;

    const computeTargetProgress = () => {
      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const scrollY = window.scrollY;
      const maxScrollY = Math.max(0, document.documentElement.scrollHeight - viewportHeight);

      const elementTopInDoc = rect.top + scrollY;
      const startScrollY = Math.max(0, elementTopInDoc - viewportHeight * 0.92);
      const naturalEndScrollY = elementTopInDoc + rect.height - viewportHeight * 0.15;
      const endScrollY = Math.min(maxScrollY, naturalEndScrollY);
      const scrollDistance = Math.max(1, endScrollY - startScrollY);

      return Math.min(1, Math.max(0, (scrollY - startScrollY) / scrollDistance));
    };

    const paintProgress = (progress: number) => {
      const cursor = progress * (totalChars + REVEAL_EDGE_CHARS);

      for (let i = 0; i < totalChars; i += 1) {
        const charEl = charRefs.current[i];
        if (!charEl) continue;

        const rawCharProgress = (cursor - i) / REVEAL_EDGE_CHARS;
        const clamped = Math.min(1, Math.max(0, rawCharProgress));
        const eased = clamped * clamped * (3 - 2 * clamped);
        const opacity = MIN_CHAR_OPACITY + eased * (1 - MIN_CHAR_OPACITY);

        charEl.style.opacity = opacity.toFixed(3);
      }

      onProgressRef.current?.(progress);
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;

      if (Math.abs(diff) <= SETTLE_EPSILON) {
        currentProgress = targetProgress;
        paintProgress(currentProgress);
        rafId = null;
        return;
      }

      currentProgress += diff * SCROLL_LERP_FACTOR;
      paintProgress(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const handleScrollOrResize = () => {
      targetProgress = computeTargetProgress();
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Snap immediately on initial mount so visible text renders cleanly without a fade-in jump
    targetProgress = computeTargetProgress();
    currentProgress = targetProgress;
    paintProgress(currentProgress);

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [totalChars]);

  return (
    <p ref={containerRef} aria-label={text} className={className}>
      {wordTokens.map(({ word, startIndex }, wordIndex) => (
        <span key={`${word}-${wordIndex}`} aria-hidden="true">
          <span className="whitespace-nowrap">
            {word.split('').map((char, charOffset) => {
              const globalIndex = startIndex + charOffset;
              return (
                <span
                  key={globalIndex}
                  ref={(el) => {
                    charRefs.current[globalIndex] = el;
                  }}
                  style={{ opacity: MIN_CHAR_OPACITY }}
                  className="will-change-[opacity]"
                >
                  {char}
                </span>
              );
            })}
          </span>
          {wordIndex < wordTokens.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
