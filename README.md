# 블록 마당

전통놀이 마당(딱지치기·투호·미니게임), 블록 캐기 타자연습, 끝말잇기 대모험, 3D 블록 세상을 **아이디 하나**로 하는 통합 게임입니다.
원래 게임 폴더(`game/madang`, `game/type_v2`, `game/kkeutmal`)는 건드리지 않고 복사해서 만들었습니다.

## 같이 쓰는 것

| 무엇 | 어디에 저장 | 쓰는 놀이 |
|---|---|---|
| 💎 에메랄드 (지갑) | `bm_profiles.points` | 딱지치기·투호·미니게임의 "포인트", 끝말잇기의 "에메랄드" |
| 🧱 블록 가방 | `bm_profiles.data.inv` | 타자연습에서 캔 블록, 끝말잇기에서 받은 블록, 3D 블록 세상 |
| 마당 캐릭터 | `bm_profiles.character/chars` | 딱지치기·투호 |
| 놀이별 저장 | `bm_saves` (트로피·레벨·데이터) | 딱지치기·투호·미니게임·끝말잇기 (종합 순위) |
| 타자연습 저장·기록 | `bm_profiles.data.type`, `bm_sessions` | 타자연습 (순위·성장·구경) |
| 끝말잇기 저장 | `bm_profiles.data.kk` | 끝말잇기 (상점, 3D 내 세계, 파쿠르·미로 기록) |

## 파일

