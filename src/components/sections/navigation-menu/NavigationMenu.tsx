'use client';

import { useEffect, useRef, useState } from 'react';
import { useCurtainAnimation } from './menuCurtain';
import NavigationFooter from './NavigationFooter';
import NavigationPrimaryLinks from './NavigationPrimaryLinks';

interface NavigationMenuProps {
  id: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function NavigationMenu({ id, isOpen, onClose }: NavigationMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [waveTriggers, setWaveTriggers] = useState<Record<string, number>>({});

  const triggerWave = (key: string) => {
    setWaveTriggers((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
  };

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useCurtainAnimation(containerRef, pathRef, isOpen);

  return (
    <div
      ref={containerRef}
      style={{ visibility: 'hidden' }}
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-40 ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity ${
          isOpen ? 'opacity-100 duration-700' : 'opacity-0 duration-500'
        }`}
      />

      <aside
        id={id}
        role="dialog"
        aria-modal={isOpen}
        aria-label="Site navigation"
        className="absolute top-3 right-3 bottom-3 flex w-[calc(100%-1.5rem)] max-w-[400px] flex-col overflow-hidden rounded-[4px] sm:top-3.5 sm:right-4 sm:bottom-3.5 sm:max-w-[410px] lg:right-5"
      >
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

        <div className="relative z-10 flex h-full flex-col overflow-y-auto px-7 pt-16 pb-7 text-[#1f1f1f] sm:px-8 sm:pt-20 sm:pb-9">
          <NavigationPrimaryLinks
            isOpen={isOpen}
            onClose={onClose}
            waveTriggers={waveTriggers}
            onTriggerWave={triggerWave}
          />
          <NavigationFooter
            isOpen={isOpen}
            waveTriggers={waveTriggers}
            onTriggerWave={triggerWave}
          />
        </div>
      </aside>
    </div>
  );
}
