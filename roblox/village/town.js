// 블록 마을의 땅과 걷기 규칙 (화면 없이 계산만). 북쪽이 -z. 게임방의 문은 ../../games.js의 놀이 수만큼 생기고, 문이 늘면 방과 땅이 같이 커진다.
export const DT = 1 / 60, WALK = 9, REACH = 2.6, AISLE = 5, PITCH = 7.5, ROW = 12, FRONT = -26; // AISLE: 가운데 길의 반 너비, PITCH: 문 사이, ROW: 줄 사이, FRONT: 게임방 입구
const STREET = -51; // 친구 길의 첫 집
const DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // turn 0 남, 1 동, 2 북, 3 서를 본다

// 마을 건물. 놀이가 아니라 늘 있는 곳
const PLACES = [
  { k: 'home', x: -34, z: -9, turn: 1, w: 8.7, d: 8.7, h: 8, emoji: '🏠', name: '내 집', desc: '안으로 들어가 봐요', href: 'friends/index.html#room' },
  { k: 'pen', x: -34, z: 9, turn: 1, w: 10, d: 9, h: 1.6, emoji: '🐥', name: '꼬꼬 우리', desc: '달걀을 품고 꼬꼬를 돌봐요', href: 'roblox/pet/index.html' },
  { k: 'board', x: 34, z: -9, turn: 3, w: 8, d: 1, h: 4.6, emoji: '📌', name: '마을 게시판', desc: '친구들과 글을 나눠요', href: 'friends/index.html#board' },
  { k: 'post', x: 34, z: 9, turn: 3, w: 7, d: 7, h: 6.5, emoji: '📮', name: '우체국', desc: '편지를 보내고 받아요', href: 'friends/index.html#mail' },
  { k: 'shop', x: 34, z: 23, turn: 3, w: 8, d: 6, h: 5.8, emoji: '🛍️', name: '마을 상점', desc: '집 색과 가구를 사요' },
  { k: 'wear', x: -34, z: 23, turn: 1, w: 8, d: 6, h: 5.8, emoji: '👗', name: '옷 가게', desc: '입어 보고 살 수 있어요' },
  { k: 'dock', x: -18, z: 31.5, turn: 2, w: 7, d: 0.8, h: 4.6, emoji: '🎣', name: '낚시터 부두', desc: '배를 타고 낚시하러 가요', href: 'roblox/fishing/index.html' },
  { k: 'gate', x: 18, z: 31.5, turn: 2, w: 7, d: 1.2, h: 6, emoji: '🧱', name: '3D 블록 세상', desc: '모은 블록으로 집을 지어요', href: 'kkeutmal/index.html#blocks' },
];
const solidOf = (x, z, w, d, h, turn = 0) => ({ x, z, hx: (turn % 2 ? d : w) / 2, hz: (turn % 2 ? w : d) / 2, h });
const door = (o) => { const [dx, dz] = DIR[o.turn]; return { ...o, id: o.id || o.k, dx, dz, sx: o.x + dx * (o.d / 2 + 1.5), sz: o.z + dz * (o.d / 2 + 1.5) }; }; // sx, sz: 문 앞에 서는 자리

