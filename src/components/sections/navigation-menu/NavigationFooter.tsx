'use client';

import BlurWaveText from '@/components/ui/BlurWaveText';
import { MENU_CONTACT_ENQUIRY, MENU_SOCIAL_LINKS } from '@/data/navigation';
import { getMenuRevealClass } from './menuCurtain';

interface NavigationFooterProps {
  isOpen: boolean;
  waveTriggers: Record<string, number>;
  onTriggerWave: (key: string) => void;
}

function sanitizeTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export default function NavigationFooter({
  isOpen,
  waveTriggers,
  onTriggerWave,
}: NavigationFooterProps) {
  return (
    <div className="shrink-0 space-y-7 pt-4">
      <div
        style={{ transitionDelay: isOpen ? '660ms' : '25ms' }}
        className={getMenuRevealClass(isOpen)}
      >
        <p className="mb-3 text-[11px] leading-none font-normal tracking-[0.06em] text-[#8f8f8f] uppercase">
          {MENU_CONTACT_ENQUIRY.heading}
        </p>

        <div className="space-y-1.5 text-[15px] leading-[1.5]">
          <div className="flex items-baseline">
            <span className="w-6 shrink-0 text-[#9c9c9c]">E.</span>
            <a
              href={`mailto:${MENU_CONTACT_ENQUIRY.email}`}
              onMouseEnter={() => onTriggerWave('email')}
              onFocus={() => onTriggerWave('email')}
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
              onMouseEnter={() => onTriggerWave('phone')}
              onFocus={() => onTriggerWave('phone')}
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
        className={getMenuRevealClass(isOpen, 'duration-250')}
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
                  onMouseEnter={() => onTriggerWave(waveKey)}
                  onFocus={() => onTriggerWave(waveKey)}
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
  );
}
