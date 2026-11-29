-- 블록 마당 3D 블록 세상: 🏆 트로피와 점수 순위
-- Supabase SQL Editor에 붙여 넣고 Run (한 번만). schema.sql을 먼저 실행해 둔 상태여야 한다.
--  * 트로피와 점수는 bm_saves 표의 game = 'blockworld' 줄에 둔다 (trophies, data = {score, cups})
--  * 트로피는 schema.sql의 bm_save_guard 규칙을 그대로 따른다 (한 번에 1개씩, 1분에 한 번까지 늘 수 있다)

create or replace view public.bm_world_ranking as
select p.id, p.nickname, p.character, s.trophies,
  case when s.data ->> 'score' ~ '^[0-9]{1,7}$' then (s.data ->> 'score')::int else 0 end as score,
  case when jsonb_typeof(s.data -> 'cups') = 'array' then s.data -> 'cups' else '[]'::jsonb end as cups
from public.bm_saves s join public.bm_profiles p on p.id = s.user_id
where s.game = 'blockworld';
grant select on public.bm_world_ranking to anon, authenticated;
