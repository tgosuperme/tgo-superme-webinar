import type { Metadata } from 'next';

import './thankyou.css';

export const metadata: Metadata = {
  title: 'Inscription confirmée | SuperMe',
  robots: { index: false, follow: false },
};

export default function ThankYouLayout({ children }: { children: React.ReactNode }) {
  return children;
}
