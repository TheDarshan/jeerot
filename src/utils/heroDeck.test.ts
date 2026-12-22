import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildHeroCards,
  getNextCardIndex,
  getStackDepth,
  isLeftSwipe,
  type HeroCardItem,
} from './heroDeck.ts';
import type { TeaserVideo } from './validation.ts';

const FALLBACK_ASSETS = {
  Physics: '/physics.jpg',
  Chemistry: '/chemistry.jpg',
  Maths: '/maths.jpg',
};

const PLACEHOLDERS: HeroCardItem[] = [
  {
    id: 'ph-physics',
    isPlaceholder: true,
    subject: 'Physics',
    badgeLabel: 'Physics · placeholder',
    kicker: 'Placeholder',
    title: 'Physics concept cut',
    subline: 'Preview placeholder',
    image: '/physics.jpg',
    fallbackImage: '/physics.jpg',
    imageAlt: 'Physics placeholder',
    badgeClass: 'bg-[#2456E6] text-white',
  },
  {
    id: 'ph-chemistry',
    isPlaceholder: true,
    subject: 'Chemistry',
    badgeLabel: 'Chemistry · placeholder',
    kicker: 'Placeholder',
    title: 'Chemistry concept cut',
    subline: 'Preview placeholder',
    image: '/chemistry.jpg',
    fallbackImage: '/chemistry.jpg',
    imageAlt: 'Chemistry placeholder',
    badgeClass: 'bg-[#FFB020] text-[#0F1E3D]',
  },
  {
    id: 'ph-maths',
    isPlaceholder: true,
    subject: 'Maths',
    badgeLabel: 'Maths · placeholder',
    kicker: 'Placeholder',
    title: 'Maths concept cut',
    subline: 'Preview placeholder',
    image: '/maths.jpg',
    fallbackImage: '/maths.jpg',
    imageAlt: 'Maths placeholder',
    badgeClass: 'bg-[#2456E6] text-white',
  },
];

function makeTeaser(id: string, subject: 'Physics' | 'Chemistry' | 'Maths'): TeaserVideo {
  return {
    id,
    title: `Title ${id}`,
    subject,
    topic: `Topic ${id}`,
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    youtubeId: 'dQw4w9WgXcQ',
    createdBy: 'admin@example.com',
    createdAtMs: 1,
    updatedAtMs: 1,
  };
}

test('buildHeroCards falls back to 3 labelled placeholders when fewer than 2 teasers exist', () => {
  assert.equal(buildHeroCards([], PLACEHOLDERS, FALLBACK_ASSETS).length, 3);
  assert.equal(
    buildHeroCards([makeTeaser('1', 'Physics')], PLACEHOLDERS, FALLBACK_ASSETS)[0].isPlaceholder,
    true,
  );
});

test('buildHeroCards uses live teaser videos when 2 or more teasers exist', () => {
  const teasers = [makeTeaser('1', 'Physics'), makeTeaser('2', 'Chemistry')];
  const cards = buildHeroCards(teasers, PLACEHOLDERS, FALLBACK_ASSETS);
  assert.equal(cards.length, 2);
  assert.equal(cards[0].isPlaceholder, false);
  assert.equal(cards[0].youtubeId, 'dQw4w9WgXcQ');
  assert.equal(cards[1].subject, 'Chemistry');
});

test('getNextCardIndex and getStackDepth loop cleanly through all cards', () => {
  assert.equal(getNextCardIndex(0, 3), 1);
  assert.equal(getNextCardIndex(2, 3), 0);
  assert.equal(getStackDepth(0, 0, 3), 0);
  assert.equal(getStackDepth(1, 0, 3), 1);
  assert.equal(getStackDepth(2, 0, 3), 2);
  assert.equal(getStackDepth(0, 1, 3), 2);
});

test('isLeftSwipe detects intentional horizontal left swipes only', () => {
  assert.equal(isLeftSwipe(-60, 5), true);
  assert.equal(isLeftSwipe(-30, 0), false);
  assert.equal(isLeftSwipe(60, 0), false);
  assert.equal(isLeftSwipe(-50, 80), false);
});
