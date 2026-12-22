import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { SUBJECTS, type Subject, type TargetYear } from '../config/site';
import {
  auth,
  db,
  handleFirestoreError,
  isPermissionDeniedError,
  isQuotaExceededError,
  OperationType,
} from '../lib/firebase';
import {
  hashEmailKey,
  normalizeEmail,
  normalizeYouTubeUrl,
  validateTeaserInput,
  validateWaitlistInput,
  type TeaserInput,
  type TeaserVideo,
  type WaitlistEntryRecord,
  type WaitlistInput,
} from '../utils/validation';

function timestampToMs(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    const seconds = Number((value as { seconds?: unknown }).seconds);
    if (Number.isFinite(seconds)) {
      return seconds * 1000;
    }
  }
  return 0;
}

export type WaitlistSubmitResult =
  | { status: 'created'; email: string }
  | { status: 'duplicate'; email: string }
  | { status: 'quota_exceeded' }
  | { status: 'error'; message: string };

/**
 * Registers a student email on the waitlist.
 * Uses the SHA-256 hex digest of the normalized email as the document ID so
 * duplicate submissions collide with an existing doc (where `update` is denied).
 */
export async function submitWaitlistEntry(input: WaitlistInput): Promise<WaitlistSubmitResult> {
  const errors = validateWaitlistInput(input);
  if (errors) {
    return {
      status: 'error',
      message: errors.email || errors.targetYear || errors.consent || 'Invalid waitlist details.',
    };
  }

  const normalized = normalizeEmail(input.email);
  const emailKey = await hashEmailKey(normalized);
  const path = `waitlist/${emailKey}`;

  try {
    await setDoc(doc(db, 'waitlist', emailKey), {
      email: normalized,
      targetYear: input.targetYear as TargetYear,
      consent: true,
      source: 'landing_page',
      createdAt: serverTimestamp(),
    });
    return { status: 'created', email: normalized };
  } catch (error) {
    if (isQuotaExceededError(error)) {
      return { status: 'quota_exceeded' };
    }
    if (isPermissionDeniedError(error)) {
      return { status: 'duplicate', email: normalized };
    }
    console.error(`Waitlist write failed at ${path}:`, error);
    return {
      status: 'error',
      message: 'Could not save your spot right now. Please try again in a moment.',
    };
  }
}

/**
 * Fetches publicly visible teaser videos.
 * Explicitly constrains `subject in SUBJECTS` to satisfy Firestore `allow list` rules
 * without requiring composite indexes; sorts newest-first in memory.
 */
export async function fetchTeasers(): Promise<TeaserVideo[]> {
  const path = 'teasers';
  try {
    const q = query(
      collection(db, path),
      where('subject', 'in', [...SUBJECTS]),
      limit(60),
    );
    const snapshot = await getDocs(q);
    const items: TeaserVideo[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        title: String(data.title ?? ''),
        subject: (SUBJECTS.includes(data.subject as Subject) ? data.subject : 'Physics') as Subject,
        topic: String(data.topic ?? ''),
        youtubeUrl: String(data.youtubeUrl ?? ''),
        youtubeId: String(data.youtubeId ?? ''),
        createdBy: String(data.createdBy ?? ''),
        createdAtMs: timestampToMs(data.createdAt),
        updatedAtMs: timestampToMs(data.updatedAt),
      };
    });
    items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createTeaser(input: TeaserInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as admin to add a teaser.');
  }

  const { errors, youtubeId } = validateTeaserInput(input);
  if (errors || !youtubeId) {
    throw new Error(
      errors?.title || errors?.subject || errors?.topic || errors?.youtubeUrl || 'Invalid teaser details.',
    );
  }

  const path = 'teasers';
  try {
    const ref = await addDoc(collection(db, path), {
      title: input.title.trim(),
      subject: input.subject as Subject,
      topic: input.topic.trim(),
      youtubeUrl: normalizeYouTubeUrl(input.youtubeUrl),
      youtubeId,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTeaser(teaserId: string, input: TeaserInput): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as admin to edit a teaser.');
  }

  const { errors, youtubeId } = validateTeaserInput(input);
  if (errors || !youtubeId) {
    throw new Error(
      errors?.title || errors?.subject || errors?.topic || errors?.youtubeUrl || 'Invalid teaser details.',
    );
  }

  const path = `teasers/${teaserId}`;
  try {
    await updateDoc(doc(db, 'teasers', teaserId), {
      title: input.title.trim(),
      subject: input.subject as Subject,
      topic: input.topic.trim(),
      youtubeUrl: normalizeYouTubeUrl(input.youtubeUrl),
      youtubeId,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTeaser(teaserId: string): Promise<void> {
  const path = `teasers/${teaserId}`;
  try {
    await deleteDoc(doc(db, 'teasers', teaserId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Admin-only read of waitlist entries (enforced by Firestore security rules).
 */
export async function fetchWaitlistEntries(): Promise<WaitlistEntryRecord[]> {
  const path = 'waitlist';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(500));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        email: String(data.email ?? ''),
        targetYear: String(data.targetYear ?? '2027') as TargetYear,
        consent: Boolean(data.consent),
        createdAtMs: timestampToMs(data.createdAt),
        source: data.source ? String(data.source) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteWaitlistEntry(emailKey: string): Promise<void> {
  const path = `waitlist/${emailKey}`;
  try {
    await deleteDoc(doc(db, 'waitlist', emailKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
