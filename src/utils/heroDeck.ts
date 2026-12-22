import { type Subject } from '../config/site';
import { getYouTubeThumbnailUrl, type TeaserVideo } from './validation';

export interface HeroCardItem {
  id: string;
  isPlaceholder: boolean;
  subject: Subject;
  badgeLabel: string;
  kicker: string;
  title: string;
  subline: string;
  image: string;
  fallbackImage: string;
  imageAlt: string;
  badgeClass: string;
  youtubeId?: string;
}

/**
 * Uses live teaser videos when at least 2 exist; otherwise falls back to
 * the 3 labelled placeholder cards.
 */
export function buildHeroCards(
  teasers: readonly TeaserVideo[],
  placeholders: readonly HeroCardItem[],
  fallbackAssets: Record<Subject, string>,
): HeroCardItem[] {
  if (teasers.length < 2) {
    return [...placeholders];
  }

  return teasers.map((video) => {
    const thumb = getYouTubeThumbnailUrl(video.youtubeId);
    const fallbackImage = fallbackAssets[video.subject];
    return {
      id: `teaser-${video.id}`,
      isPlaceholder: false,
      subject: video.subject,
      badgeLabel: `${video.subject} · 9:16`,
      kicker: video.topic,
      title: video.title,
      subline: 'Tap play to watch, or tap the card for next.',
      image: thumb || fallbackImage,
      fallbackImage,
      imageAlt: `${video.title} — ${video.subject} ${video.topic} teaser`,
      badgeClass:
        video.subject === 'Chemistry'
          ? 'bg-[#FFB020] text-[#0F1E3D]'
          : 'bg-[#2456E6] text-white',
      youtubeId: video.youtubeId,
    };
  });
}

export function getNextCardIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}

export function getStackDepth(cardIndex: number, frontIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (cardIndex - frontIndex + total) % total;
}

export function isLeftSwipe(deltaX: number, deltaY: number, threshold = 45): boolean {
  return deltaX <= -threshold && Math.abs(deltaX) > Math.abs(deltaY) * 1.2;
}
