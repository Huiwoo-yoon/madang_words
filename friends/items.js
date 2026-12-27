// items.js — 🏡 미니룸 물건·벽지·바닥 목록과 방 고치기. 우리 마당(friends.js)과 블록 마을의 3D 내 집(roblox/village)이 같이 써요
// 물건: [그림, 이름, 값, 'wall'|'floor', (안 씀), 가게 칸]. 방에서는 isoroom.js가 3D 도트로 그려요
// (3D 모형이 없는 물건은 이 그림을 세워 놓거나 벽에 붙여요)
const ITEMS = {
  // 🛏 가구
  bed2: ['px:bed2', '포근한 침대', 150, 'floor', 2, 'furn'], desk2: ['px:desk2', '공부 책상', 130, 'floor', 2, 'furn'], bookshelf: ['px:bookshelf', '책장', 90, 'floor', 1, 'furn'],
  wardrobe: ['px:wardrobe', '옷장', 100, 'floor', 1, 'furn'], dresser: ['px:dresser', '서랍장', 80, 'floor', 1, 'furn'], lamp: ['px:lamp', '스탠드', 50, 'floor', 1, 'furn'],
  rug2: ['px:rug2', '보라 러그', 60, 'floor', 2, 'furn'], heart: ['px:heart', '하트 쿠션', 40, 'floor', 1, 'furn'],
  shelf2: ['px:shelf2', '벽 선반', 90, 'wall', 2, 'furn'], window2: ['px:window2', '큰 창문', 110, 'wall', 2, 'furn'],
  // 🎮 게임 블록
  chest: ['px:chest', '마크 상자', 70, 'floor', 1, 'game'], craft: ['px:craft', '제작대', 60, 'floor', 1, 'game'], furnace: ['px:furnace', '화로', 60, 'floor', 1, 'game'], tnt: ['px:tnt', 'TNT', 50, 'floor', 1, 'game'],
  qblock: ['px:qblock', '? 블록', 60, 'floor', 1, 'game'], brick: ['px:brick', '마리오 벽돌', 30, 'floor', 1, 'game'], pipe: ['px:pipe', '초록 토관', 80, 'floor', 1, 'game'], coin: ['px:coin', '마리오 코인', 20, 'wall', 1, 'game'],
  mcpaint: ['px:mcpaint', '마크 그림', 50, 'wall', 1, 'game'], poster: ['px:poster', '헌트릭스 포스터', 70, 'wall', 1, 'game'],
  // 🧸 캐릭터 인형
  d_mario: ['pc:kid', '마리오 인형', 120, 'floor', 1, 'doll'], d_yoshi: ['pc:dragon', '요시 인형', 110, 'floor', 1, 'doll'], d_steve: ['pc:grandpa', '스티브 인형', 120, 'floor', 1, 'doll'],
  d_creeper: ['pc:robot', '크리퍼 인형', 100, 'floor', 1, 'doll'], d_rumi: ['pc:hero', '루미 인형', 130, 'floor', 1, 'doll'], d_mira: ['pc:wizard', '미라 인형', 130, 'floor', 1, 'doll'],
  d_zoey: ['pc:ninja', '조이 인형', 130, 'floor', 1, 'doll'], d_derpy: ['pc:tiger', '더피 인형', 100, 'floor', 1, 'doll'], d_kitty: ['px:kitty', '헬로키티 인형', 100, 'floor', 1, 'doll'],
  d_melody: ['px:melody', '마이멜로디 인형', 100, 'floor', 1, 'doll'], d_kuromi: ['px:kuromi', '쿠로미 인형', 100, 'floor', 1, 'doll'], d_cinna: ['px:cinna', '시나모롤 인형', 100, 'floor', 1, 'doll'],
  d_purin: ['px:purin', '폼폼푸린 인형', 90, 'floor', 1, 'doll'], d_slime: ['px:slime', '슬라임 인형', 60, 'floor', 1, 'doll'], d_axolotl: ['px:axolotl', '아홀로틀 인형', 70, 'floor', 1, 'doll'], d_boo: ['px:boo', '부끄부끄 인형', 70, 'floor', 1, 'doll'],
  // ✨ 소품
  painting: ['🖼️', '그림 액자', 30, 'wall'], clock: ['🕰️', '시계', 40, 'wall'], window: ['🪟', '창문', 50, 'wall'], flag: ['🎏', '깃발', 30, 'wall'],
  star: ['⭐', '별 장식', 20, 'wall'], moon: ['🌙', '달 장식', 20, 'wall'], tv: ['📺', '텔레비전', 80, 'wall'], mirror: ['🪞', '거울', 40, 'wall'], balloon: ['🎈', '풍선', 15, 'wall'],
  bed: ['🛏️', '침대', 100, 'floor'], chair: ['🪑', '의자', 30, 'floor'], sofa: ['🛋️', '소파', 120, 'floor'], plant: ['🪴', '화분', 30, 'floor'], sunflower: ['🌻', '해바라기', 30, 'floor'],
  teddy: ['🧸', '곰 인형', 50, 'floor'], books: ['📚', '책 더미', 60, 'floor'], guitar: ['🎸', '기타', 80, 'floor'], piano: ['🎹', '피아노', 150, 'floor'], dog: ['🐶', '강아지', 120, 'floor'],
  cat: ['🐱', '고양이', 120, 'floor'], fish: ['🐠', '어항', 90, 'floor'], game: ['🎮', '게임기', 100, 'floor'], ball: ['🏀', '공', 20, 'floor'], bike: ['🚲', '자전거', 90, 'floor'],
  cake: ['🎂', '케이크', 40, 'floor'], dino: ['🦖', '공룡 인형', 70, 'floor'], rocket: ['🚀', '로켓', 150, 'floor'], castle: ['🏰', '성 모형', 200, 'floor'], tree: ['🎄', '트리', 100, 'floor'],
  tent: ['⛺', '텐트', 120, 'floor'], unicorn: ['🦄', '유니콘 인형', 90, 'floor'], robot: ['🤖', '로봇', 110, 'floor'], gift: ['🎁', '선물 상자', 25, 'floor'],
};
const WALLS = { plain: ['하얀 벽', 0], sky: ['하늘', 30], pink: ['분홍', 30], stars: ['별밤', 60], forest: ['숲', 60], sea: ['바다', 60], rainbow: ['무지개', 80], candy: ['사탕', 80] };
const FLOORS = { wood: ['나무 바닥', 0], grass: ['잔디', 40], carpet: ['빨간 카펫', 40], check: ['체크 무늬', 50], cloud: ['구름', 60], tile: ['하늘색 타일', 50] };
// 방 늘리기: 늘릴 때마다 드는 💎와 방 이름 (자리는 isoroom.js의 SPOTS)
const ROOM_NAMES = ['거실', '침실', '부엌', '놀이방', '공부방', '취미방'], ROOM_COST = [200, 400, 600, 800, 1000];
// 예전 방(칸 번호로 놓던 방)은 물건을 빈자리에 다시 놓아요 (한 번만)
function fixRoom(R) {
  if (R.g !== 3) {
    const old = (R.placed || []).filter((p) => ITEMS[p.i]);
    R.placed = [];
    old.forEach((p) => { const q = Iso.autoPlace(R, ITEMS, p.i); if (q) R.placed.push(q); });
    R.g = 3;
  }
  R.placed = R.placed.filter((p) => ITEMS[p.i]);
  if (R.rooms) R.rooms = R.rooms.slice(0, ROOM_COST.length).map((q) => ({ wall: 'plain', floor: 'wood', ...q, placed: (q.placed || []).filter((p) => ITEMS[p.i]) }));
  return R;
}
