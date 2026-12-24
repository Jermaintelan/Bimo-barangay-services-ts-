create table public.resident_login_challenges (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  code_digest text not null,
  expires_at timestamptz not null,
  attempts smallint not null default 0 check (attempts between 0 and 5),
  sent_at timestamptz not null default now(),
  consumed_at timestamptz
);

alter table public.resident_login_challenges enable row level security;
revoke all on public.resident_login_challenges from anon, authenticated;
