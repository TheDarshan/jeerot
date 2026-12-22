import { SUBJECTS, TARGET_YEARS, type Subject, type TargetYear } from '../config/site';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const YOUTUBE_URL_REGEX = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/.+$/;
export const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export const FIELD_LIMITS = {
  emailMin: 5,
  emailMax: 254,
  titleMin: 2,
  titleMax: 120,
  topicMin: 2,
  topicMax: 80,
  youtubeUrlMin: 10,
  youtubeUrlMax: 300,
} as const;

export interface WaitlistInput {
  email: string;
  targetYear: string;
  consent: boolean;
}

export interface WaitlistValidationErrors {
  email?: string;
  targetYear?: string;
  consent?: string;
}

export interface TeaserInput {
  title: string;
  subject: string;
  topic: string;
  youtubeUrl: string;
}

export interface TeaserValidationErrors {
  title?: string;
  subject?: string;
  topic?: string;
  youtubeUrl?: string;
}

export interface TeaserVideo {
  id: string;
  title: string;
  subject: Subject;
  topic: string;
  youtubeUrl: string;
  youtubeId: string;
  createdBy: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface WaitlistEntryRecord {
  id: string;
  email: string;
  targetYear: TargetYear;
  consent: boolean;
  createdAtMs: number;
  source?: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return 'Enter your email address.';
  }
  if (normalized.length < FIELD_LIMITS.emailMin || normalized.length > FIELD_LIMITS.emailMax) {
    return `Email must be between ${FIELD_LIMITS.emailMin} and ${FIELD_LIMITS.emailMax} characters.`;
  }
  if (!EMAIL_REGEX.test(normalized)) {
    return 'Enter a valid email address (for example, name@example.com).';
  }
  return null;
}

export function validateWaitlistInput(input: WaitlistInput): WaitlistValidationErrors | null {
  const errors: WaitlistValidationErrors = {};
  const emailError = validateEmail(input.email);
  if (emailError) {
    errors.email = emailError;
  }
  if (!TARGET_YEARS.includes(input.targetYear as TargetYear)) {
    errors.targetYear = 'Select your target JEE year.';
  }
  if (!input.consent) {
    errors.consent = 'Please check the consent box to join the waitlist.';
  }
  return Object.keys(errors).length > 0 ? errors : null;
}

/**
 * Extracts a canonical 11-character YouTube video ID from standard watch,
 * Shorts, embed, live, or youtu.be URLs.
 */
export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > FIELD_LIMITS.youtubeUrlMax) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  const allowedHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']);
  if (!allowedHosts.has(host)) {
    return null;
  }

  let candidate: string | null = null;

  if (host === 'youtu.be') {
    const segment = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    candidate = segment;
  } else {
    if (parsed.pathname === '/watch') {
      candidate = parsed.searchParams.get('v');
    } else {
      const match = parsed.pathname.match(/^\/(shorts|embed|live)\/([a-zA-Z0-9_-]{11})(?:[/?]|$)/);
      if (match) {
        candidate = match[2];
      }
    }
  }

  if (!candidate || !YOUTUBE_ID_REGEX.test(candidate)) {
    return null;
  }

  return candidate;
}

export function normalizeYouTubeUrl(rawUrl: string): string {
  return rawUrl.trim();
}

export function getYouTubeThumbnailUrl(youtubeId: string): string {
  if (!YOUTUBE_ID_REGEX.test(youtubeId)) {
    return '';
  }
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

export function getYouTubeEmbedUrl(youtubeId: string): string {
  if (!YOUTUBE_ID_REGEX.test(youtubeId)) {
    return '';
  }
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`;
}

export function validateTeaserInput(input: TeaserInput): {
  errors: TeaserValidationErrors | null;
  youtubeId: string | null;
} {
  const errors: TeaserValidationErrors = {};
  const title = input.title.trim();
  const topic = input.topic.trim();
  const youtubeUrl = normalizeYouTubeUrl(input.youtubeUrl);

  if (title.length < FIELD_LIMITS.titleMin || title.length > FIELD_LIMITS.titleMax) {
    errors.title = `Title must be ${FIELD_LIMITS.titleMin}–${FIELD_LIMITS.titleMax} characters.`;
  }

  if (!SUBJECTS.includes(input.subject as Subject)) {
    errors.subject = 'Choose Physics, Chemistry, or Maths.';
  }

  if (topic.length < FIELD_LIMITS.topicMin || topic.length > FIELD_LIMITS.topicMax) {
    errors.topic = `Topic must be ${FIELD_LIMITS.topicMin}–${FIELD_LIMITS.topicMax} characters.`;
  }

  const youtubeId = extractYouTubeId(youtubeUrl);
  if (
    !youtubeUrl ||
    youtubeUrl.length < FIELD_LIMITS.youtubeUrlMin ||
    youtubeUrl.length > FIELD_LIMITS.youtubeUrlMax ||
    !YOUTUBE_URL_REGEX.test(youtubeUrl) ||
    !youtubeId
  ) {
    errors.youtubeUrl =
      'Paste a valid https:// YouTube video or Shorts link (youtube.com or youtu.be).';
  }

  return {
    errors: Object.keys(errors).length > 0 ? errors : null,
    youtubeId,
  };
}

export function filterTeasers(
  teasers: readonly TeaserVideo[],
  filter: 'All' | Subject,
): TeaserVideo[] {
  if (filter === 'All') {
    return [...teasers];
  }
  return teasers.filter((item) => item.subject === filter);
}

/**
 * Escapes a CSV cell and neutralizes spreadsheet formula injection prefixes.
 */
export function escapeCsvCell(value: string): string {
  const trimmed = value.replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function buildWaitlistCsv(entries: readonly WaitlistEntryRecord[]): string {
  const header = ['Email', 'Target JEE Year', 'Consent', 'Joined At (ISO)'].join(',');
  const rows = entries.map((entry) => {
    const isoDate = entry.createdAtMs ? new Date(entry.createdAtMs).toISOString() : '';
    return [
      escapeCsvCell(entry.email),
      escapeCsvCell(entry.targetYear),
      escapeCsvCell(entry.consent ? 'Yes' : 'No'),
      escapeCsvCell(isoDate),
    ].join(',');
  });
  return [header, ...rows].join('\n');
}

/**
 * Computes a deterministic 64-char lowercase SHA-256 hex key from normalized email.
 * Matches firestore.rules isValidEmailKey() so duplicate signups hit the same doc ID.
 */
export async function hashEmailKey(email: string): Promise<string> {
  const normalized = normalizeEmail(email);
  const data = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(digest);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function formatJoinedDate(timestampMs: number): string {
  if (!timestampMs) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(timestampMs));
  } catch {
    return '';
  }
}
