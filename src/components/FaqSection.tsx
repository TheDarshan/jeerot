import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../config/site';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="scroll-mt-16 border-t border-[#0F1E3D]/15 bg-[#F2F0E8] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2456E6]">
            FAQ
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-4xl">
            Short answers.
          </h2>

          <div className="mt-8 divide-y divide-[#0F1E3D]/15 border-y border-[#0F1E3D]/15">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[#0F1E3D] transition-colors hover:text-[#2456E6] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2456E6]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#2456E6]' : 'text-[#172033]/55'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      className="pb-5 pr-8 text-sm leading-relaxed text-[#172033]/85 sm:text-[15px]"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
