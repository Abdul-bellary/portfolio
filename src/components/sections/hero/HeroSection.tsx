import AnimatedCtaLink from '@/components/ui/AnimatedCtaLink';
import { HERO_CTA, HERO_HEADLINE, HERO_ROTATING_WORDS } from '@/data/hero';
import HeroEnergyLines from './components/HeroEnergyLines';
import HeroFooterBadge from './components/HeroFooterBadge';
import HeroInteractionHint from './components/HeroInteractionHint';
import HeroModel from './components/HeroModel';
import RotatingHeadline from './components/RotatingHeadline';

export default function HeroSection() {
  return (
    <section className="relative flex min-h-svh w-full flex-col justify-between overflow-hidden bg-black px-6 pt-[4.75rem] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-24 sm:pb-8 md:px-9 md:pt-28 md:pb-10 lg:px-10 [@media(max-height:700px)_and_(min-width:640px)]:pt-20 [@media(max-height:700px)_and_(min-width:640px)]:pb-6">
      <div className="relative z-10 w-full max-w-4xl">
        <RotatingHeadline
          firstLine={HERO_HEADLINE.firstLine}
          secondLinePrefix={HERO_HEADLINE.secondLinePrefix}
          words={HERO_ROTATING_WORDS}
        />

        <div className="mt-5 pl-0.5 sm:mt-7 sm:pl-1 md:mt-8 lg:mt-9 [@media(max-height:700px)_and_(min-width:640px)]:mt-5">
          <AnimatedCtaLink label={HERO_CTA.label} href={HERO_CTA.href} />
        </div>
      </div>

      <HeroEnergyLines className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <HeroModel className="pointer-events-none absolute inset-0 z-0 h-full w-full" />

      <div
        aria-hidden="true"
        className="pointer-events-none min-h-[210px] flex-1 sm:min-h-[240px] md:min-h-[260px] lg:min-h-[160px] [@media(max-height:520px)]:min-h-[140px]"
      />

      <div className="relative z-10 flex w-full flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8 lg:block">
        <HeroInteractionHint />
        <HeroFooterBadge className="ml-auto shrink-0" />
      </div>
    </section>
  );
}
