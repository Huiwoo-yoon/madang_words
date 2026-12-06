// items.js — 수학 50단계(index.html)와 만들기 땅(world.html)이 함께 쓰는 아이템 정보
// tier가 높을수록 좋은 아이템. TIER_FROM 단계부터 보상으로 나오고, 단계가 오를수록 더 잘 나와요.
const TIER_FROM = [1, 4, 12, 22, 32];
const TIER_NAME = ['흔함', '보통', '좋음', '희귀', '전설'];
const rewardCount = n => 5 + Math.floor(n / 5);           // 1~4단계 5개 … 50단계 15개
const STONE_C = ['#8a8a8a', '#7d7d7d', '#959595', '#727272'], DIRT_C = ['#8b5a2b', '#7a4e25', '#946336', '#6e4420'];
const SAND_C = ['#e3d28f', '#d9c77f', '#ebdb9e', '#d1bd74'], PLANK_C = ['#a47a3c', '#9a7036', '#ae8446'];
const CAT_INFO = [['block', '🧱 블록'], ['plant', '🌱 식물·농사'], ['food', '🍖 음식'], ['mat', '🪵 재료'], ['tool', '⛏️ 도구'],
  ['armor', '🛡️ 갑옷'], ['job', '🏠 직업 블록'], ['egg', '🥚 스폰 알·물약']];

// 8×8 그림 틀. 글자마다 pal의 색을 칠하고 '.'은 투명이에요.
const SHAPES = {
  round: ['........', '..AAAA..', '.AAaAAA.', '.AAAAaA.', '.AaAAAA.', '..AAAA..', '........', '........'],
  apple: ['....B...', '...BC...', '..AAAA..', '.AAAAaA.', '.AAAAAA.', '.AaAAAA.', '..AAAA..', '........'],
  meat: ['........', '..AAAA..', '.AAaAAA.', '.AAAAaAB', '.AaAAAAB', '..AAAA..', '........', '........'],
  ingot: ['........', '........', '...AAAA.', '..AaAAA.', '.AAAAAa.', '.aaaaa..', '........', '........'],
  egg: ['...AA...', '..AAAA..', '.AABAAA.', '.AAAABA.', '.ABAAAA.', '.AAABAA.', '..AAAA..', '........'],
  seed: ['........', '..A...A.', '....A...', '.A....A.', '...A....', '.A...A..', '....A...', '........'],
  wheat: ['.A.A.A..', '.AAAAA..', '..AAA...', '..BAB...', '...B....', '..BBB...', '..B.B...', '........'],
  carrot: ['.....BB.', '....BBB.', '...AA...', '..AAA...', '..AA....', '.AA.....', '.A......', '........'],
  bread: ['........', '........', '..AAAA..', '.AaAaAA.', 'AAAAAAAA', '.aaaaaa.', '........', '........'],
  stick: ['......A.', '.....A..', '....A...', '...A....', '..A.....', '.A......', '........', '........'],
  cake: ['........', '.AAAAAA.', 'ABAABAAA', 'AAAAAAAA', 'CCCCCCCC', 'CcCCcCCC', 'CCCCCCCC', '........'],
  potion: ['...CC...', '...AA...', '..A..A..', '.ABBBBA.', '.ABBBBA.', '.ABBBBA.', '..AAAA..', '........'],
  sheet: ['........', '.AAAAAA.', '.AaaaaA.', '.AAAAAA.', '.AaaaaA.', '.AAAAAA.', '........', '........'],
  book: ['........', '.AAAAAB.', '.AAAAAB.', '.AaaAAB.', '.AAAAAB.', '.AAAAAB.', '........', '........'],
  flower: ['..A.A...', '.AABAA..', '..A.A...', '...C....', '.C.C....', '..CC.C..', '...CC...', '...C....'],
  sapling: ['..AAA...', '.AAaAA..', '.AaAAA..', '..AAA...', '...B....', '...B....', '..BB....', '........'],
  cane: ['..A..A..', '..A..a..', '..a..A..', '..A..A..', '..A..a..', '..a..A..', '..A..A..', '..A..A..'],
  mushroom: ['........', '..AAAA..', '.AABAAA.', '.AAAABA.', '...CC...', '...CC...', '..CCCC..', '........'],
  dust: ['........', '...A....', '.A..A.A.', '..AA....', '.A.AA.A.', '..A..A..', '........', '........'],
  string: ['A.......', '.A......', '.A...A..', '..A.A.A.', '...A...A', '........', '........', '........'],
  feather: ['......AA', '.....AAA', '....AAA.', '...AAA..', '..AAA...', '..BA....', '.B......', 'B.......'],
  arrow: ['.....AA.', '.....AA.', '....B...', '...B....', '..B.....', '.CC.....', 'CC......', '........'],
  slice: ['........', '........', '.AACAAA.', '..AAACA.', '...AAA..', '....BB..', '........', '........'],
  pie: ['........', '........', '.AAAAAA.', 'AaAaAaAA', 'BBBBBBBB', '.BBBBBB.', '........', '........'],
  bone: ['......AA', '.....AAA', '....AA..', '...AA...', '..AA....', 'AAA.....', 'AA......', '........'],
  cookie: ['........', '..AAAA..', '.AaAAaA.', '.AAAAAA.', '.AAaAAA.', '..AAAa..', '........', '........'],
};
const TOOL_PAT = {   // H = 머리(재료), S = 나무 손잡이
  pick: ['.HHHHHH.', 'H..SS..H', '...SS...', '...SS...', '...SS...', '...SS...', '...SS...', '...SS...'],
  axe: ['.HH.SS..', 'HHHHSS..', 'HHHHSS..', '.HH.SS..', '....SS..', '....SS..', '....SS..', '....SS..'],
  hoe: ['HHHHSS..', 'H...SS..', '....SS..', '....SS..', '....SS..', '....SS..', '....SS..', '....SS..'],
  shovel: ['..HHHH..', '..HHHH..', '..HHHH..', '...HH...', '...SS...', '...SS...', '...SS...', '...SS...'],
  sword: ['......HH', '.....HHH', '....HHH.', '.S.HHH..', '..SHH...', '..SS....', '.S..S...', 'S.......'],
};
const TOOL_KO = { pick: '곡괭이', axe: '도끼', hoe: '괭이', shovel: '삽', sword: '검' };
// lvl: 캘 수 있는 광물 등급, speed: 부수는 속도 배수, dmg: 공격력
const TOOL_MATS = {
  wood: { ko: '나무', col: '#a47a3c', lvl: 1, speed: 2, dmg: 4, tier: 1, w: 3 },
  stone: { ko: '돌', col: '#8e8e8e', lvl: 2, speed: 4, dmg: 5, tier: 2, w: 1.6 },
  iron: { ko: '철', col: '#e6e6e6', lvl: 3, speed: 6, dmg: 6, tier: 3, w: .6 },
  gold: { ko: '금', col: '#f5cf2f', lvl: 1, speed: 12, dmg: 4, tier: 3, w: .3 },
  diamond: { ko: '다이아몬드', col: '#4fe3e8', lvl: 4, speed: 8, dmg: 7, tier: 4, w: .2 },
};
const tool = (m, t, wMul = 1) => {
  const M = TOOL_MATS[m];
  return { id: `${m}_${t}`, cat: 'tool', name: `${M.ko} ${TOOL_KO[t]}`, tier: M.tier, w: M.w * wMul, pat: TOOL_PAT[t], pal: { H: M.col, S: '#7a5a32' },
    tool: { type: t, lvl: M.lvl, speed: M.speed, dmg: t === 'sword' ? M.dmg : t === 'axe' ? M.dmg - 2 : 2 } };
};
// 간단히 만드는 도우미: 블록(색 무늬) / 그림(모양 + 색)
const blk = (id, name, tier, w, base, more = {}) => Object.assign({ id, cat: 'block', name, tier, w, base }, more);
const pic = (id, cat, name, tier, w, shape, pal, more = {}) => Object.assign({ id, cat, name, tier, w, shape, pal }, more);
const MEAT = (id, name, tier, w, raw) => pic(id, 'food', name, tier, w, 'meat', raw ? { A: '#e8828a', a: '#c45a64', B: '#f3ead2' } : { A: '#9a5a32', a: '#6e3c1e', B: '#f3ead2' });
const wool = (id, name, cols, tier = 2, w = 1.2) => blk(id, name, tier, w, cols, { tex: 'wool' });
const metal = (id, name, cols, tier, w) => blk(id, name, tier, w, cols, { tex: 'metal' });
const spawnEgg = (id, name, a, b, tier = 2, w = .8) => pic(id, 'egg', name, tier, w, 'egg', { A: a, B: b }, { mob: id.slice(4) });

