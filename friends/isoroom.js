// isoroom.js — 🏡 미니룸을 비스듬히 내려다보는 3D 도트 방으로 그려요 (싸이월드 미니룸처럼)
// 작은 캔버스(528×388)에 점 하나하나 그린 다음, CSS로 크게 키워요 (image-rendering: pixelated).
// 좌표: 바닥 칸 x(오른쪽 아래로) · y(왼쪽 아래로) 0..N, 높이 z. 벽 두 개: 오른쪽 벽(y=0) 'R', 왼쪽 벽(x=0) 'L'
// 놓인 물건: 바닥 {i, z:'floor', x, y, r(돌리기 0·1)} · 벽 {i, z:'wall', s:'L'|'R', x(벽을 따라), y(높이 칸)}
const Iso = (() => {
  const T = 16, N = 16, WH = 7, LV = 6;           // 칸 크기(점), 바닥 칸 수, 벽 높이, 벽 걸이 줄 수 (방을 넓히면 예전 물건은 안쪽 모서리 자리에 그대로 있어요)
  const OX = N * T + 8, OY = WH * T + 10, W = OX * 2, H = OY + N * T + 10;      // 안쪽 모서리(바닥) 위치, 캔버스 크기
  const P = (x, y, z = 0) => [OX + (x - y) * T, OY + (x + y) * T / 2 - z * T];

  // ---------- 여러 방 ----------
  // 첫 방은 room 그대로, 늘린 방은 room.rooms = [{ wall, floor, placed }]. SPOTS: 방이 놓이는 [가로, 세로] 자리. 뒤의 방은 앞 방과 맞닿은 벽에만 문(DOOR: 벽 칸)이 나서, 전에 놓은 물건은 옮기지 않아도 돼요
  const SPOTS = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1]], DOOR = { x: 6, w: 4, h: 4 };
  const roomsOf = (R) => [R, ...(R.rooms || [])], gapsOf = (n) => [SPOTS[n][0] ? 'L' : '', SPOTS[n][1] ? 'R' : ''].filter(Boolean);
  const inDoor = (a, w) => a < DOOR.x + DOOR.w && a + w > DOOR.x;

  // ---------- 색 ----------
  const hex = (c) => { const h = c.replace('#', ''); const f = h.length <= 4 ? h.split('').map((x) => x + x).join('') : h; return [0, 2, 4, 6].map((i) => (i < f.length ? parseInt(f.slice(i, i + 2), 16) : 255)); };
  const shade = (c, k) => { const [r, g, b, a] = hex(c); const m = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgba(${m(r)},${m(g)},${m(b)},${(a / 255).toFixed(2)})`; };

  // ---------- 점 그리기 (번짐 없이) ----------
  let BB = null;   // 지금 그리는 물건의 테두리 상자 (누르기 판정·미리보기용)
  const grow = (x0, y0, x1, y1) => { if (!BB) return; BB[0] = Math.min(BB[0], x0); BB[1] = Math.min(BB[1], y0); BB[2] = Math.max(BB[2], x1); BB[3] = Math.max(BB[3], y1); };
  function poly(g, pts, col) {
    g.fillStyle = col;
    const ys = pts.map((p) => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y < y1; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + (yc - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) { g.fillRect(a, y, b - a, 1); grow(a, y, b, y + 1); } }
    }
  }
  function line(g, [x0, y0], [x1, y1], col) {
    g.fillStyle = col;
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      g.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 그림을 기울여 붙이기 (a,b,c,d,e,f = 2D 변환)
  function paste(g, img, a, b, c, d, e, f) { if (!img) return; g.save(); g.setTransform(a, b, c, d, e, f); g.drawImage(img, 0, 0); g.restore(); }

  // ---------- 그림 재료 (미리 불러 두기) ----------
  const IMG = {};
  const load = (src) => new Promise((ok) => { if (!src) return ok(); if (IMG[src]) return ok(); const im = new Image(); im.onload = () => { IMG[src] = im; ok(); }; im.onerror = () => ok(); im.src = src; });
  const srcOf = (ic) => (ic.startsWith('px:') ? Costume.url(ic.slice(3)) : ic.startsWith('pc:') ? Pixel.url(ic.slice(3)) : null);
  const EMO = {};
  function emoji(ch, px = 22) {   // 이모지를 작은 캔버스에 그려요 (크게 키우면 도트처럼 보여요)
    const k = ch + px; if (EMO[k]) return EMO[k];
    const c = document.createElement('canvas'); c.width = c.height = px + 4;
    const g = c.getContext('2d'); g.font = `${px}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ch, c.width / 2, c.height / 2 + 1);
    return (EMO[k] = c);
  }
  const spriteOf = (ic) => (ic.startsWith('px:') || ic.startsWith('pc:') ? IMG[srcOf(ic)] : emoji(ic));
  const tex = (name) => TEX[name] || IMG[Costume.url(name)];

  // ---------- 작은 무늬 그림 (서랍·건반) ----------
  const TEX = {};
  function mk(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), (x, y, ww, hh, col) => { const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(x, y, ww, hh); }); return c; }
  TEX.drawers = mk(16, 16, (g, r) => { r(0, 0, 16, 16, '#c8955a'); [1, 6, 11].forEach((y) => { r(1, y, 14, 4, '#e0b071'); r(7, y + 1, 2, 1, '#ffd43b'); }); });
  TEX.keys = mk(32, 8, (g, r) => { r(0, 0, 32, 8, '#fff'); for (let x = 0; x < 32; x += 4) r(x, 0, 1, 8, '#999'); [2, 6, 14, 18, 22, 30].forEach((x) => r(x, 0, 2, 5, '#222')); });

  // ---------- 벽지·바닥 무늬 (펼친 그림 → 기울여 붙여요) ----------
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const WALLTEX = {}, FLOORTEX = {};
  function wallTex(kind) {
    if (WALLTEX[kind]) return WALLTEX[kind];
    seed = 7;
    const w = N * T, h = WH * T;
    return (WALLTEX[kind] = mk(w, h, (g, r) => {
      const bands = (cols) => cols.forEach((c, i) => r(0, Math.floor(i * h / cols.length), w, Math.ceil(h / cols.length) + 1, c));
      if (kind === 'sky') { bands(['#8fd0f5', '#a3d9f7', '#b7e2f9', '#cbebfb', '#dff4fd']); [[10, 14], [60, 8], [96, 22], [142, 12], [190, 28], [226, 10]].forEach(([x, y]) => { r(x, y, 14, 3, '#fff'); r(x + 3, y - 2, 7, 2, '#fff'); }); }
      else if (kind === 'pink') { for (let x = 0; x < w; x += 8) r(x, 0, 4, h, '#ffd6e7'), r(x + 4, 0, 4, h, '#ffe6f0'); }
      else if (kind === 'stars') { r(0, 0, w, h, '#1d2b5a'); for (let i = 0; i < 170; i++) r(Math.floor(rnd() * w), Math.floor(rnd() * (h - 8)), 1, 1, rnd() < .3 ? '#ffe066' : '#fff'); r(100, 10, 8, 8, '#ffe9a0'); r(103, 10, 5, 5, '#1d2b5a'); }
      else if (kind === 'forest') { bands(['#d4f0c0', '#bfe6a8', '#a8db90', '#8fd078', '#7cc46a']); for (let x = 2; x < w; x += 18) { r(x + 3, h - 22, 3, 14, '#6b4423'); r(x, h - 34, 9, 6, '#3e8f2f'); r(x - 2, h - 28, 13, 7, '#2f7a25'); } }
      else if (kind === 'sea') { bands(['#5ec4ff', '#46b2f0', '#3aa0e0', '#2d8ed0', '#1e7cc0']); for (let i = 0; i < 50; i++) r(Math.floor(rnd() * w), Math.floor(rnd() * h), 2, 2, '#bfe8ff'); for (let x = 0; x < w; x += 12) r(x, 6, 6, 1, '#d6f0ff'); }
      else if (kind === 'rainbow') bands(['#ff9aa2', '#ffc8a2', '#fff5ba', '#c8f2c0', '#b5e0ff', '#c7ceea', '#e2c2f0']);
      else if (kind === 'candy') { r(0, 0, w, h, '#fff'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((x + y) % 12 < 6) r(x, y, 1, 1, '#ffb3c7'); }
      else { r(0, 0, w, h, '#fbf6ec'); for (let x = 0; x < w; x += 8) r(x, 0, 1, h, '#f0e6d4'); r(0, 6, w, 7, '#ffe0ec'); for (let x = 4; x < w; x += 16) { r(x, 8, 3, 3, '#f49ac1'); r(x + 1, 7, 1, 5, '#f49ac1'); r(x - 1, 9, 5, 1, '#f49ac1'); } }
      r(0, h - 4, w, 4, '#c9a27a'); r(0, h - 4, w, 1, '#e0c09a');   // 걸레받이
    }));
  }
  function floorTex(kind) {
    if (FLOORTEX[kind]) return FLOORTEX[kind];
    seed = 3;
    const s = N * T;
    return (FLOORTEX[kind] = mk(s, s, (g, r) => {
      if (kind === 'grass') { r(0, 0, s, s, '#7cc46a'); for (let i = 0; i < 1600; i++) r(Math.floor(rnd() * s), Math.floor(rnd() * s), 1, 1, rnd() < .5 ? '#6ab558' : '#94d482'); }
      else if (kind === 'carpet') { r(0, 0, s, s, '#c0392b'); r(4, 4, s - 8, s - 8, '#d24a3c'); r(6, 6, s - 12, 1, '#ffd43b'); r(6, s - 7, s - 12, 1, '#ffd43b'); r(6, 6, 1, s - 12, '#ffd43b'); r(s - 7, 6, 1, s - 12, '#ffd43b'); }
      else if (kind === 'check') { for (let y = 0; y < s; y += 16) for (let x = 0; x < s; x += 16) r(x, y, 16, 16, ((x + y) / 16) % 2 ? '#e9c9a0' : '#fff7ea'); }
      else if (kind === 'cloud') { r(0, 0, s, s, '#cfe9ff'); for (let i = 0; i < 56; i++) { const x = Math.floor(rnd() * s), y = Math.floor(rnd() * s); r(x, y, 12, 4, '#fff'); r(x + 3, y - 2, 6, 2, '#fff'); } }
      else if (kind === 'tile') { for (let y = 0; y < s; y += 16) for (let x = 0; x < s; x += 16) { r(x, y, 16, 16, ((x + y) / 16) % 2 ? '#a9dcf5' : '#d6f0ff'); r(x, y, 16, 1, '#8cc8e8'); r(x, y, 1, 16, '#8cc8e8'); } }
      else { for (let y = 0; y < s; y += 8) { r(0, y, s, 8, (y / 8) % 2 ? '#dcab6c' : '#e3b679'); r(0, y + 7, s, 1, '#b8834a'); for (let x = ((y / 8) % 3) * 21; x < s; x += 64) r(x, y, 1, 7, '#b8834a'); } }
    }));
  }

  // ---------- 상자 하나 그리기 ----------
  // b: [x, y, z, 너비(x), 깊이(y), 높이(z), 색, {front, side, top: 면 색 · tf, ts, tt: 면 무늬}]
  // 'front' = 앞면(+y 쪽, 화면 왼쪽 아래), 'side' = 옆면(+x 쪽, 화면 오른쪽 아래)
  function box(g, [x, y, z, w, d, h, c, o = {}]) {
    const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const fr = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const sd = [P(x + w, y + d, z), P(x + w, y, z), P(x + w, y, z + h), P(x + w, y + d, z + h)];
    poly(g, fr, o.front || shade(c, -0.08));
    if (o.tf) { const im = tex(o.tf), [ex, ey] = P(x, y + d, z + h); if (im) paste(g, im, w * T / im.width, w * T / 2 / im.width, 0, h * T / im.height, ex, ey); }
    poly(g, sd, o.side || shade(c, -0.3));
    if (o.ts) { const im = tex(o.ts), [ex, ey] = P(x + w, y + d, z + h); if (im) { paste(g, im, d * T / im.width, -d * T / 2 / im.width, 0, h * T / im.height, ex, ey); poly(g, sd, 'rgba(0,0,0,0.22)'); } }
    poly(g, top, o.top || shade(c, 0.18));
    if (o.tt) { const im = tex(o.tt), [ex, ey] = P(x, y, z + h); if (im) paste(g, im, w * T / im.width, w * T / 2 / im.width, -d * T / im.height, d * T / 2 / im.height, ex, ey); }
    if (Math.min(w, d, h) >= 0.2 && !o.noline) {   // 도트 그림처럼 진한 테두리
      const k = shade(c, -0.55);
      [[top[0], top[1]], [top[1], top[2]], [top[2], top[3]], [top[3], top[0]], [fr[0], fr[1]], [fr[0], fr[3]], [fr[1], fr[2]], [sd[1], sd[2]], [sd[0], sd[1]]].forEach(([a, b]) => line(g, a, b, k));
    }
  }

  // ---------- 3D 모형 (상자 쌓기). f: 차지하는 칸 [x, y], flat: 러그처럼 다른 물건과 겹쳐도 돼요 ----------
  const WD = '#b07a45', WDD = '#8a5a30', WDL = '#d4a46a';
  const legs = (x0, y0, x1, y1, h, c, s = 0.1) => [[x0, y0, 0, s, s, h, c], [x1, y0, 0, s, s, h, c], [x0, y1, 0, s, s, h, c], [x1, y1, 0, s, s, h, c]];
  const cube = (t, c, top) => ({ f: [1, 1], p: [[0, 0, 0, 1, 1, 1, c, { tf: t, ts: t, top }]] });
  const MODELS = {
    bed2: { f: [2, 3], p: [[0, 0, 0, 2, 0.25, 1.5, WD], [0, 0.25, 0, 2, 2.75, 0.45, WDD], [0.08, 0.3, 0.45, 1.84, 2.62, 0.26, '#ffffff'], [0.3, 0.42, 0.71, 1.4, 0.55, 0.2, '#ffffff'],
      [0.04, 1.1, 0.48, 1.92, 1.82, 0.3, '#ff8fb8'], [0, 2.85, 0, 2, 0.15, 0.85, WD]] },
    bed: { f: [1, 2], p: [[0, 0, 0, 1, 0.2, 1.2, '#4b7bd8'], [0, 0.2, 0, 1, 1.8, 0.4, WDD], [0.06, 0.25, 0.4, 0.88, 1.7, 0.22, '#fff'], [0.15, 0.32, 0.62, 0.7, 0.4, 0.16, '#fff'], [0.03, 0.85, 0.42, 0.94, 1.1, 0.26, '#6fa8ff']] },
    desk2: { f: [2, 1], p: [[0.05, 0.05, 0, 0.12, 0.12, 0.9, WDD], [0.05, 0.83, 0, 0.12, 0.12, 0.9, WDD], [1.25, 0.08, 0, 0.68, 0.84, 0.9, WDL, { tf: 'drawers' }],
      [0, 0, 0.9, 2, 1, 0.1, WD], [0.5, 0.3, 1, 0.1, 0.1, 0.2, '#555'], [0.22, 0.22, 1.2, 0.66, 0.08, 0.46, '#444', { front: '#7fc8f8' }],
      [1.3, 0.35, 1, 0.38, 0.45, 0.1, '#e63946'], [1.33, 0.32, 1.1, 0.36, 0.45, 0.1, '#4361ee'], [1.3, 0.36, 1.2, 0.34, 0.42, 0.1, '#ffd43b']] },
    bookshelf: { f: [1, 1], p: [[0, 0.3, 0, 1, 0.7, 2.2, WD, { tf: 'bookshelf' }]] },
    wardrobe: { f: [1, 1], p: [[0, 0.12, 0, 1, 0.88, 2.5, WDL, { tf: 'wardrobe' }]] },
    dresser: { f: [1, 1], p: [[0, 0.3, 0, 1, 0.7, 1.05, WD, { tf: 'drawers' }], [0.15, 0.4, 1.05, 0.25, 0.25, 0.3, '#9fd3f0'], [0.6, 0.45, 1.05, 0.25, 0.2, 0.18, '#f15bb5']] },
    lamp: { f: [1, 1], p: [[0.33, 0.33, 0, 0.34, 0.34, 0.08, '#666'], [0.46, 0.46, 0.08, 0.08, 0.08, 1.15, '#999'], [0.22, 0.22, 1.15, 0.56, 0.56, 0.42, '#ffe066']] },
    rug2: { f: [2, 2], flat: true, p: [[0, 0, 0, 2, 2, 0.04, '#9b5de5', { noline: true }], [0.2, 0.2, 0.04, 1.6, 1.6, 0.01, '#c7a6ff', { noline: true }], [0.65, 0.65, 0.05, 0.7, 0.7, 0.01, '#ffd43b', { noline: true }]] },
    chair: { f: [1, 1], p: [...legs(0.2, 0.2, 0.72, 0.72, 0.45, WDD, 0.08), [0.15, 0.12, 0.45, 0.7, 0.13, 0.8, WD], [0.15, 0.15, 0.45, 0.7, 0.7, 0.1, WD]] },
    sofa: { f: [2, 1], p: [[0, 0.1, 0, 2, 0.9, 0.42, '#e63946'], [0, 0.05, 0.42, 2, 0.3, 0.6, '#d62f3c'], [0, 0.3, 0.42, 0.28, 0.7, 0.28, '#d62f3c'], [1.72, 0.3, 0.42, 0.28, 0.7, 0.28, '#d62f3c'], [0.3, 0.38, 0.42, 1.4, 0.58, 0.12, '#ff6b78']] },
    plant: { f: [1, 1], p: [[0.3, 0.3, 0, 0.4, 0.4, 0.4, '#c8553d'], [0.18, 0.18, 0.4, 0.64, 0.64, 0.36, '#3f9f45'], [0.3, 0.3, 0.76, 0.4, 0.4, 0.3, '#5cc462']] },
    books: { f: [1, 1], p: [[0.2, 0.25, 0, 0.6, 0.5, 0.14, '#e63946'], [0.25, 0.2, 0.14, 0.55, 0.5, 0.14, '#4361ee'], [0.18, 0.28, 0.28, 0.6, 0.45, 0.14, '#ffd43b'], [0.24, 0.24, 0.42, 0.5, 0.5, 0.14, '#2a9d8f']] },
    piano: { f: [2, 1], p: [[0.1, 0.78, 0, 0.12, 0.12, 0.7, '#222'], [1.78, 0.78, 0, 0.12, 0.12, 0.7, '#222'], [0, 0, 0, 2, 0.55, 1.4, '#2b2b2b'], [0, 0.55, 0.7, 2, 0.4, 0.12, '#2b2b2b', { tt: 'keys' }]] },
    fish: { f: [1, 1], p: [[0.05, 0.2, 0, 0.9, 0.62, 0.5, WD], [0.1, 0.25, 0.5, 0.8, 0.52, 0.55, '#7fc8f8', { front: '#a8e0ff', top: '#cdeeff' }], [0.38, 0.775, 0.68, 0.22, 0.01, 0.12, '#ff8c2a', { noline: true }]] },
    gift: { f: [1, 1], p: [[0.2, 0.2, 0, 0.6, 0.6, 0.5, '#e63946'], [0.45, 0.19, 0, 0.1, 0.62, 0.52, '#ffd43b', { noline: true }], [0.19, 0.45, 0, 0.62, 0.1, 0.52, '#ffd43b', { noline: true }]] },
    tree: { f: [1, 1], p: [[0.4, 0.4, 0, 0.2, 0.2, 0.3, '#6b4423'], [0.1, 0.1, 0.3, 0.8, 0.8, 0.4, '#2f8a3a'], [0.2, 0.2, 0.7, 0.6, 0.6, 0.4, '#3fa34d'], [0.32, 0.32, 1.1, 0.36, 0.36, 0.35, '#4cbf5c'], [0.44, 0.44, 1.45, 0.12, 0.12, 0.12, '#ffd43b']] },
    cake: { f: [1, 1], p: [[0.2, 0.2, 0, 0.6, 0.6, 0.3, '#fff0f5'], [0.28, 0.28, 0.3, 0.44, 0.44, 0.22, '#ffb3d1'], [0.47, 0.47, 0.52, 0.06, 0.06, 0.15, '#4361ee', { noline: true }]] },
    castle: { f: [1, 1], p: [[0.1, 0.1, 0, 0.8, 0.8, 0.7, '#c9c2b5'], [0.1, 0.1, 0.7, 0.2, 0.2, 0.2, '#c9c2b5'], [0.7, 0.1, 0.7, 0.2, 0.2, 0.2, '#c9c2b5'], [0.1, 0.7, 0.7, 0.2, 0.2, 0.2, '#c9c2b5'], [0.7, 0.7, 0.7, 0.2, 0.2, 0.2, '#c9c2b5'], [0.4, 0.89, 0, 0.2, 0.01, 0.35, '#6b4423', { noline: true }]] },
    tent: { f: [1, 1], p: [[0.05, 0.1, 0, 0.9, 0.8, 0.25, '#f4a261'], [0.15, 0.1, 0.25, 0.7, 0.8, 0.25, '#f4a261'], [0.3, 0.1, 0.5, 0.4, 0.8, 0.2, '#f4a261'], [0.42, 0.89, 0, 0.16, 0.02, 0.35, '#7a3e1a', { noline: true }]] },
    chest: { f: [1, 1], p: [[0.06, 0.06, 0, 0.88, 0.88, 0.85, '#a8723c', { tf: 'chest', ts: 'chest', top: '#b98448' }]] },
    craft: cube('craft', '#8b5a2b', '#c8955a'),
    furnace: cube('furnace', '#8a8a8a', '#9a9a9a'),
    tnt: cube('tnt', '#d63a2a', '#e8e0d0'),
    qblock: cube('qblock', '#f8b52c'),
    brick: cube('brick', '#c84c0c'),
    pipe: { f: [1, 1], p: [[0.12, 0.12, 0, 0.76, 0.76, 0.9, '#2fa84a'], [0, 0, 0.9, 1, 1, 0.35, '#3fc850', { top: '#1f6a28' }]] },
  };
  // 벽에 거는 물건 크기 [너비, 높이] (나머지는 1×1)
  const WALLSZ = { window2: [2, 2], shelf2: [2, 1], window: [1, 1] };

  // ---------- 물건 정보 ----------
  const zoneOf = (ITEMS, i) => (ITEMS[i] || [])[3] || 'floor';
  function foot(ITEMS, p) {   // 바닥 물건이 차지하는 칸 [x, y, w, d]
    const m = MODELS[p.i], [w, d] = m ? m.f : [1, 1];
    return p.r ? [p.x, p.y, d, w] : [p.x, p.y, w, d];
  }
  const wsize = (i) => WALLSZ[i] || [1, 1];
  const flat = (i) => !!(MODELS[i] && MODELS[i].flat);
  function fits(R, ITEMS, q, ignore) {
    if (q.z === 'wall') {
      const [w, h] = wsize(q.i);
      if (q.x < 0 || q.y < 0 || q.x + w > N || q.y + h > LV) return false;
      if (R.gaps?.includes(q.s) && q.y < DOOR.h && inDoor(q.x, w)) return false;   // 문 자리
      return !R.placed.some((p) => p !== ignore && p.z === 'wall' && p.s === q.s && (() => { const [pw, ph] = wsize(p.i); return q.x < p.x + pw && p.x < q.x + w && q.y < p.y + ph && p.y < q.y + h; })());
    }
    const [x, y, w, d] = foot(ITEMS, q);
    if (x < 0 || y < 0 || x + w > N || y + d > N) return false;
    if (!flat(q.i) && R.gaps?.some((s) => (s === 'L' ? x < 1 && inDoor(y, d) : y < 1 && inDoor(x, w)))) return false;   // 문 앞은 비워 둬요
    return !R.placed.some((p) => { if (p === ignore || p.z !== 'floor' || flat(p.i) !== flat(q.i)) return false; const [a, b, c, e] = foot(ITEMS, p); return x < a + c && a < x + w && y < b + e && b < y + d; });
  }
  // 빈 자리 찾기 (예전 방을 옮기거나 처음 놓을 때)
  function autoPlace(R, ITEMS, i) {
    if (zoneOf(ITEMS, i) === 'wall') {
      for (const lv of [2, 1, 3, 0]) for (let x = 0; x < N; x++) for (const s of ['R', 'L']) { const q = { i, z: 'wall', s, x, y: lv }; if (fits(R, ITEMS, q)) return q; }
    } else for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const r of [0, 1]) { const q = { i, z: 'floor', x, y, r }; if (fits(R, ITEMS, q)) return q; }
    return null;
  }

  // ---------- 물건 하나 그리기 ----------
  function drawFloorItem(g, ITEMS, p) {
    if (p.i === '@me') {   // 🧍 미니미
      const im = p.img, [cx, cy] = P(p.x + 0.5, p.y + 0.5, 0);
      poly(g, [[cx - 8, cy], [cx, cy - 4], [cx + 8, cy], [cx, cy + 4]], 'rgba(0,0,0,0.18)');
      g.drawImage(im, Math.round(cx - im.foot), Math.round(cy - im.height + 2 - p.lift * T));
      return;
    }
    const m = MODELS[p.i];
    if (m) {
      m.p.forEach((b) => {
        const [x, y, z, w, d, h, c, o = {}] = b;
        // 돌리기: x↔y 바꾸기 (앞면 ↔ 옆면 무늬도 바꿔요)
        const bb = p.r ? [y, x, z, d, w, h, c, { ...o, front: o.side, side: o.front, tf: o.ts, ts: o.tf }] : [x, y, z, w, d, h, c, o];
        bb[0] += p.x; bb[1] += p.y;
        box(g, bb);
      });
      return;
    }
    // 3D 모형이 없으면 세워 놓은 그림 (인형·동물 등)
    const ic = (ITEMS[p.i] || ['❓'])[0], im = spriteOf(ic); if (!im) return;
    const [cx, cy] = P(p.x + 0.5, p.y + 0.5, 0);
    const k = ic.startsWith('p') && ic[2] === ':' ? Math.max(1, Math.round(22 / im.height)) : 1;
    const w = im.width * k, h = im.height * k;
    poly(g, [[cx - 9, cy], [cx, cy - 4], [cx + 9, cy], [cx, cy + 4]], 'rgba(0,0,0,0.18)');   // 그림자
    g.imageSmoothingEnabled = false;
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h + 2);
    g.save(); if (p.r) { g.translate(x0 + w, y0); g.scale(-1, 1); g.drawImage(im, 0, 0, w, h); } else g.drawImage(im, x0, y0, w, h); g.restore();
    grow(x0, y0, x0 + w, y0 + h);
  }
  function drawWallItem(g, ITEMS, p) {
    const ic = (ITEMS[p.i] || ['❓'])[0], im = spriteOf(ic); if (!im) return;
    const [w, h] = wsize(p.i), z0 = 0.5 + p.y, kx = w * T / im.width, ky = h * T / im.height;
    if (p.s === 'R') { const [ex, ey] = P(p.x, 0, z0 + h); paste(g, im, kx, kx / 2, 0, ky, ex, ey); }
    else { const [ex, ey] = P(0, p.x + w, z0 + h); paste(g, im, kx, -kx / 2, 0, ky, ex, ey); }
    const c = p.s === 'R' ? [P(p.x, 0, z0), P(p.x + w, 0, z0), P(p.x + w, 0, z0 + h), P(p.x, 0, z0 + h)] : [P(0, p.x, z0), P(0, p.x + w, z0), P(0, p.x + w, z0 + h), P(0, p.x, z0 + h)];
    grow(Math.min(...c.map((q) => q[0])), Math.min(...c.map((q) => q[1])), Math.max(...c.map((q) => q[0])), Math.max(...c.map((q) => q[1])));
  }

  // 앞뒤 순서: 뒤에 있는 것부터 (겹쳐 보이는 것끼리만 비교)
  function order(ITEMS, list) {
    const F = list.map((p) => foot(ITEMS, p)), n = list.length, before = list.map(() => []), deg = list.map(() => 0);
    const sx = ([x, y, w, d]) => [x - y - d, x + w - y];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if (a === b) continue;
      const A = F[a], B = F[b], [a0, a1] = sx(A), [b0, b1] = sx(B);
      if (a1 <= b0 || b1 <= a0) continue;
      const meet = A[0] < B[0] + B[2] && B[0] < A[0] + A[2] && A[1] < B[1] + B[3] && B[1] < A[1] + A[3];
      if (meet) { if (list[b].i === '@me') { before[a].push(b); deg[b]++; } continue; }   // 의자·침대 위의 나는 그 뒤에 그려요
      if (A[0] + A[2] <= B[0] || A[1] + A[3] <= B[1]) { before[a].push(b); deg[b]++; }
    }
    const out = [], q = list.map((_, i) => i).filter((i) => !deg[i]);
    while (q.length) { const i = q.shift(); out.push(i); before[i].forEach((j) => { if (!--deg[j]) q.push(j); }); }
    list.forEach((_, i) => { if (!out.includes(i)) out.push(i); });
    return out.map((i) => list[i]);
  }

  // ---------- 방 전체 그리기 ----------
  // opt: { edit, sel(놓인 물건), ghost({...자리, ok}) } → 돌려주는 값: 누를 수 있는 물건 [{p, bb}]
  function draw(cv, R, ITEMS, opt = {}) {
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
    BB = null;
    const t = 0.25;
    // 바닥 판 두께 + 벽 두께
    poly(g, [P(0, N, 0), P(N, N, 0), P(N, N, -t), P(0, N, -t)], '#a77a4f');
    poly(g, [P(N, 0, 0), P(N, N, 0), P(N, N, -t), P(N, 0, -t)], '#8a6240');
    poly(g, [P(-t, N, 0), P(0, N, 0), P(0, N, WH), P(-t, N, WH)], '#e2d6c2');
    poly(g, [P(N, -t, 0), P(N, 0, 0), P(N, 0, WH), P(N, -t, WH)], '#cfc0a8');
    poly(g, [P(-t, -t, WH), P(N, -t, WH), P(N, 0, WH), P(0, 0, WH)], '#f3ead9');
    poly(g, [P(-t, -t, WH), P(0, 0, WH), P(0, N, WH), P(-t, N, WH)], '#f3ead9');
    // 벽지 (오른쪽 벽은 그대로, 왼쪽 벽은 조금 어둡게) + 바닥
    const wt = wallTex(R.wall), ft = floorTex(R.floor);
    paste(g, wt, 1, 0.5, 0, 1, ...P(0, 0, WH));
    paste(g, wt, 1, -0.5, 0, 1, ...P(0, N, WH));
    poly(g, [P(0, 0, 0), P(0, N, 0), P(0, N, WH), P(0, 0, WH)], 'rgba(0,0,0,0.07)');
    paste(g, ft, 1, 0.5, -1, 0.5, OX, OY);
    for (const s of R.gaps || []) for (const [k, col] of [[0.25, '#8a6240'], [0, '#ffe9d2']]) {   // 옆방으로 가는 문
      const at = (a, z) => (s === 'R' ? P(a, 0, z) : P(0, a, z)), a = DOOR.x - k, b = DOOR.x + DOOR.w + k, h = 0.5 + DOOR.h + k; poly(g, [at(a, 0), at(b, 0), at(b, h), at(a, h)], col);
    }
    line(g, P(0, 0, 0), P(0, 0, WH), 'rgba(0,0,0,0.12)');
    // 꾸미기 중: 칸 줄
    if (opt.edit) {
      const gl = 'rgba(0,0,0,0.13)';
      for (let i = 0; i <= N; i++) { line(g, P(i, 0), P(i, N), gl); line(g, P(0, i), P(N, i), gl); }
      for (let l = 0; l <= LV; l++) { line(g, P(0, 0, 0.5 + l), P(N, 0, 0.5 + l), gl); line(g, P(0, 0, 0.5 + l), P(0, N, 0.5 + l), gl); }
      for (let i = 1; i < N; i++) { line(g, P(i, 0, 0.5), P(i, 0, 0.5 + LV), gl); line(g, P(0, i, 0.5), P(0, i, 0.5 + LV), gl); }
    }
    const hl = (q, col) => {
      if (!q) return;
      if (q.z === 'wall') { const [w, h] = wsize(q.i), z0 = 0.5 + q.y; poly(g, q.s === 'R' ? [P(q.x, 0, z0), P(q.x + w, 0, z0), P(q.x + w, 0, z0 + h), P(q.x, 0, z0 + h)] : [P(0, q.x, z0), P(0, q.x + w, z0), P(0, q.x + w, z0 + h), P(0, q.x, z0 + h)], col); }
      else { const [x, y, w, d] = foot(ITEMS, q); poly(g, [P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)], col); }
    };
    if (opt.ghost) hl(opt.ghost, opt.ghost.ok ? 'rgba(80,200,120,0.45)' : 'rgba(230,57,70,0.45)');
    if (opt.sel) hl(opt.sel, 'rgba(255,212,59,0.55)');
    const hits = [];
    const one = (p, fn) => { BB = [1e9, 1e9, -1e9, -1e9]; fn(g, ITEMS, p); hits.push({ p, bb: BB }); BB = null; };
    R.placed.filter((p) => p.z === 'wall').forEach((p) => one(p, drawWallItem));
    R.placed.filter((p) => p.z === 'floor' && flat(p.i)).forEach((p) => one(p, drawFloorItem));
    const me = opt.me ? [{ i: '@me', z: 'floor', ...opt.me }] : [];
    order(ITEMS, [...R.placed.filter((p) => p.z === 'floor' && !flat(p.i)), ...me]).forEach((p) => (p.i === '@me' ? drawFloorItem(g, ITEMS, p) : one(p, drawFloorItem)));
    return hits;
  }

  // 화면 점 → 바닥 칸 / 벽 칸
  function cellAt(sx, sy) {
    const dx = sx - OX, dy = sy - OY;
    const fx = dx / (2 * T) + dy / T, fy = dy / T - dx / (2 * T);
    if (fx >= 0 && fy >= 0 && fx < N && fy < N) return { z: 'floor', x: Math.floor(fx), y: Math.floor(fy) };
    if (dx >= 0) { const x = dx / T, z = x / 2 - dy / T; if (x < N && z >= 0.5 && z < 0.5 + LV) return { z: 'wall', s: 'R', x: Math.floor(x), y: Math.floor(z - 0.5) }; }
    else { const y = -dx / T, z = y / 2 - dy / T; if (y < N && z >= 0.5 && z < 0.5 + LV) return { z: 'wall', s: 'L', x: Math.floor(y), y: Math.floor(z - 0.5) }; }
    return null;
  }
  // 캔버스 위 이벤트 위치 → 캔버스 점
  const toCanvas = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };

  // 가게·가방에 보이는 작은 그림
  const THUMB = {};
  function thumb(ITEMS, i) {
    if (THUMB[i]) return THUMB[i];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    BB = [1e9, 1e9, -1e9, -1e9];
    if (zoneOf(ITEMS, i) === 'wall') drawWallItem(g, ITEMS, { i, z: 'wall', s: 'R', x: 3, y: 1 });
    else drawFloorItem(g, ITEMS, { i, z: 'floor', x: 3, y: 3 });
    const [x0, y0, x1, y1] = BB; BB = null;
    if (!(x1 > x0)) return (THUMB[i] = '');
    const o = document.createElement('canvas'); o.width = x1 - x0 + 2; o.height = y1 - y0 + 2;
    o.getContext('2d').drawImage(c, x0 - 1, y0 - 1, o.width, o.height, 0, 0, o.width, o.height);
    return (THUMB[i] = o.toDataURL());
  }
  // 그림 재료를 미리 불러요 (한 번)
  let ready = null;
  function prepare(ITEMS) {
    if (ready) return ready;
    const srcs = new Set();
    Object.values(ITEMS).forEach(([ic]) => { const s = srcOf(ic); if (s) srcs.add(s); });
    ['bookshelf', 'wardrobe', 'chest', 'craft', 'furnace', 'tnt', 'qblock', 'brick'].forEach((n) => srcs.add(Costume.url(n)));
    return (ready = Promise.all([...srcs].map(load)));
  }
  // 앉을 수 있는 가구 높이 (그 칸에 서면 그 위에 올라가요)
  const SEAT = { chair: 0.55, sofa: 0.55, bed2: 0.74, bed: 0.62, rug2: 0.05, brick: 1, qblock: 1, chest: 0.85, craft: 1, tnt: 1, furnace: 1 };
  function seatAt(R, ITEMS, x, y) {
    let h = 0;
    R.placed.forEach((p) => { if (p.z !== 'floor' || !SEAT[p.i]) return; const [a, b, w, d] = foot(ITEMS, p); if (x >= a && x < a + w && y >= b && y < b + d) h = Math.max(h, SEAT[p.i]); });
    return h;
  }
  return { SPOTS, DOOR, roomsOf, gapsOf, N, LV, W, H, P, draw, seatAt, cellAt, toCanvas, fits, autoPlace, foot, thumb, prepare, zoneOf, MODELS, WH, wsize, tex, wallTex, floorTex, sprite: (ITEMS, i) => spriteOf((ITEMS[i] || ['❓'])[0]) /* 뒤의 것들은 블록 마을의 3D 내 집이 써요 */ };
})();
