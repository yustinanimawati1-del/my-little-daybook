-- =========================================================
-- My Little Daybook — Supabase Schema, RLS & Premium Activation
-- Safe to run multiple times (idempotent)
-- =========================================================

create extension if not exists pgcrypto;

-- 1. Profiles Table (1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  profile_data jsonb not null default '{}'::jsonb,
  role text not null default 'user',
  premium_status text not null default 'free',
  premium_plan text not null default 'free',
  premium_expires_at timestamptz null,
  activated_at timestamptz null,
  activated_code_id uuid null,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists role text not null default 'user';
alter table public.profiles add column if not exists premium_status text not null default 'free';
alter table public.profiles add column if not exists premium_plan text not null default 'free';
alter table public.profiles add column if not exists premium_expires_at timestamptz null;
alter table public.profiles add column if not exists activated_at timestamptz null;
alter table public.profiles add column if not exists activated_code_id uuid null;

alter table public.profiles enable row level security;

-- Helper: Check if current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Trigger: Prevent non-admin users from modifying role or premium entitlement columns
create or replace function public.guard_profile_entitlement_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('app.bypass_entitlement_guard', true) = 'on' then
    return new;
  end if;

  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.role := 'user';
      new.premium_status := 'free';
      new.premium_plan := 'free';
      new.premium_expires_at := null;
      new.activated_at := null;
      new.activated_code_id := null;
    elsif tg_op = 'UPDATE' then
      new.role := old.role;
      new.premium_status := old.premium_status;
      new.premium_plan := old.premium_plan;
      new.premium_expires_at := old.premium_expires_at;
      new.activated_at := old.activated_at;
      new.activated_code_id := old.activated_code_id;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_entitlement_columns on public.profiles;
create trigger trg_guard_profile_entitlement_columns
  before insert or update on public.profiles
  for each row execute function public.guard_profile_entitlement_columns();

-- Auto-create profile when a new auth.users row is created
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, profile_data)
  values (
    new.id,
    coalesce(new.email, ''),
    jsonb_build_object(
      'id', new.id,
      'email', coalesce(new.email, ''),
      'displayName', coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, ''), '@', 1))
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

drop policy if exists "Users can delete their own profile" on public.profiles;
create policy "Users can delete their own profile"
  on public.profiles for delete
  using (auth.uid() = id);

