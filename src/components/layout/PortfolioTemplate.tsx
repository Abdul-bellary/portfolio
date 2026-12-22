import type { ReactNode } from 'react';
import SmoothScrollProvider from '@/components/common/SmoothScrollProvider';
import Header from '@/components/sections/Header';

interface PortfolioTemplateProps {
  children: ReactNode;
}

export default function PortfolioTemplate({ children }: PortfolioTemplateProps) {
  return (
    <>
      <SmoothScrollProvider />
      <Header />
      <main className="min-h-svh flex-1 bg-black">{children}</main>
    </>
  );
}
