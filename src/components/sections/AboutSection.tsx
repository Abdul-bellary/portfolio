import AboutShowcaseStage from '@/components/common/AboutShowcaseStage';
import { ABOUT_CONTENT } from '@/data/about';
import { EXPERIENCE_ITEMS } from '@/data/experience';

export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className="relative w-full bg-black">
      <AboutShowcaseStage about={ABOUT_CONTENT} experiences={EXPERIENCE_ITEMS} />
    </section>
  );
}
