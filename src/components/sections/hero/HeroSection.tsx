'use client';

import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

const ROTATING_WORDS = ['purpose.', 'intention.', 'passion.', 'impact.', 'something.'];

const HOLD_DURATION_MS = 2800;
const CHAR_ANIM_DURATION_MS = 620;
const MAX_STAGGER_DELAY_MS = 480;

const CTA_LABEL = 'VIEW PROJECTS';
const CTA_CHAR_STAGGER_MS = 380;
const CTA_CHAR_DURATION_MS = 440;
const CTA_LINE_DURATION_MS = 960;

function getRandomizedCharDelays(length: number, seed: number): number[] {
  const indices = Array.from({ length }, (_, i) => i);

  // Deterministic Fisher-Yates shuffle based on word + phase seed
  let s = seed * 9301 + 49297;
  for (let i = length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    const temp = indices[i];
    indices[i] = indices[j];
    indices[j] = temp;
  }

  const step = length > 1 ? MAX_STAGGER_DELAY_MS / (length - 1) : 0;
  return indices.map((orderRank) => Math.round(orderRank * step));
}

function AnimatedProjectCta({
  label = CTA_LABEL,
  href = '#projects',
}: {
  label?: string;
  href?: string;
}) {
  const [hoverState, setHoverState] = useState<'idle' | 'hovered' | 'unhovered'>('idle');
  const isHovered = hoverState === 'hovered';

  const chars = label.split('');
  const totalChars = chars.length;
  const staggerStep = totalChars > 1 ? CTA_CHAR_STAGGER_MS / (totalChars - 1) : 0;

  return (
    <a
      href={href}
      onMouseEnter={() => setHoverState('hovered')}
      onMouseLeave={() => setHoverState('unhovered')}
      onFocus={() => setHoverState('hovered')}
      onBlur={() => setHoverState('unhovered')}
      className="group relative inline-flex cursor-pointer flex-col pt-3 pb-2.5 text-[#d8d8d8] select-none [--cta-shift:4rem] sm:[--cta-shift:4.5rem]"
    >
      <span className="relative flex items-center pr-[var(--cta-shift)]">
        {/* Left Arrow (slides in from left after text shifts right) */}
        <span className="pointer-events-none absolute top-1/2 left-0 flex w-7 -translate-y-1/2 items-center justify-start overflow-hidden">
          <span
            style={{
              transitionDuration: isHovered ? '260ms' : '170ms',
              transitionDelay: isHovered ? '560ms' : '0ms',
              transitionTimingFunction: isHovered
                ? 'cubic-bezier(0.22, 1, 0.36, 1)'
                : 'cubic-bezier(0.4, 0, 1, 1)',
            }}
            className={`inline-flex transition-transform will-change-transform ${
              isHovered ? 'translate-x-0' : '-translate-x-[140%]'
            }`}
          >
            <ArrowRight className="size-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </span>

        {/* Wave-staggered Label Characters */}
        <span
          aria-label={label}
          className="inline-flex text-[11px] leading-none font-normal tracking-[0.08em] uppercase sm:text-[12px]"
        >
          {chars.map((char, index) => {
            const delayMs = isHovered
              ? Math.round((totalChars - 1 - index) * staggerStep)
              : Math.round(index * staggerStep);

            return (
              <span
                key={index}
                aria-hidden="true"
                style={{
                  transitionDuration: `${CTA_CHAR_DURATION_MS}ms`,
                  transitionDelay: `${delayMs}ms`,
                  transitionTimingFunction: 'cubic-bezier(0.33, 1, 0.68, 1)',
                }}
                className={`inline-block transition-transform will-change-transform ${
                  isHovered ? 'translate-x-[var(--cta-shift)]' : 'translate-x-0'
                }`}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            );
          })}
        </span>

        {/* Right Arrow (visible at rest; slides out right immediately on hover, slides back in from right on leave) */}
        <span className="pointer-events-none absolute top-1/2 right-0 flex w-7 -translate-y-1/2 items-center justify-end overflow-hidden">
          <span
            style={{
              transitionDuration: isHovered ? '170ms' : '260ms',
              transitionDelay: isHovered ? '0ms' : '580ms',
              transitionTimingFunction: isHovered
                ? 'cubic-bezier(0.4, 0, 1, 1)'
                : 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`inline-flex transition-transform will-change-transform ${
              isHovered ? 'translate-x-[140%]' : 'translate-x-0'
            }`}
          >
            <ArrowRight className="size-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
          </span>
        </span>
      </span>

      {/* Bottom 1px Animated Underline */}
      <span className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] overflow-hidden">
        {hoverState === 'idle' && <span className="absolute inset-0 bg-[#d8d8d8]" />}

        {hoverState === 'hovered' && (
          <>
            <span
              style={{
                animation: `ctaLineOutRight ${CTA_LINE_DURATION_MS}ms cubic-bezier(0.4, 0, 0.2, 1) forwards`,
              }}
              className="absolute inset-0 bg-[#d8d8d8] will-change-transform"
            />
            <span
              style={{
                animation: `ctaLineInRight ${CTA_LINE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              }}
              className="absolute inset-0 bg-[#d8d8d8] will-change-transform"
            />
          </>
        )}

        {hoverState === 'unhovered' && (
          <>
            <span
              style={{
                animation: `ctaLineOutLeft ${CTA_LINE_DURATION_MS}ms cubic-bezier(0.4, 0, 0.2, 1) forwards`,
              }}
              className="absolute inset-0 bg-[#d8d8d8] will-change-transform"
            />
            <span
              style={{
                animation: `ctaLineInLeft ${CTA_LINE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              }}
              className="absolute inset-0 bg-[#d8d8d8] will-change-transform"
            />
          </>
        )}
      </span>
    </a>
  );
}

export default function HeroSection() {
  const [wordIndex, setWordIndex] = useState(0);
  const [phase, setPhase] = useState<'entering' | 'exiting'>('entering');

  useEffect(() => {
    if (phase !== 'entering') return;

    const holdTimer = setTimeout(() => {
      setPhase('exiting');
    }, HOLD_DURATION_MS);

    return () => clearTimeout(holdTimer);
  }, [phase, wordIndex]);

  useEffect(() => {
    if (phase !== 'exiting') return;

    const totalExitTime = CHAR_ANIM_DURATION_MS + MAX_STAGGER_DELAY_MS + 60;

    const nextTimer = setTimeout(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
      setPhase('entering');
    }, totalExitTime);

    return () => clearTimeout(nextTimer);
  }, [phase]);

  const currentWord = ROTATING_WORDS[wordIndex];
  const isEntering = phase === 'entering';
  const charDelays = getRandomizedCharDelays(
    currentWord.length,
    wordIndex * 2 + (isEntering ? 1 : 2),
  );

  return (
    <section className="relative min-h-screen w-full bg-black px-5 pt-20 sm:px-7 sm:pt-24 md:px-8 md:pt-28 lg:px-10">
      <div className="max-w-4xl">
        <h1 className="font-clash text-[clamp(2.5rem,5.5vw,5.25rem)] leading-[1.02] font-normal tracking-[-0.03em] text-[#e0e0e0]">
          <span className="block">Designed to</span>
          <span className="block">
            mean{' '}
            <span className="inline-block whitespace-nowrap" aria-label={currentWord}>
              {currentWord.split('').map((char, index) => (
                <span
                  key={`${wordIndex}-${phase}-${index}`}
                  aria-hidden="true"
                  style={{
                    animationDelay: `${charDelays[index]}ms`,
                  }}
                  className={`inline-block will-change-[filter,opacity] ${
                    isEntering
                      ? 'animate-[charBlurIn_620ms_cubic-bezier(0.22,1,0.36,1)_both]'
                      : 'animate-[charBlurOut_620ms_cubic-bezier(0.4,0,0.2,1)_both]'
                  }`}
                >
                  {char}
                </span>
              ))}
            </span>
          </span>
        </h1>

        <div className="mt-7 pl-1 sm:mt-8 md:mt-9">
          <AnimatedProjectCta />
        </div>
      </div>
    </section>
  );
}
