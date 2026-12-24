-- 가입할 때 받은 사용자 이름으로 프로필을 함께 만든다.
-- 이름이 규칙에 어긋나거나 중복이면 가입 자체가 취소된다.
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    new.raw_user_meta_data ->> 'username',
    coalesce(new.raw_user_meta_data ->> 'username', '')
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 링크 순서를 한 번에 저장한다. 본인 링크만 바뀐다.
create function public.reorder_links(link_ids uuid[])
returns void language sql set search_path = '' as $$
  update public.links l set position = t.ord::integer
  from unnest(link_ids) with ordinality as t (id, ord)
  where l.id = t.id and l.user_id = (select auth.uid());
$$;

revoke execute on function public.reorder_links(uuid[]) from public, anon;
grant execute on function public.reorder_links(uuid[]) to authenticated;

-- 프로필 사진: 누구나 볼 수 있고, 본인 폴더({user_id}/...)에만 올릴 수 있다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152,
        array['image/png', 'image/jpeg', 'image/webp']);

create policy "본인 사진을 조회한다" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "본인 사진을 올린다" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "본인 사진을 지운다" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
