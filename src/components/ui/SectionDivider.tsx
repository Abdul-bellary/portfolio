import type { CSSProperties, Ref } from 'react';

interface SectionDividerProps {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  style?: CSSProperties;
}

export default function SectionDivider({ ref, className, style }: SectionDividerProps) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={style}
      className={className ? `h-px w-full bg-white/15 ${className}` : 'h-px w-full bg-white/15'}
    />
  );
}
