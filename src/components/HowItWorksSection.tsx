import { useState } from 'react';
import { Check, Play, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

interface Choice {
  id: string;
  label: string;
  correct: boolean;
  explanation: string;
}

const QUICK_CHECK_CHOICES: readonly Choice[] = [
  {
    id: 'a',
    label: 'The 30° throw lands farther',
    correct: false,
    explanation: 'Nope — both angles give the same horizontal range when launch speed matches.',
  },
  {
    id: 'b',
    label: 'Both land at the same distance',
    correct: true,
    explanation:
      'Right. sin(2×30°) = sin(60°) and sin(2×60°) = sin(120°), so both give the exact same range.',
  },
  {
    id: 'c',
    label: 'The 60° throw lands farther',
    correct: false,
    explanation: 'It flies higher and stays in the air longer, not farther. Try again.',
  },
];

export function HowItWorksSection() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedChoice = QUICK_CHECK_CHOICES.find((c) => c.id === selectedId) ?? null;

  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 border-t border-[#0F1E3D]/15 bg-[#F2F0E8] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#2456E6]">
              One worked example
            </p>
            <h2 className="mt-2 font-display text-balance text-3xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-5xl">
              Watch one concept. Check it in ten seconds.
            </h2>
          </div>

          <p className="text-xs font-medium text-[#172033]/70">
            Sample placeholder — replace with a real clip once recorded
          </p>
        </div>

        {/* Asymmetric editorial layout: Question + Quick check on left, 9:16 video placeholder on right */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="space-y-10 lg:col-span-7">
            {/* Step 1: The Question */}
            <div className="border-b border-[#0F1E3D]/15 pb-8">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm font-bold text-[#0F1E3D]">01. The JEE question</p>
                <span className="border border-[#0F1E3D]/25 bg-[#FFB020] px-2 py-0.5 text-[11px] font-bold text-[#0F1E3D]">
                  Placeholder
                </span>
              </div>
              <p className="mt-4 font-display text-xl font-bold leading-snug text-[#0F1E3D] sm:text-2xl">
                Two balls are thrown from the same spot at the same speed u. One at 30°, one at
                60°. Which one lands farther?
              </p>
              <p className="mt-3 text-sm text-[#172033]/75">
                Physics · Kinematics · Ignore air resistance.
              </p>
            </div>

            {/* Step 3: Interactive Quick Check */}
            <div>
              <p className="text-sm font-bold text-[#0F1E3D]">03. Quick check</p>
              <p className="mt-2 text-sm text-[#172033]/80">
                Tap an answer. Right after each video ends, you get one checkpoint like this.
              </p>

              <div className="mt-5 space-y-2.5" role="group" aria-label="Worked example quick check">
                {QUICK_CHECK_CHOICES.map((choice) => {
                  const isSelected = selectedId === choice.id;
                  const stateClass = isSelected
                    ? choice.correct
                      ? 'border-[#0F1E3D] bg-[#2456E6] text-white'
                      : 'border-rose-700 bg-rose-50 text-rose-900'
                    : 'border-[#0F1E3D]/20 bg-white text-[#172033] hover:border-[#2456E6]';

                  return (
                    <button
                      key={choice.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedId(choice.id)}
                      className={`flex min-h-12 w-full items-center justify-between gap-3 border px-4 py-3 text-left text-sm font-semibold transition-colors cursor-pointer ${stateClass}`}
                    >
                      <span>{choice.label}</span>
                      {isSelected &&
                        (choice.correct ? (
                          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                        ))}
                    </button>
                  );
                })}
              </div>

              {selectedChoice && (
                <div
                  role="status"
                  className={`mt-4 border px-4 py-3 text-sm ${
                    selectedChoice.correct
                      ? 'border-[#0F1E3D]/25 bg-[#FFB020]/30 text-[#0F1E3D]'
                      : 'border-rose-300 bg-rose-50 text-rose-900'
                  }`}
                >
                  {selectedChoice.explanation}
                </div>
              )}

              {/* Handwritten margin note (#2 of 2 across entire site) */}
              <p className="mt-6 font-hand text-2xl font-semibold text-[#2456E6] -rotate-1">
                shortcut: R = u² sin(2θ) / g — complementary angles match
              </p>
            </div>
          </div>

          {/* Step 2: Clearly marked 9:16 video placeholder frame */}
          <div className="flex flex-col items-start lg:col-span-5 lg:items-end">
            <div className="w-full max-w-[290px]">
              <p className="mb-3 text-sm font-bold text-[#0F1E3D]">02. The explainer video</p>

              <div className="relative aspect-[9/16] w-full overflow-hidden border-2 border-dashed border-[#0F1E3D]/45 bg-[#0F1E3D]">
                <img
                  src={SITE_CONFIG.assets.Physics}
                  alt="Placeholder background art for the worked example Physics video"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-55"
                />

                <div className="absolute left-4 top-4">
                  <span className="inline-flex w-fit bg-[#FFB020] px-2.5 py-1 text-xs font-bold text-[#0F1E3D]">
                    Video placeholder
                  </span>
                </div>

                <div className="absolute inset-0 flex items-center justify-center pb-28">
                  <span className="flex h-14 w-14 items-center justify-center border-2 border-white bg-[#2456E6] text-white">
                    <Play className="h-6 w-6 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 border-t border-white/15 bg-[#0F1E3D] p-4">
                  <p className="font-display text-lg font-bold leading-snug text-white">
                    Clip not uploaded yet
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-white/80">
                    Reserved for a 45-second projectile range walkthrough.
                  </p>
                  <p className="mt-2.5 text-[11px] text-white/65">
                    Add real YouTube teasers anytime from /admin.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
