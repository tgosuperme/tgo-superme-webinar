'use client';

import { useEffect } from 'react';

import { trackViewItem } from '@/lib/track';

/* Landing page only. AddToCart lives on the checkout mount, not here. */
export default function FunnelTracker() {
  useEffect(() => {
    trackViewItem();
  }, []);
  return null;
}
