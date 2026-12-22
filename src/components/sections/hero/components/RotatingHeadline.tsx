'use client';

import { useEffect, useState } from 'react';

const HOLD_DURATION_MS = 2800;
const CHAR_ANIM_DURATION_MS = 620;
const MAX_STAGGER_DELAY_MS = 480;

function getRandomizedCharDelays(length: number, seed: number): number[] {
  const indices = Array.from({ length }, (_, i) => i);

  // Deterministic Fisher-Yates shuffle based on word + phase seed
  let s = seed * 9301 + 49297;
  for (let i = length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    const temp = indices[i];
    indices[i] = indices[j];
    indices[j] = temp;
  }

  const step = length > 1 ? MAX_STAGGER_DELAY_MS / (length - 1) : 0;
  return indices.map((orderRank) => Math.round(orderRank * step));
}

interface RotatingHeadlineProps {
  firstLine: string;
  secondLinePrefix: string;
  words: readonly string[];
}

export default function RotatingHeadline({
  firstLine,
  secondLinePrefix,
  words,
}: RotatingHeadlineProps) {
  const [wordIndex, setWordIndex] = useState(0);
  const [phase, setPhase] = useState<'entering' | 'exiting'>('entering');

  useEffect(() => {
    if (phase !== 'entering') return;

    const holdTimer = setTimeout(() => {
      setPhase('exiting');
    }, HOLD_DURATION_MS);

    return () => clearTimeout(holdTimer);
  }, [phase, wordIndex]);

  useEffect(() => {
    if (phase !== 'exiting') return;

    const totalExitTime = CHAR_ANIM_DURATION_MS + MAX_STAGGER_DELAY_MS + 60;
    const nextTimer = setTimeout(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
      setPhase('entering');
    }, totalExitTime);

    return () => clearTimeout(nextTimer);
  }, [phase, words.length]);

  const currentWord = words[wordIndex];
  const isEntering = phase === 'entering';
  const charDelays = getRandomizedCharDelays(
    currentWord.length,
    wordIndex * 2 + (isEntering ? 1 : 2),
  );

  return (
    <h1 className="font-clash text-[clamp(2rem,1.15rem+4.5vw,5.25rem)] leading-[1.05] font-medium tracking-[-0.03em] text-[#e0e0e0] sm:leading-[1.02]">
      <span className="block">{firstLine}</span>
      <span className="block whitespace-nowrap">
        {secondLinePrefix}{' '}
        <span className="inline-block whitespace-nowrap" aria-label={currentWord}>
          {currentWord.split('').map((char, index) => (
            <span
              key={`${wordIndex}-${phase}-${index}`}
              aria-hidden="true"
              style={{ animationDelay: `${charDelays[index]}ms` }}
              className={`inline-block will-change-[filter,opacity] motion-reduce:animate-none ${
                isEntering
                  ? 'animate-[charBlurIn_620ms_cubic-bezier(0.22,1,0.36,1)_both]'
                  : 'animate-[charBlurOut_620ms_cubic-bezier(0.4,0,0.2,1)_both]'
              }`}
            >
              {char}
            </span>
          ))}
        </span>
      </span>
    </h1>
  );
}
