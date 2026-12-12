import AnimatedCtaLink from '@/components/ui/AnimatedCtaLink';
import RotatingHeadline from '@/components/common/RotatingHeadline';
import { HERO_CTA, HERO_ROTATING_WORDS } from '@/data/hero';

export default function HeroSection() {
  return (
    <section className="relative min-h-screen w-full bg-black px-5 pt-20 sm:px-7 sm:pt-24 md:px-8 md:pt-28 lg:px-10">
      <div className="max-w-4xl">
        <RotatingHeadline
          firstLine="Designed to"
          secondLinePrefix="mean"
          words={HERO_ROTATING_WORDS}
        />

        <div className="mt-7 pl-1 sm:mt-8 md:mt-9">
          <AnimatedCtaLink label={HERO_CTA.label} href={HERO_CTA.href} />
        </div>
      </div>
    </section>
  );
}
