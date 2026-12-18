// ===== 쇼트트랙 500m : 위에서 내려다보는 4인 레이스 =====
EVENTS.push({
  id: 'short', name: '쇼트트랙 500m', icon: '🏁', lower: true,
  desc: '4명이 함께 4바퀴 반을 도는 레이스!<br>안쪽 길이 짧지만, 앞 선수에 막히면 바깥으로 돌아 추월해요.',
  controls: [['<span class="kbd">SPACE</span>', '리듬에 맞춰 누르면 속도 UP'], ['<span class="kbd">←</span> / <span class="kbd">→</span>', '안쪽 / 바깥쪽으로 이동 (추월!)']],
  pad: ['A', 'L', 'R'],
  fmt: v => v.toFixed(2) + '초',
  sim: s => 41.2 + (1 - s) * 3.2 + rand(0, 0.8),
  noFill: true,   // 경기에 나온 4명만 순위
  create(ctx) { return new ShortTrack(ctx, this); },
});

class ShortTrack {
  constructor(ctx, ev) {
    this.ctx = ctx; this.ev = ev; this.cd = new Countdown(); this.st = new Stride(0.6);
    this.R = 8.5; this.S = 28.85; this.lap = 2 * this.S + 2 * Math.PI * this.R; this.total = 500;
    this.fin = this.S / 2; this.start = this.fin - this.total;     // 결승선은 아래 직선 가운데
    this.t = 0; this.result = null; this.order = [];
    const lanes = [0.5, 1.4, 2.3, 3.2].sort(() => Math.random() - 0.5);
    this.sk = [{ player: true, nat: NATIONS.KOR, code: 'KOR', d: lanes[0], v: 0, p: 0, ph: 0, strides: 0 }];
    for (let i = 0; i < 3; i++) {
      const o = ctx.opponents[i];
      this.sk.push({ opp: o, nat: o.nat, code: o.code, d: lanes[i + 1], v: 0, p: 0, ph: rand(0, 6),
        vT: 10.9 + o.str * 1.5 + rand(0, 0.35), want: 0.35, passing: null });
    }
    this.me = this.sk[0];
  }
  // 트랙 좌표: s(트랙 위치 m), d(안쪽 선에서 바깥으로 m) → 화면 좌표, 진행 방향
  pos(s, d) {
    const L = this.lap, S = this.S, R = this.R, r = R + d;
    let u = ((s % L) + L) % L;
    if (u < S) return { x: -S / 2 + u, y: r, a: 0, curve: false };
    u -= S;
    if (u < Math.PI * R) { const th = u / R; return { x: S / 2 + r * Math.sin(th), y: r * Math.cos(th), a: -th, curve: true }; }
    u -= Math.PI * R;
    if (u < S) return { x: S / 2 - u, y: -r, a: Math.PI, curve: false };
    u -= S; const th = u / R;
    return { x: -S / 2 - r * Math.sin(th), y: -r * Math.cos(th), a: Math.PI - th, curve: true };
  }
  update(dt) {
    this.cd.update(dt);
    if (!this.cd.go) return;
    this.t += dt;
    const me = this.me;
    // 내 속도 (리듬)
    if (!me.done) {
      const r = this.st.update(dt, Input.tap('A'));
      if (r) { me.v += [0, 0.6, 1.7, 2.35][r] * (me.strides < 4 ? 1.6 : 1); me.strides++; }
      me.v -= (0.0174 * me.v * me.v + 0.12) * dt;
      if (Input.is('L')) me.d -= 2.6 * dt;
      if (Input.is('R')) me.d += 2.6 * dt;
      me.d = clamp(me.d, 0.2, 3.6);
    } else me.v = Math.max(2, me.v - 3 * dt);
    // AI
    for (const k of this.sk) {
      if (k.player) continue;
      const lastLap = k.p > this.total - 120 ? 0.45 : 0;
      const target = k.done ? 3 : k.vT + lastLap;
      k.v += clamp(target - k.v, -3, 2.6 * (k.v < 6 ? 1.8 : 1)) * dt;
      // 막혔으면 바깥으로 돌아서 추월, 추월하면 다시 안쪽으로
      const block = this.blocker(k);
      if (block && block.v < target - 0.2) k.passing = block;
      if (k.passing && k.p > k.passing.p + 1.6) k.passing = null;
      k.want = k.passing ? Math.min(3.6, k.passing.d + 1.1) : 0.35;
      k.d += clamp(k.want - k.d, -1.8 * dt, 1.8 * dt);
    }
    // 막힘(앞 선수 바로 뒤면 그 속도 이상 못 냄) + 이동
    for (const k of this.sk) {
      const b = this.blocker(k);
      let v = k.v;
      if (b && !k.done) { v = Math.min(v, b.v - 0.15); k.v = Math.max(k.v - 2 * dt, v); }
      const ps = this.pos(this.start + k.p, k.d);
      const step = Math.max(0, v) * dt * (ps.curve ? this.R / (this.R + k.d) : 1);
      k.p += step; k.ph += Math.max(0, v) * dt * 0.6;
      if (!k.done && k.p >= this.total) {
        k.done = true; k.time = this.t - (k.p - this.total) / Math.max(v, 1);
        this.order.push(k); if (k.player) Sfx.cheer();
      }
    }
    if (!this.result && this.order.length === 4) {
      this.result = this.order.map(k => k.player ? { player: true, value: k.time } : { opp: k.opp, value: k.time });
    }
  }
  blocker(k) {
    let best = null;
    for (const o of this.sk) {
      if (o === k || o.done) continue;
      const gap = o.p - k.p;
      if (gap > 0 && gap < 1.5 && Math.abs(o.d - k.d) < 0.75 && (!best || gap < best.p - k.p)) best = o;
    }
    return best;
  }
  rank(k) { return this.sk.filter(o => o.done ? (!k.done || o.time < k.time) : (!k.done && o.p > k.p)).length + 1; }
  draw(g, dt) {
    const sc = 15.5, cx = W / 2, cy = 395;
    const P = (x, y) => [cx + x * sc, cy + y * sc];
    // 경기장 바깥 (관중석)
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0d1d3a'); bg.addColorStop(1, '#16294d');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    Art.crowd(g, 0, 0, 120, 8);
    // 펜스 + 얼음
    const rw = 61 * sc, rh = 30 * sc;
    g.save(); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30;
    Art.round(g, cx - rw / 2 - 12, cy - rh / 2 - 12, rw + 24, rh + 24, 8.5 * sc + 12);
    const pg = g.createLinearGradient(0, cy - rh / 2, 0, cy + rh / 2); pg.addColorStop(0, '#2f6fd6'); pg.addColorStop(0.5, '#e8eef7'); pg.addColorStop(1, '#cd2e3a');
    g.fillStyle = pg; g.fill(); g.restore();
    Art.round(g, cx - rw / 2, cy - rh / 2, rw, rh, 8.5 * sc);
    const ig = g.createRadialGradient(cx, cy - 60, 50, cx, cy, rw * 0.6); ig.addColorStop(0, '#ffffff'); ig.addColorStop(1, '#d3e6f7');
    g.fillStyle = ig; g.fill();
    // 얼음 위 하키 라인 (희미하게)
    g.globalAlpha = 0.25; g.fillStyle = '#d33'; g.fillRect(cx - 2, cy - rh / 2, 4, rh);
    g.fillStyle = '#36c'; g.fillRect(cx - rw * 0.2, cy - rh / 2, 4, rh); g.fillRect(cx + rw * 0.2, cy - rh / 2, 4, rh);
    g.strokeStyle = '#36c'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 4.5 * sc, 0, 7); g.stroke();
    g.globalAlpha = 1;
    // 트랙 모양 (스케이트 자국 띠)
    g.strokeStyle = 'rgba(150,180,215,0.35)'; g.lineWidth = 3.6 * sc;
    g.beginPath(); for (let s = 0; s <= this.lap; s += 1) { const q = this.pos(s, 1.8), [x, y] = P(q.x, q.y); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke();
    // 코너 블록
    for (const side of [1, -1]) for (let i = 0; i <= 6; i++) {
      const th = i / 6 * Math.PI, x = side * (this.S / 2 + this.R * Math.sin(th)), y = side * this.R * Math.cos(th);
      const [px, py] = P(x, y);
      g.fillStyle = '#20242d'; g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(px - 2, py - 2, 2, 0, 7); g.fill();
    }
    // 결승선
    { const [x1, y1] = P(0, this.R), [x2, y2] = P(0, this.R + 4); g.strokeStyle = '#cd2e3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    // 선수들
    const sorted = this.sk.slice().sort((a, b) => a.d - b.d);
    for (const k of sorted) {
      const q = this.pos(this.start + k.p, k.d), [x, y] = P(q.x, q.y);
      this.skater(g, x, y, q.a, k);
    }
    for (const k of this.sk) {
      const q = this.pos(this.start + k.p, k.d), [x, y] = P(q.x, q.y);
      Art.flag(g, k.code, x, y - 34, 20);
      if (k.player) Art.marker(g, x, y - 46);
    }
    Art.vignette(g);
    // HUD
    const me = this.me, left = Math.max(0, (this.total - me.p) / this.lap);
    Art.stat(g, 24, 132, '기록', (me.done ? me.time : this.t).toFixed(2) + '초');
    Art.stat(g, 24, 206, '남은 바퀴', (Math.ceil(left * 2) / 2).toFixed(1));
    Art.stat(g, 24, 280, '현재 순위', this.rank(me) + '위');
    Art.stat(g, W - 194, 132, '속도', Math.round(me.v * 3.6) + ' km/h');
    const lane = me.d < 1 ? '안쪽' : me.d < 2.3 ? '가운데' : '바깥쪽';
    Art.stat(g, W - 194, 206, '내 위치', lane);
    if (this.blocker(me) && !me.done) { const q = this.pos(this.start + me.p, me.d), [mx, my] = P(q.x, q.y); Art.tag(g, '막혔어요! → 추월', clamp(mx, 120, W - 120), my - 70, 22, '#ff6b7a', 'center', 900, true); }
    if (!me.done) {
      const q = this.pos(this.start + me.p, me.d), [mx, my] = P(q.x, q.y);
      const gy = my > cy ? my + 58 : my - 100;   // 아래 직선이면 선수 아래, 위 직선이면 위쪽에
      this.st.drawNear(g, mx, gy, 170);
      Art.tag(g, '← 안쪽 · 바깥쪽 →', clamp(mx, 110, W - 110), gy + 36, 15, '#cfe3ff', 'center', 800);
    }
    else Art.text(g, `결승! ${this.rank(me)}위 · ${me.time.toFixed(2)}초`, cx, cy - 10, 48, '#123c8c', 'center', 900);
    this.cd.draw(g);
  }
  skater(g, x, y, a, k) {
    const sw = Math.sin(k.ph * 2.2);
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1.35, 1.35);
    g.fillStyle = 'rgba(20,40,80,0.2)'; g.beginPath(); g.ellipse(3, 4, 22, 11, 0, 0, 7); g.fill();
    // 다리 (번갈아 밀기)
    g.strokeStyle = Art.shade(k.nat.suit, -0.3); g.lineCap = 'round'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-4, 0); g.lineTo(-16, 7 + sw * 7); g.moveTo(-4, 0); g.lineTo(-16, -7 + sw * 7); g.stroke();
    g.strokeStyle = '#cfd8e6'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-22, 7 + sw * 7); g.lineTo(-10, 7 + sw * 7); g.moveTo(-22, -7 + sw * 7); g.lineTo(-10, -7 + sw * 7); g.stroke();
    // 몸 (앞으로 숙인 타원)
    const bg = g.createLinearGradient(0, -10, 0, 10); bg.addColorStop(0, Art.shade(k.nat.suit, 0.25)); bg.addColorStop(1, Art.shade(k.nat.suit, -0.2));
    g.fillStyle = bg; g.beginPath(); g.ellipse(2, 0, 13, 9, 0, 0, 7); g.fill();
    g.fillStyle = k.nat.trim; g.fillRect(-4, -2, 14, 4);
    // 팔
    g.strokeStyle = k.nat.suit; g.lineWidth = 5; g.beginPath(); g.moveTo(4, 7); g.lineTo(-8 - sw * 6, 12); g.stroke();
    // 헬멧
    g.fillStyle = k.nat.helm; g.beginPath(); g.arc(14, 0, 6.5, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(12.5, -2, 2.2, 0, 7); g.fill();
    if (k.player) { g.strokeStyle = '#ffd34d'; g.lineWidth = 2.5; g.beginPath(); g.arc(2, 0, 21, 0, 7); g.stroke(); }
    g.restore();
  }
}