-- 2. Planner Snapshots Table (Private user-scoped planner & Letters to Future Me)
create table if not exists public.planner_snapshots (
  user_id uuid primary key references auth.users (id) on delete cascade,
  snapshot_data jsonb not null default '{}'::jsonb,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.planner_snapshots enable row level security;

drop policy if exists "Users can view their own planner snapshot" on public.planner_snapshots;
create policy "Users can view their own planner snapshot"
  on public.planner_snapshots for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own planner snapshot" on public.planner_snapshots;
create policy "Users can insert their own planner snapshot"
  on public.planner_snapshots for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own planner snapshot" on public.planner_snapshots;
create policy "Users can update their own planner snapshot"
  on public.planner_snapshots for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own planner snapshot" on public.planner_snapshots;
create policy "Users can delete their own planner snapshot"
  on public.planner_snapshots for delete
  using (auth.uid() = user_id);

-- 3. Growth Gardens Table (Private user-scoped Growth Garden progress)
create table if not exists public.growth_gardens (
  user_id uuid primary key references auth.users (id) on delete cascade,
  garden_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.growth_gardens enable row level security;

drop policy if exists "Users can view their own growth garden" on public.growth_gardens;
create policy "Users can view their own growth garden"
  on public.growth_gardens for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own growth garden" on public.growth_gardens;
create policy "Users can insert their own growth garden"
  on public.growth_gardens for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own growth garden" on public.growth_gardens;
create policy "Users can update their own growth garden"
  on public.growth_gardens for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own growth garden" on public.growth_gardens;
create policy "Users can delete their own growth garden"
  on public.growth_gardens for delete
  using (auth.uid() = user_id);

-- 4. Activation Codes Table (Admin-only direct access; users redeem via RPC only)
create table if not exists public.activation_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  duration_type text not null default 'lifetime' check (duration_type in ('lifetime', 'timed')),
  duration_days integer null check (duration_days is null or duration_days > 0),
  status text not null default 'available' check (status in ('available', 'redeemed', 'revoked')),
  batch_label text null,
  notes text null,
  redeemed_by uuid null references auth.users (id) on delete set null,
  redeemed_by_email text null,
  redeemed_at timestamptz null,
  expires_at timestamptz null,
  created_by uuid null references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_activation_codes_status on public.activation_codes (status);
create index if not exists idx_activation_codes_code on public.activation_codes (code);

alter table public.activation_codes enable row level security;

drop policy if exists "Only admins can manage activation codes" on public.activation_codes;
create policy "Only admins can manage activation codes"
  on public.activation_codes for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Server-side RPC: Get Current User Entitlement
create or replace function public.get_my_entitlement()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_profile public.profiles%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object(
      'authenticated', false,
      'role', 'user',
      'premium_status', 'free',
      'premium_plan', 'free',
      'premium_expires_at', null,
      'activated_at', null
    );
  end if;

  select email into v_email from auth.users where id = v_uid;

  insert into public.profiles (id, email, profile_data)
  values (v_uid, coalesce(v_email, ''), '{}'::jsonb)
  on conflict (id) do nothing;

  select * into v_profile from public.profiles where id = v_uid;

  -- Auto-expire time-limited access on the server
  if v_profile.premium_status = 'active'
     and v_profile.premium_plan = 'timed'
     and v_profile.premium_expires_at is not null
     and v_profile.premium_expires_at < now() then
    perform set_config('app.bypass_entitlement_guard', 'on', true);
    update public.profiles
    set premium_status = 'expired',
        updated_at = now()
    where id = v_uid
    returning * into v_profile;
  end if;

  return jsonb_build_object(
    'authenticated', true,
    'role', v_profile.role,
    'premium_status', v_profile.premium_status,
    'premium_plan', v_profile.premium_plan,
    'premium_expires_at', v_profile.premium_expires_at,
    'activated_at', v_profile.activated_at
  );
end;
$$;

-- 6. Server-side RPC: Redeem Activation Code (Atomic, Single-Use, Row-Locked)
create or replace function public.redeem_activation_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_clean_code text;
  v_code public.activation_codes%rowtype;
  v_profile public.profiles%rowtype;
  v_expires_at timestamptz;
begin
  if v_uid is null then
    return jsonb_build_object(
      'ok', false,
      'error_code', 'UNAUTHENTICATED',
      'message', 'Please sign in first to activate your planner.'
    );
  end if;

  v_clean_code := upper(regexp_replace(trim(coalesce(p_code, '')), '\s+', '', 'g'));
  if length(v_clean_code) < 6 then
    return jsonb_build_object(
      'ok', false,
      'error_code', 'INVALID_CODE',
      'message', 'Please enter a valid activation code.'
    );
  end if;

  select email into v_email from auth.users where id = v_uid;

  insert into public.profiles (id, email, profile_data)
  values (v_uid, coalesce(v_email, ''), '{}'::jsonb)
  on conflict (id) do nothing;

  select * into v_profile from public.profiles where id = v_uid for update;

  if v_profile.premium_status = 'active' and v_profile.premium_plan = 'lifetime' then
    return jsonb_build_object(
      'ok', false,
      'error_code', 'ALREADY_PREMIUM',
      'message', 'Your account already has lifetime premium access.'
    );
  end if;

  -- Lock code row to prevent concurrent duplicate redemption
  select * into v_code
  from public.activation_codes
  where code = v_clean_code
  for update;

  if not found then
    return jsonb_build_object(
      'ok', false,
      'error_code', 'INVALID_CODE',
      'message', 'Activation code not found. Please double-check your code.'
    );
  end if;

  if v_code.status = 'revoked' then
    return jsonb_build_object(
      'ok', false,
      'error_code', 'REVOKED_CODE',
      'message', 'This activation code has been revoked.'
    );
  end if;

  if v_code.status = 'redeemed' or v_code.redeemed_by is not null then
    return jsonb_build_object(
      'ok', false,
      'error_code', 'ALREADY_USED',
      'message', 'This activation code has already been redeemed by an account.'
    );
  end if;

  if v_code.expires_at is not null and v_code.expires_at < now() then
    return jsonb_build_object(
      'ok', false,
      'error_code', 'EXPIRED_CODE',
      'message', 'This activation code has expired.'
    );
  end if;

  if v_code.duration_type = 'timed' and v_code.duration_days is not null then
    v_expires_at := now() + make_interval(days => v_code.duration_days);
  else
    v_expires_at := null;
  end if;

  update public.activation_codes
  set status = 'redeemed',
      redeemed_by = v_uid,
      redeemed_by_email = coalesce(v_email, ''),
      redeemed_at = now()
  where id = v_code.id;

  perform set_config('app.bypass_entitlement_guard', 'on', true);

  update public.profiles
  set premium_status = 'active',
      premium_plan = v_code.duration_type,
      premium_expires_at = v_expires_at,
      activated_at = now(),
      activated_code_id = v_code.id,
      updated_at = now()
  where id = v_uid
  returning * into v_profile;

  return jsonb_build_object(
    'ok', true,
    'role', v_profile.role,
    'premium_status', v_profile.premium_status,
    'premium_plan', v_profile.premium_plan,
    'premium_expires_at', v_profile.premium_expires_at,
    'activated_at', v_profile.activated_at
  );
end;
$$;

-- 7. Admin RPCs (Enforced by public.is_admin())
create or replace function public.admin_generate_codes(
  p_count integer default 1,
  p_duration_type text default 'lifetime',
  p_duration_days integer default null,
  p_expires_at timestamptz default null,
  p_batch_label text default null,
  p_notes text default null
)
returns setof public.activation_codes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_i integer;
  v_raw text;
  v_code text;
  v_inserted public.activation_codes%rowtype;
  v_chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_j integer;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required';
  end if;

  if p_count < 1 or p_count > 100 then
    raise exception 'Count must be between 1 and 100';
  end if;

  if p_duration_type not in ('lifetime', 'timed') then
    raise exception 'Invalid duration type';
  end if;

  if p_duration_type = 'timed' and (p_duration_days is null or p_duration_days < 1) then
    raise exception 'Timed codes require duration_days >= 1';
  end if;

  for v_i in 1..p_count loop
    loop
      v_bytes := gen_random_bytes(12);
      v_raw := '';
      for v_j in 0..11 loop
        v_raw := v_raw || substr(v_chars, (get_byte(v_bytes, v_j) % length(v_chars)) + 1, 1);
      end loop;
      v_code := 'MLD-' || substr(v_raw, 1, 4) || '-' || substr(v_raw, 5, 4) || '-' || substr(v_raw, 9, 4);

      begin
        insert into public.activation_codes (
          code,
          duration_type,
          duration_days,
          expires_at,
          batch_label,
          notes,
          created_by
        )
        values (
          v_code,
          p_duration_type,
          case when p_duration_type = 'timed' then p_duration_days else null end,
          p_expires_at,
          nullif(trim(coalesce(p_batch_label, '')), ''),
          nullif(trim(coalesce(p_notes, '')), ''),
          auth.uid()
        )
        returning * into v_inserted;
        return next v_inserted;
        exit;
      exception when unique_violation then
        -- Retry with a fresh random code on rare collision
      end;
    end loop;
  end loop;
end;
$$;

create or replace function public.admin_list_codes()
returns setof public.activation_codes
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required';
  end if;

  return query
  select *
  from public.activation_codes
  order by created_at desc;
end;
$$;

create or replace function public.admin_revoke_code(p_code_id uuid)
returns public.activation_codes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.activation_codes%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required';
  end if;

  update public.activation_codes
  set status = 'revoked'
  where id = p_code_id
    and status = 'available'
  returning * into v_row;

  if not found then
    raise exception 'Code not found or already redeemed';
  end if;

  return v_row;
end;
$$;

create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  display_name text,
  role text,
  premium_status text,
  premium_plan text,
  premium_expires_at timestamptz,
  activated_at timestamptz,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required';
  end if;

  return query
  select
    p.id,
    p.email,
    coalesce(p.profile_data->>'displayName', split_part(p.email, '@', 1)) as display_name,
    p.role,
    p.premium_status,
    p.premium_plan,
    p.premium_expires_at,
    p.activated_at,
    p.created_at
  from public.profiles p
  order by p.created_at desc;
end;
$$;

create or replace function public.admin_set_user_premium(
  p_user_id uuid,
  p_status text,
  p_plan text default 'lifetime',
  p_expires_at timestamptz default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.profiles%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required';
  end if;

  if p_status not in ('free', 'active', 'revoked', 'expired') then
    raise exception 'Invalid premium status';
  end if;

  if p_plan not in ('free', 'lifetime', 'timed') then
    raise exception 'Invalid premium plan';
  end if;

  perform set_config('app.bypass_entitlement_guard', 'on', true);

  update public.profiles
  set premium_status = p_status,
      premium_plan = case when p_status = 'active' then p_plan else 'free' end,
      premium_expires_at = case when p_status = 'active' and p_plan = 'timed' then p_expires_at else null end,
      activated_at = case when p_status = 'active' then coalesce(activated_at, now()) else activated_at end,
      updated_at = now()
  where id = p_user_id
  returning * into v_row;

  if not found then
    raise exception 'User profile not found';
  end if;

  return jsonb_build_object(
    'id', v_row.id,
    'email', v_row.email,
    'premium_status', v_row.premium_status,
    'premium_plan', v_row.premium_plan,
    'premium_expires_at', v_row.premium_expires_at,
    'activated_at', v_row.activated_at
  );
end;
$$;

grant execute on function public.get_my_entitlement() to authenticated;
grant execute on function public.redeem_activation_code(text) to authenticated;
grant execute on function public.admin_generate_codes(integer, text, integer, timestamptz, text, text) to authenticated;
grant execute on function public.admin_list_codes() to authenticated;
grant execute on function public.admin_revoke_code(uuid) to authenticated;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_set_user_premium(uuid, text, text, timestamptz) to authenticated;
