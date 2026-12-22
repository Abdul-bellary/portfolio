'use client';

import { useCallback, useEffect, useState } from 'react';
import HeaderActions from '@/components/common/HeaderActions';
import NavigationMenu from '@/components/sections/navigation-menu/NavigationMenu';
import { portfolioAudioBus } from '@/lib/audioBus';

const NAVIGATION_MENU_ID = 'site-navigation-menu';

export default function Header() {
  const [isMuted, setIsMuted] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    return () => {
      void portfolioAudioBus.setMuted(true);
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    void portfolioAudioBus.setMuted(nextMuted).then((actualMuted) => {
      setIsMuted(actualMuted);
    });
  }, [isMuted]);

  const handleCloseMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-6 py-6 sm:px-8 sm:py-7 md:px-9 lg:px-10">
        <div className="flex w-full items-center justify-end">
          <HeaderActions
            isMuted={isMuted}
            isMenuOpen={isMenuOpen}
            menuControlsId={NAVIGATION_MENU_ID}
            onToggleAudio={handleToggleAudio}
            onToggleMenu={() => setIsMenuOpen((prev) => !prev)}
          />
        </div>
      </header>

      <NavigationMenu id={NAVIGATION_MENU_ID} isOpen={isMenuOpen} onClose={handleCloseMenu} />
    </>
  );
}
