'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import BlurWaveText from '@/components/ui/BlurWaveText';
import { MENU_NAV_LINKS, MENU_STORY_ACTION } from '@/data/navigation';
import { getMenuRevealClass } from './menuCurtain';

interface NavigationPrimaryLinksProps {
  isOpen: boolean;
  onClose: () => void;
  waveTriggers: Record<string, number>;
  onTriggerWave: (key: string) => void;
}

export default function NavigationPrimaryLinks({
  isOpen,
  onClose,
  waveTriggers,
  onTriggerWave,
}: NavigationPrimaryLinksProps) {
  const [hoveredNavIndex, setHoveredNavIndex] = useState<number | null>(null);
  const activeHoveredNavIndex = isOpen ? hoveredNavIndex : null;

  return (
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
                className={getMenuRevealClass(isOpen)}
              >
                <a
                  href={item.href}
                  onClick={onClose}
                  onMouseEnter={() => {
                    setHoveredNavIndex(index);
                    onTriggerWave(waveKey);
                  }}
                  onFocus={() => {
                    setHoveredNavIndex(index);
                    onTriggerWave(waveKey);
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
        className={`mt-6 ${getMenuRevealClass(isOpen)}`}
      >
        <a
          href={MENU_STORY_ACTION.href}
          onClick={onClose}
          onMouseEnter={() => onTriggerWave('story')}
          onFocus={() => onTriggerWave('story')}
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
  );
}
