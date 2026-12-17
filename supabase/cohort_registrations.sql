-- Run once in the Supabase SQL editor.
create table public.cohort_registrations (
  id uuid primary key default gen_random_uuid(),
  registration_number integer not null unique,
  created_at timestamptz not null default now(),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  gender text not null,
  country text not null,
  state text not null,
  employment_status text not null,
  education_level text not null,
  course text not null,
  prior_experience text not null,
  job_support text not null,
  referral_code text,
  terms_accepted boolean not null default true,
  amount integer not null,
  payment_reference text unique,
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed')),
  paid_at timestamptz
);

-- No policies: only the server's service-role key can read/write.
alter table public.cohort_registrations enable row level security;
