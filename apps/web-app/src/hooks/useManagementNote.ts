import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// Single shared note document. The management page reads and writes this one row.
const NOTE_ID = 'shared';
const TABLE = 'management_notes';

export interface ManagementNoteState {
  content: string;
  setContent: (value: string) => void;
  save: () => Promise<void>;
  loading: boolean;
  saving: boolean;
  savedAt: string | null;
  error: string | null;
}

interface ManagementNoteRow {
  content: string | null;
  updated_at: string | null;
}

/**
 * Hook that loads and persists a single shared free-text note to Supabase.
 *
 * The row is keyed by a fixed id so everyone hitting the management page reads
 * and edits the same document. Writes use the public anon key, so the backing
 * table must expose select/insert/update to the `anon` role (see
 * apps/web-app/supabase/management_notes.sql).
 */
export function useManagementNote(): ManagementNoteState {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load(): Promise<void> {
      setLoading(true);
      setError(null);
      try {
        const { data, error: loadError } = await supabase
          .from(TABLE)
          .select('content, updated_at')
          .eq('id', NOTE_ID)
          .maybeSingle<ManagementNoteRow>();

        if (!active) return;

        if (loadError) {
          setError(loadError.message);
          return;
        }

        setContent(data?.content ?? '');
        setSavedAt(data?.updated_at ?? null);
      } catch (loadError) {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : 'Failed to load note.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  const save = useCallback(async (): Promise<void> => {
    if (saving) return;

    setSaving(true);
    setError(null);

    const updatedAt = new Date().toISOString();

    try {
      const { error: saveError } = await supabase
        .from(TABLE)
        .upsert({ id: NOTE_ID, content, updated_at: updatedAt }, { onConflict: 'id' });

      if (saveError) {
        setError(saveError.message);
        return;
      }

      setSavedAt(updatedAt);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to save note.');
    } finally {
      setSaving(false);
    }
  }, [content, saving]);

  return { content, setContent, save, loading, saving, savedAt, error };
}

export default useManagementNote;
