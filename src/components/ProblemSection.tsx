export function ProblemSection() {
  return (
    <section
      id="problem"
      className="scroll-mt-16 border-t border-[#0F1E3D]/15 bg-[#F8F7F2] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Student's ruled notebook sheet */}
        <div className="notebook-paper relative border border-[#0F1E3D]/20 px-6 py-9 sm:px-14 sm:py-12 md:pl-20">
          {/* Subtle vertical notebook margin rule */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute bottom-0 left-12 top-0 w-px bg-[#2456E6]/35"
          />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
            <div className="md:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#2456E6]">
                The problem
              </p>
              <h2 className="mt-3 font-display text-balance text-2xl font-extrabold leading-[1.12] tracking-tight text-[#0F1E3D] sm:text-4xl">
                You open the book at 8:00.
                <br />
                By 8:04 you&apos;re deep in Instagram.
              </h2>

              <div className="mt-6 max-w-xl space-y-4 text-[15px] leading-[2.25] text-[#172033] sm:text-base sm:leading-[2.25]">
                <p>
                  You start with good intentions. Fresh page, highlighter uncapped, ready to
                  finally finish Rotational Motion.
                </p>
                <p>
                  One notification hits. Forty minutes later you&apos;ve watched three pasta
                  recipes and still can&apos;t tell which way torque points.
                </p>
                <p>
                  We didn&apos;t try to ban your thumb from scrolling. We just gave it{' '}
                  <span className="highlighter-mark font-semibold text-[#0F1E3D]">
                    actual JEE concepts
                  </span>{' '}
                  to watch instead.
                </p>
              </div>
            </div>

            {/* Handwritten margin note (#1 of 2 across entire site) */}
            <aside className="md:col-span-4 md:pt-12">
              <p className="font-hand text-2xl font-semibold leading-snug text-[#2456E6] -rotate-2 sm:text-[26px]">
                literally me every night
              </p>
              <svg
                aria-hidden="true"
                viewBox="0 0 110 26"
                fill="none"
                className="mt-1 h-6 w-24 text-[#2456E6]"
              >
                <path
                  d="M104 4C74 18 38 20 8 15M8 15L18 9M8 15L15 23"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
