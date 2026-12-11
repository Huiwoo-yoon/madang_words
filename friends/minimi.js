// minimi.js — 🧍 미니룸에 서 있는 나 (싸이월드 미니미처럼 몸 전체)
// 머리: 내가 그린 얼굴(동그랗게 18점) 또는 게임 캐릭터 머리 · 몸: 옷 틀(pixel.js 한복 3가지 + 티셔츠·원피스) + 옷 색
// 자세: 서기 · 손 흔들기 · 만세 · 앉기 · 잠자기. 꾸미기(모자·안경·손·단짝)도 작게 얹어요
const Minimi = (() => {
  // ----- 옷 틀 (16×12, pixel.js 몸 틀과 같은 글자) · L 다리(기본은 살색) -----
  const MORE = {
    tee: ['.....KWSSWK.....', '...KKJJJJJJKK...', '..KJJJJJJJJJJK..', '..KJJKJJJJKJJK..', '..KSSKJJJJKSSK..', '...KKKjjjjKKK...',
      '....KPPPPPPK....', '....KPPKKPPK....', '....KLLKKLLK....', '....KLLKKLLK....', '....KDDKKDDK....', '...KBBBKKBBBK...'],
    dress: ['.....KWSSWK.....', '...KKJJWWJJKK...', '..KJJJJRRJJJJK..', '..KJJKJJJJKJJK..', '..KSSKJJJJKSSK..', '...KKJJJJJJKK...',
      '...KJJJJJJJJK...', '..KJJjJJJJjJJK..', '..KjjjjjjjjjjK..', '...KKKSKKSKKK...', '.....KDKKDK.....', '....KBBKKBBK....'],
  };
  const body = (t) => MORE[t] || Pixel.BODY[t] || Pixel.BODY.m;
  const DEF = { J: '#4361ee', j: '#2f4bb8', R: '#ffd43b', P: '#3a3f55', p: '#262a3a', Y: '#ffd43b', T: '#ffd43b', L: '#ffd2a6' };

  // ----- 👕 옷: [틀, 색] -----
  const OUTFITS = {
    tee_y: ['tee', { J: '#ffd43b', j: '#e0b000', P: '#4361ee', B: '#e63946' }],
    tee_p: ['tee', { J: '#ff9cc2', j: '#f06aa0', P: '#ffffff', B: '#9b5de5' }],
    sports: ['m', { J: '#e63946', j: '#ffffff', R: '#ffffff', P: '#e63946', D: '#ffffff', B: '#222222' }],
    school: ['m', { J: '#1d2b5a', j: '#16213f', W: '#ffffff', R: '#e63946', P: '#5a6270', D: '#3a3f55', B: '#222222' }],
    flower: ['dress', { J: '#ff9cc2', j: '#ff7fae', W: '#ffffff', R: '#ffd43b' }],
    sky: ['dress', { J: '#7fc8f8', j: '#5aa9e0', W: '#ffffff', R: '#ffffff' }],
    hanbok_m: ['m', { J: '#ffd43b', j: '#e63946', R: '#e63946', P: '#4361ee', D: '#ffffff', B: '#5a3520' }],
    hanbok_f: ['f', { J: '#ffe0ec', j: '#ff9cc2', R: '#e63946', P: '#e63946', p: '#b3160f', B: '#ffffff' }],
    king: ['r', { J: '#c0392b', j: '#8e2a20', Y: '#ffd43b', T: '#ffd43b', B: '#222222' }],
    mario: ['m', { J: '#e52521', j: '#b3160f', R: '#ffd23f', P: '#2f5fd0', D: '#2f5fd0', B: '#6b3a12' }],
    luigi: ['m', { J: '#2fa84a', j: '#1c7a33', R: '#ffd23f', P: '#2f5fd0', D: '#2f5fd0', B: '#6b3a12' }],
    steve: ['tee', { J: '#2ab3b3', j: '#1f8a8a', P: '#3b3fa8', L: '#3b3fa8', D: '#3b3fa8', B: '#555555' }],
    creeper: ['tee', { J: '#5fbf4a', j: '#3e8f2f', P: '#5fbf4a', L: '#5fbf4a', D: '#3e8f2f', B: '#222222' }],
    rumi: ['f', { J: '#9b5de5', j: '#7b3fc4', R: '#ffd43b', P: '#3a2a6a', p: '#ffd43b', B: '#ffd43b' }],
    mira: ['f', { J: '#ffffff', j: '#dddddd', R: '#ff5fd2', P: '#1d2b5a', p: '#ff5fd2', B: '#222222' }],
    zoey: ['f', { J: '#2fa84a', j: '#1c7a33', R: '#ffd43b', P: '#e63946', p: '#b3160f', B: '#222222' }],
    jinu: ['r', { J: '#2b2b33', j: '#111111', Y: '#444450', T: '#c9a227', B: '#111111' }],
    kuromi: ['dress', { J: '#2b2b2b', j: '#111111', W: '#ff8fc7', R: '#ff8fc7', B: '#ff8fc7' }],
    melody: ['dress', { J: '#ffb3d1', j: '#ff8fbd', W: '#ffffff', R: '#ffffff', B: '#ffd43b' }],
    cinna: ['tee', { J: '#ffffff', j: '#bfe6ff', P: '#bfe6ff', L: '#ffffff', D: '#bfe6ff', B: '#7fb8e0' }],
    dino: ['tee', { J: '#5cb84a', j: '#ffd43b', P: '#5cb84a', L: '#5cb84a', D: '#3e8f2f', B: '#3e8f2f' }],
    space: ['m', { J: '#eeeeee', j: '#bbbbbb', R: '#e63946', P: '#eeeeee', D: '#bbbbbb', B: '#888888', W: '#4361ee' }],
    doctor: ['r', { J: '#ffffff', j: '#dddddd', Y: '#7fc8f8', T: '#7fc8f8', B: '#555555' }],
    chef: ['m', { J: '#ffffff', j: '#dddddd', R: '#e63946', P: '#333333', D: '#333333', B: '#222222' }],
  };

  // ----- 그림 재료 -----
  const IMG = {}, FACE = {};
  const load = (src) => new Promise((ok) => { if (!src || IMG[src]) return ok(); const im = new Image(); im.onload = () => { IMG[src] = im; ok(); }; im.onerror = () => ok(); im.src = src; });
  const srcOf = (ic) => (ic.startsWith('px:') ? Costume.url(ic.slice(3)) : ic.startsWith('pc:') ? Pixel.url(ic.slice(3)) : null);
  function prepare(ACC) { return Promise.all(Object.values(ACC).flatMap((s) => Object.values(s.list).map(([ic]) => load(srcOf(ic))))); }
  // 그린 얼굴(데이터 주소) → 18점 동그란 도트 얼굴
  function loadFace(id, data) {
    if (!id || FACE[id] || !data) return Promise.resolve();
    return new Promise((ok) => {
      const im = new Image();
      im.onload = () => {
        const S = 18, c = document.createElement('canvas'); c.width = c.height = S;
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, S, S);
        const d = g.getImageData(0, 0, S, S);
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
          const r = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2), i = (y * S + x) * 4;
          if (r > S / 2) d.data[i + 3] = 0;
          else if (r > S / 2 - 1.1) { d.data[i] = 0x7a; d.data[i + 1] = 0x55; d.data[i + 2] = 0x45; d.data[i + 3] = 255; }
        }
        g.putImageData(d, 0, 0); FACE[id] = c; ok();
      };
      im.onerror = () => ok(); im.src = data;
    });
  }
  const EMO = {};
  function emoji(ch, px) { const k = ch + px; if (EMO[k]) return EMO[k]; const c = document.createElement('canvas'); c.width = c.height = px + 2; const g = c.getContext('2d'); g.font = `${px}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, c.width / 2, c.height / 2 + 1); return (EMO[k] = c); }
  const spr = (ic, px) => (srcOf(ic) ? IMG[srcOf(ic)] : emoji(ic, px));

  // ----- 자세 (몸 틀 위에 고쳐 그리기: [줄, 칸, 글자]. 줄·칸은 몸 틀 기준, 음수면 어깨 위) -----
  // 머리 옆으로 쭉 올린 팔 (머리와 겹치지 않게 바깥쪽)
  const R_UP = [[-5, 15, 'KSSK'], [-4, 15, 'KSSK'], [-3, 15, 'KJJK'], [-2, 15, 'KJJK'], [-1, 14, 'KJJK'], [0, 14, 'KJJK'], [1, 13, 'KJJK'], [2, 13, 'JK']];
  const L_UP = [[-5, -3, 'KSSK'], [-4, -3, 'KSSK'], [-3, -3, 'KJJK'], [-2, -3, 'KJJK'], [-1, -2, 'KJJK'], [0, -2, 'KJJK'], [1, -1, 'KJJK'], [2, 1, 'KJ']];
  const R_CLR = [[3, 11, '...'], [4, 11, '...'], [5, 11, '...']], L_CLR = [[3, 2, '...'], [4, 2, '...'], [5, 2, '...']];
  const POSES = { stand: [], wave: [...R_CLR, ...R_UP], cheer: [...R_CLR, ...L_CLR, ...R_UP, ...L_UP], sit: [], sleep: [] };

  // ----- 그리기 -----
  // m: 우리 마당 멤버 ({ character, room }), o: { pose, mood, ACC }
  function render(m, o = {}) {
    const R = (m && m.room) || {}, w = R.wear || {}, pose = o.pose || 'stand', ACC = o.ACC || {};
    const ch = Pixel.char((m && m.character) || 'kid'), drawn = R.face && FACE[R.face];
    const of = w.outfit && OUTFITS[w.outfit];
    const MX = 5, MT = 7, GW = 24 + 14, bodyRows = body(of ? of[0] : ch.body || 'm');
    const pal = { ...Pixel.BASE, ...DEF, ...ch.pal, ...(of ? of[1] : {}) };
    // 글자 판 (머리 12줄 + 몸 12줄, 위·옆 여유)
    const grid = Array.from({ length: MT + 24 }, () => Array(GW).fill('.'));
    const put = (r, c, s) => [...s].forEach((x, i) => { if (grid[r] && c + i >= 0 && c + i < GW) grid[r][c + i] = x; });
    if (!drawn) ch.head.forEach((row, r) => put(MT + r, MX, row));
    bodyRows.forEach((row, r) => put(MT + 12 + r, MX, row));
    if (!drawn && !of) (ch.extra || []).forEach(([r, c, s]) => put(MT + r, MX + c, s));
    (POSES[pose] || []).forEach(([r, c, s]) => put(MT + 12 + r, MX + c, s));
    if (pose === 'sit') grid.splice(MT + 12 + 8, 2);   // 다리를 짧게 (앉은 모습)
    const GH = grid.length;
    // 도트 찍기
    const c = document.createElement('canvas'); c.width = GW; c.height = GH + 2;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    grid.forEach((row, y) => row.forEach((x, i) => { if (x !== '.' && pal[x]) { g.fillStyle = pal[x]; g.fillRect(i, y, 1, 1); } }));
    // 머리 자리
    const head = drawn ? { x: MX - 1, y: MT + 12 - 17, w: 18, h: 18 } : { x: MX, y: MT, w: 16, h: 12 };
    if (drawn) g.drawImage(drawn, head.x, head.y);
    // 꾸미기
    const it = (slot) => w[slot] && ACC[slot] && ACC[slot].list[w[slot]];
    const draw = (ic, x, y, wd, ht) => { const im = spr(ic, Math.max(wd || 0, ht || 0)); if (!im) return; const k = wd ? wd / im.width : ht / im.height; g.drawImage(im, Math.round(x), Math.round(y), Math.round(im.width * k), Math.round(im.height * k)); return im.height * k; };
    const cx = head.x + head.w / 2;
    const gl = it('glasses');
    if (gl) { const pos = gl[3] || 'gl', W = pos === 'mouth' ? 8 : pos === 'cheek' ? 14 : 13, im = spr(gl[0], W), h = im ? im.height * W / im.width : 4;
      draw(gl[0], cx - W / 2, head.y + head.h * (pos === 'mouth' ? 0.74 : pos === 'cheek' ? 0.64 : 0.5) - h / 2, W); }
    const hat = it('hat');
    if (hat) { const pos = hat[3] || 'hat';
      if (pos === 'helm') draw(hat[0], cx - 10, head.y - 4, 20);
      else if (pos === 'mask') draw(hat[0], cx - 8, head.y + head.h / 2 - 8, 16);
      else if (pos === 'side') draw(hat[0], head.x + head.w - 6, head.y - 2, 8);
      else { const im = spr(hat[0], 14), h = im ? im.height * 14 / im.width : 8; draw(hat[0], cx - 7, head.y - h + 3, 14); } }
    const hand = it('hand');
    if (hand && pose !== 'sleep') { const up = pose === 'wave' || pose === 'cheer', im = spr(hand[0], 11), wd = im ? im.width * 11 / im.height : 6;
      draw(hand[0], MX + (up ? 17 : 12.5) - wd / 2, MT + 12 + (up ? -13 : 0), 0, 11); }
    const bud = it('buddy');
    if (bud) { const im = spr(bud[0], 14); if (im) { const h = 14, wd = im.width * h / im.height; g.drawImage(im, MX + 17, GH - h, wd, h); } }
    // 오늘의 기분 말풍선
    let out = c;
    if (pose === 'sleep') {   // 누워서 자기: 왼쪽으로 눕히고 Zz
      const r = document.createElement('canvas'); r.width = GH + 12; r.height = GW;
      const q = r.getContext('2d'); q.imageSmoothingEnabled = false;
      q.translate(0, GW); q.rotate(-Math.PI / 2); q.drawImage(c, 0, 0); q.setTransform(1, 0, 0, 1, 0, 0);
      q.fillStyle = '#4361ee'; [[GH + 2, 4, 'Z'], [GH + 7, 0, 'z']].forEach(([x, y]) => { q.fillRect(x, y, 4, 1); q.fillRect(x + 2, y + 1, 1, 1); q.fillRect(x + 1, y + 2, 1, 1); q.fillRect(x, y + 3, 4, 1); });
      out = r;
    }
    if (o.mood) {
      const b = document.createElement('canvas'), em = emoji(o.mood, 10);
      b.width = out.width + 8; b.height = out.height + 15;
      const q = b.getContext('2d'); q.imageSmoothingEnabled = false;
      q.drawImage(out, 0, 15);
      const bx = pose === 'sleep' ? 2 : Math.round(cx) - 7;
      q.fillStyle = '#5a4a3a'; q.fillRect(bx, 0, 15, 13); q.fillStyle = '#fff'; q.fillRect(bx + 1, 1, 13, 11); q.fillRect(bx + 5, 12, 3, 2); q.fillStyle = '#5a4a3a'; q.fillRect(bx + 5, 14, 3, 1);
      q.drawImage(em, bx + 1, 0);
      out = b;
    }
    // 발 가운데 위치 (방에 세울 때 기준점)
    out.foot = pose === 'sleep' ? out.width / 2 - 4 : MX + 8;
    return out;
  }
  // 가게에 보이는 옷 그림 (머리 없이 몸만)
  const TH = {};
  function thumb(key) {
    if (TH[key]) return TH[key];
    const of = OUTFITS[key]; if (!of) return '';
    const rows = body(of[0]), pal = { ...Pixel.BASE, ...DEF, ...of[1] };
    const c = document.createElement('canvas'); c.width = 16; c.height = 12;
    const g = c.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((x, i) => { if (x !== '.' && pal[x]) { g.fillStyle = pal[x]; g.fillRect(i, y, 1, 1); } }));
    return (TH[key] = c.toDataURL());
  }
  return { OUTFITS, render, thumb, prepare, loadFace };
})();
