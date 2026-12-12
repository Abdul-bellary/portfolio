'use client';

import AudioToggleButton from '@/components/ui/AudioToggleButton';
import MenuToggleButton from '@/components/ui/MenuToggleButton';

interface HeaderActionsProps {
  isMuted: boolean;
  isMenuOpen: boolean;
  menuControlsId: string;
  onToggleAudio: () => void;
  onToggleMenu: () => void;
}

export default function HeaderActions({
  isMuted,
  isMenuOpen,
  menuControlsId,
  onToggleAudio,
  onToggleMenu,
}: HeaderActionsProps) {
  return (
    <div className="pointer-events-auto flex items-center gap-2.5">
      <AudioToggleButton isMuted={isMuted} isInverted={isMenuOpen} onToggle={onToggleAudio} />

      <MenuToggleButton isOpen={isMenuOpen} onToggle={onToggleMenu} controlsId={menuControlsId} />
    </div>
  );
}
