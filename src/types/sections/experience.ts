export type ExperienceCardTone = 'light' | 'dark' | 'ash';

export interface ExperienceItem {
  id: string;
  index: string;
  role: string;
  company: string;
  period: string;
  summary: string;
  highlights: readonly string[];
  stack: readonly string[];
  tone: ExperienceCardTone;
}
