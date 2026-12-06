-- 블록 마당 🏡 우리 마당: 초대받은 친구·부모님만 들어오는 작은 모임 (게시판·편지·미니룸·추억)
-- Supabase SQL Editor에 통째로 붙여 넣고 Run (한 번만). schema.sql을 먼저 실행해 둔 상태여야 한다.
--  * 부모님이 모임을 만들면 초대 코드가 나오고, 아이·부모님은 그 코드로 들어온다. 모임 밖 사람은 아무것도 볼 수 없다.
--  * 부모님은 모임의 모든 글과 편지를 볼 수 있고, 속상해요 신고를 받고, 글을 숨길 수 있다.
--  * 사진은 부모님만 올린다. 그림·목소리·사진은 fr_media 표에 data URL로 저장한다 (따로 Storage 설정이 필요 없다).

create table public.fr_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 20),
  code text not null unique,
  owner uuid not null references public.bm_profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.fr_members (
  group_id uuid not null references public.fr_groups(id) on delete cascade,
  user_id uuid not null references public.bm_profiles(id) on delete cascade,
  role text not null check (role in ('kid', 'parent')),
  birthday text check (birthday ~ '^[0-9]{2}-[0-9]{2}$'),
  room jsonb not null default '{}',
  last_seen timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

-- 나는 이 모임 사람인가 / 부모님인가 (정책 안에서 쓴다)
create or replace function public.fr_member(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from fr_members where group_id = g and user_id = auth.uid())
$$;
create or replace function public.fr_parent(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from fr_members where group_id = g and user_id = auth.uid() and role = 'parent')
$$;

create table public.fr_media (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.fr_groups(id) on delete cascade,
  owner uuid not null default auth.uid() references public.bm_profiles(id) on delete cascade,
  kind text not null check (kind in ('draw', 'voice', 'photo')),
  data text not null check (length(data) < 700000),
  created_at timestamptz not null default now()
);
create table public.fr_posts (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.fr_groups(id) on delete cascade,
  author uuid not null default auth.uid() references public.bm_profiles(id) on delete cascade,
  parent_id bigint references public.fr_posts(id) on delete cascade,
  kind text not null check (kind in ('post', 'answer', 'relay', 'story', 'album', 'comment')),
  qdate date,
  body text not null default '' check (char_length(body) <= 1000),
  media_id bigint references public.fr_media(id) on delete set null,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.fr_reactions (
  post_id bigint not null references public.fr_posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.bm_profiles(id) on delete cascade,
  sticker text not null check (char_length(sticker) <= 8),
  primary key (post_id, user_id, sticker)
);
create table public.fr_letters (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.fr_groups(id) on delete cascade,
  sender uuid not null default auth.uid() references public.bm_profiles(id) on delete cascade,
  recipient uuid not null references public.bm_profiles(id) on delete cascade,
  kind text not null default 'letter' check (kind in ('letter', 'poke')),
  body text not null default '' check (char_length(body) <= 1000),
  media_id bigint references public.fr_media(id) on delete set null,
  stamp text check (char_length(stamp) <= 8),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.fr_guestbook (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.fr_groups(id) on delete cascade,
  owner uuid not null references public.bm_profiles(id) on delete cascade,
  author uuid not null default auth.uid() references public.bm_profiles(id) on delete cascade,
  body text not null default '' check (char_length(body) <= 200),
  sticker text check (char_length(sticker) <= 8),
  created_at timestamptz not null default now()
);
create table public.fr_visits (
  group_id uuid not null references public.fr_groups(id) on delete cascade,
  owner uuid not null references public.bm_profiles(id) on delete cascade,
  visitor uuid not null default auth.uid() references public.bm_profiles(id) on delete cascade,
  day date not null default current_date,
  primary key (group_id, owner, visitor, day)
);
create table public.fr_capsules (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.fr_groups(id) on delete cascade,
  author uuid not null default auth.uid() references public.bm_profiles(id) on delete cascade,
  body text not null default '' check (char_length(body) <= 1000),
  media_id bigint references public.fr_media(id) on delete set null,
  open_at date not null,
  created_at timestamptz not null default now()
);
create table public.fr_reports (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.fr_groups(id) on delete cascade,
  reporter uuid not null default auth.uid() references public.bm_profiles(id) on delete cascade,
  target text not null check (target in ('post', 'letter', 'guestbook')),
  target_id bigint not null,
  note text not null default '' check (char_length(note) <= 200),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.fr_groups enable row level security;
alter table public.fr_members enable row level security;
alter table public.fr_media enable row level security;
alter table public.fr_posts enable row level security;
alter table public.fr_reactions enable row level security;
alter table public.fr_letters enable row level security;
alter table public.fr_guestbook enable row level security;
alter table public.fr_visits enable row level security;
alter table public.fr_capsules enable row level security;
alter table public.fr_reports enable row level security;

create policy "모임 보기" on public.fr_groups for select using (fr_member(id));
create policy "모임 이름 바꾸기" on public.fr_groups for update using (fr_parent(id));

create policy "모임 사람 보기" on public.fr_members for select using (fr_member(group_id));
create policy "내 칸 고치기" on public.fr_members for update using (user_id = auth.uid() or fr_parent(group_id));
create policy "나가기·내보내기" on public.fr_members for delete using (user_id = auth.uid() or fr_parent(group_id));

create policy "그림·목소리 보기" on public.fr_media for select using (fr_member(group_id));
create policy "그림·목소리 올리기" on public.fr_media for insert with check (owner = auth.uid() and fr_member(group_id) and (kind <> 'photo' or fr_parent(group_id)));

create policy "글 보기" on public.fr_posts for select using (fr_member(group_id));
create policy "글 쓰기" on public.fr_posts for insert with check (author = auth.uid() and fr_member(group_id) and (kind <> 'album' or fr_parent(group_id)));
create policy "글 숨기기" on public.fr_posts for update using (author = auth.uid() or fr_parent(group_id));
create policy "글 지우기" on public.fr_posts for delete using (author = auth.uid() or fr_parent(group_id));

create policy "스티커 보기" on public.fr_reactions for select using (exists (select 1 from fr_posts p where p.id = post_id and fr_member(p.group_id)));
create policy "스티커 붙이기" on public.fr_reactions for insert with check (user_id = auth.uid() and exists (select 1 from fr_posts p where p.id = post_id and fr_member(p.group_id)));
create policy "스티커 떼기" on public.fr_reactions for delete using (user_id = auth.uid());

-- 편지: 보낸 사람·받는 사람, 그리고 부모님
create policy "편지 보기" on public.fr_letters for select using (sender = auth.uid() or recipient = auth.uid() or fr_parent(group_id));
create policy "편지 보내기" on public.fr_letters for insert with check (sender = auth.uid() and fr_member(group_id)
  and exists (select 1 from fr_members m where m.group_id = fr_letters.group_id and m.user_id = recipient));
create policy "편지 읽음" on public.fr_letters for update using (recipient = auth.uid());

create policy "방명록 보기" on public.fr_guestbook for select using (fr_member(group_id));
create policy "방명록 쓰기" on public.fr_guestbook for insert with check (author = auth.uid() and fr_member(group_id));
create policy "방명록 지우기" on public.fr_guestbook for delete using (author = auth.uid() or owner = auth.uid() or fr_parent(group_id));

create policy "발자국 보기" on public.fr_visits for select using (fr_member(group_id));
create policy "발자국 남기기" on public.fr_visits for insert with check (visitor = auth.uid() and fr_member(group_id));

-- 타임캡슐: 여는 날이 되기 전에는 쓴 사람만 볼 수 있다
create policy "타임캡슐 보기" on public.fr_capsules for select using (fr_member(group_id) and (open_at <= current_date or author = auth.uid()));
create policy "타임캡슐 묻기" on public.fr_capsules for insert with check (author = auth.uid() and fr_member(group_id));

create policy "신고 보기" on public.fr_reports for select using (reporter = auth.uid() or fr_parent(group_id));
create policy "신고하기" on public.fr_reports for insert with check (reporter = auth.uid() and fr_member(group_id));
create policy "신고 처리" on public.fr_reports for update using (fr_parent(group_id));

-- 모임 사람 목록 (닉네임·캐릭터와 함께)
create view public.fr_member_list as
select m.group_id, m.user_id, m.role, m.birthday, m.room, m.last_seen, m.joined_at, p.nickname, p.character
from public.fr_members m join public.bm_profiles p on p.id = m.user_id
where public.fr_member(m.group_id);
grant select on public.fr_member_list to authenticated;

-- 모임 만들기 (만든 사람은 부모님) → 초대 코드
create or replace function public.fr_create_group(p_name text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_code text; i int := 0;
begin
  if auth.uid() is null then raise exception '로그인이 필요해요'; end if;
  if char_length(coalesce(p_name, '')) not between 1 and 20 then raise exception '모임 이름은 1~20자예요'; end if;
  loop
    select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '') into v_code from generate_series(1, 6);   -- 헷갈리는 글자(0 O 1 I L) 빼고
    exit when not exists (select 1 from fr_groups where code = v_code);
    i := i + 1; if i > 20 then raise exception '다시 해 주세요'; end if;
  end loop;
  insert into fr_groups (name, code, owner) values (p_name, v_code, auth.uid()) returning id into v_id;
  insert into fr_members (group_id, user_id, role) values (v_id, auth.uid(), 'parent');
  return jsonb_build_object('id', v_id, 'code', v_code);
end $$;
grant execute on function public.fr_create_group(text) to authenticated;

-- 초대 코드로 들어가기
create or replace function public.fr_join(p_code text, p_role text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception '로그인이 필요해요'; end if;
  if p_role not in ('kid', 'parent') then raise exception '역할이 이상해요'; end if;
  select id into v_id from fr_groups where code = upper(trim(p_code));
  if v_id is null then raise exception '초대 코드가 맞지 않아요'; end if;
  if (select count(*) from fr_members where group_id = v_id) >= 40 then raise exception '모임이 꽉 찼어요'; end if;
  insert into fr_members (group_id, user_id, role) values (v_id, auth.uid(), p_role) on conflict do nothing;
  return v_id;
end $$;
grant execute on function public.fr_join(text, text) to authenticated;
