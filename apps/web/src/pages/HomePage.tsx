import { CTA, Features, Hero, Pricing, Testimonials } from '@/components/landing';

/**
 * HomePage — public landing.
 *
 * Composes marketing sections in a single, calm scrolling flow:
 *   1. Hero      — headline + CTAs + product mock
 *   2. Features  — 6-module grid
 *   3. Testimonials + stats strip
 *   4. Pricing   — 3 tiers, monthly/yearly toggle
 *   5. CTA       — closing gradient banner
 */
export function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <Testimonials />
      <Pricing />
      <CTA />
    </>
  );
}