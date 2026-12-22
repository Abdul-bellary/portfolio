import type { ExperienceItem } from '@/types/sections/experience';

export const EXPERIENCE_ITEMS: readonly ExperienceItem[] = [
  {
    id: 'exp-01',
    index: '01',
    role: 'Jr Mobile Application Developer',
    company: 'Mantiqh Technologies',
    period: 'AUG 2025 — PRESENT',
    summary:
      'Developed and launched production cross-platform apps, Ecocrew and Keys on Rent (KOR), using React Native for Android and iOS.',
    highlights: [
      'Built scalable, reusable UI components and integrated REST APIs via React Query',
      'Implemented secure auth and third-party integrations with SuperTokens and Meta SDK',
      'Led state management, debugging, testing, and performance optimization in production',
    ],
    stack: ['React Native', 'JavaScript', 'TypeScript', 'Vanilla CSS', 'React Query'],
    tone: 'light',
  },
  {
    id: 'exp-02',
    index: '02',
    role: 'Frontend Developer',
    company: 'Mantiqh Technologies',
    period: 'AUG 2026 — PRESENT',
    summary:
      'Built responsive web applications for Sell Your Legacy, WaterLabs, and Ecocrew Admin Panel; currently enhancing Novodaya eOffice and its website.',
    highlights: [
      'Developed reusable UI components with Next.js and React.js following best practices',
      'Integrated REST APIs for dynamic interfaces and optimized frontend performance',
      'Collaborated with cross-functional teams to streamline workflows and delivery',
    ],
    stack: ['Next.js', 'React.js', 'TypeScript', 'Tailwind CSS', 'Ant Design', 'shadcn/ui'],
    tone: 'dark',
  },
];
