import type { ExperienceCardTone, ExperienceItem } from '@/types/sections/experience';

interface ExperienceCardProps {
  item: ExperienceItem;
  totalCount: number;
}

const TONE_STYLES: Record<
  ExperienceCardTone,
  {
    surface: string;
    primaryText: string;
    secondaryText: string;
    mutedText: string;
    divider: string;
    tag: string;
  }
> = {
  light: {
    surface: 'bg-[#ededed] text-[#0a0a0a] border border-white/20',
    primaryText: 'text-[#0a0a0a]',
    secondaryText: 'text-[#262626]',
    mutedText: 'text-[#525252]',
    divider: 'bg-[#0a0a0a]/15',
    tag: 'border-[#0a0a0a]/20 text-[#171717]',
  },
  dark: {
    surface: 'bg-[#121212] text-[#f5f5f5] border border-white/15',
    primaryText: 'text-[#f5f5f5]',
    secondaryText: 'text-[#d4d4d4]',
    mutedText: 'text-[#8a8a8a]',
    divider: 'bg-white/15',
    tag: 'border-white/20 text-[#d4d4d4]',
  },
  ash: {
    surface: 'bg-[#d4d4d4] text-[#0a0a0a] border border-white/20',
    primaryText: 'text-[#0a0a0a]',
    secondaryText: 'text-[#262626]',
    mutedText: 'text-[#4a4a4a]',
    divider: 'bg-[#0a0a0a]/15',
    tag: 'border-[#0a0a0a]/20 text-[#171717]',
  },
};

export default function ExperienceCard({ item, totalCount }: ExperienceCardProps) {
  const styles = TONE_STYLES[item.tone];
  const paddedTotal = String(totalCount).padStart(2, '0');

  return (
    <article
      className={`relative flex min-h-[470px] w-[min(84vw,380px)] shrink-0 flex-col justify-between p-7 shadow-[0_32px_80px_rgba(0,0,0,0.65)] select-none sm:min-h-[530px] sm:w-[400px] sm:p-9 lg:min-h-[560px] lg:w-[430px] lg:p-10 ${styles.surface}`}
    >
      {/* Top Meta Row */}
      <div>
        <div className="flex items-center justify-between font-mono text-[11px] font-medium tracking-[0.12em] uppercase tabular-nums">
          <span className={styles.primaryText}>
            {item.index} / {paddedTotal}
          </span>
          <span className={styles.mutedText}>{item.period}</span>
        </div>

        <div className={`mt-5 h-px w-full ${styles.divider}`} />

        {/* Role & Company */}
        <div className="mt-7">
          <h3
            className={`font-clash text-[clamp(1.75rem,2.6vw,2.25rem)] leading-[1.06] font-semibold tracking-[-0.02em] ${styles.primaryText}`}
          >
            {item.role}
          </h3>
          <p
            className={`mt-3 font-mono text-[11.5px] font-medium tracking-[0.14em] uppercase ${styles.mutedText}`}
          >
            {item.company}
          </p>
        </div>

        {/* Summary */}
        <p
          className={`font-body mt-6 text-[14px] leading-[1.62] font-normal tracking-[-0.008em] sm:text-[14.5px] ${styles.secondaryText}`}
        >
          {item.summary}
        </p>

        {/* Key Highlights */}
        <ul className="font-body mt-5 space-y-2.5">
          {item.highlights.map((highlight) => (
            <li
              key={highlight}
              className={`flex items-start gap-2.5 text-[12.5px] leading-[1.58] font-normal tracking-[-0.004em] sm:text-[13px] ${styles.mutedText}`}
            >
              <span
                aria-hidden="true"
                className={`mt-[8px] size-1 shrink-0 rounded-full ${styles.divider}`}
              />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom Stack & Footer */}
      <div className="mt-7">
        <div className="flex flex-wrap gap-1.5">
          {item.stack.map((tech) => (
            <span
              key={tech}
              className={`border px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.08em] uppercase ${styles.tag}`}
            >
              {tech}
            </span>
          ))}
        </div>

        <div className={`mt-5 h-px w-full ${styles.divider}`} />

        <div className="mt-3.5 flex items-center justify-between font-mono text-[10px] font-medium tracking-[0.16em] uppercase">
          <span className={styles.mutedText}>EXPERIENCE</span>
        </div>
      </div>
    </article>
  );
}
