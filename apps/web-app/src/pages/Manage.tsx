import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/ui/Icon';
import { usePageMeta } from '../hooks/usePageMeta';
import { useManagementNote } from '../hooks/useManagementNote';
import type { SeoMeta } from '../types';

const MANAGE_META: SeoMeta = {
  title: 'Management · Antigravity Skills',
  description: 'Paste and save shared text for the Antigravity Skills project.',
  canonicalPath: '/manage',
};

function formatSavedAt(iso: string | null): string {
  if (!iso) return 'Not saved yet';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Not saved yet';
  return `Last saved ${parsed.toLocaleString()}`;
}

export function Manage(): React.ReactElement {
  usePageMeta(MANAGE_META);

  const { content, setContent, save, loading, saving, savedAt, error } = useManagementNote();
  const savedLabel = useMemo(() => formatSavedAt(savedAt), [savedAt]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 md:py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <Icon name="arrowLeft" size={16} />
        Back to catalog
      </Link>

      <header className="mt-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">Management</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Paste text below and save it. The note is shared and stored in Supabase.
        </p>
      </header>

      <div className="mt-6">
        <label htmlFor="management-note" className="sr-only">
          Shared note
        </label>
        <textarea
          id="management-note"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          disabled={loading}
          placeholder={loading ? 'Loading…' : 'Paste or type text here…'}
          rows={16}
          className="w-full resize-y rounded-[var(--radius-lg)] border border-[var(--stroke-subtle)] bg-[var(--surface-elevated)] px-4 py-3 font-mono text-sm leading-relaxed text-[var(--text-primary)] shadow-[var(--shadow-soft)] outline-none transition-colors focus:border-[var(--accent-border)] disabled:opacity-60"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[var(--text-muted)]" aria-live="polite">
          {saving ? 'Saving…' : savedLabel}
        </span>

        <button
          type="button"
          onClick={() => void save()}
          disabled={loading || saving}
          className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--accent-border)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] shadow-[var(--shadow-soft)] transition-all hover:shadow-[var(--shadow-medium)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Icon name={saving ? 'loader' : 'check'} size={16} className={saving ? 'animate-spin' : undefined} />
          {saving ? 'Saving' : 'Save'}
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-[var(--radius-sm)] border border-[var(--stroke-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--text-secondary)]"
        >
          <Icon name="alertCircle" size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export default Manage;