| 파일 | 내용 |
|---|---|
| `index.html`, `hub.js`, `hub.css` | 첫 화면 (로그인/가입, 놀이 고르기, 종합 순위, 예전 기록 가져오기) |
| `api.js` | 모든 놀이가 같이 쓰는 계정·지갑·저장 (Supabase `bm_` 표, 또는 config가 비었을 때 localStorage) |
| `config.js` | Supabase 주소와 공개 키 (타자연습·마당과 같은 프로젝트) |
| `schema.sql` | `bm_` 표 만들기 |
| `ttakji/`, `tuho/`, `sudoku/`, `wordcross/`, `scary/`, `mini.*`, `pixel.js` | 전통놀이 마당에서 그대로 복사 (`../api.js`만 새것) |
| `type/` | 타자연습 복사. `type/api.js`가 통합 계정으로 연결해 주는 어댑터 |
| `kkeutmal/` | 끝말잇기 + 3D 블록 세상 복사. `game.js`의 저장만 통합 계정으로 바꿈 |
| `math50/` | 수학 50단계 + 만들기 땅 (game/math50 복사). `m50store.js`가 계정 저장(bm_saves 'math50')과 💎 지갑을 잇고, `cheats.js`가 자바 에디션식 명령어 |
| `math50/multi.js` | 만들기 땅 🌐 친구와 같이하기 (Supabase Realtime broadcast·presence, 이 컴퓨터 모드는 탭끼리 BroadcastChannel). 세상 주인이 몹·상자·시간을 정한다 |
| `server.js` | 이 컴퓨터에서 해 볼 때 쓰는 서버 (`--local` 테스트 모드에서는 국어사전 확인도 여기서) |
| `supabase/functions/dict-check/index.ts`, `dict.sql` | 온라인 국어사전 확인 함수와 찾은 단어 표 |
| `maps.sql` | 🌍 모두의 맵: 올린 맵, 깬 기록, 보상 함수 |
| `parkour.sql` | 🏃 파쿠르 20단계 레벨별 순위 (실패 횟수·시간) |
| `world.sql` | 🏆 블록 세상 트로피·점수 순위 (뷰 하나) |
| `winter/` | 윈터 챔피언 (game/winter_olympics 복사, `config.js`·`schema.sql`만 뺌). `store.js`가 로그인 확인·닉네임을 선수 이름으로·메달 💎(금 100·은 60·동 30)·챔피언십 종합 우승 🏆+1을 계정(bm_saves 'winter')에 잇는다. Lv = 금메달 딴 종목 수. 역대 기록은 따로 `winter_records` 표 (game/winter_olympics/schema.sql) |
| `escape.js`, `island/`, `prison/` | 🏝️ 무인도 탈출·⛓️ 블록 감옥 대탈출 (클로드 대화창에서 만든 게임을 가져옴). `escape.js`가 두 게임의 로그인 확인·계정 저장·보상을 잇는다. 무인도: 탈출 💎500(같은 방법을 또 하면 200), 방법마다 처음 한 번 🏆, Lv=탈출 횟수. 감옥: 처음 깬 단계×20 💎(30단계는 +1000), 10·20·30단계 🏆, Lv=가장 멀리 깬 단계 |
| `roblox/` | 🧱 로블록스 게임 (뿡뿡 튜브·바다 싸움터·낚시터·숨바꼭질·동물 키우기·거울 미로·거울 라이벌). 2026-12-26부터 여기서 바로 고친다(전에 복사해 온 `game/roblox/ppung`의 `madang.mjs`는 이 폴더를 덮어쓰므로 돌리지 않는다). 고친 뒤 `node roblox/stamp.mjs`로 js·css의 `?v=`를 새로 붙이고 테스트를 돌린다: `roblox/` 안의 `test.mjs`(계정), `tube-test.mjs`, `upgrades-test.mjs`, `fishing/test.mjs`, `hide/test.mjs`, `hide/sneak-test.mjs`, `pet/test.mjs`, `sea/test.mjs`, `mirror/test.mjs`, `mirror/rivals/test.mjs`. `account.js`는 계정 연결과 💎·🏆·Lv 규칙, `upgrades.js`는 끝없는 업그레이드 20가지(값과 효과 숫자는 이 파일에만). 낚시터의 장소 5곳·생선 121가지(100가지는 `fishing/more.js`)·낚싯대 7단계·점프와 파쿠르 발판(`steps`)·보트 고리(`rings`)는 `fishing/fishing.js`, 같은 장소의 친구 보이기는 `fishing/friends.js`(장소마다 채널 하나, 별명은 안 보냄), 풍경은 `fishing/scenes.js`. 숨바꼭질(`hide/`)은 맵 50개·규칙이 `hide.js`, 맵 모양과 변장이 `scenes.js`, 전용 상점(알바 5·업그레이드 20·변장 9·가방 아이템 20, 하는 일은 `hide.js`의 `useItem`, 레벨은 저장의 `ilv`), 숨는 사람 AI 1~30단계는 `hide.js`의 `aiOf`·`think`, 내가 숨고 술래 AI가 찾는 놀이는 `sneak.js`. 꼬꼬 키우기(`pet/`)는 규칙이 `pet.js`(단계·온도·자동 멈춤, 저장 `ppung.pet`), 솜털 새와 달걀 모양이 `bird.js`. `pad.js`·`pad.css`는 패드·휴대폰 조종기(왼쪽 조이스틱, 오른쪽 버튼 `data-p` 1~4)로 여섯 게임이 같이 쓴다. 새 동물은 `bird.js`에 몸을 더하고 `STAGES`를 나눈다이 `economy.js`이고 돈·환생만 같이 쓴다(저장 `ppung.hide`). 여섯 게임이 저장 한 줄(bm_saves 'roblox')을 같이 쓴다 |
| `games.js` | 놀이 목록. 한 줄을 더하면 첫 화면 카드와 마을 게임방의 문이 같이 생긴다 |
| `roblox/pet/` | 🐥 동물 키우기. `pet.js` 돌보기 규칙과 저장(`ppung.pets`, 예전 `ppung.pet`은 첫 동물로 옮겨 온다), `dogs.js` 강아지끼리 놀기·마음·새끼 규칙, `date.js` 다른 집에 놀러 가기. 강아지 정보는 우리 마당 모임의 내 미니룸 칸 `room.dogs`에 올린다(지어 준 이름은 빼고). 새끼는 한 집에 한 마리씩, 친구 몫은 친구가 게임을 열 때 데려간다 |
| `roblox/village/` | 🏘️ 블록 마을: 걸어 다니며 게임방 문으로 놀이에 들어가는 3D 마을. `town.js`가 놀이 수에 맞춰 문·방·땅 크기를 정한다. 문으로 들어가면 `sessionStorage['village.at']`에 문을 적어 두고, 놀이가 끝나 첫 화면으로 돌아오면 `hub.js`가 그 문 앞으로 보내 준다. `home.js`·`homeview.js`는 우리 마당 미니룸을 읽어 걸어 다니는 3D 방으로 바꾸고(꾸미기와 방 늘리기는 우리 마당에서. 늘린 방은 `room.rooms`, 방 자리와 문은 `isoroom.js`의 `SPOTS`·`DOOR`), `pen.js`는 꼬꼬 키우기의 저장을 읽어 우리 안에 보여 준다. 우리 마당 모임 친구는 `pals.js`(계산)·`crowd.js`(모습)로 만난다: 같은 모임 명단에 있는 사람만 보이고, 이름 없이 자리·모습·인사 번호나 채팅 글(40자까지)만 실시간으로 보낸다. 채팅은 같은 모임 친구에게만 가고 어디에도 저장하지 않는다. 친구 수만큼 친구 길에 집이 생기고, 그 집에서는 친구의 미니룸과 `room.pet`(꼬꼬의 단계와 종류만)을 보여 준다. 게시판에는 새 글 세 장, 우체국에는 안 읽은 편지 수가 뜬다. `sky.js`는 시계로 낮밤(하루 20분)을, 달력으로 계절을 정한다(시험할 때 `index.html#fall,0.8`처럼 정할 수 있다). `store.js`(마을 상점)는 집 색(`paint.js`, `room.house`)과 미니룸 물건을, 옷 가게(`../dress.js`)는 `../look.js`에서 `price`가 있는 옷을 판다. 둘 다 `HOST.pay()`로 💎를 쓰고, 산 옷은 `ppung.closet`에 적는다. 테스트: `node roblox/village/test.mjs` |
| `friends/items.js` | 미니룸 물건·벽지·바닥 목록. 우리 마당과 마을의 내 집이 같이 쓴다. 고치면 `friends/index.html`의 `?v=`도 올리고 `node roblox/stamp.mjs`를 실행 |
| `friends.sql`, `friends/` | 🏡 우리 마당: 초대 코드 모임, 모두의 방·오늘의 질문·이어 그리기, 우체통, 미니룸, 추억(앨범·타임캡슐·생일), 부모님 칸 |

