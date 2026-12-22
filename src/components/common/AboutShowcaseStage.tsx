'use client';

import { useEffect, useRef, useState } from 'react';
import ExperienceCard from '@/components/ui/ExperienceCard';
import SectionDivider from '@/components/ui/SectionDivider';
import WireframeTerrain from '@/components/ui/WireframeTerrain';
import type { AboutContent } from '@/types/sections/about';
import type { ExperienceItem } from '@/types/sections/experience';

const MIN_CHAR_OPACITY = 0.14;
const REVEAL_EDGE_CHARS = 18;

const TEXT_FINISH_STAGE = 0.22;
const DOOR_OPEN_END = 0.38;
const DOOR_CLOSE_START = 0.82;

const LERP_FACTOR = 0.085;
const POINTER_LERP_FACTOR = 0.075;
const SETTLE_EPSILON = 0.0003;
const PROGRESS_TICK_COUNT = 16;

const CARD_HOLD_START = 0.14;
const CARD_HOLD_END = 0.86;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface WordToken {
  word: string;
  startIndex: number;
}

interface AboutCurtainFaceProps {
  about: AboutContent;
  wordTokens: readonly WordToken[];
  isMirror?: boolean;
  onCharRef: (index: number, el: HTMLSpanElement | null) => void;
  onDividerRef: (el: HTMLDivElement | null) => void;
}