// rooms: [{ emoji, name, games: [{ href, emoji, name, desc, gem }] }]
// pals: 같은 모임 친구 [{ uid, name, desc }]. 서쪽 친구 길에 한 집씩 생기고, 많아지면 길과 땅이 길어진다
export function build(rooms, pals = []) {
  const all = rooms.reduce((n, r) => n + r.games.length, 0), side = 3 + Math.floor(Math.max(0, all - 1) / 24), W = AISLE + side * PITCH + 1.5; // 놀이가 24개씩 늘 때마다 방이 옆으로도 넓어진다
  const doors = [], signs = []; let row = 0;
  for (const r of rooms) {
    if (!r.games.length) continue; signs.push({ z: FRONT - 3 - row * ROW, emoji: r.emoji, name: r.name });
    r.games.forEach((g, i) => { const n = i % (side * 2), s = n % 2 ? 1 : -1; doors.push(door({ ...g, id: g.href, k: 'game', room: r.name, x: s * (AISLE + PITCH * (Math.floor(n / 2) + 0.5)), z: FRONT - 9 - (row + Math.floor(i / (side * 2))) * ROW, turn: 0, w: 6, d: 3, h: 5.4 })); });
    row += Math.ceil(r.games.length / (side * 2));
  }
  const end = FRONT - 3 - row * ROW, hall = { W, z0: end, z1: FRONT }, X = Math.max(48, W + 14), land = { x0: Math.min(-X, pals.length ? STREET - 11 * Math.floor((pals.length - 1) / 2) - 10 : 0), x1: X, z0: end - 14, z1: 33 };
  const walls = [solidOf(-W, (end + FRONT) / 2, 0.8, FRONT - end, 3.2), solidOf(W, (end + FRONT) / 2, 0.8, FRONT - end, 3.2), solidOf(0, end, W * 2, 0.8, 3.2), ...[-1, 1].map((s) => solidOf((s * (W + AISLE)) / 2, FRONT, W - AISLE, 0.8, 3.2))];
  const posts = signs.flatMap((s) => [-1, 1].map((k) => solidOf(k * (AISLE - 0.4), s.z, 0.6, 0.6, 5.4)));
  doors.push(...PLACES.map(door), ...pals.map((p, i) => door({ ...p, id: 'pal:' + p.uid, k: 'pal', i, x: STREET - 11 * Math.floor(i / 2), z: i % 2 ? 10 : -10, turn: i % 2 ? 2 : 0, w: 8.7, d: 8.7, h: 8, emoji: '🏡', name: `${p.name}네 집` })));
  const paths = [[0, (28 + end + 4) / 2, 7, 28 - end - 4], [0, 0, 54, 5], [-27, 9.5, 5, 41], [27, 9.5, 5, 41], [0, 27.5, 54, 5], ...(pals.length ? [[(land.x0 + 5 - 27) / 2, 0, -27 - land.x0 - 5, 6]] : [])].map(([x, z, w, d]) => ({ x, z, w, d }));
  // 가로등: 광장 둘레, 건물 앞길, 친구 길
  const lamps = [...[1, 2, 4, 5, 7, 8, 10, 11].map((i) => [Math.cos((i * Math.PI) / 6) * 14.2, Math.sin((i * Math.PI) / 6) * 14.2]), ...[-1, 1].flatMap((s) => [-5, 5, 15, 23.5].map((z) => [s * 23.6, z])), ...pals.filter((_, i) => i % 2 === 0).map((_, i) => [STREET + 5.5 - 11 * i, i % 2 ? 4.2 : -4.2])].map(([x, z]) => ({ x, z }));
  const solids = [...walls, ...posts, ...doors.map((d) => solidOf(d.x, d.z, d.w, d.d, d.h, d.turn)), solidOf(0, 0, 5, 5, 0.9), ...lamps.map((l) => solidOf(l.x, l.z, 0.5, 0.5, 4))];
  // 나무와 덤불: 길, 건물, 문 앞을 비켜서 심는다. 땅이 넓어지면 저절로 늘어난다
  const trees = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, clear = (s, x, z, m) => Math.abs(x - s.x) > s.hx + m || Math.abs(z - s.z) > s.hz + m;
  for (let x = land.x0 + 5; x < land.x1 - 3; x += 9) for (let z = land.z0 + 5; z < land.z1 - 5; z += 9) {
    const tx = x + rnd() * 4, tz = z + rnd() * 4, big = rnd() < 0.6, v = Math.floor(rnd() * 9);
    if (Math.hypot(tx, tz) < 17 || (Math.abs(tx) < W + 3 && tz < FRONT + 4 && tz > end - 3) || paths.some((p) => !clear({ ...p, hx: p.w / 2, hz: p.d / 2 }, tx, tz, 2)) || solids.some((s) => !clear(s, tx, tz, 3)) || doors.some((d) => Math.hypot(d.sx - tx, d.sz - tz) < 5)) continue;
    trees.push({ x: tx, z: tz, big, v });
  }
  solids.push(...trees.filter((t) => t.big).map((t) => solidOf(t.x, t.z, 1, 1, 3)));
  return { doors, signs, hall, land, walls, paths, lamps, trees, solids, spawn: { x: 0, z: 11, a: -Math.PI / 2, p: -0.2 } };
}

const over = (s, x, z, r) => Math.abs(x - s.x) < s.hx + r && Math.abs(z - s.z) < s.hz + r;
export class Walker {
  constructor(town, id) { this.town = town; this.t = 0; this.start(id); }
  start(id) { // id: 놀고 온 문. 있으면 그 문 앞에서, 없으면 시작 자리에서
    const d = this.town.doors.find((o) => o.id === id), s = this.town.spawn, a = d && (['pen', 'shop', 'wear'].includes(d.k) ? Math.PI : 0) + Math.atan2(d.dz * (d.k === 'game' ? 0.5 : 1), d.k === 'game' ? -Math.sign(d.x) : d.dx); // 게임방에서는 가운데 길 쪽을, 우리와 가게 앞에서는 그쪽을 본다
    this.me = { ...(d ? { x: d.sx + d.dx, z: d.sz + d.dz, a, p: -0.2 } : s), y: 0, vy: 0, v: 0, air: false, ctl: { x: 0, z: 0 } };
  }
  jump() { if (this.me.air) return false; this.me.vy = 8; return (this.me.air = true); }
  get near() { let best = null, min = REACH; for (const d of this.town.doors) { const q = Math.hypot(d.sx - this.me.x, d.sz - this.me.z); if (q < min) { min = q; best = d; } } return best; }
  step() {
    const { me } = this, { solids, land } = this.town, n = Math.hypot(me.ctl.x, me.ctl.z), k = Math.min(1, n), v = WALK * k * DT; this.t += DT; me.v = k * WALK;
    if (n) for (const [ax, h, d, lo, hi] of [['x', 'hx', (me.ctl.x / n) * v, land.x0, land.x1], ['z', 'hz', (me.ctl.z / n) * v, land.z0, land.z1]]) {
      me[ax] = Math.max(lo + 0.8, Math.min(hi - 0.8, me[ax] + d)); if (!d) continue;
      for (const s of solids) if (me.y < s.h - 0.25 && over(s, me.x, me.z, 0.45)) me[ax] = s[ax] - Math.sign(d) * (s[h] + 0.451);
    }
    let floor = 0; for (const s of solids) if (s.h > floor && s.h <= me.y + 0.25 && over(s, me.x, me.z, 0.45)) floor = s.h;
    if (me.air || me.y > floor) { me.air = true; me.vy -= 22 * DT; me.y += me.vy * DT; if (me.y <= floor && me.vy <= 0) { me.y = floor; me.vy = 0; me.air = false; } }
  }
}
