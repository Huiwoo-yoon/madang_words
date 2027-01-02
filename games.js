// ===== 놀이 목록: 첫 화면(hub.js)과 블록 마을(roblox/village)이 같이 쓴다 =====
// 여기에 한 줄을 더하면 첫 화면에 카드가 생기고, 마을 게임방에도 문이 생긴다. 문이 늘면 게임방과 땅이 저절로 커진다.
// 놀이를 새로 추가할 때: 폴더를 만들고 여기에 한 줄 추가한다. id는 폴더 이름이자 DB의 game 값.
const GAMES = [
  { id: 'ttakji', emoji: '🟨', icon: 'ttakji', name: '딱지치기 왕', desc: '초록 구간에서 딱! 쳐서 상대 딱지를 뒤집어요.' },
  { id: 'tuho', emoji: '🏺', icon: 'pot', name: '투호 왕', desc: '화살을 던져 항아리에 쏙 넣어요.' },
  { id: 'kkeutmal', emoji: '🔤', name: '끝말잇기 대모험', desc: '보스 30명과 끝말잇기! 단어를 이을 때마다 블록을 받아요.' },
  // own: 친구가 직접 만든 놀이 → '✏️ 우리가 만든 놀이' 칸에 나온다 (순위에는 똑같이 들어간다)
  { id: 'story', emoji: '📖', name: '블록 이야기 대모험', desc: '29편의 이야기를 골라 적과 점수를 겨뤄요. 마지막엔 작가 한태서가 기다려요!', own: true },
  { id: 'winter', emoji: '⛷️', name: '윈터 챔피언', desc: '대한민국 대표로 스케이팅·스키점프·봅슬레이 등 6종목! 메달마다 에메랄드, 종합 우승하면 트로피.', own: true },
  { id: 'island', emoji: '🏝️', name: '무인도 탈출', desc: '재료를 모아 집을 짓고, 뗏목·봉화·승선권으로 섬을 탈출해요. 처음 해낸 탈출마다 트로피!', own: true },
  { id: 'prison', emoji: '⛓️', name: '블록 감옥 대탈출', desc: '열쇠와 비밀번호를 찾아 감옥 30곳을 탈출해요. 단계를 깰 때마다 에메랄드, 10단계마다 트로피!', own: true },
  // 로블록스 게임 일곱 가지는 저장·트로피가 한 줄이다. 카드는 아래 ROBLOX_GAMES
  { id: 'roblox', emoji: '🧱', name: '로블록스 게임', tab: true },
];
// '🧱 로블록스 게임' 탭에 나오는 카드 (game/roblox/ppung에서 복사, roblox/account.js가 계정과 잇는다)
const ROBLOX_GAMES = [
  { href: '', emoji: '🍩', name: '뿡뿡 튜브', desc: '방귀로 튜브를 밀어 강과 눈썰매장을 내려가요. AI나 친구와 둘이서!', gem: '완주 +200' },
  { href: 'sea/', emoji: '🌊', name: '바다 싸움터', desc: '얼음과 물고기 무기를 던져 먼저 5번 쓰러뜨려요. 함정이 20가지!', gem: '승리 +200' },
  { href: 'fishing/', emoji: '🎣', name: '낚시터', desc: '커다란 생선을 때려잡고 싸움터에서 쓸 무기를 얻어요.', gem: '황금 잉어 +50' },
  { href: 'hide/', emoji: '🙈', name: '숨바꼭질', desc: '맵 50개! 판마다 다른 곳에 숨는 사람들을 X-ray와 친구들의 도움으로 찾아요.', gem: '모두 찾으면 내가 잡은 사람×5' },
  { href: 'pet/', emoji: '🐥', name: '동물 키우기', desc: '달걀을 품어 닭으로 키우고, 강아지를 데려와 친구네 강아지와 놀아요. 힘들면 시간이 저절로 멈춰요!', gem: '닭의 첫 알 +200' },
  { href: 'mirror/', emoji: '🪞', name: '거울 미로 탈출', desc: '거울에 속지 말고 출구를 찾아요. 모두 20단계!', gem: '단계×20' },
  { href: 'mirror/rivals/', emoji: '⚔️', name: '거울 라이벌', desc: '거울 미로 안에서 무기 20가지로 대결해요.', gem: '승리 +200' },
];
// 블록 놀이: 블록 가방을 같이 쓴다 (끝말잇기도 블록을 주지만, 트로피가 있어서 위 GAMES에 둔다)
const BLOCK_GAMES = [
  { href: 'type/index.html', emoji: '⌨️', name: '블록 캐기 타자연습', desc: '타자를 쳐서 블록을 캐요. 하루 30분!' },
  { href: 'kkeutmal/index.html#blocks', emoji: '🧱', name: '3D 블록 세상', desc: '모은 블록으로 3D 집 짓기, 파쿠르, 미로! (컴퓨터에서)' },
  { href: 'math50/index.html', emoji: '🧮', name: '수학 50단계 · 만들기 땅', desc: '수학 문제로 에메랄드와 아이템을 벌고, 끝없는 3D 땅에서 캐고 짓기! (치트도 돼요)' },
];
// 미니게임: 하루에 한 번만 보상을 받는다 (mini.js). 순위에는 들어가지 않는다
const MINIGAMES = [
  { id: 'sudoku', emoji: '🔢', name: '스도쿠', desc: '줄마다 숫자가 한 번씩! 어려운 판일수록 많이 받아요.', max: 2000 },
  { id: 'wordcross', emoji: '🔤', name: '워드크로스', desc: '힌트를 보고 가로세로 낱말을 채워요. 한글과 영어가 있어요.', max: 500 },
];
// 마을 게임방의 줄. 위 목록에 들어간 놀이는 모두 저절로 들어온다
const GAME_ROOMS = [
  { emoji: '🧱', name: '로블록스 게임', games: ROBLOX_GAMES.map((g) => ({ ...g, href: `roblox/${g.href}index.html` })) },
  { emoji: '⛏', name: '블록 놀이', games: BLOCK_GAMES },
  { emoji: '✏️', name: '우리가 만든 놀이', games: GAMES.filter((g) => g.own).map((g) => ({ ...g, href: `${g.id}/index.html` })) },
  { emoji: '🎮', name: '전통·낱말 놀이', games: GAMES.filter((g) => !g.own && !g.tab).map((g) => ({ ...g, href: `${g.id}/index.html` })) },
  { emoji: '🎁', name: '오늘의 미니게임', games: MINIGAMES.map((g) => ({ ...g, href: `${g.id}/index.html` })) },
];
