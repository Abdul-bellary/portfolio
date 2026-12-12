'use client';

import { useState } from 'react';

interface BlurWaveTextProps {
  text: string;
  trigger?: number;
  className?: string;
  durationMs?: number;
  maxStaggerMs?: number;
  maxStepMs?: number;
}

export default function BlurWaveText({
  text,
  trigger,
  className,
  durationMs = 660,
  maxStaggerMs = 340,
  maxStepMs = 44,
}: BlurWaveTextProps) {
  const [internalTrigger, setInternalTrigger] = useState(0);
  const isControlled = trigger !== undefined;
  const activeTrigger = isControlled ? trigger : internalTrigger;

  const chars = text.split('');
  const stepMs = chars.length > 1 ? Math.min(maxStepMs, maxStaggerMs / (chars.length - 1)) : 0;

  const charItems: Array<{
    char: string;
    index: number;
    isSpace: boolean;
    directionKeyframe: 'charWaveUp' | 'charWaveDown';
    delayMs: number;
  }> = [];

  let visibleCharOrder = 0;
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index];
    const isSpace = char === ' ';
    const directionKeyframe = visibleCharOrder % 2 === 0 ? 'charWaveUp' : 'charWaveDown';
    if (!isSpace) {
      visibleCharOrder += 1;
    }
    charItems.push({
      char,
      index,
      isSpace,
      directionKeyframe,
      delayMs: Math.round(index * stepMs),
    });
  }

  return (
    <span
      aria-label={text}
      onMouseEnter={isControlled ? undefined : () => setInternalTrigger((prev) => prev + 1)}
      className={className ? `inline-block ${className}` : 'inline-block'}
    >
      {charItems.map(({ char, index, isSpace, directionKeyframe, delayMs }) => (
        <span
          key={activeTrigger > 0 ? `${activeTrigger}-${index}` : index}
          aria-hidden="true"
          style={
            activeTrigger > 0 && !isSpace
              ? {
                  animation: `${directionKeyframe} ${durationMs}ms ${delayMs}ms both`,
                }
              : undefined
          }
          className={`inline-block will-change-[transform,filter,opacity] ${
            activeTrigger > 0 && !isSpace ? 'animate-char-blur-wave' : ''
          }`}
        >
          {isSpace ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}
