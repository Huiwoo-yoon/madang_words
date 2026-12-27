// 내 집 안 (화면 없이 계산만). 우리 마당 미니룸의 방들을 이어 붙이고, 놓인 가구를 그 자리 그대로 3D 자리로 바꾼다. 걷기는 town.js의 Walker가 같이 한다
export const CELL = 1.3, GAP = 0.4; // 미니룸 한 칸의 크기, 방과 방 사이 벽의 두께
// R: 방 { wall, floor, placed, rooms }, Iso: friends/isoroom.js. 미니룸의 x는 +x, y는 +z, 벽은 -x와 -z 쪽 두 곳이고 앞 두 쪽은 트여 있다. 첫 방의 가운데가 (0, 0)
export function buildHome(R, ITEMS, Iso) {
  const half = (Iso.N * CELL) / 2, pitch = half * 2 + GAP, at = (c) => c * CELL - half, boxes = [], stands = [], walls = [], solids = [], clear = [];
  const door = { half: (Iso.DOOR.w * CELL) / 2, top: (0.5 + Iso.DOOR.h) * CELL }; // 방 사이 문의 반 너비와 높이. 벽의 가운데에 난다
  const rooms = Iso.roomsOf(R).map((q, n) => ({ x: Iso.SPOTS[n][0] * pitch, z: Iso.SPOTS[n][1] * pitch, wall: q.wall, floor: q.floor, placed: q.placed, gaps: Iso.gapsOf(n) }));
  const cols = Math.max(...rooms.map((o) => o.x)) / pitch + 1, rows = Math.max(...rooms.map((o) => o.z)) / pitch + 1, front = (rows - 1) * pitch + half, wide = (cols - 1) * pitch + half; // front: 현관이 있는 앞쪽 끝, wide: 오른쪽 끝
  rooms.forEach((o, n) => {
    for (const p of o.placed) {
      if (p.z === 'wall') { const [w, h] = Iso.wsize(p.i), left = p.s === 'L'; walls.push({ i: p.i, n, left, at: at(p.x + w / 2), y: (0.5 + p.y + h / 2) * CELL, w: w * CELL, h: h * CELL }); continue; } // at: 그 벽의 가운데에서 잰 자리
      const m = Iso.MODELS[p.i]; if (!m) { stands.push({ i: p.i, x: o.x + at(p.x + 0.5), z: o.z + at(p.y + 0.5), flip: !!p.r }); continue; }
      for (const [x, y, z, w, d, h, c, k = {}] of m.p) { // 돌리면 x와 y, 앞면과 옆면을 바꾼다 (isoroom.js와 같게)
        const [a, b, e, f] = p.r ? [y, x, d, w] : [x, y, w, d]; boxes.push({ x: o.x + at(p.x + a + e / 2), y: (z + h / 2) * CELL, z: o.z + at(p.y + b + f / 2), w: e * CELL, h: h * CELL, d: f * CELL, c, top: k.top, front: p.r ? k.side : k.front, side: p.r ? k.front : k.side, tf: p.r ? k.ts : k.tf, ts: p.r ? k.tf : k.ts, tt: k.tt, turn: !!p.r });
      }
    }
    for (const s of o.gaps) { // 문이 난 벽: 문 양옆만 막는다. 문 앞뒤 한 칸(clear)에 놓인 가구는 지나갈 수 있게 해서 방에 갇히지 않게 한다
      const long = (half - door.half) / 2, mid = door.half + long, back = half + GAP / 2;
      for (const k of [-1, 1]) solids.push(s === 'L' ? { x: o.x - back, z: o.z + k * mid, hx: GAP / 2, hz: long, h: 99 } : { x: o.x + k * mid, z: o.z - back, hx: long, hz: GAP / 2, h: 99 });
      clear.push(s === 'L' ? { x: o.x - back, z: o.z, hx: GAP / 2 + CELL, hz: door.half } : { x: o.x, z: o.z - back, hx: door.half, hz: GAP / 2 + CELL });
    }
  });
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if (!rooms.some((o) => o.x === c * pitch && o.z === r * pitch)) solids.push({ x: c * pitch, z: r * pitch, hx: half + GAP, hz: half + GAP, h: 99 }); // 아직 방이 없는 자리
  const yard = { x0: 3, x1: half - 0.4, z0: front + 0.5, z1: front + 2.7 }; // 현관 옆 꼬꼬 마당 (걸어 들어가지는 못한다)
  const mat = 1.9, land = { x0: -half - 0.35, x1: wide + 0.35, z0: -half - 0.35, z1: front + 2.4 }; // mat: 현관의 반 너비. Walker는 땅끝에서 0.8 안쪽까지 간다
  const open = (s) => !clear.some((q) => Math.abs(s.x - q.x) < s.hx + q.hx && Math.abs(s.z - q.z) < s.hz + q.hz), side = (a, b) => ({ x: (a + b) / 2, z: front + 2, hx: (b - a) / 2, hz: 1.6, h: 99 });
  solids.push(...[...boxes.map((b) => ({ x: b.x, z: b.z, hx: b.w / 2, hz: b.d / 2, h: b.y + b.h / 2 })), ...stands.map((s) => ({ x: s.x, z: s.z, hx: 0.3, hz: 0.3, h: 1.3 }))].filter(open), side(-half - 1, -mat), side(mat, wide + 1));
  return { boxes, stands, walls, rooms, door, solids, land, half, front, mat, yard, count: rooms.reduce((n, o) => n + o.placed.length, 0), doors: [{ id: 'out', k: 'out', emoji: '🚪', name: '밖으로', desc: '마을로 나가요', sx: 0, sz: front + 1.4 }], spawn: { x: 0, z: front + 0.7, a: -Math.PI * 0.6, p: -0.62 }, look: [-Math.PI * 0.86, -Math.PI * 0.55, -1, -0.35] /* 둘러보는 범위: 벽 뒤로는 가지 않는다 */ };
}
