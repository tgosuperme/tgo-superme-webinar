import type { Metadata } from 'next';

import './checkout.css';

export const metadata: Metadata = {
  title: 'Réservez votre place | SuperMe',
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
