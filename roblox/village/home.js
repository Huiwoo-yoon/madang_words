// 내 집 안 (화면 없이 계산만). 우리 마당 미니룸에 놓인 가구를 그 자리 그대로 3D 자리로 바꾼다. 걷기는 town.js의 Walker가 같이 한다
export const CELL = 1.3; // 미니룸 한 칸의 크기
// R: 방 { wall, floor, placed }, Iso: friends/isoroom.js. 미니룸의 x는 +x, y는 +z, 벽은 -x와 -z 쪽 두 곳이고 앞 두 쪽은 트여 있다
export function buildHome(R, ITEMS, Iso) {
  const half = (Iso.N * CELL) / 2, at = (c) => c * CELL - half, boxes = [], stands = [], walls = [];
  for (const p of R.placed) {
    if (p.z === 'wall') { const [w, h] = Iso.wsize(p.i); walls.push({ i: p.i, left: p.s === 'L', at: at(p.x + w / 2), y: (0.5 + p.y + h / 2) * CELL, w: w * CELL, h: h * CELL }); continue; }
    const m = Iso.MODELS[p.i]; if (!m) { stands.push({ i: p.i, x: at(p.x + 0.5), z: at(p.y + 0.5), flip: !!p.r }); continue; }
    for (const [x, y, z, w, d, h, c, o = {}] of m.p) { // 돌리면 x와 y, 앞면과 옆면을 바꾼다 (isoroom.js와 같게)
      const [a, b, e, f] = p.r ? [y, x, d, w] : [x, y, w, d]; boxes.push({ x: at(p.x + a + e / 2), y: (z + h / 2) * CELL, z: at(p.y + b + f / 2), w: e * CELL, h: h * CELL, d: f * CELL, c, top: o.top, front: p.r ? o.side : o.front, side: p.r ? o.front : o.side, tf: p.r ? o.ts : o.tf, ts: p.r ? o.tf : o.ts, tt: o.tt, turn: !!p.r });
    }
  }
  const yard = { x0: 3, x1: half - 0.4, z0: half + 0.5, z1: half + 2.7 }; // 현관 옆 꼬꼬 마당 (걸어 들어가지는 못한다)
  const mat = 1.9, land = { x0: -half - 0.35, x1: half + 0.35, z0: -half - 0.35, z1: half + 2.4 }; // mat: 현관의 반 너비. Walker는 땅끝에서 0.8 안쪽까지 간다
  const solids = [...boxes.map((b) => ({ x: b.x, z: b.z, hx: b.w / 2, hz: b.d / 2, h: b.y + b.h / 2 })), ...stands.map((s) => ({ x: s.x, z: s.z, hx: 0.3, hz: 0.3, h: 1.3 })), ...[-1, 1].map((s) => ({ x: s * (half + 1 + mat) / 2, z: half + 2, hx: (half + 1 - mat) / 2, hz: 1.6, h: 99 }))];
  return { boxes, stands, walls, solids, land, half, mat, yard, wall: R.wall, floor: R.floor, count: R.placed.length, doors: [{ id: 'out', k: 'out', emoji: '🚪', name: '밖으로', desc: '마을로 나가요', sx: 0, sz: half + 1.4 }], spawn: { x: 0, z: half + 0.7, a: -Math.PI * 0.6, p: -0.62 }, look: [-Math.PI * 0.86, -Math.PI * 0.55, -1, -0.35] /* 둘러보는 범위: 벽 뒤로는 가지 않는다 */ };
}
