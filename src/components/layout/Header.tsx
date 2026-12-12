'use client';

import { useCallback, useState } from 'react';
import { Volume2, VolumeOff } from 'lucide-react';
import MenuToggleButton from '@/components/layout/menu/MenuToggleButton';
import NavigationMenu from '@/components/layout/menu/NavigationMenu';

const NAVIGATION_MENU_ID = 'site-navigation-menu';

export default function Header() {
  const [isMuted, setIsMuted] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleCloseMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const audioButtonTheme = isMenuOpen
    ? isMuted
      ? 'bg-[#ececec] text-[#666666] hover:bg-[#e2e2e2] hover:text-[#111111]'
      : 'bg-[#ececec] text-[#111111] hover:bg-[#e2e2e2]'
    : isMuted
      ? 'bg-[#1f1f1f] text-[#828282] hover:bg-[#2a2a2a] hover:text-[#e0e0e0]'
      : 'bg-[#1f1f1f] text-[#e0e0e0] hover:bg-[#2a2a2a]';

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-6 py-6 sm:px-8 sm:py-7 md:px-9 lg:px-10">
        <div className="flex w-full items-center justify-end">
          <div className="pointer-events-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              aria-pressed={!isMuted}
              className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors duration-300 sm:size-9 ${audioButtonTheme}`}
            >
              {isMuted ? (
                <VolumeOff className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Volume2 className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>

            <MenuToggleButton
              isOpen={isMenuOpen}
              onToggle={() => setIsMenuOpen((prev) => !prev)}
              controlsId={NAVIGATION_MENU_ID}
            />
          </div>
        </div>
      </header>

      <NavigationMenu id={NAVIGATION_MENU_ID} isOpen={isMenuOpen} onClose={handleCloseMenu} />
    </>
  );
}
