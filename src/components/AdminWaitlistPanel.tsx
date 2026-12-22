import { useMemo, useState } from 'react';
import { Download, RefreshCw, Search, Trash2 } from 'lucide-react';
import { TARGET_YEARS } from '../config/site';
import { deleteWaitlistEntry } from '../services/firestoreService';
import {
  buildWaitlistCsv,
  formatJoinedDate,
  type WaitlistEntryRecord,
} from '../utils/validation';

interface AdminWaitlistPanelProps {
  entries: WaitlistEntryRecord[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function AdminWaitlistPanel({
  entries,
  loading,
  onRefresh,
}: AdminWaitlistPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [yearFilter, setYearFilter] = useState<string>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesYear = yearFilter === 'All' || entry.targetYear === yearFilter;
      const matchesSearch = !q || entry.email.toLowerCase().includes(q);
      return matchesYear && matchesSearch;
    });
  }, [entries, searchQuery, yearFilter]);

  const handleExportCsv = () => {
    const csv = buildWaitlistCsv(filteredEntries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.setAttribute('download', `jeerot-waitlist-${dateStamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteWaitlistEntry(id);
      setConfirmDeleteId(null);
      await onRefresh();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#0F1E3D]/12 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sticker-shadow-soft">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#172033]/50"
              aria-hidden="true"
            />
            <label htmlFor="waitlist-search" className="sr-only">
              Search waitlist by email
            </label>
            <input
              id="waitlist-search"
              type="search"
              placeholder="Search email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block min-h-10 w-full rounded-xl border border-[#0F1E3D]/20 bg-[#F8F7F2] pl-10 pr-3 text-sm text-[#172033] placeholder:text-[#172033]/45 focus:border-[#2456E6] focus:outline-none"
            />
          </div>

          <label htmlFor="waitlist-year-filter" className="sr-only">
            Filter by target JEE year
          </label>
          <select
            id="waitlist-year-filter"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="min-h-10 rounded-xl border border-[#0F1E3D]/20 bg-[#F8F7F2] px-3 text-sm font-medium tabular-nums text-[#172033] focus:border-[#2456E6] focus:outline-none"
          >
            <option value="All">All years</option>
            {TARGET_YEARS.map((y) => (
              <option key={y} value={y}>
                JEE {y}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void onRefresh()}
            disabled={loading}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#0F1E3D]/20 px-3.5 text-sm font-medium text-[#0F1E3D] hover:bg-[#F8F7F2] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredEntries.length === 0}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#2456E6] px-4 text-sm font-bold text-white hover:bg-[#1D47C4] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      <p className="font-mono text-xs tabular-nums text-[#172033]/70">
        Showing {filteredEntries.length} of {entries.length} signups
      </p>

      {/* Signups Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#0F1E3D]/12 bg-white sticker-shadow-soft">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#172033]/75">Loading signups...</div>
        ) : filteredEntries.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-lg font-bold text-[#0F1E3D]">No signups found</p>
            <p className="mt-1 text-sm text-[#172033]/75">
              {entries.length === 0
                ? 'Waitlist submissions from the landing page will show up here.'
                : 'Try clearing your search or target year filter.'}
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#0F1E3D]/10 text-xs font-semibold text-[#0F1E3D]/70">
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Target year</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0F1E3D]/8">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F8F7F2]/80">
                  <td className="px-5 py-3.5 font-mono text-[#0F1E3D]">{entry.email}</td>
                  <td className="px-5 py-3.5 font-mono tabular-nums text-[#172033]">
                    JEE {entry.targetYear}
                  </td>
                  <td className="px-5 py-3.5 font-mono tabular-nums text-[#172033]/75">
                    {formatJoinedDate(entry.createdAtMs)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {confirmDeleteId === entry.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === entry.id}
                          onClick={() => void handleDelete(entry.id)}
                          className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                        >
                          {deletingId === entry.id ? 'Removing...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-[#0F1E3D]/20 px-2.5 py-1.5 text-xs text-[#172033] hover:bg-[#F8F7F2] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        aria-label={`Delete signup ${entry.email}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#172033]/60 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
