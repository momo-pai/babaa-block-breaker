create table if not exists public.babaa_scores (
 id bigint generated always as identity primary key,
 name text not null check (char_length(trim(name)) between 1 and 16),
 score integer not null check (score >= 0),
 stage integer not null check (stage >= 1),
 created_at timestamptz not null default now()
);
alter table public.babaa_scores enable row level security;
create policy "Public leaderboard read" on public.babaa_scores for select to anon using (true);
create policy "Public leaderboard insert" on public.babaa_scores for insert to anon with check (true);
grant select, insert on public.babaa_scores to anon;