## 처음 한 번: 온라인 준비

1. Supabase(타자연습·마당과 같은 프로젝트) → SQL Editor에 `schema.sql`을 통째로 붙여 넣고 Run.
2. 끝말잇기 국어사전 확인:
   - SQL Editor에 `dict.sql`을 붙여 넣고 Run (찾은 단어를 쌓아 두는 `bm_dict` 표).
   - Edge Functions → Deploy a new function → Via Editor → 이름 `dict-check` → `supabase/functions/dict-check/index.ts` 내용을 통째로 붙여 넣고 Deploy.
   - 그 함수의 Details(설정)에서 **Verify JWT with legacy secret**(JWT 확인)을 끄고 Save. (게임의 공개 키로 부를 수 있게)
3. 🌍 모두의 맵: SQL Editor에 `maps.sql`을 붙여 넣고 Run.
4. 🏃 파쿠르 순위: SQL Editor에 `parkour.sql`을 붙여 넣고 Run.
5. 🏆 블록 세상 순위: SQL Editor에 `world.sql`을 붙여 넣고 Run.
6. 🏡 우리 마당: SQL Editor에 `friends.sql`을 붙여 넣고 Run.
7. (Confirm email은 이미 꺼져 있어야 합니다. 타자연습·마당과 같은 설정)

## 이 컴퓨터에서 해 보기

```bash
node game/blockmadang/server.js
```
→ http://localhost:4480 (온라인 DB 사용)

```bash
node game/blockmadang/server.js --local
```
→ 온라인 DB 없이 이 브라우저에만 저장 (테스트용)

## 예전 기록 가져오기

첫 화면의 **📦 예전 기록 가져오기**에서 예전 아이디·비밀번호를 넣으면 (온라인 모드에서만):

- 타자연습: 블록 가방은 더해지고, 타자 진도·건축물·플레이 기록은 새 계정에서 타자연습을 아직 안 했으면 그대로 옮겨집니다.
- 전통놀이 마당: 포인트는 에메랄드에 더해지고, 캐릭터와 딱지치기·투호·미니게임 저장(트로피·레벨·아이템)이 옮겨집니다. 새 계정에서 이미 한 놀이는 그대로 둡니다.
- 같은 예전 계정은 한 번만 가져올 수 있습니다 (`bm_imports`). 예전 게임의 기록은 바뀌지 않습니다.

## 🌍 모두의 맵

- 내 세계(건축 모드)에서 출발·체크포인트·도착 블록을 공짜로 놓아 맵을 만든다.
- 모험 모드로 출발부터 도착까지 직접 깨야 올릴 수 있다 (깬 뒤 고치면 다시 깨야 함). 한 사람당 10개.
- 하기는 공짜. 남의 맵을 처음 깨면 50 에메랄드, 만든 사람은 누가 처음 깰 때마다 10 에메랄드가 쌓이고 '💎 받기'로 받는다.

## 💎 타자연습에서 에메랄드

- 단어를 캘 때마다 1개, 5콤보마다 5개 더.
- 🛠️ 작업대의 💎 에메랄드 가게: 블록 사기(끝말잇기 상점과 같은 값), 곡괭이 바로 올리기(500·1,500·4,000).
- 🎮 놀이터 10분 이용권을 에메랄드 500개로도 살 수 있다.
- 하루 30분 제한은 에메랄드로 늘릴 수 없다 (부모님 제한 그대로).

## 🧱 로블록스 게임의 코인과 에메랄드

- 게임 안 코인은 알바로 끝없이 불어나서 에메랄드로 바꿀 수 없다. 에메랄드는 잘한 일에만 준다: 스테이지 20, 완주 200, 싸움터·라이벌 승리 200(한 명 쓰러뜨릴 때마다 10), 거울 미로 단계×20, 생선 5~50.
- 트로피는 놀이마다 하루에 하나: 완주, 싸움터 승리, 라이벌 승리, 거울 미로 10단계 이상, 황금 잉어.
- Lv(1~30) = 깬 거울 미로 단계 + 처음 해낸 큰일(강, 눈썰매, 싸움터, 라이벌, 황금 잉어) × 2.
- 저장은 아이디마다 따로다. 따로 있는 뿡뿡 튜브 사이트(`…/ppung/`)에서 하던 저장은 그 브라우저에서 처음 들어온 아이디가 한 번 가져온다.

## 아직 안 된 것

- 에메랄드 1개 = 예전 마당 포인트 1개로 그대로 합쳤습니다. 끝말잇기에서 버는 양이 커서 딱지치기 상점 물건이 상대적으로 싸집니다.
