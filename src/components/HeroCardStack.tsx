import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Play, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import {
  buildHeroCards,
  getNextCardIndex,
  getStackDepth,
  isLeftSwipe,
  type HeroCardItem,
} from '../utils/heroDeck';
import { getYouTubeEmbedUrl, type TeaserVideo } from '../utils/validation';

interface HeroCardStackProps {
  teasers: readonly TeaserVideo[];
}

const PLACEHOLDER_CARDS: readonly HeroCardItem[] = [
  {
    id: 'placeholder-physics',
    isPlaceholder: true,
    subject: 'Physics',
    badgeLabel: 'Physics · placeholder',
    kicker: 'Placeholder preview',
    title: 'One chapter idea, fast.',
    subline: 'Then one quick question to check it stuck.',
    image: SITE_CONFIG.assets.hero,
    fallbackImage: SITE_CONFIG.assets.hero,
    imageAlt:
      'Cobalt blue projectile arcs and marigold geometric prisms illustrating a JEEROT vertical Physics reel placeholder',
    badgeClass: 'bg-[#2456E6] text-white',
  },
  {
    id: 'placeholder-chemistry',
    isPlaceholder: true,
    subject: 'Chemistry',
    badgeLabel: 'Chemistry · placeholder',
    kicker: 'Placeholder preview',
    title: 'Reactions that click fast.',
    subline: 'Watch where electrons go. Skip the mugging up.',
    image: SITE_CONFIG.assets.Chemistry,
    fallbackImage: SITE_CONFIG.assets.Chemistry,
    imageAlt:
      'Cobalt blue and white benzene rings with marigold bonds illustrating a JEEROT vertical Chemistry reel placeholder',
    badgeClass: 'bg-[#FFB020] text-[#0F1E3D]',
  },
  {
    id: 'placeholder-maths',
    isPlaceholder: true,
    subject: 'Maths',
    badgeLabel: 'Maths · placeholder',
    kicker: 'Placeholder preview',
    title: 'See the curve move.',
    subline: 'One sharp shortcut, then a quick check.',
    image: SITE_CONFIG.assets.Maths,
    fallbackImage: SITE_CONFIG.assets.Maths,
    imageAlt:
      'Marigold sine wave intersecting a cobalt blue 3D calculus surface illustrating a JEEROT vertical Maths reel placeholder',
    badgeClass: 'bg-[#2456E6] text-white',
  },
];

const ANIMATION_MS = 300;
const REDUCED_FADE_MS = 180;
const SPRING_EASE = 'cubic-bezier(0.22, 1.18, 0.36, 1)';

