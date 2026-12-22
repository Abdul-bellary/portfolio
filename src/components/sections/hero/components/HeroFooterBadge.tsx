import { HERO_BADGE } from '@/data/hero';

interface HeroFooterBadgeProps {
  className?: string;
}

export default function HeroFooterBadge({ className = '' }: HeroFooterBadgeProps) {
  return (
    <aside className={`w-full max-w-[244px] sm:max-w-[264px] md:max-w-[276px] ${className}`}>
      <div className="grid grid-cols-[84px_1fr] overflow-hidden rounded-[6px] border border-white/15 bg-black/55 backdrop-blur-[2px] sm:grid-cols-[100px_1fr]">
        <div className="flex flex-col items-center justify-center gap-1 border-r border-white/15 px-2 py-2.5 sm:gap-1.5 sm:px-3 sm:py-3">
          <svg
            width="34"
            height="20"
            viewBox="0 0 34 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-[17px] w-[28px] text-zinc-200 sm:h-[20px] sm:w-[34px]"
          >
            <ellipse cx="17" cy="10" rx="15.5" ry="8.5" stroke="currentColor" strokeWidth="1.25" />
            <ellipse cx="17" cy="10" rx="7.2" ry="8.5" stroke="currentColor" strokeWidth="1.25" />
            <line x1="1.5" y1="10" x2="32.5" y2="10" stroke="currentColor" strokeWidth="1.25" />
          </svg>
          <span className="text-[9.5px] font-medium tracking-[0.12em] text-zinc-200 uppercase sm:text-[10px]">
            {HERO_BADGE.yearLabel}
          </span>
        </div>

        <div className="flex flex-col items-center justify-center px-2.5 py-2.5 text-center sm:px-3.5 sm:py-3">
          {HERO_BADGE.rightsLines.map((line) => (
            <span
              key={line}
              className="text-[9.5px] leading-[1.45] font-medium tracking-[0.06em] text-zinc-200 uppercase sm:text-[10px]"
            >
              {line}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-3 text-[12px] leading-[1.45] font-medium tracking-[0.01em] text-zinc-300 sm:mt-4 sm:text-[13.5px] sm:leading-[1.46] md:text-[14.5px]">
        {HERO_BADGE.description}
      </p>
    </aside>
  );
}
