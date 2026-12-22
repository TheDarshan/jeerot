import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { SITE_CONFIG, SUBJECTS, type Subject } from '../config/site';
import { fetchTeasers } from '../services/firestoreService';
import {
  filterTeasers,
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  type TeaserVideo,
} from '../utils/validation';

type FilterOption = 'All' | Subject;

const FILTER_OPTIONS: readonly FilterOption[] = ['All', ...SUBJECTS];

const SUBJECT_COOKING_COPY: Record<Subject, string> = {
  Physics: 'Kinematics, rotation and electrostatics cuts in progress.',
  Chemistry: 'Organic mechanisms and periodic trends coming next.',
  Maths: 'Graphs, calculus and shortcut clips being animated.',
};

interface TeasersSectionProps {
  teasers?: readonly TeaserVideo[];
  loading?: boolean;
  loadError?: string | null;
}

export function TeasersSection({
  teasers: externalTeasers,
  loading: externalLoading,
  loadError: externalLoadError,
}: TeasersSectionProps = {}) {
  const [filter, setFilter] = useState<FilterOption>('All');
  const [internalTeasers, setInternalTeasers] = useState<TeaserVideo[]>([]);
  const [internalLoading, setInternalLoading] = useState(true);
  const [internalLoadError, setInternalLoadError] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<TeaserVideo | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  const hasExternalData = externalTeasers !== undefined;
  const teasers = hasExternalData ? externalTeasers : internalTeasers;
  const loading = hasExternalData ? (externalLoading ?? false) : internalLoading;
  const loadError = hasExternalData ? (externalLoadError ?? null) : internalLoadError;

  useEffect(() => {
    if (hasExternalData) return;

    let cancelled = false;
    setInternalLoading(true);
    setInternalLoadError(null);

    fetchTeasers()
      .then((items) => {
        if (!cancelled) {
          setInternalTeasers(items);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setInternalLoadError('Could not load teasers right now. Showing upcoming placeholders.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setInternalLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hasExternalData]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeVideo && !dialog.open) {
      dialog.showModal();
    } else if (!activeVideo && dialog.open) {
      dialog.close();
    }
  }, [activeVideo]);

  const scrollStrip = (direction: 'prev' | 'next') => {
    const el = stripRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.7));
    el.scrollBy({ left: direction === 'next' ? distance : -distance, behavior: 'smooth' });
  };

  const filteredTeasers = filterTeasers(teasers, filter);
  const cookingSubjects: Subject[] = filter === 'All' ? [...SUBJECTS] : [filter];

  return (
    <section
      id="teasers"
      className="scroll-mt-16 border-t border-[#0F1E3D]/15 bg-[#F8F7F2] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#2456E6]">
              Teasers
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-4xl">
              Swipe through upcoming drops.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Subject filter tabs */}
            <div
              role="group"
              aria-label="Filter teasers by subject"
              className="inline-flex overflow-x-auto border border-[#0F1E3D]/20 bg-white"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = filter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFilter(option)}
                    className={`min-h-10 px-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2456E6] ${
                      isActive
                        ? 'bg-[#2456E6] text-white'
                        : 'text-[#172033] hover:bg-[#F2F0E8]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {/* Strip scroll controls for desktop */}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollStrip('prev')}
                aria-label="Scroll teasers left"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#0F1E3D]/20 bg-white text-[#0F1E3D] hover:border-[#2456E6] hover:text-[#2456E6] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip('next')}
                aria-label="Scroll teasers right"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#0F1E3D]/20 bg-white text-[#0F1E3D] hover:border-[#2456E6] hover:text-[#2456E6] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {loadError && (
          <p className="mt-5 border border-[#0F1E3D]/15 bg-white px-4 py-3 text-sm text-[#172033]">
            {loadError}
          </p>
        )}

        {/* Horizontal swipe strip (never a 3-column equal grid) */}
        <div
          ref={stripRef}
          className="swipe-strip mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
          data-testid={
            loading ? 'teaser-loading-strip' : filteredTeasers.length > 0 ? 'teaser-grid' : 'cooking-grid'
          }
        >
          {loading &&
            [1, 2, 3].map((slot) => (
              <div
                key={slot}
                aria-label="Loading teaser"
                className="aspect-[9/16] w-[250px] shrink-0 snap-start border border-[#0F1E3D]/15 bg-white sm:w-[275px]"
              />
            ))}

          {!loading &&
            filteredTeasers.length > 0 &&
            filteredTeasers.map((video) => {
              const thumb = getYouTubeThumbnailUrl(video.youtubeId);
              const fallbackPoster = SITE_CONFIG.assets[video.subject];
              return (
                <article
                  key={video.id}
                  className="group relative aspect-[9/16] w-[265px] shrink-0 snap-start overflow-hidden border-2 border-[#0F1E3D] bg-[#0F1E3D] sm:w-[320px] lg:w-[360px]"
                >
                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    aria-label={`Play ${video.title} (${video.subject})`}
                    className="relative block h-full w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#FFB020]"
                  >
                    <img
                      src={thumb || fallbackPoster}
                      alt={`${video.title} — ${video.subject} ${video.topic}`}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== fallbackPoster) {
                          img.src = fallbackPoster;
                        }
                      }}
                      className="h-full w-full object-cover"
                    />

                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center border-2 border-white bg-[#2456E6] text-white transition-transform duration-150 group-hover:scale-105">
                        <Play className="h-6 w-6 fill-current ml-0.5" aria-hidden="true" />
                      </span>
                    </span>

                    <div className="absolute inset-x-0 bottom-0 border-t border-white/15 bg-[#0F1E3D] p-4">
                      <p className="text-xs font-medium text-white/75">
                        {video.subject} · {video.topic}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold leading-snug text-white">
                        {video.title}
                      </h3>
                    </div>
                  </button>
                </article>
              );
            })}

          {!loading &&
            filteredTeasers.length === 0 &&
            cookingSubjects.map((subject, idx) => (
              <article
                key={subject}
                className={`relative aspect-[9/16] shrink-0 snap-start overflow-hidden border-2 border-[#0F1E3D] bg-[#0F1E3D] ${
                  idx === 1
                    ? 'w-[280px] sm:w-[340px] lg:w-[380px]'
                    : 'w-[265px] sm:w-[320px] lg:w-[360px]'
                }`}
              >
                <img
                  src={SITE_CONFIG.assets[subject]}
                  alt={`${subject} concept artwork preview while teaser videos are being made`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-80"
                />

                <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between">
                  <span className="bg-[#0F1E3D] px-2 py-1 text-xs font-semibold text-white">
                    {subject}
                  </span>
                  <span className="bg-[#FFB020] px-2 py-1 text-xs font-bold text-[#0F1E3D]">
                    Cooking...
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 border-t border-white/15 bg-[#0F1E3D] p-4">
                  <h3 className="font-display text-xl font-bold text-white">
                    {subject} teasers
                  </h3>
                  <p className="mt-1.5 min-h-[2.5rem] text-xs leading-relaxed text-white/80">
                    {SUBJECT_COOKING_COPY[subject]}
                  </p>
                </div>
              </article>
            ))}
        </div>

        <p className="mt-2 text-xs text-[#172033]/65">
          Swipe sideways or use arrows to browse.
        </p>
      </div>

      {/* Accessible native <dialog> player modal */}
      <dialog
        ref={dialogRef}
        onCancel={() => setActiveVideo(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setActiveVideo(null);
          }
        }}
        className="m-auto w-[min(94vw,420px)] border-2 border-[#0F1E3D] bg-white p-0 text-[#172033] backdrop:bg-[#0F1E3D]/70"
      >
        {activeVideo && (
          <div>
            <div className="flex items-center justify-between border-b border-[#0F1E3D]/15 px-4 py-3">
              <div className="min-w-0 pr-3">
                <p className="truncate text-xs font-semibold text-[#2456E6]">
                  {activeVideo.subject} · {activeVideo.topic}
                </p>
                <h3 className="truncate font-display text-base font-bold text-[#0F1E3D]">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#0F1E3D]/20 text-[#0F1E3D] hover:bg-[#F8F7F2] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-[9/16] w-full bg-[#0F1E3D]">
              <iframe
                src={getYouTubeEmbedUrl(activeVideo.youtubeId)}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