function getSlotStyle(depth: number, reducedMotion: boolean) {
  if (reducedMotion) {
    if (depth === 0) {
      return { transform: 'translate3d(0px, 0px, 0px) rotate(0deg) scale(1)', opacity: 1, zIndex: 30 };
    }
    if (depth === 1) {
      return { transform: 'translate3d(12px, 8px, 0px) rotate(2.5deg) scale(0.96)', opacity: 0.96, zIndex: 20 };
    }
    return { transform: 'translate3d(22px, 16px, 0px) rotate(5deg) scale(0.92)', opacity: 0.9, zIndex: 10 };
  }

  if (depth === 0) {
    return { transform: 'translate3d(0px, 0px, 0px) rotate(0deg) scale(1)', opacity: 1, zIndex: 30 };
  }
  if (depth === 1) {
    return { transform: 'translate3d(16px, 8px, 0px) rotate(2.5deg) scale(0.96)', opacity: 1, zIndex: 20 };
  }
  return { transform: 'translate3d(30px, 16px, 0px) rotate(5deg) scale(0.92)', opacity: 0.94, zIndex: 10 };
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function HeroCardStack({ teasers }: HeroCardStackProps) {
  const cards = useMemo(
    () => buildHeroCards(teasers, PLACEHOLDER_CARDS, SITE_CONFIG.assets),
    [teasers],
  );
  const total = cards.length;
  const prefersReducedMotion = usePrefersReducedMotion();

  const [frontIndex, setFrontIndex] = useState(0);
  const [exitingId, setExitingId] = useState<string | null>(null);
  const [settlingId, setSettlingId] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [playingCardId, setPlayingCardId] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const isAnimating = exitingId !== null;
  const safeFrontIndex = total > 0 ? frontIndex % total : 0;
  const frontCard = cards[safeFrontIndex];
  const nextCard = cards[getNextCardIndex(safeFrontIndex, total)];

  // Reset front index and playback if the deck source changes (e.g. teasers finish loading)
  useEffect(() => {
    isAnimatingRef.current = false;
    setFrontIndex(0);
    setExitingId(null);
    setSettlingId(null);
    setPlayingCardId(null);
  }, [total, cards[0]?.id]);

  // Clear pending timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      isAnimatingRef.current = false;
    };
  }, []);

  const advanceCard = () => {
    if (isAnimatingRef.current || isAnimating || total <= 1 || !frontCard) return;

    const currentFrontId = frontCard.id;
    isAnimatingRef.current = true;
    setHasInteracted(true);
    // Always stop playback as soon as the card starts leaving the front
    setPlayingCardId(null);
    setExitingId(currentFrontId);

    const duration = prefersReducedMotion ? REDUCED_FADE_MS : ANIMATION_MS;
    timerRef.current = window.setTimeout(() => {
      setSettlingId(currentFrontId);
      setFrontIndex((prev) => getNextCardIndex(prev, total));
      setExitingId(null);
      isAnimatingRef.current = false;
      timerRef.current = null;

      rafRef.current = window.requestAnimationFrame(() => {
        setSettlingId(null);
        rafRef.current = null;
      });
    }, duration);
  };

  const handleStackClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    advanceCard();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Only flip when the stack itself has focus — not nested Play/Close buttons
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      advanceCard();
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, iframe')) {
      pointerStartRef.current = null;
      return;
    }
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (isLeftSwipe(deltaX, deltaY)) {
      suppressClickRef.current = true;
      advanceCard();
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
  };

  const maxVisibleDepth = Math.min(2, total - 1);

  return (
    <div className="flex w-full flex-col items-start lg:items-end">
      <div className="w-full max-w-[300px] pr-9 pb-4 sm:max-w-[320px]">
        <div
          role="button"
          tabIndex={0}
          aria-label={`Card ${safeFrontIndex + 1} of ${total}: ${frontCard?.subject ?? ''} — ${frontCard?.title ?? ''}. Tap, swipe left, or press Enter or Space for ${nextCard?.subject ?? 'next'}.`}
          aria-busy={isAnimating}
          data-testid="hero-card-stack"
          data-front-subject={frontCard?.subject}
          data-front-index={safeFrontIndex}
          data-animating={isAnimating ? 'true' : 'false'}
          onClick={handleStackClick}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="group relative aspect-[9/16] w-full select-none touch-pan-y cursor-pointer outline-none"
        >
          {cards.map((card, index) => {
            const rawDepth = getStackDepth(index, safeFrontIndex, total);
            const isExiting = exitingId === card.id;
            const isSettling = settlingId === card.id;
            const isVisible = rawDepth <= maxVisibleDepth || isExiting;

            if (!isVisible) {
              return null;
            }

            // While front card exits, cards behind smoothly shift forward one slot
            const visualDepth = isAnimating && !isExiting ? Math.max(0, rawDepth - 1) : rawDepth;
            const baseSlot = getSlotStyle(visualDepth, prefersReducedMotion);

            const isPlayingThisCard = !isExiting && rawDepth === 0 && playingCardId === card.id && Boolean(card.youtubeId);
            const embedUrl = card.youtubeId
              ? `${getYouTubeEmbedUrl(card.youtubeId)}&autoplay=1&mute=1`
              : '';

            const styleTransform = isExiting
              ? prefersReducedMotion
                ? baseSlot.transform
                : 'translate3d(-112%, 18px, 0px) rotate(-14deg) scale(0.95)'
              : baseSlot.transform;

            const styleOpacity = isExiting ? 0 : baseSlot.opacity;
            const styleZIndex = isExiting ? 40 : baseSlot.zIndex;

            const transitionValue = isSettling
              ? 'none'
              : prefersReducedMotion
                ? `opacity ${REDUCED_FADE_MS}ms ease`
                : `transform ${ANIMATION_MS}ms ${SPRING_EASE}, opacity ${ANIMATION_MS}ms ease`;

            return (
              <div
                key={card.id}
                data-testid={rawDepth === 0 ? 'hero-front-card' : `hero-back-card-${rawDepth}`}
                data-card-id={card.id}
                data-exiting={isExiting ? 'true' : 'false'}
                aria-hidden={rawDepth !== 0}
                style={{
                  transform: styleTransform,
                  opacity: styleOpacity,
                  zIndex: styleZIndex,
                  transition: transitionValue,
                }}
                className={`absolute inset-0 overflow-hidden rounded-lg border-2 border-[#0F1E3D] bg-[#0F1E3D] shadow-[5px_5px_0_#0F1E3D] will-change-transform ${
                  rawDepth === 0 ? 'group-focus-visible:ring-2 group-focus-visible:ring-[#2456E6] group-focus-visible:ring-offset-4' : ''
                } ${prefersReducedMotion ? 'hero-stack-reduced' : ''}`}
              >
                {isPlayingThisCard && embedUrl ? (
                  <div className="relative flex h-full w-full flex-col bg-[#0F1E3D]">
                    <div className="flex items-center justify-between border-b border-white/15 px-3 py-2">
                      <span className="truncate text-xs font-semibold text-white">
                        {card.subject} · {card.kicker}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPlayingCardId(null);
                        }}
                        aria-label={`Stop ${card.title}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-white/25 bg-[#0F1E3D] text-white hover:border-[#FFB020] cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <iframe
                      src={embedUrl}
                      title={card.title}
                      allow="autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full flex-1 border-0 bg-[#0F1E3D]"
                    />
                  </div>
                ) : (
                  <>
                    <img
                      src={card.image}
                      alt={rawDepth === 0 ? card.imageAlt : ''}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== card.fallbackImage) {
                          img.src = card.fallbackImage;
                        }
                      }}
                      className="h-full w-full object-cover"
                    />

                    {/* Top badge */}
                    <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-bold ${card.badgeClass}`}>
                        {card.badgeLabel}
                      </span>
                    </div>

                    {/* Separate play button ONLY on real video cards (never flips the card) */}
                    {!card.isPlaceholder && card.youtubeId && rawDepth === 0 && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-20">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isAnimating) {
                              setPlayingCardId(card.id);
                            }
                          }}
                          aria-label={`Play ${card.title} (muted)`}
                          data-testid="hero-card-play"
                          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-md border-2 border-white bg-[#2456E6] text-white shadow-[3px_3px_0_#0F1E3D] transition-transform duration-150 hover:scale-105 active:translate-x-px active:translate-y-px cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB020]"
                        >
                          <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    {/* Solid crisp navy caption panel */}
                    <div className="absolute inset-x-0 bottom-0 border-t border-white/15 bg-[#0F1E3D] p-4">
                      <p className="text-xs font-medium text-white/75">{card.kicker}</p>
                      <p className="mt-1 font-display text-lg font-bold leading-snug text-white">
                        {card.title}
                      </p>
                      <p className="mt-1 text-xs text-white/75">{card.subline}</p>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* "Tap for next" hint — hidden permanently after the first interaction */}
        <div className="mt-7 flex min-h-5 items-center justify-between gap-2">
          {!hasInteracted ? (
            <p
              data-testid="tap-for-next-hint"
              className="text-sm font-medium text-[#172033]/80"
            >
              Tap for next
            </p>
          ) : (
            <span className="sr-only">Card stack advanced</span>
          )}
          <span
            aria-live="polite"
            className="ml-auto text-xs font-medium tabular-nums text-[#172033]/65"
          >
            {safeFrontIndex + 1} / {total} · {frontCard?.subject}
          </span>
        </div>
      </div>
    </div>
  );
}
