-- ==============================================================================
-- VAJRA X - SUPABASE DATABASE SCHEMA, RLS POLICIES & AUTH PROFILE TRIGGER
-- Paste and run this entire script in: Supabase Dashboard -> SQL Editor
-- ==============================================================================

-- 1. User Profiles Table (automatically populated on Google / GitHub / Email signup)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  username text,
  full_name text,
  avatar_url text,
  provider text default 'email',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Trigger function to auto-create profile on new auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, username, full_name, avatar_url, provider)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'username',
      new.raw_user_meta_data->>'user_name',
      split_part(new.email, '@', 1)
    ),
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data->>'avatar_url',
    coalesce(new.raw_app_meta_data->>'provider', 'email')
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
    provider = excluded.provider;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Domain Verifications Table (matches backend DomainVerification model + user_id)
create table if not exists public.domain_verifications (
  id serial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  domain varchar(255) unique not null,
  verification_token varchar(64) not null,
  is_verified boolean default false,
  verified_at timestamptz,
  verification_method varchar(50),
  created_at timestamptz default now()
);

create index if not exists ix_domain_verifications_domain on public.domain_verifications(domain);
create index if not exists ix_domain_verifications_user_id on public.domain_verifications(user_id);

alter table public.domain_verifications enable row level security;

drop policy if exists "Users manage own domain verifications" on public.domain_verifications;
create policy "Users manage own domain verifications"
  on public.domain_verifications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Scans Table (matches backend Scan model + user_id)
create table if not exists public.scans (
  id serial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  target_url varchar(500) not null,
  domain varchar(255) not null,
  status varchar(50) default 'completed',
  duration_seconds double precision default 0.0,
  score integer default 100,
  critical_count integer default 0,
  high_count integer default 0,
  medium_count integer default 0,
  low_count integer default 0,
  info_count integer default 0,
  is_deleted boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists ix_scans_is_deleted on public.scans(is_deleted);

create index if not exists ix_scans_user_id on public.scans(user_id);
create index if not exists ix_scans_domain on public.scans(domain);
create index if not exists ix_scans_target_url on public.scans(target_url);
create index if not exists ix_scans_created_at on public.scans(created_at desc);

alter table public.scans enable row level security;

drop policy if exists "Users manage own scans" on public.scans;
create policy "Users manage own scans"
  on public.scans for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Findings Table (matches backend Finding model + cascade delete)
create table if not exists public.findings (
  id serial primary key,
  scan_id integer not null references public.scans(id) on delete cascade,
  category varchar(100) not null,
  rule_id varchar(100) not null,
  title varchar(255) not null,
  severity varchar(50) not null,
  description text not null,
  evidence jsonb,
  ai_explanation text,
  ai_impact text,
  ai_remediation_guide text,
  ai_remediation_snippets jsonb,
  verification_status varchar(50) default 'unverified',
  verified_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists ix_findings_scan_id on public.findings(scan_id);
create index if not exists ix_findings_rule_id on public.findings(rule_id);

alter table public.findings enable row level security;

drop policy if exists "Users manage findings for own scans" on public.findings;
create policy "Users manage findings for own scans"
  on public.findings for all
  using (
    exists (
      select 1 from public.scans s
      where s.id = findings.scan_id and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.scans s
      where s.id = findings.scan_id and s.user_id = auth.uid()
    )
  );

-- 5. Helper RPC to verify if an email is registered (for Forgot Password validation)
create or replace function public.check_email_exists(user_email text)
returns boolean
language sql
security definer set search_path = auth, public
as $$
  select exists (
    select 1 from auth.users where lower(email) = lower(user_email)
  );
$$;

grant execute on function public.check_email_exists(text) to anon, authenticated;