const ITEMS = [
  // ── 처음 32개 ──
  { id: 'grass', cat: 'block', name: '잔디', tier: 0, w: 20, base: DIRT_C, top: ['#5fa83a', '#6bb845', '#559a33', '#71c04a'] },
  { id: 'dirt', cat: 'block', name: '흙', tier: 0, w: 20, base: DIRT_C },
  { id: 'stone', cat: 'block', name: '돌', tier: 0, w: 20, base: STONE_C },
  { id: 'sand', cat: 'block', name: '모래', tier: 0, w: 12, base: SAND_C },
  { id: 'wood', cat: 'block', name: '나무', tier: 1, w: 10, base: ['#6b4f2a', '#5a4122', '#7a5a32', '#634826'], tex: 'log', inner: ['#b8945a', '#a3804a'] },
  { id: 'leaf', cat: 'block', name: '나뭇잎', tier: 1, w: 9, base: ['#2f7d1f', '#3a8f28', '#276b19', '#449c30'] },
  { id: 'coal', cat: 'block', name: '석탄', tier: 1, w: 7, base: STONE_C, ore: ['#222', '#333'] },
  { id: 'iron', cat: 'block', name: '철', tier: 2, w: 3, base: STONE_C, ore: ['#d8af93', '#c99b7c'] },
  { id: 'redstone', cat: 'block', name: '레드스톤', tier: 2, w: 2.5, base: STONE_C, ore: ['#e02020', '#b71414'] },
  { id: 'lapis', cat: 'block', name: '청금석', tier: 2, w: 2, base: STONE_C, ore: ['#2346c8', '#1a36a0'] },
  { id: 'gold', cat: 'block', name: '금', tier: 3, w: 1, base: STONE_C, ore: ['#fce14b', '#e8c22f'] },
  { id: 'diamond', cat: 'block', name: '다이아몬드', tier: 4, w: .3, base: STONE_C, ore: ['#5ee0e6', '#3fc6cc'] },
  { id: 'emerald', cat: 'block', name: '에메랄드', tier: 4, w: .25, base: STONE_C, ore: ['#2bd468', '#17a84c'] },
  ...['wood', 'stone', 'iron', 'diamond'].flatMap(m => ['pick', 'axe', 'hoe'].map(t => tool(m, t))),
  { id: 'crafting', cat: 'job', name: '제작대', job: '목수', tier: 1, w: 2.5,
    pat: ['TTTTTTTT', 'TdTdTdTd', 'PPPPPPPP', 'PkPPPPkP', 'PkPPPPkP', 'PPPPPPPP', 'PkkPPkkP', 'PPPPPPPP'],
    pal: { T: '#c49a5a', d: '#8a6533', P: '#9c6b30', k: '#5a3d1a' } },
  { id: 'furnace', cat: 'job', name: '화로', job: '요리사', tier: 2, w: 2,
    pat: ['SSSSSSSS', 'SssssssS', 'SSSSSSSS', 'SSDDDDSS', 'SDFFFFDS', 'SDFOOFDS', 'SSSSSSSS', 'SssssssS'],
    pal: { S: '#8e8e8e', s: '#6e6e6e', D: '#222', F: '#f59e0b', O: '#fde047' } },
  { id: 'smoker', cat: 'job', name: '훈연기', job: '정육점 주인', tier: 2, w: 1.5,
    pat: ['WWWWWWWW', 'WwwwwwwW', 'GGGGGGGG', 'GGDDDDGG', 'GDFFFFDG', 'GDFOOFDG', 'WWWWWWWW', 'WwwwwwwW'],
    pal: { W: '#6b4f2a', w: '#4a3418', G: '#5c5c5c', D: '#1b1b1b', F: '#f97316', O: '#fde047' } },
  { id: 'blast', cat: 'job', name: '용광로', job: '대장장이', tier: 3, w: .7,
    pat: ['IIIIIIII', 'IiIiIiIi', 'IIIIIIII', 'IIDDDDII', 'IDFFFFDI', 'IDFOOFDI', 'KKKKKKKK', 'KkKkKkKk'],
    pal: { I: '#b8b8c0', i: '#8a8a94', D: '#111', F: '#ef4444', O: '#fb923c', K: '#3f3f46', k: '#27272a' } },
  { id: 'anvil', cat: 'job', name: '모루', job: '무기 장인', tier: 3, w: .6,
    pat: ['........', 'AAAAAAA.', 'AaAAAAAA', '...AA...', '...Aa...', '..AAAA..', '.AAaAAA.', '........'],
    pal: { A: '#4b4b4b', a: '#2e2e2e' } },
  { id: 'brewing', cat: 'job', name: '양조대', job: '약초꾼', tier: 4, w: .2,
    pat: ['...YY...', '...YY...', '.R.YY.B.', 'RRRYYBBB', 'RRR..BBB', '...YY...', '.GGGGGG.', 'GGGGGGGG'],
    pal: { Y: '#e8c22f', R: '#e11d48', B: '#3b82f6', G: '#6b6b6b' } },
  { id: 'enchant', cat: 'job', name: '마법 부여대', job: '마법사', tier: 4, w: .15,
    pat: ['..RWWR..', '.RRWWRR.', 'CDDDDDDC', 'DDDDDDDD', 'OOOOOOOO', 'OOpOOpOO', 'OOOOOOOO', 'OOOOOOOO'],
    pal: { R: '#b91c1c', W: '#f5f5dc', C: '#4fe3e8', D: '#7f1d1d', O: '#1e1033', p: '#4c1d95' } },

  // ── 새 아이템 100개 ──
  // 블록 32개
  blk('cobble', '조약돌', 0, 8, STONE_C, { tex: 'cobble' }),
  blk('gravel', '자갈', 0, 6, ['#8a8580', '#7a746e', '#9b958f', '#6a6560']),
  blk('clay', '점토', 1, 3, ['#9fa4b0', '#a8adb8', '#959aa6']),
  blk('snow', '눈 블록', 0, 4, ['#f4f8fb', '#e8eef3', '#ffffff']),
  blk('ice', '얼음', 1, 3, ['#9cc4f5', '#8fb8ee', '#a9cdf8'], { tex: 'ice' }),
  blk('cactus', '선인장', 1, 3, ['#3d7a2a', '#356b24', '#46892f'], { tex: 'cactus' }),
  blk('pumpkin', '호박', 1, 3, ['#d9801c', '#cc7414', '#e38c26'], { tex: 'pumpkin' }),
  blk('melon', '수박', 1, 3, ['#6a9a2a', '#5a8a20', '#7aaa34'], { tex: 'melon' }),
  blk('planks', '나무 판자', 0, 8, PLANK_C, { tex: 'planks' }),
  blk('birch_log', '자작나무', 1, 5, ['#e8e4dc', '#d8d4cc', '#f2efe8'], { tex: 'log', bark: '#3a3a3a', inner: ['#d9c79a', '#c8b688'] }),
  blk('spruce_log', '가문비나무', 1, 5, ['#4a3420', '#3e2c1a', '#553c26'], { tex: 'log', inner: ['#a27c4a', '#8e6a3c'] }),
  blk('birch_leaf', '자작나무 잎', 1, 4, ['#6a9a3a', '#78a844', '#5e8c32']),
  blk('spruce_leaf', '가문비나무 잎', 1, 4, ['#2a4a2a', '#325432', '#223f22']),
  blk('glass', '유리', 2, 2, ['#cfeaf2'], { tex: 'glass' }),
  blk('bricks', '벽돌', 2, 2, ['#9a4a3a', '#8a4032', '#a85444'], { tex: 'bricks' }),
  blk('sandstone', '사암', 1, 4, SAND_C, { tex: 'sandstone' }),
  blk('stonebrick', '석재 벽돌', 2, 2, ['#848484', '#7a7a7a', '#8e8e8e'], { tex: 'stonebrick' }),
  blk('obsidian', '흑요석', 3, .6, ['#1a1028', '#140c20', '#24163a', '#2e1c48']),
  metal('iron_block', '철 블록', ['#dcdcdc', '#e6e6e6', '#cfcfcf'], 3, .4),
  metal('gold_block', '금 블록', ['#f5cf2f', '#fbdb46', '#e8bf20'], 4, .15),
  metal('diamond_block', '다이아몬드 블록', ['#5ee0e6', '#6ceaf0', '#4cd0d6'], 4, .06),
  metal('emerald_block', '에메랄드 블록', ['#2bd468', '#38e076', '#20c05a'], 4, .05),
  metal('lapis_block', '청금석 블록', ['#2346c8', '#2a50d6', '#1d3db4'], 3, .4),
  metal('coal_block', '석탄 블록', ['#1e1e1e', '#2a2a2a', '#161616'], 2, .8),
  blk('bookshelf', '책장', 2, 1, PLANK_C, { tex: 'bookshelf' }),
  blk('hay', '건초 더미', 1, 2, ['#d6b23a', '#c9a530', '#e0bf48'], { tex: 'hay' }),
  wool('wool_white', '흰 양털', ['#eeeeee', '#e4e4e4', '#f6f6f6'], 1, 3),
  wool('wool_red', '빨간 양털', ['#b02e26', '#a12720', '#bd3a31']),
  wool('wool_blue', '파란 양털', ['#3c44aa', '#343c99', '#4650b8']),
  wool('wool_yellow', '노란 양털', ['#f9d33a', '#efc52a', '#fde05a']),
  wool('wool_green', '초록 양털', ['#5e7c16', '#556f12', '#6a8a1e']),
  wool('wool_black', '검은 양털', ['#1d1d21', '#25252a', '#151518']),
  // 식물·농사 12개 (place: 'cross' = 땅에 심는 풀 모양, plant = 농사 밭에 심는 것)
  pic('dandelion', 'plant', '민들레', 0, 3, 'flower', { A: '#f9d33a', B: '#e8a317', C: '#4a8a2c' }, { place: 'cross' }),
  pic('poppy', 'plant', '양귀비', 0, 3, 'flower', { A: '#d42a2a', B: '#2a1a1a', C: '#4a8a2c' }, { place: 'cross' }),
  pic('mushroom', 'plant', '버섯', 1, 2, 'mushroom', { A: '#c0392b', B: '#f5f5f5', C: '#e8dcc0' }, { place: 'cross' }),
  pic('sapling', 'plant', '참나무 묘목', 1, 3, 'sapling', { A: '#3a8f28', a: '#2a6a1c', B: '#6b4f2a' }, { place: 'cross', tree: 'oak' }),
  pic('birch_sapling', 'plant', '자작나무 묘목', 1, 2, 'sapling', { A: '#78a844', a: '#5e8c32', B: '#e8e4dc' }, { place: 'cross', tree: 'birch' }),
  pic('sugarcane', 'plant', '사탕수수', 1, 3, 'cane', { A: '#8ccf5a', a: '#6aa83e' }, { place: 'cross' }),
  pic('wheat_seeds', 'plant', '밀 씨앗', 0, 6, 'seed', { A: '#6aa83e' }, { plant: 'wheat' }),
  pic('beet_seeds', 'plant', '비트 씨앗', 1, 3, 'seed', { A: '#b08a5a' }, { plant: 'beet' }),
  pic('wheat', 'plant', '밀', 1, 4, 'wheat', { A: '#e0c050', B: '#8a9a3a' }),
  pic('carrot', 'plant', '당근', 1, 3, 'carrot', { A: '#f08a1c', B: '#4a9a2a' }, { plant: 'carrot' }),
  pic('potato', 'plant', '감자', 1, 3, 'round', { A: '#d8b070', a: '#b08a50' }, { plant: 'potato' }),
  pic('beetroot', 'plant', '비트', 1, 3, 'round', { A: '#a82848', a: '#801a34' }),
  // 음식 19개
  pic('baked_potato', 'food', '구운 감자', 2, 1.5, 'round', { A: '#c8903a', a: '#9a6a24' }),
  pic('apple', 'food', '사과', 1, 3, 'apple', { A: '#d42a2a', a: '#a81c1c', B: '#6b4f2a', C: '#4a9a2a' }),
  pic('bread', 'food', '빵', 1, 2, 'bread', { A: '#c8903a', a: '#9a6a24' }),
  MEAT('pork', '생 돼지고기', 1, 2.5, true), MEAT('cooked_pork', '익힌 돼지고기', 2, 1.2, false),
  MEAT('beef', '생 소고기', 1, 2.5, true), MEAT('steak', '스테이크', 2, 1.2, false),
  MEAT('chicken', '생 닭고기', 1, 2.5, true), MEAT('cooked_chicken', '구운 닭고기', 2, 1.2, false),
  MEAT('mutton', '생 양고기', 1, 2, true), MEAT('cooked_mutton', '구운 양고기', 2, 1, false),
  pic('cookie', 'food', '쿠키', 2, 1.2, 'cookie', { A: '#c8803a', a: '#5a3418' }),
  pic('cake', 'food', '케이크', 3, .4, 'cake', { A: '#fafafa', B: '#d42a2a', C: '#e0b070', c: '#c89050' }),
  pic('pumpkin_pie', 'food', '호박 파이', 3, .4, 'pie', { A: '#e38c26', a: '#b06414', B: '#c8903a' }),
  pic('melon_slice', 'food', '수박 조각', 1, 2, 'slice', { A: '#e84a4a', B: '#5a8a20', C: '#222' }),
  pic('golden_apple', 'food', '황금 사과', 4, .12, 'apple', { A: '#fbdb46', a: '#e8bf20', B: '#6b4f2a', C: '#4a9a2a' }),
  pic('golden_carrot', 'food', '황금 당근', 3, .3, 'carrot', { A: '#fbdb46', B: '#e8bf20' }),
  pic('egg', 'food', '달걀', 1, 2, 'round', { A: '#f3e4c8', a: '#dccaa8' }),
  pic('sugar', 'food', '설탕', 1, 2, 'dust', { A: '#ffffff' }),
  // 재료 17개
  pic('stick', 'mat', '막대기', 0, 6, 'stick', { A: '#7a5a32' }),
  pic('charcoal', 'mat', '숯', 1, 2, 'round', { A: '#2a2420', a: '#141010' }),
  pic('iron_ingot', 'mat', '철 주괴', 2, 1.5, 'ingot', { A: '#e6e6e6', a: '#a8a8a8' }),
  pic('gold_ingot', 'mat', '금 주괴', 3, .6, 'ingot', { A: '#fbdb46', a: '#c8a020' }),
  pic('leather', 'mat', '가죽', 1, 2, 'sheet', { A: '#9a5a32', a: '#7a4422' }),
  pic('feather', 'mat', '깃털', 1, 2, 'feather', { A: '#f5f5f5', B: '#c8c8c8' }),
  pic('bone', 'mat', '뼈', 1, 2, 'bone', { A: '#f0ead6' }),
  pic('bone_meal', 'mat', '뼛가루', 1, 2, 'dust', { A: '#f0ead6' }),
  pic('string', 'mat', '실', 1, 2, 'string', { A: '#f5f5f5' }),
  pic('paper', 'mat', '종이', 1, 1.5, 'sheet', { A: '#f5f5f0', a: '#d8d8d0' }),
  pic('book', 'mat', '책', 2, .8, 'book', { A: '#8a4a2a', a: '#6a341c', B: '#f5f5f0' }),
  pic('flint', 'mat', '부싯돌', 1, 2, 'round', { A: '#3a3a3a', a: '#222' }),
  pic('arrow', 'mat', '화살', 2, 1, 'arrow', { A: '#8a8a8a', B: '#7a5a32', C: '#f5f5f5' }),
  pic('dye_red', 'mat', '빨간 염료', 1, 1.5, 'round', { A: '#d42a2a', a: '#a81c1c' }),
  pic('dye_yellow', 'mat', '노란 염료', 1, 1.5, 'round', { A: '#f9d33a', a: '#d8b020' }),
  pic('dye_blue', 'mat', '파란 염료', 2, 1, 'round', { A: '#2346c8', a: '#1a36a0' }),
  pic('dye_green', 'mat', '초록 염료', 2, 1, 'round', { A: '#5e7c16', a: '#455c10' }),
  // 도구 11개
  ...['pick', 'axe', 'hoe'].map(t => tool('gold', t)),
  ...['wood', 'stone', 'iron', 'diamond'].map(m => tool(m, 'shovel', .7)),
  ...['wood', 'stone', 'iron', 'diamond'].map(m => tool(m, 'sword', .7)),
  // 스폰 알 5개 · 물약 2개
  spawnEgg('egg_pig', '돼지 스폰 알', '#f0a0a0', '#c86a6a'),
  spawnEgg('egg_cow', '소 스폰 알', '#4a3020', '#e8e8e8'),
  spawnEgg('egg_chicken', '닭 스폰 알', '#f5f5f5', '#d42a2a'),
  spawnEgg('egg_sheep', '양 스폰 알', '#eeeeee', '#d8b8a0'),
  spawnEgg('egg_rabbit', '토끼 스폰 알', '#9a7a5a', '#5a4030', 3, .4),
  pic('potion_speed', 'egg', '신속 물약', 3, .3, 'potion', { A: '#dde8f0', B: '#7ec8f0', C: '#8a6a3a' }, { effect: 'speed' }),
  pic('potion_jump', 'egg', '도약 물약', 3, .3, 'potion', { A: '#dde8f0', B: '#7ef08a', C: '#8a6a3a' }, { effect: 'jump' }),
  // 직업 블록 2개
  { id: 'composter', cat: 'job', name: '퇴비통', job: '농부', tier: 1, w: 1.5,
    pat: ['PPPPPPPP', 'PddddddP', 'PdDDDDdP', 'PdDGDDdP', 'PdDDGDdP', 'PdDDDDdP', 'PddddddP', 'PPPPPPPP'],
    pal: { P: '#9c6b30', d: '#6a4520', D: '#4a3018', G: '#5a8a2a' } },
  { id: 'loom', cat: 'job', name: '베틀', job: '양치기', tier: 2, w: 1,
    pat: ['PPPPPPPP', 'PkPPPPkP', 'WRWRWRWR', 'RWRWRWRW', 'WRWRWRWR', 'PPPPPPPP', 'PkPPPPkP', 'PPPPPPPP'],
    pal: { P: '#b8945a', k: '#6a4a24', W: '#eeeeee', R: '#d42a2a' } },
  // ── 만들기 땅에서만 얻는 것 (w: 0 = 수학 보상으로는 안 나와요) ──
  blk('copper', '구리', 1, 0, STONE_C, { ore: ['#e0804a', '#c4643a', '#4fb08a'] }),
  pic('copper_ingot', 'mat', '구리 주괴', 1, 0, 'ingot', { A: '#e0804a', a: '#a8582c' }),
  pic('rotten_flesh', 'food', '썩은 고기', 0, 0, 'meat', { A: '#8a5a3a', a: '#6a8a3a', B: '#d8c8a8' }),
  pic('gunpowder', 'mat', '화약', 1, 0, 'dust', { A: '#5a5a5a' }),
  { id: 'chest', cat: 'block', name: '상자', tier: 1, w: 0,
    pat: ['kkkkkkkk', 'kPPPPPPk', 'kPpPPpPk', 'kkkYYkkk', 'kPPYYPPk', 'kPpPPpPk', 'kPPPPPPk', 'kkkkkkkk'],
    pal: { k: '#4a2e12', P: '#a8742c', p: '#8a5c20', Y: '#d8d8d8' } },
  // ── 만들기 땅 제작 아이템 (마인크래프트 자바 에디션처럼) ──
  { id: 'torch', cat: 'block', name: '횃불', tier: 1, w: 0, place: 'cross', light: 1,
    pat: ['...YY...', '..YOOY..', '...OO...', '...SS...', '...SS...', '...SS...', '...SS...', '...SS...'], pal: { Y: '#ffd23f', O: '#ff8a1f', S: '#7a5a32' } },
  { id: 'lantern', cat: 'block', name: '랜턴', tier: 2, w: 0, place: 'cross', light: 1,
    pat: ['...kk...', '..kkkk..', '.kYYYYk.', '.kYOOYk.', '.kYOOYk.', '.kYYYYk.', '..kkkk..', '........'], pal: { k: '#3a3a40', Y: '#ffd23f', O: '#fff6c0' } },
  { id: 'jack_o_lantern', cat: 'block', name: '잭오랜턴', tier: 1, w: 0, light: 1,
    pat: ['AAAAAAAA', 'AaAAAAaA', 'AYYAAYYA', 'AAAAAAAA', 'AYAAAAYA', 'AAYYYYAA', 'AaAAAAaA', 'AAAAAAAA'], pal: { A: '#d9801c', a: '#b86410', Y: '#ffd23f' } },
  { id: 'ladder', cat: 'block', name: '사다리', tier: 1, w: 0,
    pat: ['S......S', 'SSSSSSSS', 'S......S', 'S......S', 'SSSSSSSS', 'S......S', 'S......S', 'SSSSSSSS'], pal: { S: '#8a6a3a' } },
  { id: 'bed', cat: 'block', name: '침대', tier: 1, w: 0,
    pat: ['WWWRRRRR', 'WWWRRRRR', 'WWWRRRRR', 'WWWRRRRR', 'PPPPPPPP', 'PPPPPPPP', 'P......P', 'P......P'], pal: { W: '#f0f0f0', R: '#c03030', P: '#9a7040' } },
  { id: 'tnt', cat: 'block', name: 'TNT', tier: 2, w: 0,
    pat: ['RRRRRRRR', 'RrRRrRRr', 'WWWWWWWW', 'WkWkWkkW', 'WWWWWWWW', 'RRrRRRrR', 'RRRRRRRR', 'RrRRRrRR'], pal: { R: '#d82a2a', r: '#b81c1c', W: '#f0f0f0', k: '#222' } },
  blk('smooth_stone', '매끄러운 돌', 1, 0, ['#a8a8a8', '#a2a2a2', '#b0b0b0']),
  blk('cut_sandstone', '깎은 사암', 1, 0, SAND_C, { tex: 'sandstone' }),
  blk('bone_block', '뼈 블록', 1, 0, ['#e8e0c8', '#ddd4ba', '#f0e8d0']),
  pic('iron_nugget', 'mat', '철 조각', 1, 0, 'dust', { A: '#d8d8d8' }),
  { id: 'flint_and_steel', cat: 'mat', name: '부싯돌과 부시', tier: 1, w: 0, pat: ['......AA', '.....AA.', '....AA..', '..B.....', '.BBB....', 'BBB.....', '.B......', '........'], pal: { A: '#9a9a9a', B: '#3a3a3a' } },
  { id: 'bowl', cat: 'mat', name: '그릇', tier: 0, w: 0, pat: ['........', '........', 'A......A', 'AA....AA', '.AAAAAA.', '..AAAA..', '........', '........'], pal: { A: '#8a6a3a' } },
  { id: 'mushroom_stew', cat: 'food', name: '버섯 스튜', tier: 1, w: 0, pat: ['........', '.BBBBBB.', 'ABBBBBBA', 'AABBBBAA', '.AAAAAA.', '..AAAA..', '........', '........'], pal: { A: '#8a6a3a', B: '#b08050' } },
  { id: 'beetroot_soup', cat: 'food', name: '비트 수프', tier: 1, w: 0, pat: ['........', '.BBBBBB.', 'ABBBBBBA', 'AABBBBAA', '.AAAAAA.', '..AAAA..', '........', '........'], pal: { A: '#8a6a3a', B: '#a82848' } },
  { id: 'bucket', cat: 'mat', name: '양동이', tier: 2, w: 0, pat: ['........', '.A....A.', '.AAAAAA.', '.AaaaaA.', '..AAAA..', '..AAAA..', '...AA...', '........'], pal: { A: '#c8c8c8', a: '#8a8a8a' } },
  { id: 'water_bucket', cat: 'mat', name: '물 양동이', tier: 2, w: 0, pat: ['........', '.A....A.', '.AAAAAA.', '.AaaaaA.', '..AAAA..', '..AAAA..', '...AA...', '........'], pal: { A: '#c8c8c8', a: '#3a70e0' } },
  { id: 'shears', cat: 'tool', name: '가위', tier: 2, w: 0, pat: ['A.....A.', '.A...A..', '..A.A...', '...A....', '..B.B...', '.B...B..', 'B.....B.', '........'], pal: { A: '#d8d8d8', B: '#3a3a3a' },
    tool: { type: 'shears', lvl: 0, speed: 1, dmg: 1 } },
  { id: 'bow', cat: 'tool', name: '활', tier: 2, w: 0, pat: ['..SSS...', '.S...T..', 'S.....T.', 'S.....T.', 'S.....T.', 'S.....T.', '.S...T..', '..SSS...'], pal: { S: '#7a5a32', T: '#eeeeee' },
    tool: { type: 'bow', lvl: 0, speed: 1, dmg: 1 } },
  // 겉날개(엘리트라): 하늘을 미끄러지듯 날아요. 마인크래프트처럼 만들 수는 없고, 동굴 보물 상자에서 드물게 나와요
  { id: 'elytra', cat: 'armor', name: '겉날개', tier: 4, w: 0, armor: { slot: 'elytra', pts: 0 },
    pat: ['A......A', 'AA....AA', 'AaA..AaA', 'AaA..AaA', 'AaA..AaA', 'AA....AA', 'A......A', '........'], pal: { A: '#8a7aa8', a: '#c8b8e8' } },
  { id: 'firework_rocket', cat: 'mat', name: '폭죽 로켓', tier: 2, w: 0, pat: ['...RR...', '...RR...', '..RRRR..', '..RWWR..', '..RRRR..', '...SS...', '...SS...', '...SS...'], pal: { R: '#d82a2a', W: '#f0f0f0', S: '#7a5a32' } },
  // 갑옷: 가방에 있으면 저절로 입어요 (부위마다 가장 좋은 것). 방어 점수 1점 = 몬스터·화살·폭발 피해 4% 줄어요
  ...[['leather', '가죽', '#9a5a32', '#6a3a1a', [1, 3, 2, 1]], ['golden', '금', '#fbdb46', '#c8a020', [2, 5, 3, 1]], ['iron', '철', '#e6e6e6', '#9a9a9a', [2, 6, 5, 2]],
    ['diamond', '다이아몬드', '#5ee0e6', '#2cbcc4', [3, 8, 6, 3]]].flatMap(([m, ko, A, a, pts]) => [
    ['helmet', '투구', ['........', '.AAAAAA.', 'AAaaaaAA', 'AA....AA', 'AA....AA', '........', '........', '........']],
    ['chestplate', '흉갑', ['AA....AA', 'AAAaaAAA', '.AAAAAA.', '.AAaaAA.', '.AAAAAA.', '.AAAAAA.', '.AAAAAA.', '........']],
    ['leggings', '레깅스', ['.AAAAAA.', '.AAaaAA.', '.AA..AA.', '.AA..AA.', '.AA..AA.', '.AA..AA.', '.aa..aa.', '........']],
    ['boots', '부츠', ['........', '........', '........', '.AA..AA.', '.AA..AA.', 'AAA.AAA.', 'aaa.aaa.', '........']],
  ].map(([slot, sk, pat], i) => ({ id: `${m}_${slot}`, cat: 'armor', name: `${ko} ${sk}`, tier: m === 'diamond' ? 4 : m === 'leather' ? 1 : 3, w: 0, pat, pal: { A, a }, armor: { slot, pts: pts[i] } }))),
];
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));

