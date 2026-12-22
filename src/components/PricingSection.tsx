import { SITE_CONFIG } from '../config/site';

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="scroll-mt-16 border-t border-[#0F1E3D]/15 bg-[#FFFFFF] py-12 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-baseline md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#2456E6]">
              Price
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-4xl">
              Planned: <span className="highlighter-mark">{SITE_CONFIG.plannedPrice}.</span>{' '}
              No payment now.
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-[#172033]/80">
            Student pocket-money pricing once the library goes live. Waitlist is free and asks for
            no card details.
          </p>
        </div>
      </div>
    </section>
  );
}
