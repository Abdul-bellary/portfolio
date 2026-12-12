'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import BlurWaveText from '@/components/ui/BlurWaveText';
import {
  MENU_CONTACT_ENQUIRY,
  MENU_NAV_LINKS,
  MENU_SOCIAL_LINKS,
  MENU_STORY_ACTION,
} from '@/data/navigation';

interface NavigationMenuProps {
  id: string;
  isOpen: boolean;
  onClose: () => void;
}

const OPEN_DURATION_MS = 850;
const CLOSE_DURATION_MS = 720;
const CLOSE_CURTAIN_DELAY_MS = 160;

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function buildCurtainPath(eased: number): string {
  if (eased <= 0) {
    return 'M 0 0 L 100 0 L 100 0 Q 50 0 0 0 Z';
  }
  if (eased >= 1) {
    return 'M 0 0 L 100 0 L 100 100 Q 50 100 0 100 Z';
  }

  const ySide = Math.pow(eased, 1.32) * 100;
  const yCenter = Math.pow(eased, 0.72) * 100;
  const yControl = 2 * yCenter - ySide;

  return `M 0 0 L 100 0 L 100 ${ySide.toFixed(2)} Q 50 ${yControl.toFixed(2)} 0 ${ySide.toFixed(2)} Z`;
}

function sanitizeTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export default function NavigationMenu({ id, isOpen, onClose }: NavigationMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const progressRef = useRef(0);
  const hasMountedRef = useRef(false);

  const [hoveredNavIndex, setHoveredNavIndex] = useState<number | null>(null);
  const [waveTriggers, setWaveTriggers] = useState<Record<string, number>>({});

  const activeHoveredNavIndex = isOpen ? hoveredNavIndex : null;

  const triggerWave = (key: string) => {
    setWaveTriggers((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
  };

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Animate the curved liquid curtain drop-down & retract via requestAnimationFrame
  useEffect(() => {
    const container = containerRef.current;
    const path = pathRef.current;
    if (!container || !path) return;

    // Keep hidden cleanly on initial closed mount
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (!isOpen) {
        container.style.visibility = 'hidden';
        path.setAttribute('d', buildCurtainPath(0));
        path.setAttribute('fill-opacity', '0');
        return;
      }
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = isOpen ? 1 : 0;

    if (prefersReducedMotion) {
      progressRef.current = target;
      container.style.visibility = isOpen ? 'visible' : 'hidden';
      path.setAttribute('d', buildCurtainPath(target));
      path.setAttribute('fill-opacity', isOpen ? '1' : '0');
      return;
    }

    let rafId = 0;
    let delayTimerId: ReturnType<typeof setTimeout> | null = null;

    const startAnimation = () => {
      const from = progressRef.current;
      const delta = target - from;

      if (Math.abs(delta) < 0.001) {
        progressRef.current = target;
        path.setAttribute('d', buildCurtainPath(target));
        path.setAttribute('fill-opacity', isOpen ? '1' : '0');
        container.style.visibility = isOpen ? 'visible' : 'hidden';
        return;
      }

      const fullDuration = isOpen ? OPEN_DURATION_MS : CLOSE_DURATION_MS;
      const duration = Math.max(120, fullDuration * Math.abs(delta));
      let startTime: number | null = null;

      if (isOpen) {
        container.style.visibility = 'visible';
      }

      const step = (timestamp: number) => {
        if (startTime === null) {
          startTime = timestamp;
        }

        const elapsed = timestamp - startTime;
        const linear = Math.min(1, elapsed / duration);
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
          path.setAttribute('d', buildCurtainPath(target));
          path.setAttribute('fill-opacity', isOpen ? '1' : '0');
          if (!isOpen) {
            container.style.visibility = 'hidden';
          }
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    if (isOpen) {
      startAnimation();
    } else {
      // Allow inner content to fade out briefly before retracting the curtain
      delayTimerId = setTimeout(startAnimation, CLOSE_CURTAIN_DELAY_MS);
    }

    return () => {
      if (delayTimerId !== null) {
        clearTimeout(delayTimerId);
      }
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      style={{ visibility: 'hidden' }}
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-40 ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {/* Dimmed backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity ${
          isOpen ? 'opacity-100 duration-700' : 'opacity-0 duration-500'
        }`}
      />

      {/* Right-side floating white menu card (with top, right, and bottom inset gaps) */}
      <aside
        id={id}
        role="dialog"
        aria-modal={isOpen}
        aria-label="Site navigation"
        className="absolute top-3 right-3 bottom-3 flex w-[calc(100%-1.5rem)] max-w-[400px] flex-col overflow-hidden rounded-[4px] sm:top-3.5 sm:right-4 sm:bottom-3.5 sm:max-w-[410px] lg:right-5"
      >
        {/* Curved SVG liquid curtain background */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            ref={pathRef}
            d="M 0 0 L 100 0 L 100 0 Q 50 0 0 0 Z"
            fill="#ffffff"
            fillOpacity="0"
          />
        </svg>

        {/* Menu editorial content */}
        <div className="relative z-10 flex h-full flex-col overflow-y-auto px-7 pt-16 pb-7 text-[#1f1f1f] sm:px-8 sm:pt-20 sm:pb-9">
          {/* Primary Navigation + Story Pill (vertically balanced with generous breathing space above & below) */}
          <div className="flex flex-1 flex-col justify-center py-8">
            <nav aria-label="Primary" onMouseLeave={() => setHoveredNavIndex(null)}>
              <ul className="flex flex-col gap-1">
                {MENU_NAV_LINKS.map((item, index) => {
                  const isItemHovered = activeHoveredNavIndex === index;
                  const isDimmed = activeHoveredNavIndex !== null && !isItemHovered;
                  const waveKey = `nav-${item.label}`;

                  return (
                    <li
                      key={item.label}
                      style={{
                        transitionDelay: isOpen
                          ? `${280 + index * 70}ms`
                          : `${(MENU_NAV_LINKS.length - 1 - index) * 30}ms`,
                      }}
                      className={`transition-[opacity,transform] will-change-[opacity,transform] ${
                        isOpen
                          ? 'translate-y-0 opacity-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                          : 'translate-y-3 opacity-0 duration-300 ease-out'
                      }`}
                    >
                      <a
                        href={item.href}
                        onClick={onClose}
                        onMouseEnter={() => {
                          setHoveredNavIndex(index);
                          triggerWave(waveKey);
                        }}
                        onFocus={() => {
                          setHoveredNavIndex(index);
                          triggerWave(waveKey);
                        }}
                        onBlur={() => setHoveredNavIndex(null)}
                        className={`flex w-full items-center justify-between text-[28px] leading-[1.22] font-medium tracking-[-0.02em] text-[#1f1f1f] transition-opacity duration-500 sm:text-[32px] ${
                          isDimmed ? 'opacity-30' : 'opacity-100'
                        }`}
                      >
                        <BlurWaveText
                          text={item.label}
                          trigger={waveTriggers[waveKey] ?? 0}
                          maxStaggerMs={260}
                        />
                        <ArrowRight
                          aria-hidden="true"
                          strokeWidth={1.5}
                          className={`size-4 shrink-0 text-[#1f1f1f] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isItemHovered ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
                          }`}
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div
              style={{ transitionDelay: isOpen ? '580ms' : '45ms' }}
              className={`mt-6 transition-[opacity,transform] will-change-[opacity,transform] ${
                isOpen
                  ? 'translate-y-0 opacity-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  : 'translate-y-3 opacity-0 duration-300 ease-out'
              }`}
            >
              <a
                href={MENU_STORY_ACTION.href}
                onClick={onClose}
                onMouseEnter={() => triggerWave('story')}
                onFocus={() => triggerWave('story')}
                className="group/story inline-flex items-center gap-2 rounded-full border border-black/15 px-4 py-2 text-[11px] leading-none font-medium tracking-[0.06em] text-[#1f1f1f] uppercase transition-colors duration-500 hover:border-black/75"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  className="size-3 shrink-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/story:rotate-90"
                >
                  <path d="M8 0.5C8.35 4.85 11.15 7.65 15.5 8C11.15 8.35 8.35 11.15 8 15.5C7.65 11.15 4.85 8.35 0.5 8C4.85 7.65 7.65 4.85 8 0.5Z" />
                </svg>
                <BlurWaveText
                  text={MENU_STORY_ACTION.label}
                  trigger={waveTriggers.story ?? 0}
                  maxStaggerMs={340}
                />
              </a>
            </div>
          </div>

          {/* Bottom Contact & Socials */}
          <div className="shrink-0 space-y-7 pt-4">
            <div
              style={{ transitionDelay: isOpen ? '660ms' : '25ms' }}
              className={`transition-[opacity,transform] will-change-[opacity,transform] ${
                isOpen
                  ? 'translate-y-0 opacity-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  : 'translate-y-3 opacity-0 duration-300 ease-out'
              }`}
            >
              <p className="mb-3 text-[11px] leading-none font-normal tracking-[0.06em] text-[#8f8f8f] uppercase">
                {MENU_CONTACT_ENQUIRY.heading}
              </p>

              <div className="space-y-1.5 text-[15px] leading-[1.5]">
                <div className="flex items-baseline">
                  <span className="w-6 shrink-0 text-[#9c9c9c]">E.</span>
                  <a
                    href={`mailto:${MENU_CONTACT_ENQUIRY.email}`}
                    onMouseEnter={() => triggerWave('email')}
                    onFocus={() => triggerWave('email')}
                    className="text-[#5c5c5c] transition-colors duration-300 hover:text-[#111111]"
                  >
                    <BlurWaveText
                      text={MENU_CONTACT_ENQUIRY.email}
                      trigger={waveTriggers.email ?? 0}
                      maxStaggerMs={440}
                    />
                  </a>
                </div>
                <div className="flex items-baseline">
                  <span className="w-6 shrink-0 text-[#9c9c9c]">P.</span>
                  <a
                    href={sanitizeTelHref(MENU_CONTACT_ENQUIRY.phone)}
                    onMouseEnter={() => triggerWave('phone')}
                    onFocus={() => triggerWave('phone')}
                    className="text-[#5c5c5c] transition-colors duration-300 hover:text-[#111111]"
                  >
                    <BlurWaveText
                      text={MENU_CONTACT_ENQUIRY.phone}
                      trigger={waveTriggers.phone ?? 0}
                      maxStaggerMs={320}
                    />
                  </a>
                </div>
              </div>
            </div>

            <div
              style={{ transitionDelay: isOpen ? '760ms' : '0ms' }}
              className={`transition-[opacity,transform] will-change-[opacity,transform] ${
                isOpen
                  ? 'translate-y-0 opacity-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  : 'translate-y-3 opacity-0 duration-250 ease-out'
              }`}
            >
              <p className="mb-3 text-[11px] leading-none font-normal tracking-[0.06em] text-[#8f8f8f] uppercase">
                SOCIAL
              </p>

              <ul className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[15px] leading-[1.5]">
                {MENU_SOCIAL_LINKS.map((social) => {
                  const waveKey = `social-${social.label}`;

                  return (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={() => triggerWave(waveKey)}
                        onFocus={() => triggerWave(waveKey)}
                        className="text-[#5c5c5c] transition-colors duration-300 hover:text-[#111111]"
                      >
                        <BlurWaveText
                          text={social.label}
                          trigger={waveTriggers[waveKey] ?? 0}
                          maxStaggerMs={300}
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