const itemWeight = (it, n) => n < TIER_FROM[it.tier] ? 0 : it.w * (1 + n / 25) ** it.tier;
function rollItem(n) {
  let t = Math.random() * ITEMS.reduce((s, it) => s + itemWeight(it, n), 0);
  for (const it of ITEMS) { if ((t -= itemWeight(it, n)) < 0) return it.id; }
  return ITEMS[0].id;
}

// ---------- 그림 그리기 (16×16) ----------
function mkRnd(str) {
  let s = 7; for (const ch of str) s = (s * 31 + ch.charCodeAt(0)) % 2147483647;
  s = s || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
// face: 'top' | 'side' | 'bottom'
function paintFace(it, face = 'side') {
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const g = c.getContext('2d'), rnd = mkRnd(it.id + face), pk = a => a[Math.floor(rnd() * a.length)];
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const pat = it.pat || (it.shape && SHAPES[it.shape]);
  if (pat) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const ch = pat[y >> 1][x >> 1]; if (ch !== '.') px(x, y, it.pal[ch]);
    }
    return c;
  }
  const tex = it.tex || (it.ore ? 'ore' : 'noise');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, pk(it.base));
  const dark = 'rgba(0,0,0,.28)', light = 'rgba(255,255,255,.25)';
  switch (tex) {
    case 'noise':
      if (it.top) {
        if (face === 'top') { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, pk(it.top)); }
        else if (face === 'side') for (let x = 0; x < 16; x++) { const d = 3 + (rnd() < .45 ? 1 : 0) + (rnd() < .2 ? 1 : 0); for (let y = 0; y < d; y++) px(x, y, pk(it.top)); }
      }
      break;
    case 'ore':
      for (let k = 0; k < 5; k++) {
        const cx = 2 + Math.floor(rnd() * 11), cy = 2 + Math.floor(rnd() * 11);
        for (let j = 0; j < 4; j++) px(cx + Math.floor(rnd() * 3) - 1, cy + Math.floor(rnd() * 3) - 1, pk(it.ore));
      }
      break;
    case 'log':
      if (face === 'side') { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (x % 4 === 1 || rnd() < .06) px(x, y, it.bark || dark); }
      else for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
        if (d < 7) px(x, y, Math.floor(d) % 2 ? it.inner[0] : it.inner[1]);
      }
      break;
    case 'planks':
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++)
        if (y % 4 === 3 || x === ((y >> 2) * 5 + 3) % 16) px(x, y, dark);
      break;
    case 'bricks':
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++)
        if (y % 4 === 3 || x % 8 === ((y >> 2) % 2 ? 4 : 0)) px(x, y, '#c8c0b0');
      break;
    case 'stonebrick':
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++)
        if (y % 8 === 7 || x === (y < 8 ? 15 : 7)) px(x, y, '#4a4a4a'); else if (y % 8 === 0 || x === (y < 8 ? 0 : 8)) px(x, y, light);
      break;
    case 'cobble':
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++)
        if ((x + ((y >> 2) % 2) * 2) % 5 === 0 || y % 4 === 0) { if (rnd() < .8) px(x, y, '#555'); }
      break;
    case 'glass':
      g.clearRect(0, 0, 16, 16);
      for (let i = 0; i < 16; i++) { px(i, 0, it.base[0]); px(i, 15, it.base[0]); px(0, i, it.base[0]); px(15, i, it.base[0]); }
      for (let i = 3; i < 7; i++) px(i, 9 - i, '#ffffff');
      break;
    case 'ice':
      for (let i = 0; i < 6; i++) px(3 + i, 10 - i, light);
      break;
    case 'metal':
      for (let i = 0; i < 16; i++) { px(i, 15, dark); px(15, i, dark); px(i, 0, light); px(0, i, light); }
      for (let i = 3; i < 9; i++) px(i, 3, light);
      break;
    case 'pumpkin':
      if (face === 'side') { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (x % 4 === 0) px(x, y, dark); }
      else { for (let y = 6; y < 10; y++) for (let x = 6; x < 10; x++) px(x, y, '#5a7a2a'); }
      break;
    case 'melon':
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x >> 1) % 2) px(x, y, '#3e6a14');
      break;
    case 'cactus':
      if (face === 'side') { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (x % 5 === 2) px(x, y, '#244a18'); else if (rnd() < .04) px(x, y, '#e8e0a0'); }
      else for (let i = 0; i < 16; i++) { px(i, 0, '#244a18'); px(i, 15, '#244a18'); px(0, i, '#244a18'); px(15, i, '#244a18'); }
      break;
    case 'hay':
      if (face === 'side') { for (let x = 0; x < 16; x++) { px(x, 3, '#8a5a1a'); px(x, 12, '#8a5a1a'); } }
      else for (let y = 5; y < 11; y++) for (let x = 5; x < 11; x++) if (rnd() < .5) px(x, y, '#b08a24');
      break;
    case 'bookshelf':
      if (face === 'side') {
        const BOOK = ['#8a2a2a', '#2a4a8a', '#2a6a2a', '#8a6a2a', '#5a2a6a'];
        for (const row of [1, 9]) for (let x = 1; x < 15; x++) { const col = BOOK[Math.floor(rnd() * BOOK.length)]; for (let y = row; y < row + 6; y++) px(x, y, col); }
        for (let x = 0; x < 16; x++) { px(x, 0, dark); px(x, 7, '#6a4a24'); px(x, 8, '#6a4a24'); px(x, 15, dark); }
      } else for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (y % 4 === 3) px(x, y, dark);
      break;
    case 'sandstone':
      if (face === 'side') for (let x = 0; x < 16; x++) { px(x, 0, light); px(x, 1, light); px(x, 11, dark); px(x, 12, 'rgba(0,0,0,.15)'); }
      break;
    case 'wool':
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y) % 5 === 0 && rnd() < .5) px(x, y, light);
      break;
    case 'farmland':
      if (face === 'top') for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(x, y, y % 4 < 2 ? '#4a2c14' : '#5e3a1c');
      break;
  }
  return c;
}
const iconCache = {};
function itemIcon(id) {
  return iconCache[id] || (iconCache[id] = paintFace(ITEM[id], 'side').toDataURL());
}
