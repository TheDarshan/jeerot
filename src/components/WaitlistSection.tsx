import { useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle, ChevronDown, Loader2 } from 'lucide-react';
import { SITE_CONFIG, TARGET_YEARS, type TargetYear } from '../config/site';
import { submitWaitlistEntry } from '../services/firestoreService';
import {
  validateWaitlistInput,
  type WaitlistValidationErrors,
} from '../utils/validation';

type SubmitState =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success'; email: string }
  | { kind: 'duplicate'; email: string }
  | { kind: 'error'; message: string };

export function WaitlistSection() {
  const [email, setEmail] = useState('');
  const [targetYear, setTargetYear] = useState<TargetYear>('2027');
  const [consent, setConsent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<WaitlistValidationErrors>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ kind: 'idle' });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitState({ kind: 'idle' });

    const validationErrors = validateWaitlistInput({ email, targetYear, consent });
    if (validationErrors) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setSubmitState({ kind: 'submitting' });

    const result = await submitWaitlistEntry({ email, targetYear, consent });
    if (result.status === 'created') {
      setSubmitState({ kind: 'success', email: result.email });
      setEmail('');
      setConsent(false);
    } else if (result.status === 'duplicate') {
      setSubmitState({ kind: 'duplicate', email: result.email });
    } else if (result.status === 'quota_exceeded') {
      setSubmitState({
        kind: 'error',
        message: 'Daily database quota reached. Please try again tomorrow.',
      });
    } else {
      setSubmitState({ kind: 'error', message: result.message });
    }
  };

  return (
    <section
      id="waitlist"
      className="scroll-mt-16 border-t border-[#0F1E3D]/15 bg-[#F8F7F2] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left column: plain straight-talking copy */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#2456E6]">
              Waitlist
            </p>
            <h2 className="mt-2 font-display text-balance text-3xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-5xl">
              Want in when the first batch drops?
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-[#172033]/85">
              Drop your email and your target JEE year. We&apos;ll send one message when early
              teasers open up. No spam, no payment today.
            </p>
          </div>

          {/* Right column: crisp sharp-cornered notebook form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="border-2 border-[#0F1E3D] bg-white p-6 shadow-[5px_5px_0_#0F1E3D] sm:p-8 lg:col-span-7 lg:max-w-xl lg:justify-self-end lg:w-full"
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="waitlist-email"
                  className="block text-sm font-semibold text-[#0F1E3D]"
                >
                  Email address
                </label>
                <input
                  id="waitlist-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                    if (submitState.kind !== 'idle' && submitState.kind !== 'submitting') {
                      setSubmitState({ kind: 'idle' });
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'waitlist-email-error' : undefined}
                  className={`mt-2 block min-h-12 w-full border bg-[#F8F7F2] px-4 text-base text-[#172033] placeholder:text-[#172033]/45 transition-colors focus:outline-none focus-visible:ring-2 ${
                    fieldErrors.email
                      ? 'border-rose-600 focus-visible:ring-rose-500/30'
                      : 'border-[#0F1E3D]/25 focus:border-[#2456E6] focus-visible:ring-[#2456E6]/25'
                  }`}
                />
                {fieldErrors.email && (
                  <p
                    id="waitlist-email-error"
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-sm text-rose-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="waitlist-year"
                  className="block text-sm font-semibold text-[#0F1E3D]"
                >
                  Target JEE year
                </label>
                <div className="relative mt-2">
                  <select
                    id="waitlist-year"
                    name="targetYear"
                    value={targetYear}
                    onChange={(e) => {
                      setTargetYear(e.target.value as TargetYear);
                      if (fieldErrors.targetYear) {
                        setFieldErrors((prev) => ({ ...prev, targetYear: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.targetYear)}
                    aria-describedby={fieldErrors.targetYear ? 'waitlist-year-error' : undefined}
                    className="block min-h-12 w-full appearance-none border border-[#0F1E3D]/25 bg-[#F8F7F2] pl-4 pr-11 text-base font-medium tabular-nums text-[#172033] transition-colors focus:border-[#2456E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2456E6]/25 cursor-pointer"
                  >
                    {TARGET_YEARS.map((year) => (
                      <option key={year} value={year} className="bg-white text-[#172033]">
                        JEE {year}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#172033]/65"
                    aria-hidden="true"
                  />
                </div>
                {fieldErrors.targetYear && (
                  <p
                    id="waitlist-year-error"
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-sm text-rose-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.targetYear}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="waitlist-consent"
                  className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#172033]/85"
                >
                  <input
                    id="waitlist-consent"
                    name="consent"
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      if (fieldErrors.consent) {
                        setFieldErrors((prev) => ({ ...prev, consent: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.consent)}
                    aria-describedby={fieldErrors.consent ? 'waitlist-consent-error' : undefined}
                    className="mt-1 h-5 w-5 shrink-0 cursor-pointer border-[#0F1E3D]/30 bg-white accent-[#2456E6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2456E6]"
                  />
                  <span>
                    Email me when {SITE_CONFIG.brandName} teasers and early access open. I can
                    unsubscribe anytime.
                  </span>
                </label>
                {fieldErrors.consent && (
                  <p
                    id="waitlist-consent-error"
                    role="alert"
                    className="mt-2 flex items-center gap-1.5 text-sm text-rose-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.consent}</span>
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitState.kind === 'submitting'}
              className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border-2 border-[#0F1E3D] bg-[#2456E6] px-6 py-3 text-base font-bold text-white shadow-[3px_3px_0_#0F1E3D] transition-transform duration-150 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px disabled:opacity-65 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2456E6]"
            >
              {submitState.kind === 'submitting' ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                'Join the waitlist'
              )}
            </button>

            {submitState.kind === 'success' && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 border border-[#2456E6]/40 bg-[#2456E6]/10 p-4 text-sm text-[#0F1E3D]"
              >
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#2456E6]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">You&apos;re on the list.</p>
                  <p className="mt-1 text-[#172033]">
                    Saved <span className="font-semibold">{submitState.email}</span>. We&apos;ll
                    write when the first clips go out.
                  </p>
                </div>
              </div>
            )}

            {submitState.kind === 'duplicate' && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 border border-[#0F1E3D]/25 bg-[#FFB020]/30 p-4 text-sm text-[#0F1E3D]"
              >
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#0F1E3D]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">Already signed up.</p>
                  <p className="mt-1 text-[#0F1E3D]/90">
                    <span className="font-semibold">{submitState.email}</span> is already on the
                    waitlist.
                  </p>
                </div>
              </div>
            )}

            {submitState.kind === 'error' && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
                <p>{submitState.message}</p>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
