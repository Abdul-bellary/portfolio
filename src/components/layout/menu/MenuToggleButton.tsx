'use client';

interface MenuToggleButtonProps {
  isOpen: boolean;
  onToggle: () => void;
  controlsId: string;
}

export default function MenuToggleButton({ isOpen, onToggle, controlsId }: MenuToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
      aria-controls={controlsId}
      className={`group relative z-50 flex cursor-pointer items-center gap-2 rounded-full border px-4 pt-1.5 pb-2 text-[11px] leading-none font-normal tracking-[0.08em] uppercase transition-all duration-300 sm:text-[12px] ${
        isOpen
          ? 'border-[#111111] text-[#111111] hover:border-[#111111]/50'
          : 'border-white text-[#d8d8d8] hover:border-white/60'
      }`}
    >
      <span className="relative inline-flex overflow-hidden leading-[1.15]">
        <span className="block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform group-hover:-translate-y-full">
          MENU
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform group-hover:translate-y-0"
        >
          MENU
        </span>
      </span>

      <span
        aria-hidden="true"
        className="relative flex size-3.5 shrink-0 items-center justify-center"
      >
        <span
          className={`absolute h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
            isOpen
              ? 'translate-y-0 rotate-45 group-hover:-rotate-45'
              : '-translate-y-[3px] group-hover:translate-y-[3px]'
          }`}
        />
        <span
          className={`absolute h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
            isOpen
              ? 'translate-y-0 -rotate-45 group-hover:rotate-45'
              : 'translate-y-[3px] group-hover:-translate-y-[3px]'
          }`}
        />
      </span>
    </button>
  );
}
