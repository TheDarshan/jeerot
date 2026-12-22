export type Subject = 'Physics' | 'Chemistry' | 'Maths';

export const TARGET_YEARS = ['2026', '2027', '2028', '2029'] as const;
export type TargetYear = (typeof TARGET_YEARS)[number];

export const SUBJECTS: readonly Subject[] = ['Physics', 'Chemistry', 'Maths'];

/**
 * Single source of truth for JEEROT branding and admin configuration.
 * Rename the platform or change the admin email here to update everywhere.
 */
export const SITE_CONFIG = {
  brandName: 'JEEROT',
  brandPrefix: 'JEE',
  brandAccent: 'ROT',
  tagline: 'Rot your screen time, not your rank.',
  footerNote: 'Independent platform, not affiliated with NTA or the IITs.',
  adminEmail: 'bansaldarshan07@gmail.com',
  plannedPrice: '₹99/month',
  statusBadge: 'Work in progress',
  heroHeadline: 'Your reels addiction, now with Physics.',
  heroSubtext:
    'Short, animated JEE concept videos built to hold your attention. Zero fluff, fast visuals, and one quick question before you swipe away.',
  assets: {
    hero: '/src/assets/images/hero_physics_navy_1797931038893.jpg',
    Physics: '/src/assets/images/teaser_physics_navy_1797931041885.jpg',
    Chemistry: '/src/assets/images/teaser_chemistry_navy_1797931041346.jpg',
    Maths: '/src/assets/images/teaser_maths_navy_1797931041852.jpg',
  },
} as const;

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'what-is-it',
    question: 'What exactly is JEEROT?',
    answer:
      'JEEROT is a short-video learning platform built for JEE aspirants. Instead of hour-long lectures that lose your focus at minute seven, each video breaks one Physics, Chemistry, or Maths concept into a punchy vertical reel followed by a quick recall question.',
  },
  {
    id: 'is-it-brainrot',
    question: 'Is this actually serious JEE prep or just memes?',
    answer:
      'Serious concepts, playful delivery. The pacing, bold typography, and visual hooks are inspired by short-form feeds you already watch—without sacrificing mathematical accuracy or syllabus alignment.',
  },
  {
    id: 'do-i-pay-now',
    question: 'Do I have to pay anything to join the waitlist?',
    answer:
      'No. Joining the waitlist is completely free and there is no card or payment flow. The planned subscription after launch is ₹99/month.',
  },
  {
    id: 'what-happens-after',
    question: 'What happens to my email after I sign up?',
    answer:
      'We store your email and target JEE year solely to notify you when teasers and early access open up. Your email is private, never displayed publicly, and never sold to third parties.',
  },
  {
    id: 'when-videos',
    question: 'When will the full video library drop?',
    answer:
      'JEEROT is currently a work in progress. New teaser clips will appear right in the Teasers section above as soon as each batch is animated and checked.',
  },
  {
    id: 'official-affiliation',
    question: 'Is JEEROT affiliated with NTA, JEE Main, or the IITs?',
    answer:
      'No. JEEROT is an independent platform, not affiliated with NTA or the IITs.',
  },
];
