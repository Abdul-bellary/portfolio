import type { ReactNode } from 'react';
import Header from '@/components/sections/Header';

interface PortfolioTemplateProps {
  children: ReactNode;
}

export default function PortfolioTemplate({ children }: PortfolioTemplateProps) {
  return (
    <>
      <Header />
      <main className="min-h-screen flex-1 bg-black">{children}</main>
    </>
  );
}
