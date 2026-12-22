import { ArrowDownRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { TeaserVideo } from '../utils/validation';
import { HeroCardStack } from './HeroCardStack';

interface HeroSectionProps {
  teasers: readonly TeaserVideo[];
}

export function HeroSection({ teasers }: HeroSectionProps) {
  const scrollToSection = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="bg-[#F8F7F2]">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left-aligned headline & copy — zero pill badge above headline */}
          <div className="lg:col-span-7">
            <h1 className="font-display text-balance text-[clamp(2.8rem,6.4vw,4.9rem)] font-extrabold leading-[1.02] tracking-tight text-[#0F1E3D]">
              Your reels addiction, now with{' '}
              <span className="highlighter-mark whitespace-nowrap text-[#0F1E3D]">Physics.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#172033] sm:text-lg">
              Short, animated JEE concept videos built to hold your attention. One idea per clip,
              one quick question right after.
            </p>

            <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => scrollToSection('#waitlist')}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border-2 border-[#0F1E3D] bg-[#2456E6] px-7 py-3 text-base font-bold text-white shadow-[4px_4px_0_#0F1E3D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#0F1E3D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2456E6] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Join the waitlist
                <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('#teasers')}
                className="inline-flex min-h-12 items-center text-sm font-semibold text-[#2456E6] underline decoration-[#2456E6]/40 underline-offset-4 transition-colors hover:decoration-[#2456E6] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2456E6]"
              >
                See the teasers
              </button>
            </div>

            <p className="mt-7 text-sm text-[#172033]/75">
              {SITE_CONFIG.statusBadge}
              <span aria-hidden="true" className="mx-2 text-[#172033]/35">
                /
              </span>
              {SITE_CONFIG.tagline}
            </p>
          </div>

          {/* Right column: stack of 9:16 cards with peeking next cards */}
          <div className="lg:col-span-5">
            <HeroCardStack teasers={teasers} />
          </div>
        </div>
      </div>
    </section>
  );
}
