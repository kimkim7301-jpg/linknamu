-- 프로필: 이메일은 auth.users에만 두고 공개 테이블에 복사하지 않는다.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique
    check (username ~ '^[a-z0-9_]{3,30}$')
    check (username not in (
      'admin', 'api', 'auth', 'dashboard', 'help', 'login', 'logout',
      'profile', 'settings', 'signup', 'support'
    )),
  display_name text not null default '' check (char_length(display_name) <= 50),
  bio text not null default '' check (char_length(bio) <= 200),
  avatar_url text check (avatar_url ~* '^https?://[^[:space:]]+$'),
  created_at timestamptz not null default now()
);

create table public.links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  url text not null
    check (char_length(url) <= 2048 and url ~* '^https?://[^[:space:]]+$'),
  position integer not null default 0,
  is_visible boolean not null default true,
  click_count bigint not null default 0,
  created_at timestamptz not null default now()
);

create index links_user_position_idx on public.links (user_id, position);

alter table public.profiles enable row level security;
alter table public.links enable row level security;

-- click_count는 직접 읽거나 쓸 수 없고, 아래 함수로만 다룬다.
revoke all on public.profiles, public.links from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert (id, username, display_name, bio, avatar_url),
      update (username, display_name, bio, avatar_url)
  on public.profiles to authenticated;
grant select (id, user_id, title, url, position, is_visible, created_at)
  on public.links to anon, authenticated;
grant insert (user_id, title, url, position, is_visible),
      update (title, url, position, is_visible),
      delete
  on public.links to authenticated;

create policy "프로필은 누구나 읽는다" on public.profiles
  for select to anon, authenticated using (true);
create policy "본인 프로필만 만든다" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "본인 프로필만 고친다" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "공개 링크와 본인 링크를 읽는다" on public.links
  for select to anon, authenticated
  using (is_visible or user_id = (select auth.uid()));
create policy "본인 링크만 만든다" on public.links
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "본인 링크만 고친다" on public.links
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "본인 링크만 지운다" on public.links
  for delete to authenticated using (user_id = (select auth.uid()));

-- 공개 링크의 클릭 수를 1 올리고 이동할 주소를 돌려준다. 없거나 숨긴 링크면 null.
create function public.record_click(link_id uuid)
returns text language sql security definer set search_path = '' as $$
  update public.links set click_count = click_count + 1
  where id = link_id and is_visible
  returning url;
$$;

-- 로그인한 사용자 본인의 링크별 클릭 수
create function public.my_link_clicks()
returns table (link_id uuid, click_count bigint)
language sql stable security definer set search_path = '' as $$
  select l.id, l.click_count from public.links l where l.user_id = auth.uid();
$$;

revoke execute on function public.record_click(uuid) from public;
revoke execute on function public.my_link_clicks() from public, anon;
grant execute on function public.record_click(uuid) to anon, authenticated;
grant execute on function public.my_link_clicks() to authenticated;
