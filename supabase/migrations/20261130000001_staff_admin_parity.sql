alter table public.staff_profiles
  add column if not exists email text;

update public.staff_profiles as staff
set email = auth_user.email
from auth.users as auth_user
where auth_user.id = staff.id
  and staff.email is null;

create unique index if not exists staff_profiles_email_unique_idx
  on public.staff_profiles (email)
  where email is not null;

alter table public.announcements
  add column if not exists created_by uuid references public.staff_profiles (id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.staff_login_verifications (
  email text primary key,
  code_digest text not null,
  expires_at timestamptz not null,
  attempts smallint not null default 0 check (attempts between 0 and 5),
  sent_at timestamptz not null default now()
);

alter table public.staff_login_verifications enable row level security;
revoke all on public.staff_login_verifications from anon, authenticated;
grant all on public.staff_login_verifications to service_role;
