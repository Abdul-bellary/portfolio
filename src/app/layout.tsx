import type { Metadata } from 'next';
import PortfolioTemplate from '@/components/layout/PortfolioTemplate';
import { clashDisplay, inter, jetbrainsMono } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'Personal Portfolio',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${clashDisplay.variable} ${inter.variable} ${jetbrainsMono.variable} h-full bg-black`}
    >
      <body className="font-clash flex min-h-full flex-col bg-black text-white antialiased">
        <PortfolioTemplate>{children}</PortfolioTemplate>
      </body>
    </html>
  );
}
