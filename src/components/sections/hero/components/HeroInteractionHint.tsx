import { HERO_INTERACTION_HINT } from '@/data/hero';

function ThunderBoltIcon({ animated = false }: { animated?: boolean }) {
  return (
    <svg
      width="11"
      height="13"
      viewBox="0 0 12 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`mx-1 inline-block h-[11px] w-[9.5px] -translate-y-[1px] text-[#104F81] drop-shadow-[0_0_6px_rgba(16,79,129,0.95)] sm:h-[13px] sm:w-[11px] ${
        animated ? 'animate-thunder-icon will-change-transform' : ''
      }`}
    >
      <path d="M7.2 0.5L1.2 7.8H5.8L4.8 13.5L10.8 6.2H6.2L7.2 0.5Z" fill="currentColor" />
    </svg>
  );
}

export default function HeroInteractionHint() {
  return (
    <p className="pointer-events-none hidden shrink-0 text-left text-[10.5px] leading-[1.65] font-medium tracking-[0.09em] text-zinc-300/90 uppercase select-none md:block lg:absolute lg:-bottom-1 lg:left-1/2 lg:w-max lg:-translate-x-1/2 lg:text-center lg:text-[11px]">
      <span className="block whitespace-nowrap">
        <span className="hint-pointer-only">{HERO_INTERACTION_HINT.topBefore}</span>
        <span className="hint-touch-only">{HERO_INTERACTION_HINT.topBeforeTouch}</span>
        <ThunderBoltIcon animated />
        {HERO_INTERACTION_HINT.topAfter}
      </span>
      <span className="block whitespace-nowrap">
        {HERO_INTERACTION_HINT.bottomBefore}
        <ThunderBoltIcon />
        {HERO_INTERACTION_HINT.bottomAfter}
      </span>
    </p>
  );
}
