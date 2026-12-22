import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Loader2, LogOut, ShieldAlert } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useAuth } from '../contexts/AuthContext';
import { fetchTeasers, fetchWaitlistEntries } from '../services/firestoreService';
import type { TeaserVideo, WaitlistEntryRecord } from '../utils/validation';
import { AdminTeasersPanel } from './AdminTeasersPanel';
import { AdminWaitlistPanel } from './AdminWaitlistPanel';
import { BrandLogo } from './BrandLogo';

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

type AdminTab = 'teasers' | 'waitlist';

export function AdminPage({ onNavigate }: AdminPageProps) {
  const { user, authReady, isAdmin, signingIn, authError, signInWithGoogle, signOutUser } =
    useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('teasers');
  const [teasers, setTeasers] = useState<TeaserVideo[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntryRecord[]>([]);
  const [loadingTeasers, setLoadingTeasers] = useState(false);
  const [loadingWaitlist, setLoadingWaitlist] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const loadTeasers = useCallback(async () => {
    setLoadingTeasers(true);
    try {
      const items = await fetchTeasers();
      setTeasers(items);
    } catch {
      setDataError('Could not load teasers from Firestore.');
    } finally {
      setLoadingTeasers(false);
    }
  }, []);

  const loadWaitlist = useCallback(async () => {
    setLoadingWaitlist(true);
    try {
      const items = await fetchWaitlistEntries();
      setWaitlist(items);
    } catch {
      setDataError('Could not load waitlist entries. Verify admin rules and account.');
    } finally {
      setLoadingWaitlist(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    setDataError(null);
    void loadTeasers();
    void loadWaitlist();
  }, [authReady, isAdmin, loadTeasers, loadWaitlist]);

  // Loading Auth state
  if (!authReady) {
    return (
      <main className="min-h-screen bg-[#F8F7F2] flex items-center justify-center px-6">
        <div className="flex items-center gap-3 text-sm text-[#172033]/80">
          <Loader2 className="h-5 w-5 animate-spin text-[#2456E6]" aria-hidden="true" />
          Checking admin access...
        </div>
      </main>
    );
  }

  // Unauthenticated sign-in gate
  if (!user) {
    return (
      <main className="min-h-screen bg-[#F8F7F2] bg-grid-subtle flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border-2 border-[#0F1E3D]/15 bg-white p-8 sticker-shadow">
          <BrandLogo size="lg" variant="light" />
          <h1 className="mt-5 font-display text-2xl font-bold text-[#0F1E3D]">
            Admin sign-in
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#172033]/80">
            Restricted access for managing {SITE_CONFIG.brandName} teaser videos and waitlist
            signups. Only the authorized admin account can enter.
          </p>

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void signInWithGoogle()}
            className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl border-2 border-[#0F1E3D] bg-[#2456E6] px-5 text-sm font-bold text-white sticker-shadow transition-transform hover:-translate-y-0.5 hover:bg-[#1D47C4] disabled:opacity-60 cursor-pointer"
          >
            {signingIn ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing in...
              </>
            ) : (
              'Sign in with Google'
            )}
          </button>

          {authError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#2456E6] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to {SITE_CONFIG.brandName}
          </button>
        </div>
      </main>
    );
  }

  // Signed in with non-admin Google account
  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-[#F8F7F2] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border border-rose-300 bg-white p-8 sticker-shadow-soft">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[#0F1E3D]">
            Access restricted
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#172033]/80">
            You are signed in as{' '}
            <span className="font-mono font-semibold text-[#0F1E3D]">{user.email}</span>, which is
            not authorized to view the waitlist or edit teasers.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#2456E6] px-4 text-sm font-bold text-white hover:bg-[#1D47C4] cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Switch account
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#0F1E3D]/20 px-4 text-sm font-semibold text-[#0F1E3D] hover:bg-[#F8F7F2] cursor-pointer"
            >
              Back home
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Authorized Admin Dashboard
  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#172033]">
      <header className="sticky top-0 z-30 border-b border-[#0F1E3D]/10 bg-[#0F1E3D] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              aria-label={`Back to ${SITE_CONFIG.brandName} homepage`}
            >
              <BrandLogo variant="navy" />
            </a>
            <span className="text-sm font-medium text-white/75 whitespace-nowrap">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden font-mono text-xs text-white/75 md:inline">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/25 px-3.5 text-sm font-medium text-white hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0F1E3D]">
              Studio dashboard
            </h1>
            <p className="mt-1 text-sm text-[#172033]/75">
              Manage YouTube teaser drops and inspect or export waitlist signups.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Admin sections"
            className="inline-flex rounded-xl border border-[#0F1E3D]/15 bg-white p-1"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'teasers'}
              onClick={() => setActiveTab('teasers')}
              className={`min-h-10 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'teasers'
                  ? 'bg-[#2456E6] text-white'
                  : 'text-[#172033] hover:text-[#2456E6]'
              }`}
            >
              Teasers ({teasers.length})
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'waitlist'}
              onClick={() => setActiveTab('waitlist')}
              className={`min-h-10 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'waitlist'
                  ? 'bg-[#2456E6] text-white'
                  : 'text-[#172033] hover:text-[#2456E6]'
              }`}
            >
              Waitlist ({waitlist.length})
            </button>
          </div>
        </div>

        {dataError && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
            <span>{dataError}</span>
          </div>
        )}

        <div className="mt-8">
          {activeTab === 'teasers' ? (
            <AdminTeasersPanel
              teasers={teasers}
              loading={loadingTeasers}
              onRefresh={loadTeasers}
            />
          ) : (
            <AdminWaitlistPanel
              entries={waitlist}
              loading={loadingWaitlist}
              onRefresh={loadWaitlist}
            />
          )}
        </div>
      </main>
    </div>
  );
}
