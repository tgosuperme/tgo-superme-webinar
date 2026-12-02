import './landing.css';

import FunnelTracker from '@/components/FunnelTracker';
import { SiteFooter } from '@/components/SiteFooter';

import { Hero } from './_landing/hero';
import { Bonuses, Challenges, Curriculum, Faq, Mentor } from './_landing/sections';

export default function Page() {
  return (
    <>
      <main>
        <Hero />
        <Curriculum />
        <Challenges />
        <Bonuses />
        <Mentor />
        <Faq />
      </main>
      <SiteFooter />
      <FunnelTracker />
    </>
  );
}
