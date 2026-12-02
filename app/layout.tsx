import type { Metadata } from 'next';

import Analytics from '@/components/Analytics';
import MetaPixel from '@/components/MetaPixel';

import { META } from './_landing/content';
import { fontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: META.title,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={fontVariables}>
      <body>
        {children}
        <MetaPixel />
        <Analytics />
      </body>
    </html>
  );
}
