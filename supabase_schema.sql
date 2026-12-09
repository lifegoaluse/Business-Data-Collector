-- Run this in Supabase Dashboard -> SQL Editor -> New Query

create table if not exists public.submissions (
  id text primary key,
  reference_number text not null,
  workspace_id text not null,
  collection_request_id text,
  invitation_id text,
  company_id text,
  form_id text not null,
  form_version integer not null default 1,
  respondent_name text,
  respondent_email text,
  status text not null default 'in_progress',
  completion_percentage integer not null default 0,
  answers jsonb not null default '{}'::jsonb,
  response_states jsonb not null default '{}'::jsonb,
  files jsonb not null default '[]'::jsonb,
  reviews jsonb not null default '{}'::jsonb,
  correction_requests jsonb not null default '[]'::jsonb,
  last_saved_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.submissions enable row level security;

-- Allow respondents and admins to read/insert/update submissions
create policy "Allow public read submissions"
  on public.submissions for select
  using (true);

create policy "Allow public insert submissions"
  on public.submissions for insert
  with check (true);

create policy "Allow public update submissions"
  on public.submissions for update
  using (true);
