// ===== 블록 종류와 무늬 (타자연습 type_v2/art.js의 블록 그림을 그대로 가져옴) =====
// 블록 id는 타자연습과 같게 둔다 (나중에 합칠 때 그대로 옮겨 오려고).
// 3D 세계는 블록을 번호(BLOCKS 안의 순서 + 1)로 저장하므로, 새 블록은 꼭 맨 뒤에만 붙인다.
const Blocks = (() => {
  function seeded(seed) {
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function pixelArt(painter, seed = 1) {
    const rnd = seeded(seed);
    const rp = (arr) => (typeof arr === 'string' ? arr : arr[Math.floor(rnd() * arr.length)]);
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const g = c.getContext('2d');
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const col = painter(x, y, rnd);
      if (col) { g.fillStyle = rp(col); g.fillRect(x, y, 1, 1); }
    }
    return c;
  }
  const STONE = ['#7f7f7f', '#747474', '#8c8c8c', '#6a6a6a'];
  const DIRT = ['#866043', '#79553a', '#96704f'];
  const GRASS = ['#5da130', '#4c8a24', '#6fbf3a'];
  function ore(colors, seed) {
    const rnd = seeded(seed * 7);
    const spots = new Set();
    for (let k = 0; k < 5; k++) {
      const cx = 2 + Math.floor(rnd() * 12), cy = 2 + Math.floor(rnd() * 12);
      [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0]].forEach(([dx, dy]) => rnd() < 0.8 && spots.add(cx + dx + ',' + (cy + dy)));
    }
    return (x, y) => (spots.has(x + ',' + y) ? colors : STONE);
  }

  // tier: 1~4 = 얼마나 귀한지 (값과 얻는 방법이 달라진다), 0 = 장식, -1 = 맵 전용(살 수 없음)
  const LIST = [
    { id: 'grass', name: '잔디', tier: 1, paint: (x, y, r) => (y < 3 || (y === 3 && r() < 0.5) ? GRASS : DIRT), top: () => GRASS, bottom: () => DIRT },
    { id: 'dirt', name: '흙', tier: 1, paint: () => DIRT },
    { id: 'log', name: '나무', tier: 1, paint: (x) => (x % 4 === 0 || x % 4 === 3 ? '#4f3a24' : ['#6b5033', '#76593a']),
      top: (x, y) => { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); return d > 6.5 ? '#4f3a24' : Math.floor(d) % 2 ? '#a8864f' : '#8a6a3a'; } },
    { id: 'leaves', name: '나뭇잎', tier: 1, paint: (x, y, r) => (r() < 0.15 ? '#1f4f14' : ['#3f8a2a', '#4f9a32', '#357a22']) },
    { id: 'stone', name: '돌', tier: 2, paint: () => STONE },
    { id: 'cobble', name: '조약돌', tier: 2, paint: (x, y, r) => ((x + y * 3) % 5 === 0 || r() < 0.2 ? '#555' : ['#8a8a8a', '#7a7a7a', '#9a9a9a']) },
    { id: 'sand', name: '모래', tier: 2, paint: () => ['#dbd3a0', '#d4cb93', '#e3dbab'] },
    { id: 'coal', name: '석탄', tier: 2, ore: ['#1c1c1c', '#333'] },
    { id: 'planks', name: '나무판자', tier: 3, paint: (x, y) => (y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 8) % 16 === 0 ? '#6e5230' : ['#a8864f', '#b08e56', '#9c7b47']) },
    { id: 'brick', name: '벽돌', tier: 3, paint: (x, y) => (y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0 ? '#bdb3aa' : ['#9c4a36', '#8a3f2e', '#a8533c']) },
    { id: 'iron', name: '철', tier: 3, ore: ['#d8af93', '#c49a7e', '#e6c6ae'] },
    { id: 'gold', name: '금', tier: 3, ore: ['#fce34a', '#f5c02a'] },
    { id: 'diamond', name: '다이아몬드', tier: 4, ore: ['#5decf5', '#2cc5cf', '#b5fcff'] },
    { id: 'emerald', name: '에메랄드', tier: 4, ore: ['#17dd62', '#0aa84a'] },
    { id: 'lapis', name: '청금석', tier: 4, ore: ['#1f4fc8', '#2a5fe0'] },
    { id: 'glass', name: '유리', tier: 4, see: true,
      paint: (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? '#dbeff5' : (x - y === 2 || x - y === 3) && x > 3 && x < 13 ? '#ffffff' : null) },
    { id: 'crafting_table', name: '작업대', tier: 0, paint: (x, y) => (x === 0 || x === 15 || y === 0 || y === 15 ? '#4a3118'
      : y <= 6 ? (x === 5 || x === 10 || y === 3 ? '#6b4a25' : '#c9a063') : x === 7 || x === 8 ? '#6e5230' : ['#a8864f', '#9c7b47']) },
    { id: 'torch', name: '횃불', tier: 0, see: true, paint: (x, y) => ((x === 7 || x === 8) && y >= 6 && y <= 14 ? ['#7a5230', '#6b4423']
      : y === 2 && (x === 7 || x === 8) ? '#ffd23f' : (y === 3 || y === 4) && x >= 6 && x <= 9 ? ['#ff9a1f', '#ffd23f'] : y === 5 && (x === 7 || x === 8) ? '#ff7a1f' : null) },
    { id: 'door', name: '문', tier: 0, see: true, paint: (x, y) => (x < 3 || x > 12 || y === 0 ? null : x === 3 || x === 12 || y === 1 ? '#4a3118'
      : x === 10 && y === 8 ? '#ffd23f' : y === 5 || y === 10 ? '#6e5230' : ['#9c7b47', '#a8864f']) },
    { id: 'bed', name: '침대', tier: 0, see: true, paint: (x, y) => (x === 0 && y >= 4 ? '#6e5230' : y >= 12 && (x <= 1 || x >= 14) ? '#4a3118'
      : y >= 9 && y <= 11 ? ['#a8864f', '#9c7b47'] : y >= 5 && y <= 8 ? (x >= 1 && x <= 4 ? ['#f4f4f4', '#e6e6e6'] : ['#c0392b', '#b03024']) : null) },
    { id: 'chest', name: '상자', tier: 0, paint: (x, y) => (x === 0 || x === 15 || y === 0 || y === 15 ? '#3a2410'
      : x >= 7 && x <= 8 && y >= 5 && y <= 8 ? '#d8d8d8' : y === 6 || y === 7 ? '#6e4520' : ['#a8742c', '#9c6a28']) },
    { id: 'fence', name: '울타리', tier: 0, see: true, paint: (x, y) => ((x === 3 || x === 4 || x === 11 || x === 12) && y >= 1 ? '#9c7b47'
      : x >= 5 && x <= 10 && (y === 4 || y === 5 || y === 9 || y === 10) ? '#b08e56' : null) },
    { id: 'furnace', name: '화로', tier: 0, paint: (x, y) => (x === 0 || x === 15 || y === 0 || y === 15 ? '#555555'
      : x >= 6 && x <= 9 && y >= 11 && y <= 13 ? ['#ff9a1f', '#ffd23f']
      : (x >= 4 && x <= 11 && y >= 8 && y <= 13) || (x >= 5 && x <= 10 && y >= 3 && y <= 4) ? '#1a1a1a' : ['#8a8a8a', '#7a7a7a', '#9a9a9a']) },
    // 맵 도구 (tool): 내 세계에서는 공짜로 마음껏 놓아 파쿠르·미로를 만든다. 체크포인트 = 밟으면 여기서 다시 시작
    { id: 'check', name: '체크포인트', tier: -1, tool: true, paint: (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? '#8a6a10' : (x + y) % 4 < 2 ? '#ffd23f' : '#f5c02a') },
    { id: 'goal', name: '도착', tier: -1, tool: true, paint: (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? '#0a6a3a'
      : Math.abs(x - 7.5) + Math.abs(y - 7.5) < 5 ? ['#ffffff', '#c8ffd8'] : ['#17dd62', '#2ae07a']) },
    { id: 'bedrock', name: '기반암', tier: -1, paint: (x, y, r) => (r() < 0.35 ? '#2a2a2a' : ['#555', '#444', '#666']) },
    // 출발 블록: 맵을 시작하는 곳 (한 세계에 하나)
    { id: 'start', name: '출발', tier: -1, tool: true, paint: (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? '#1a3a8a'
      : (y >= 7 && y <= 8 && x >= 3 && x <= 12) || (Math.abs(x - 10) + Math.abs(y - 7.5) < 4 && x >= 8) ? '#ffffff' : ['#3a7ad0', '#4a8ae0']) },
    // ----- 파쿠르 장애물 (맵 전용) -----
    // 용암: 몸이 닿으면 불에 타서 체력이 빨리 준다. 밟고 설 수 없다(빠진다)
    { id: 'lava', name: '용암', tier: -1, liquid: true, paint: (x, y, r) => (r() < 0.18 ? '#ffe14a' : (x * 3 + y * 5) % 11 < 3 ? '#c8300a' : ['#ff7a10', '#f55a0a', '#ff9a20']) },
    // 선인장: 닿으면 따끔 (체력 조금)
    { id: 'cactus', name: '선인장', tier: -1, paint: (x, y) => (x === 0 || x === 15 ? '#0d3d12' : (x % 4 === 2 && y % 3 === 1) ? '#f4f0c0' : x % 4 === 0 ? '#1f6a24' : ['#2f8a32', '#37963a']),
      top: (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? '#1f6a24' : (x + y) % 5 === 0 ? '#f4f0c0' : ['#4aa84a', '#3f9a40']) },
    // 발사기: 가까이 오면 나를 향해 화살을 쏜다
    { id: 'dispenser', name: '발사기', tier: -1, paint: (x, y) => (x === 0 || x === 15 || y === 0 || y === 15 ? '#4a4a4a'
      : x >= 5 && x <= 10 && y >= 5 && y <= 10 ? (x === 5 || x === 10 || y === 5 || y === 10 ? '#2a2a2a' : '#111') : ['#8a8a8a', '#7a7a7a', '#9a9a9a']) },
    // 고스트 블록: 나타났다 사라졌다 한다 (1번과 2번이 번갈아)
    { id: 'ghost1', name: '고스트 블록', tier: -1, see: true, ghost: 1, paint: (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? '#e8f0ff' : (x + y) % 6 === 0 ? '#ffffff' : ['#a8c8ff', '#b8d4ff']) },
    { id: 'ghost2', name: '고스트 블록', tier: -1, see: true, ghost: 2, paint: (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? '#ffe8ff' : (x - y + 16) % 6 === 0 ? '#ffffff' : ['#e0a8ff', '#eab8ff']) },
    // ----- 미로 지하실·방탈출 (맵 전용) -----
    // 사다리: 지나갈 수 있고, 닿아 있으면 W·스페이스로 오르고 시프트로 내려간다
    { id: 'ladder', name: '사다리', tier: -1, see: true, climb: true, paint: (x, y) => (x === 2 || x === 3 || x === 12 || x === 13 ? ['#7a5230', '#6b4423']
      : y % 4 === 1 && x > 3 && x < 12 ? ['#9c7b47', '#8a6a3a'] : null) },
    // 잠긴 문: 같은 색 열쇠를 가지고 오른쪽 클릭하면 열린다
    ...[['lock_red', '빨간', '#e03030'], ['lock_blue', '파란', '#3a6ae8'], ['lock_yellow', '노란', '#f0c020']].map(([id, n, c]) => ({
      id, name: `${n} 자물쇠 문`, tier: -1, lock: id.slice(5), paint: (x, y) => {
        if (x === 0 || y === 0 || x === 15 || y === 15) return '#3a3a3a';
        const d = Math.hypot(x - 7.5, y - 6.5);
        if ((x === 7 || x === 8) && y >= 6 && y <= 10) return '#111';
        if (d < 4) return c;
        return y % 5 === 2 ? '#9a9a9a' : ['#c8c8c8', '#bcbcbc'];
      } })),
    // 철창: 레버·번호 자물쇠로 열린다
    { id: 'gate', name: '철창', tier: -1, see: true, paint: (x, y) => (x % 5 === 1 || x % 5 === 2 ? (x % 5 === 1 ? '#8a8a8a' : '#5a5a5a') : y === 1 || y === 14 ? '#6a6a6a' : null) },
    // 레버: 오른쪽 클릭으로 켜고 끈다 (꺼짐 = 빨강 위로, 켜짐 = 초록 아래로)
    ...[['lever_off', '#e03030', [2, 6]], ['lever_on', '#30c040', [9, 13]]].map(([id, tip, [a, b]]) => ({
      id, name: '레버', tier: -1, paint: (x, y) => ((x === 7 || x === 8) && y >= a && y <= b ? (y === (id === 'lever_off' ? a : b) ? tip : '#7a5230')
        : x >= 5 && x <= 10 && y >= 6 && y <= 9 ? '#3a3a3a' : STONE) })),
    // 표지판: 오른쪽 클릭으로 읽는다 (힌트)
    { id: 'sign', name: '표지판', tier: -1, paint: (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? '#5a4020'
      : (y === 4 || y === 7 || y === 10) && x > 2 && x < 13 && (x * 7 + y) % 5 ? '#2a2a2a' : ['#c9a063', '#bd955a']) },
    // 번호 자물쇠: 오른쪽 클릭하고 숫자 키로 번호를 넣는다
    { id: 'codelock', name: '번호 자물쇠', tier: -1, paint: (x, y) => (x === 0 || y === 0 || x === 15 || y === 15 ? '#222'
      : y >= 2 && y <= 4 && x >= 3 && x <= 12 ? '#3aff7a' : y >= 6 && y <= 13 && x >= 3 && x <= 12 && (x - 3) % 3 !== 2 && (y - 6) % 3 !== 2 ? '#d8d8d8' : '#4a4a4a') },
    // 금 간 벽: 모험 모드에서도 왼쪽 클릭으로 부술 수 있다 (숨은 길)
    { id: 'cracked', name: '금 간 벽', tier: -1, paint: (x, y) => {
      const crack = (x === 4 && y >= 2 && y <= 6) || (y === 6 && x >= 4 && x <= 9) || (x === 9 && y >= 6 && y <= 12) || (y === 12 && x >= 9 && x <= 13) || (x === 12 && y >= 1 && y <= 4) || (y === 9 && x >= 1 && x <= 4);
      return crack ? '#2a2a2a' : STONE; } },
    { id: 'bookshelf', name: '책장', tier: -1, paint: (x, y) => (y === 0 || y === 15 || y === 7 || y === 8 ? '#6e5230'
      : ['#b03030', '#3050b0', '#30a040', '#c0a030', '#8040a0'][Math.floor(x / 2 + (y > 7 ? 2 : 0)) % 5]), top: (x, y) => (y % 4 === 3 ? '#6e5230' : ['#a8864f', '#9c7b47']) },
    // ----- 미로 함정 (맵 전용) -----
    // 가짜 바닥: 진짜 바닥처럼 보이지만 밟으면 빠진다. 잘 보면 가는 금이 있다
    { id: 'fakegrass', name: '가짜 잔디', tier: -1, trap: true, paint: () => DIRT,
      top: (x, y) => ((Math.abs(x - y) <= 0.5 || Math.abs(x + y - 15) <= 0.5 || x - y === 1 || x + y === 16) && x > 1 && x < 14 ? '#2a4a12' : GRASS) },
    { id: 'fakestone', name: '가짜 돌 바닥', tier: -1, trap: true, paint: () => STONE,
      top: (x, y) => ((x === y || x + y === 15 || x - y === 1 || x + y === 16) && x > 1 && x < 14 ? '#2a2a2a' : STONE) },
    // 압력판: 밟으면 옆 벽의 발사기가 화살을 쏜다
    { id: 'plate', name: '압력판', tier: -1, paint: () => STONE,
      top: (x, y) => (x >= 3 && x <= 12 && y >= 3 && y <= 12 ? (x === 3 || y === 3 ? '#b8b8b8' : x === 12 || y === 12 ? '#5a5a5a' : ['#9a9a9a', '#a4a4a4']) : STONE) },
  ];
  const PRICE = { 1: 20, 2: 40, 3: 80, 4: 200, 0: 150 };

  // 텍스처 모음(아틀라스): 16×16 칸을 8개씩 줄 세운 그림 한 장
  const COLS = 8;
  const tiles = [];
  const addTile = (canvas) => { tiles.push(canvas); return tiles.length - 1; };
  const BY_ID = {}, BY_NUM = [null];
  LIST.forEach((b, i) => {
    const paint = b.ore ? ore(b.ore, i + 1) : b.paint;
    b.num = i + 1;
    b.canvas = pixelArt(paint, i + 1);
    b.url = b.canvas.toDataURL();
    b.price = PRICE[b.tier];
    const side = addTile(b.canvas);
    b.tile = { side, top: b.top ? addTile(pixelArt(b.top, i + 100)) : side, bottom: b.bottom ? addTile(pixelArt(b.bottom, i + 200)) : side };
    BY_ID[b.id] = b;
    BY_NUM[b.num] = b;
  });
  const ROWS = Math.ceil(tiles.length / COLS);
  const atlas = document.createElement('canvas');
  atlas.width = COLS * 16; atlas.height = ROWS * 16;
  tiles.forEach((t, k) => atlas.getContext('2d').drawImage(t, (k % COLS) * 16, Math.floor(k / COLS) * 16));

  const ofTier = (t) => LIST.filter((b) => b.tier === t);
  const randomOfTier = (t) => { const l = ofTier(t); return l[Math.floor(Math.random() * l.length)]; };
  const icon = (b) => `<img class="px blk" src="${b.url}" alt="${b.name}">`;

  return { LIST, BY_ID, BY_NUM, atlas, COLS, ROWS, ofTier, randomOfTier, icon };
})();
