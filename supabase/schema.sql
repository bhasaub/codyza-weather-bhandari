-- Apply once in Supabase SQL editor. All client-owned rows have RLS.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_seen timestamptz not null default now()
);
create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  place_key text not null check(length(place_key)<=60),
  place jsonb not null check(jsonb_typeof(place)='object' and octet_length(place::text)<1500),
  created_at timestamptz not null default now(), primary key(user_id,place_key)
);
create table if not exists public.search_history (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  place_key text not null check(length(place_key)<=60),
  place jsonb not null check(jsonb_typeof(place)='object' and octet_length(place::text)<1500),
  searched_at timestamptz not null default now(), primary key(user_id,place_key)
);
create table if not exists public.saved_comparisons (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  id uuid not null default gen_random_uuid(), title text not null check(length(title) between 1 and 120),
  places jsonb not null check(jsonb_typeof(places)='array' and octet_length(places::text)<6000),
  created_at timestamptz not null default now(), primary key(user_id,id)
);
create table if not exists public.alert_settings (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  enabled boolean not null default false
);
create table if not exists public.alert_subscriptions (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  place_key text not null check(length(place_key)<=60),
  place jsonb not null check(jsonb_typeof(place)='object' and octet_length(place::text)<1500),
  primary key(user_id,place_key)
);
create table if not exists public.notification_history (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  alert_id text not null check(length(alert_id)<=64), place_key text not null check(length(place_key)<=60),
  title text not null check(length(title)<=1000), created_at timestamptz not null default now(),
  primary key(user_id,alert_id,place_key)
);
create table if not exists public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.api_cache (key text primary key,payload jsonb not null,expires_at timestamptz not null);
create table if not exists public.rate_windows (bucket text not null, seconds int not null, window_start bigint not null, hits int not null, primary key(bucket,seconds,window_start));
create table if not exists public.api_usage_logs (
  id bigint generated always as identity primary key, endpoint text not null,status int not null,
  cache_hit boolean,location_name text,duration_ms int not null,created_at timestamptz not null default now()
);
create index if not exists logs_created_at on public.api_usage_logs(created_at);
create index if not exists cache_expires_at on public.api_cache(expires_at);

-- Re-running the migration recreates only the policies, not user data.
do $$ declare t text; begin
  foreach t in array array['profiles','favorites','search_history','saved_comparisons','alert_settings','alert_subscriptions','notification_history'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant select, insert, update, delete on public.%I to authenticated',t);
    execute format('drop policy if exists owner_only on public.%I',t);
    execute format('create policy owner_only on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)',t);
  end loop;
  foreach t in array array['admin_users','api_cache','rate_windows','api_usage_logs'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from anon, authenticated',t);
    execute format('grant all on public.%I to service_role',t);
  end loop;
end $$;
grant all on sequence public.api_usage_logs_id_seq to service_role;

create or replace function public.take_quota(p_bucket text,p_limit int,p_seconds int)
returns boolean language plpgsql security invoker set search_path=public as $$
declare w bigint; n int;
begin
  if p_limit<1 or p_seconds<1 then return false; end if;
  w:=floor(extract(epoch from clock_timestamp()) / p_seconds)::bigint;
  insert into public.rate_windows(bucket,seconds,window_start,hits) values(p_bucket,p_seconds,w,1)
  on conflict(bucket,seconds,window_start) do update set hits=public.rate_windows.hits+1 where public.rate_windows.hits<p_limit
  returning hits into n;
  return n is not null and n<=p_limit;
end $$;
revoke all on function public.take_quota(text,int,int) from public,anon,authenticated;
grant execute on function public.take_quota(text,int,int) to service_role;

create or replace function public.admin_stats() returns jsonb language sql security definer set search_path=public,auth as $$
  select jsonb_build_object(
    'requests',(select count(*) from public.api_usage_logs where created_at>now()-interval '24 hours'),
    'failures',(select count(*) from public.api_usage_logs where created_at>now()-interval '24 hours' and status>=400),
    'cache_hits',(select count(*) from public.api_usage_logs where created_at>now()-interval '24 hours' and cache_hit=true),
    'cache_misses',(select count(*) from public.api_usage_logs where created_at>now()-interval '24 hours' and cache_hit=false),
    'active_users',(select count(*) from public.profiles where last_seen between now()-interval '24 hours' and now()),
    'users',(select count(*) from auth.users),
    'top_locations',coalesce((select jsonb_agg(to_jsonb(s)) from (select location_name as name,count(*) as count from public.api_usage_logs where created_at>now()-interval '24 hours' and endpoint='search' and location_name is not null group by location_name order by count(*) desc limit 10) s),'[]'::jsonb),
    'recent_failures',coalesce((select jsonb_agg(to_jsonb(f)) from (select endpoint,status,created_at from public.api_usage_logs where status>=400 order by created_at desc limit 20) f),'[]'::jsonb)
  );
$$;
revoke all on function public.admin_stats() from public,anon,authenticated;
grant execute on function public.admin_stats() to service_role;

-- Set up daily maintenance in Supabase Cron (or run manually):
-- delete from public.api_cache where expires_at < now();
-- delete from public.api_usage_logs where created_at < now()-interval '30 days';
-- delete from public.rate_windows where (window_start+1)*seconds < extract(epoch from now()-interval '2 days');
-- Grant admin only after creating your account (replace UUID from Auth > Users):
-- insert into public.admin_users(user_id) values ('YOUR-USER-UUID');
