-- Run this in your Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- It creates the table that stores all ad generation jobs

create table if not exists ad_jobs (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz default now(),
  render_id       text not null,
  source_url      text,
  business_name   text,
  tagline         text,
  scene1          text,
  scene2          text,
  scene3          text,
  cta             text,
  primary_color   text,
  status          text default 'planned',  -- planned | rendering | succeeded | failed
  video_url       text
);

-- Optional: allow public read (for demo purposes)
-- In production, lock this down with RLS policies
alter table ad_jobs enable row level security;

create policy "Allow all for now"
  on ad_jobs
  for all
  using (true)
  with check (true);
