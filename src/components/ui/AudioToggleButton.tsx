'use client';

import { Volume2, VolumeOff } from 'lucide-react';

interface AudioToggleButtonProps {
  isMuted: boolean;
  isInverted?: boolean;
  onToggle: () => void;
}

export default function AudioToggleButton({
  isMuted,
  isInverted = false,
  onToggle,
}: AudioToggleButtonProps) {
  const buttonTheme = isInverted
    ? isMuted
      ? 'bg-[#ececec] text-[#666666] hover:bg-[#e2e2e2] hover:text-[#111111]'
      : 'bg-[#ececec] text-[#111111] hover:bg-[#e2e2e2]'
    : isMuted
      ? 'bg-[#1f1f1f] text-[#828282] hover:bg-[#2a2a2a] hover:text-[#e0e0e0]'
      : 'bg-[#1f1f1f] text-[#e0e0e0] hover:bg-[#2a2a2a]';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
      aria-pressed={!isMuted}
      className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors duration-300 sm:size-9 ${buttonTheme}`}
    >
      {isMuted ? (
        <VolumeOff className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Volume2 className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  );
}
