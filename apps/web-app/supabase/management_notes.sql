-- Management notes: a single shared free-text document edited from the
-- app's /manage page. Run this in your Supabase project's SQL editor.
--
-- SECURITY NOTE: the web app talks to Supabase with the PUBLIC anon key, so
-- the policies below make this note readable and writable by anyone who can
-- reach the site. That is fine for a shared scratchpad, but do NOT store
-- secrets here. If the note must be private, put it behind Supabase Auth and
-- replace the `anon`/`public` policies with authenticated-only ones.

create table if not exists public.management_notes (
  id         text primary key,
  content    text        not null default '',
  updated_at timestamptz not null default now()
);

alter table public.management_notes enable row level security;

-- Read the shared note.
drop policy if exists "management_notes_read" on public.management_notes;
create policy "management_notes_read"
  on public.management_notes
  for select
  using (true);

-- Insert the shared note the first time it is saved.
drop policy if exists "management_notes_insert" on public.management_notes;
create policy "management_notes_insert"
  on public.management_notes
  for insert
  with check (true);

-- Update the shared note on subsequent saves.
drop policy if exists "management_notes_update" on public.management_notes;
create policy "management_notes_update"
  on public.management_notes
  for update
  using (true)
  with check (true);

-- Optional: seed the shared row so the first load returns an empty note.
insert into public.management_notes (id, content)
values ('shared', '')
on conflict (id) do nothing;
