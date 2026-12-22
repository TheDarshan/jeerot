import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { SITE_CONFIG, SUBJECTS, type Subject } from '../config/site';
import {
  createTeaser,
  deleteTeaser,
  updateTeaser,
} from '../services/firestoreService';
import {
  extractYouTubeId,
  getYouTubeThumbnailUrl,
  validateTeaserInput,
  type TeaserValidationErrors,
  type TeaserVideo,
} from '../utils/validation';

interface AdminTeasersPanelProps {
  teasers: TeaserVideo[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function AdminTeasersPanel({
  teasers,
  loading,
  onRefresh,
}: AdminTeasersPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Subject>('Physics');
  const [topic, setTopic] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [errors, setErrors] = useState<TeaserValidationErrors>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const previewYoutubeId = useMemo(() => extractYouTubeId(youtubeUrl), [youtubeUrl]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubject('Physics');
    setTopic('');
    setYoutubeUrl('');
    setErrors({});
  };

  const handleEdit = (video: TeaserVideo) => {
    setEditingId(video.id);
    setTitle(video.title);
    setSubject(video.subject);
    setTopic(video.topic);
    setYoutubeUrl(video.youtubeUrl);
    setErrors({});
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const validation = validateTeaserInput({ title, subject, topic, youtubeUrl });
    if (validation.errors) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      if (editingId) {
        await updateTeaser(editingId, { title, subject, topic, youtubeUrl });
        setFeedback({ kind: 'success', text: 'Teaser updated.' });
      } else {
        await createTeaser({ title, subject, topic, youtubeUrl });
        setFeedback({ kind: 'success', text: 'Teaser added and live on the homepage.' });
      }
      resetForm();
      await onRefresh();
    } catch (error) {
      console.error(error);
      setFeedback({
        kind: 'error',
        text: 'Could not save teaser. Check the fields and try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setFeedback(null);
    try {
      await deleteTeaser(id);
      if (editingId === id) {
        resetForm();
      }
      setConfirmDeleteId(null);
      setFeedback({ kind: 'success', text: 'Teaser deleted.' });
      await onRefresh();
    } catch (error) {
      console.error(error);
      setFeedback({ kind: 'error', text: 'Could not delete teaser.' });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-[#0F1E3D]/12 bg-white p-6 lg:col-span-5 lg:self-start sticker-shadow-soft"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0F1E3D]">
            {editingId ? 'Edit teaser' : 'Add teaser video'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#172033] hover:bg-[#F8F7F2] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancel
            </button>
          )}
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="teaser-url" className="block text-sm font-semibold text-[#0F1E3D]">
              YouTube link
            </label>
            <input
              id="teaser-url"
              type="url"
              placeholder="https://youtube.com/shorts/..."
              value={youtubeUrl}
              onChange={(e) => {
                setYoutubeUrl(e.target.value);
                if (errors.youtubeUrl) setErrors((p) => ({ ...p, youtubeUrl: undefined }));
              }}
              aria-invalid={Boolean(errors.youtubeUrl)}
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0F1E3D]/20 bg-[#F8F7F2] px-3.5 text-sm text-[#172033] placeholder:text-[#172033]/45 focus:border-[#2456E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2456E6]/25"
            />
            {errors.youtubeUrl && (
              <p className="mt-1.5 text-xs text-rose-700">{errors.youtubeUrl}</p>
            )}
          </div>

          {previewYoutubeId && (
            <div className="overflow-hidden rounded-xl border border-[#0F1E3D]/12 bg-[#F8F7F2]">
              <img
                src={getYouTubeThumbnailUrl(previewYoutubeId)}
                alt="YouTube thumbnail preview"
                referrerPolicy="no-referrer"
                className="aspect-video w-full object-cover"
              />
              <p className="px-3 py-2 font-mono text-xs text-[#172033]/75">
                Detected ID: {previewYoutubeId}
              </p>
            </div>
          )}

          <div>
            <label htmlFor="teaser-title" className="block text-sm font-semibold text-[#0F1E3D]">
              Title
            </label>
            <input
              id="teaser-title"
              type="text"
              placeholder="Projectile range in 45 seconds"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
              }}
              aria-invalid={Boolean(errors.title)}
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0F1E3D]/20 bg-[#F8F7F2] px-3.5 text-sm text-[#172033] placeholder:text-[#172033]/45 focus:border-[#2456E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2456E6]/25"
            />
            {errors.title && <p className="mt-1.5 text-xs text-rose-700">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="teaser-subject" className="block text-sm font-semibold text-[#0F1E3D]">
                Subject
              </label>
              <select
                id="teaser-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value as Subject)}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0F1E3D]/20 bg-[#F8F7F2] px-3.5 text-sm text-[#172033] focus:border-[#2456E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2456E6]/25"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s} className="bg-white">
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="teaser-topic" className="block text-sm font-semibold text-[#0F1E3D]">
                Topic
              </label>
              <input
                id="teaser-topic"
                type="text"
                placeholder="Kinematics"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (errors.topic) setErrors((p) => ({ ...p, topic: undefined }));
                }}
                aria-invalid={Boolean(errors.topic)}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-[#0F1E3D]/20 bg-[#F8F7F2] px-3.5 text-sm text-[#172033] placeholder:text-[#172033]/45 focus:border-[#2456E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2456E6]/25"
              />
              {errors.topic && <p className="mt-1.5 text-xs text-rose-700">{errors.topic}</p>}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2456E6] px-4 text-sm font-bold text-white transition-colors hover:bg-[#1D47C4] disabled:opacity-60 cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving...
            </>
          ) : editingId ? (
            'Save changes'
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add teaser
            </>
          )}
        </button>

        {feedback && (
          <div
            role={feedback.kind === 'error' ? 'alert' : 'status'}
            className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
              feedback.kind === 'success'
                ? 'border-[#2456E6]/35 bg-[#2456E6]/10 text-[#0F1E3D]'
                : 'border-rose-300 bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.kind === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2456E6]" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </form>

      {/* Teasers List */}
      <div className="lg:col-span-7">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0F1E3D]">
            Live teasers{' '}
            <span className="font-mono text-sm font-normal tabular-nums text-[#172033]/65">
              ({teasers.length})
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="mt-4 space-y-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-24 rounded-2xl border border-[#0F1E3D]/10 bg-white animate-pulse"
              />
            ))}
          </div>
        ) : teasers.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#0F1E3D]/20 bg-white p-8 text-center">
            <p className="font-display text-lg font-bold text-[#0F1E3D]">
              No teaser videos yet
            </p>
            <p className="mt-1 text-sm text-[#172033]/75">
              The homepage is currently showing &ldquo;Cooking...&rdquo; cards. Paste a YouTube
              link to publish your first teaser.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {teasers.map((video) => (
              <li
                key={video.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#0F1E3D]/12 bg-white p-4 sm:flex-row sm:items-center sticker-shadow-soft"
              >
                <img
                  src={getYouTubeThumbnailUrl(video.youtubeId) || SITE_CONFIG.assets[video.subject]}
                  alt={video.title}
                  referrerPolicy="no-referrer"
                  className="aspect-video w-full rounded-xl object-cover sm:w-32 shrink-0 bg-[#0F1E3D]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#2456E6]">
                    {video.subject}
                    <span aria-hidden="true" className="mx-1.5 text-[#172033]/35">
                      ·
                    </span>
                    <span className="text-[#172033]/80">{video.topic}</span>
                  </p>
                  <h3 className="mt-1 truncate font-display text-base font-bold text-[#0F1E3D]">
                    {video.title}
                  </h3>
                  <a
                    href={video.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#2456E6] hover:underline"
                  >
                    Open on YouTube
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(video)}
                    aria-label={`Edit ${video.title}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#0F1E3D]/18 px-3 text-xs font-semibold text-[#0F1E3D] hover:bg-[#F8F7F2] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>

                  {confirmDeleteId === video.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingId === video.id}
                        onClick={() => handleDelete(video.id)}
                        className="inline-flex h-10 items-center rounded-xl bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                      >
                        {deletingId === video.id ? 'Deleting...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex h-10 items-center rounded-xl border border-[#0F1E3D]/18 px-2.5 text-xs text-[#172033] hover:bg-[#F8F7F2] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(video.id)}
                      aria-label={`Delete ${video.title}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-300 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