function AboutCurtainFace({
  about,
  wordTokens,
  isMirror = false,
  onCharRef,
  onDividerRef,
}: AboutCurtainFaceProps) {
  const { statement, footer } = about;

  return (
    <div className="flex h-full w-full items-center bg-black px-5 sm:px-7 md:px-8 lg:px-10">
      <div className="mx-auto grid w-full grid-cols-1 gap-y-8 lg:grid-cols-[minmax(6rem,8.5%)_1fr] lg:gap-x-6">
        {isMirror ? (
          <span
            aria-hidden="true"
            className="text-[11px] leading-none font-medium tracking-[0.12em] text-[#c8c8c8] uppercase sm:text-[12px] lg:pt-3"
          >
            {statement.label}
          </span>
        ) : (
          <h2
            id="about-heading"
            className="text-[11px] leading-none font-medium tracking-[0.12em] text-[#c8c8c8] uppercase sm:text-[12px] lg:pt-3"
          >
            {statement.label}
          </h2>
        )}

        <div className="w-full max-w-[1280px]">
          <p
            aria-label={isMirror ? undefined : statement.bio}
            className="font-clash text-[clamp(1.375rem,2.35vw,2.5rem)] leading-[1.28] font-medium tracking-[-0.02em] text-[#e0e0e0] sm:indent-[8%] md:indent-[10%]"
          >
            {wordTokens.map(({ word, startIndex }, wordIndex) => (
              <span key={`${word}-${wordIndex}`} aria-hidden="true">
                <span className="whitespace-nowrap">
                  {word.split('').map((char, charOffset) => {
                    const globalIndex = startIndex + charOffset;
                    return (
                      <span
                        key={globalIndex}
                        ref={(el) => onCharRef(globalIndex, el)}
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

          <SectionDivider
            ref={onDividerRef}
            style={{ transform: 'scaleX(0)' }}
            className="mt-14 mb-10 origin-left will-change-transform sm:mt-20 sm:mb-12 md:mt-24 md:mb-14"
          />

          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="text-[11px] leading-[1.6] font-normal tracking-[0.06em] text-[#c8c8c8] uppercase sm:text-[12px]">
              {footer.principles.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </div>

            <p className="max-w-[360px] text-[13px] leading-[1.6] font-normal text-[#b8b8b8] sm:text-[14px]">
              {footer.mission}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AboutShowcaseStageProps {
  about: AboutContent;
  experiences: readonly ExperienceItem[];
}

export default function AboutShowcaseStage({ about, experiences }: AboutShowcaseStageProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const stickyStageRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const stageInnerRef = useRef<HTMLDivElement>(null);
  const cardSlotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tickRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const leftCharRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const rightCharRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const leftDividerRef = useRef<HTMLDivElement | null>(null);
  const rightDividerRef = useRef<HTMLDivElement | null>(null);

  const scrollToCard = (targetIndex: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper || experiences.length <= 1) return;

    const scrollableDistance = Math.max(1, wrapper.offsetHeight - window.innerHeight);
    const elementTopInDoc = wrapper.getBoundingClientRect().top + window.scrollY;
    const rawPhase = targetIndex / (experiences.length - 1);
    const targetCarouselT = CARD_HOLD_START + rawPhase * (CARD_HOLD_END - CARD_HOLD_START);
    const targetStageProgress =
      DOOR_OPEN_END + targetCarouselT * (DOOR_CLOSE_START - DOOR_OPEN_END);
    const targetScrollY = elementTopInDoc + targetStageProgress * scrollableDistance;
    if (Math.abs(targetScrollY - window.scrollY) < 12) return;

    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  const words = about.statement.bio.split(' ');
  const wordTokens: WordToken[] = [];
  let runningCharIndex = 0;

  for (const word of words) {
    wordTokens.push({ word, startIndex: runningCharIndex });
    runningCharIndex += word.length;
  }

  const totalChars = runningCharIndex;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener('change', syncPreference);
    return () => mediaQuery.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const wrapper = wrapperRef.current;
    const stickyStage = stickyStageRef.current;
    if (!wrapper) return;

    let rafId: number | null = null;
    let currentTextProgress = 0;
    let targetTextProgress = 0;
    let currentStageProgress = 0;
    let targetStageProgress = 0;
    let currentPointerX = 0;
    let targetPointerX = 0;
    let currentPointerY = 0;
    let targetPointerY = 0;

    const computeTargets = () => {
      const rect = wrapper.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const scrollY = window.scrollY;
      const scrollableDistance = Math.max(1, wrapper.offsetHeight - viewportHeight);

      // Text & divider start revealing as About enters the viewport and finish by TEXT_FINISH_STAGE
      const elementTopInDoc = rect.top + scrollY;
      const textStartScrollY = Math.max(0, elementTopInDoc - viewportHeight * 0.85);
      const textEndScrollY = elementTopInDoc + scrollableDistance * TEXT_FINISH_STAGE;
      const textRange = Math.max(1, textEndScrollY - textStartScrollY);

      const nextTextProgress = clamp01((scrollY - textStartScrollY) / textRange);
      const nextStageProgress = clamp01(-rect.top / scrollableDistance);

      return { nextTextProgress, nextStageProgress };
    };

    const paintFrame = (
      textProgress: number,
      stageProgress: number,
      pointerX: number,
      pointerY: number,
    ) => {
      // 1. Character-by-character opacity + synced horizontal divider on BOTH curtain halves
      const cursor = textProgress * (totalChars + REVEAL_EDGE_CHARS);

      for (let i = 0; i < totalChars; i += 1) {
        const rawCharProgress = (cursor - i) / REVEAL_EDGE_CHARS;
        const clamped = clamp01(rawCharProgress);
        const eased = clamped * clamped * (3 - 2 * clamped);
        const opacity = (MIN_CHAR_OPACITY + eased * (1 - MIN_CHAR_OPACITY)).toFixed(3);

        const leftChar = leftCharRefs.current[i];
        const rightChar = rightCharRefs.current[i];
        if (leftChar) leftChar.style.opacity = opacity;
        if (rightChar) rightChar.style.opacity = opacity;
      }

      const dividerTransform = `scaleX(${textProgress.toFixed(4)})`;
      if (leftDividerRef.current) leftDividerRef.current.style.transform = dividerTransform;
      if (rightDividerRef.current) rightDividerRef.current.style.transform = dividerTransform;

      // 2. Split curtain doors open (TEXT_FINISH_STAGE -> DOOR_OPEN_END) and close (DOOR_CLOSE_START -> 1)
      let doorOpenFactor = 0;
      if (stageProgress >= TEXT_FINISH_STAGE && stageProgress < DOOR_OPEN_END) {
        doorOpenFactor = easeInOutCubic(
          clamp01((stageProgress - TEXT_FINISH_STAGE) / (DOOR_OPEN_END - TEXT_FINISH_STAGE)),
        );
      } else if (stageProgress >= DOOR_OPEN_END && stageProgress <= DOOR_CLOSE_START) {
        doorOpenFactor = 1;
      } else if (stageProgress > DOOR_CLOSE_START) {
        doorOpenFactor =
          1 - easeInOutCubic(clamp01((stageProgress - DOOR_CLOSE_START) / (1 - DOOR_CLOSE_START)));
      }

      const doorShiftPercent = doorOpenFactor * 100;
      if (leftDoorRef.current) {
        leftDoorRef.current.style.transform = `translate3d(${(-doorShiftPercent).toFixed(3)}%, 0, 0)`;
      }
      if (rightDoorRef.current) {
        rightDoorRef.current.style.transform = `translate3d(${doorShiftPercent.toFixed(3)}%, 0, 0)`;
      }

      // 3. Inner depth-stage scale & opacity reveal
      if (stageInnerRef.current) {
        const stageScale = 0.88 + doorOpenFactor * 0.12;
        const stageOpacity = 0.2 + doorOpenFactor * 0.8;
        stageInnerRef.current.style.transform = `scale(${stageScale.toFixed(4)})`;
        stageInnerRef.current.style.opacity = stageOpacity.toFixed(3);
      }

      // 4. Staggered 3D depth-tunnel showcase (active center, recessed background, foreground exit)
      const carouselT = clamp01(
        (stageProgress - DOOR_OPEN_END) / (DOOR_CLOSE_START - DOOR_OPEN_END),
      );
      const rawPhase = clamp01((carouselT - CARD_HOLD_START) / (CARD_HOLD_END - CARD_HOLD_START));
      const maxIndex = Math.max(0, experiences.length - 1);
      const scaled = rawPhase * maxIndex;
      const segIndex = Math.floor(scaled);
      const segFrac = scaled - segIndex;
      const activeFloat = Math.min(maxIndex, segIndex + easeInOutCubic(segFrac));

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const isCompact = viewportWidth < 640;
      const cardSlots = cardSlotRefs.current;

      for (let i = 0; i < experiences.length; i += 1) {
        const slot = cardSlots[i];
        if (!slot) continue;

        const cardWidth = slot.offsetWidth || 400;
        const cardHeight = slot.offsetHeight || 540;
        const d = i - activeFloat;

        let x = 0;
        let y = 0;
        let scale = 1;
        let brightness = 1;
        let opacity = 1;
        let zIndex = 20;
        let pointerEvents: 'auto' | 'none' = 'auto';

        if (d < 0) {
          // Outgoing card sweeps forward past the camera toward bottom-right / bottom-left
          const exitT = clamp01(-d);
          const exitDir = i % 2 === 0 ? 1 : -1;
          const exitX = Math.max(viewportWidth * 0.52, cardWidth * 1.25);
          const exitY = Math.max(viewportHeight * 0.72, cardHeight * 0.95);

          x = exitDir * Math.pow(exitT, 1.05) * exitX - pointerX * 16 * (1 - exitT);
          y = Math.pow(exitT, 1.15) * exitY - pointerY * 10 * (1 - exitT);
          scale = 1 + exitT * 0.2;
          brightness = 1;
          opacity = 1 - smoothstep(0.7, 1, exitT);
          zIndex = 30;
          pointerEvents = exitT > 0.15 ? 'none' : 'auto';
        } else {
          // Active (d === 0) or recessed upcoming card (d > 0) staggered right-upper / left-lower
          const side = i % 2 === 1 ? 1 : -1;
          const depth = Math.min(d, 2.2);
          const tIn = clamp01(depth);
          const extraDepth = Math.max(0, depth - 1);

          const offsetX = isCompact
            ? viewportWidth * 0.34
            : Math.max(cardWidth * 0.82, viewportWidth * 0.25);
          const offsetY =
            side > 0 ? -Math.min(viewportHeight * 0.13, 105) : Math.min(viewportHeight * 0.06, 52);

          // Depth-separated subtle mouse parallax (front shifts opposite to background)
          const parallaxWeight = 1 - tIn * 1.7;
          const parallaxX = -pointerX * 14 * parallaxWeight;
          const parallaxY = -pointerY * 8 * parallaxWeight;

          x = side * (offsetX * tIn + extraDepth * viewportWidth * 0.06) + parallaxX;
          y = offsetY * tIn + parallaxY;
          scale = 1 - tIn * 0.46 - extraDepth * 0.08;
          brightness = 1 - tIn * 0.54 - extraDepth * 0.12;
          opacity = d <= 1.8 ? 1 - tIn * 0.12 : clamp01(1 - (d - 1.8) / 0.5) * 0.88;
          zIndex = Math.round(20 - depth * 6);
          pointerEvents = opacity > 0.1 ? 'auto' : 'none';
        }

        slot.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${y.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`;
        slot.style.filter = `brightness(${brightness.toFixed(3)})`;
        slot.style.opacity = opacity.toFixed(3);
        slot.style.zIndex = String(zIndex);
        slot.style.pointerEvents = pointerEvents;
        slot.style.cursor = d > 0.35 ? 'pointer' : 'default';
      }

      // 5. Bottom-left progress ticks (visible once curtain begins opening)
      for (let i = 0; i < PROGRESS_TICK_COUNT; i += 1) {
        const tickEl = tickRefs.current[i];
        if (!tickEl) continue;
        const threshold = i / (PROGRESS_TICK_COUNT - 1);
        const tickActive = stageProgress >= threshold - 0.02;
        tickEl.style.opacity = (doorOpenFactor * (tickActive ? 0.9 : 0.22)).toFixed(3);
      }
    };

    const tick = () => {
      const textDiff = targetTextProgress - currentTextProgress;
      const stageDiff = targetStageProgress - currentStageProgress;
      const pointerXDiff = targetPointerX - currentPointerX;
      const pointerYDiff = targetPointerY - currentPointerY;

      if (
        Math.abs(textDiff) <= SETTLE_EPSILON &&
        Math.abs(stageDiff) <= SETTLE_EPSILON &&
        Math.abs(pointerXDiff) <= SETTLE_EPSILON &&
        Math.abs(pointerYDiff) <= SETTLE_EPSILON
      ) {
        currentTextProgress = targetTextProgress;
        currentStageProgress = targetStageProgress;
        currentPointerX = targetPointerX;
        currentPointerY = targetPointerY;
        paintFrame(currentTextProgress, currentStageProgress, currentPointerX, currentPointerY);
        rafId = null;
        return;
      }

      currentTextProgress += textDiff * LERP_FACTOR;
      currentStageProgress += stageDiff * LERP_FACTOR;
      currentPointerX += pointerXDiff * POINTER_LERP_FACTOR;
      currentPointerY += pointerYDiff * POINTER_LERP_FACTOR;
      paintFrame(currentTextProgress, currentStageProgress, currentPointerX, currentPointerY);
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleScrollOrResize = () => {
      const { nextTextProgress, nextStageProgress } = computeTargets();
      targetTextProgress = nextTextProgress;
      targetStageProgress = nextStageProgress;
      scheduleTick();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      targetPointerX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetPointerY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      scheduleTick();
    };

    const handlePointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
      scheduleTick();
    };

    const initial = computeTargets();
    targetTextProgress = initial.nextTextProgress;
    currentTextProgress = initial.nextTextProgress;
    targetStageProgress = initial.nextStageProgress;
    currentStageProgress = initial.nextStageProgress;
    paintFrame(currentTextProgress, currentStageProgress, 0, 0);

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    stickyStage?.addEventListener('pointermove', handlePointerMove, { passive: true });
    stickyStage?.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      stickyStage?.removeEventListener('pointermove', handlePointerMove);
      stickyStage?.removeEventListener('pointerleave', handlePointerLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [experiences.length, prefersReducedMotion, totalChars]);

  if (prefersReducedMotion) {
    return (
      <div className="w-full bg-black px-5 py-24 sm:px-7 md:px-8 lg:px-10">
        <div className="mx-auto grid w-full grid-cols-1 gap-y-8 lg:grid-cols-[minmax(6rem,8.5%)_1fr] lg:gap-x-6">
          <h2
            id="about-heading"
            className="text-[11px] leading-none font-medium tracking-[0.12em] text-[#c8c8c8] uppercase sm:text-[12px] lg:pt-3"
          >
            {about.statement.label}
          </h2>

          <div className="w-full max-w-[1280px]">
            <p className="font-clash text-[clamp(1.375rem,2.35vw,2.5rem)] leading-[1.28] font-medium tracking-[-0.02em] text-[#e0e0e0] sm:indent-[8%] md:indent-[10%]">
              {about.statement.bio}
            </p>

            <SectionDivider className="mt-14 mb-10 sm:mt-20 sm:mb-12 md:mt-24 md:mb-14" />

            <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
              <div className="text-[11px] leading-[1.6] font-normal tracking-[0.06em] text-[#c8c8c8] uppercase sm:text-[12px]">
                {about.footer.principles.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </div>

              <p className="max-w-[360px] text-[13px] leading-[1.6] font-normal text-[#b8b8b8] sm:text-[14px]">
                {about.footer.mission}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-20 flex flex-wrap justify-center gap-8">
          {experiences.map((item) => (
            <ExperienceCard key={item.id} item={item} totalCount={experiences.length} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="relative h-[540vh] w-full bg-black">
      <div
        ref={stickyStageRef}
        className="sticky top-0 h-screen w-full overflow-hidden bg-[#040404]"
      >
        {/* Subtle monochrome radial atmospheric spotlight behind experience cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0.02)_38%,rgba(0,0,0,0)_72%)]"
        />

        {/* Subtle monochrome wireframe geometric terrain floor */}
        <WireframeTerrain />

        {/* Inner Depth-Tunnel Experience Stage */}
        <div
          ref={stageInnerRef}
          className="relative z-10 h-full w-full cursor-crosshair will-change-[transform,opacity]"
        >
          {experiences.map((item, index) => (
            <div
              key={item.id}
              ref={(el) => {
                cardSlotRefs.current[index] = el;
              }}
              onClick={() => scrollToCard(index)}
              className="absolute top-1/2 left-1/2 will-change-[transform,opacity,filter]"
            >
              <div className="mb-2 flex items-center justify-between gap-4 px-0.5 font-mono text-[10px] font-medium tracking-[0.14em] text-white/75 uppercase tabular-nums">
                <span className="truncate">{item.role}</span>
                <span className="shrink-0 text-white/45">{item.index}</span>
              </div>
              <ExperienceCard item={item} totalCount={experiences.length} />
            </div>
          ))}
        </div>

        {/* Left Split Curtain Door (About Section Left Half) */}
        <div
          ref={leftDoorRef}
          style={{ clipPath: 'inset(0 calc(50% - 0.5px) 0 0)' }}
          className="pointer-events-none absolute inset-0 z-20 bg-black will-change-transform"
        >
          <AboutCurtainFace
            about={about}
            wordTokens={wordTokens}
            onCharRef={(index, el) => {
              leftCharRefs.current[index] = el;
            }}
            onDividerRef={(el) => {
              leftDividerRef.current = el;
            }}
          />
        </div>

        {/* Right Split Curtain Door (About Section Right Half) */}
        <div
          ref={rightDoorRef}
          aria-hidden="true"
          style={{ clipPath: 'inset(0 0 0 calc(50% - 0.5px))' }}
          className="pointer-events-none absolute inset-0 z-20 bg-black will-change-transform"
        >
          <AboutCurtainFace
            about={about}
            wordTokens={wordTokens}
            isMirror
            onCharRef={(index, el) => {
              rightCharRefs.current[index] = el;
            }}
            onDividerRef={(el) => {
              rightDividerRef.current = el;
            }}
          />
        </div>

        {/* Bottom-left minimal scroll progress ticks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 left-5 z-30 flex items-center gap-1 sm:bottom-8 sm:left-7 md:left-8 lg:left-10"
        >
          {Array.from({ length: PROGRESS_TICK_COUNT }, (_, index) => (
            <span
              key={index}
              ref={(el) => {
                tickRefs.current[index] = el;
              }}
              style={{ opacity: 0 }}
              className="h-2.5 w-[1.5px] bg-white transition-opacity duration-150"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
