// ===== 봅슬레이 : 리듬으로 밀고 출발 → 3D 얼음 트랙에서 좌우 조종 =====
const BOB = {
  seg: 5, push: 35,
  sections: [[45, 0], [60, 0.5], [30, 0], [70, -0.7], [40, 0], [50, 0.6], [50, -0.6], [40, 0], [100, 1.0], [50, 0],
             [70, -0.8], [30, 0.5], [30, -0.5], [40, 0], [90, 0.9], [60, -0.45], [85, 0]],
  build() {
    const segs = [];
    for (const [len, c] of this.sections) {
      const n = Math.round(len / this.seg);
      for (let i = 0; i < n; i++) segs.push(c * smooth(0, 0.3, i / n) * smooth(1, 0.7, i / n));
    }
    this.curves = segs; this.len = segs.length * this.seg;
  },
  curve(s) { const i = Math.floor(s / this.seg); return this.curves[clamp(i, 0, this.curves.length - 1)]; },
  // 공통 물리 (사람 조종과 시뮬레이션이 같은 식을 쓴다)
  step(b, steer, dt) {
    const c = this.curve(b.s);
    b.x += (steer * 1.5 - c * b.v * b.v * 0.0009) * dt;
    let hit = false;
    if (Math.abs(b.x) > 1.35) { b.v *= 0.9; b.x = 1.2 * Math.sign(b.x); hit = true; }
    const wall = Math.abs(b.x) > 1.15 ? 0.5 : 0;
    b.v += (1.35 - 0.00095 * b.v * b.v - wall - 0.12 * Math.abs(steer)) * dt;
    b.s += b.v * dt;
    return hit;
  },
};
BOB.build();

EVENTS.push({
  id: 'bob', name: '봅슬레이', icon: '🛷', lower: true,
  desc: '썰매를 힘껏 밀고 올라타 얼음 트랙을 질주!<br>커브에서 바깥으로 밀리니, 커브 방향으로 살짝 꺾어 주세요.',
  controls: [['<span class="kbd">SPACE</span>', '출발: 리듬에 맞춰 썰매 밀기'], ['<span class="kbd">←</span> / <span class="kbd">→</span>', '주행: 커브 쪽으로 꺾어 벽에 부딪히지 않기']],
  pad: ['A', 'L', 'R'],
  fmt: v => v.toFixed(2) + '초',
  sim: s => BOB.best + 0.5 + (1 - s) * 2.8 + rand(0, 0.5),
  create(ctx) { return new Bobsled(ctx, this); },
});

// 완벽한 주행 기록을 미리 계산해 두고 상대 기록의 기준으로 쓴다
(() => {
  const b = { s: 0, x: 0, v: 11.5 }; let t = 3.4;
  while (b.s < BOB.len) {
    const c = BOB.curve(b.s), need = c * b.v * b.v * 0.0009 / 1.5;
    BOB.step(b, clamp(need + (-b.x) * 0.8, -1, 1), 1 / 60); t += 1 / 60;
  }
  BOB.best = t;
})();

class Bobsled {
  constructor(ctx, ev) {
    this.ctx = ctx; this.ev = ev; this.cd = new Countdown(); this.st = new Stride(0.55);
    this.b = { s: 0, x: 0, v: 0 }; this.t = 0; this.phase = 'push';
    this.done = false; this.finT = 0; this.result = null; this.shake = 0; this.bgX = 0; this.msg = ''; this.msgT = 0; this.steer = 0;
  }
  update(dt) {
    this.cd.update(dt);
    if (!this.cd.go) return;
    this.t += dt; this.msgT -= dt; this.shake = Math.max(0, this.shake - dt);
    const b = this.b;
    if (this.phase === 'push') {
      const r = this.st.update(dt, Input.tap('A'));
      if (r) b.v += [0, 0.7, 1.5, 1.8][r];
      b.v = Math.max(0, b.v - (0.25 + 0.004 * b.v * b.v) * dt);
      b.s += b.v * dt;
      if (b.s >= BOB.push) { this.phase = 'ride'; this.msg = '탑승!'; this.msgT = 1; Sfx.go(); }
    } else if (!this.done) {
      let st = 0; if (Input.is('L')) st -= 1; if (Input.is('R')) st += 1;
      this.steer = lerp(this.steer, st, clamp(dt * 10, 0, 1));
      if (BOB.step(b, this.steer, dt)) { this.shake = 0.35; Sfx.bump(); this.msg = '쿵! 벽에 부딪혔어요'; this.msgT = 0.9; }
      if (b.s >= BOB.len) { this.done = true; this.finT = this.t - (b.s - BOB.len) / b.v; Sfx.cheer(); }
    } else { b.v = Math.max(0, b.v - 14 * dt); b.s += b.v * dt; b.x *= 0.98; }
    this.bgX += BOB.curve(b.s) * b.v * dt * 4;
    if (this.done && !this.result && b.v < 6) this.result = [{ player: true, value: this.finT }];
  }
  draw(g, dt) {
    const b = this.b, segL = BOB.seg, TW = 1.5, F = 520, hor = 280, camH = 1.7;
    const sh = this.shake > 0 ? (Math.random() - 0.5) * 14 : 0;
    g.save(); g.translate(sh, sh * 0.5);
    // 배경
    Art.sky(g, '#0b1f47', '#3c74b8', '#c8e0f6');
    Art.sun(g, 900 - this.bgX * 0.3 % 2000, 110, 240);
    Art.mountains(g, this.bgX * 1.2, hor + 10, 220, 6.2, '#6f8fbb');
    Art.mountains(g, this.bgX * 2.2, hor + 20, 140, 2.4, '#4f739f');
    Art.forest(g, this.bgX * 4, hor + 24, 0.7, '#25514a', 26, 31);
    { const sg = g.createLinearGradient(0, hor, 0, H); sg.addColorStop(0, '#e4eef9'); sg.addColorStop(1, '#ffffff'); g.fillStyle = sg; g.fillRect(-20, hor + 20, W + 40, H); }
    // 트랙 슬라이스 계산
    const N = 110, base = Math.floor(b.s / segL), frac = b.s % segL;
    const camX = b.x * TW * 0.65;
    let x = 0, dx = -BOB.curve(b.s) * 0.12 * (frac / segL);
    const sl = [];
    for (let i = 0; i <= N; i++) {
      const z = Math.max(1.2, i * segL - frac + 2.2);   // 가장 가까운 조각은 화면 아래 끝까지
      const c = BOB.curve((base + i) * segL);
      sl.push({ z, x, c, idx: base + i });
      x += dx; dx += c * 0.12;
    }
    const P = (s, off, hgt) => { const k = F / s.z; return [W / 2 + (s.x + off - camX) * k, hor + (camH - hgt) * k]; };
    for (let i = N - 1; i >= 0; i--) {
      const n = sl[i], f = sl[i + 1];
      if (n.z <= 0.3) continue;
      const lit = (n.idx % 2) === 0;
      const fog = clamp(i / N, 0, 1);
      // 바닥
      const a = P(n, -TW, 0), bq = P(n, TW, 0), c = P(f, TW, 0), d = P(f, -TW, 0);
      g.fillStyle = this.mix(lit ? '#8fbbe6' : '#a6cbef', '#dfeaf6', fog);
      this.quad(g, a, bq, c, d);
      // 가운데 반짝이는 얼음 결
      if (n.idx % 4 === 0) { g.fillStyle = this.mix('#e6f2ff', '#dfeaf6', fog); this.quad(g, P(n, -0.08, 0), P(n, 0.08, 0), P(f, 0.08, 0), P(f, -0.08, 0)); }
      // 벽 (바깥 커브 쪽이 더 높음)
      const hL = 1.3 + (n.c < 0 ? 0 : n.c * 1.2), hR = 1.3 + (n.c > 0 ? 0 : -n.c * 1.2);
      const hLf = 1.3 + (f.c < 0 ? 0 : f.c * 1.2), hRf = 1.3 + (f.c > 0 ? 0 : -f.c * 1.2);
      g.fillStyle = this.mix(lit ? '#d9e8f7' : '#c9ddf2', '#dfeaf6', fog);
      this.quad(g, P(n, -TW, 0), P(n, -TW - 0.6, hL), P(f, -TW - 0.6, hLf), P(f, -TW, 0));
      g.fillStyle = this.mix(lit ? '#b4cde8' : '#a5c2e2', '#dfeaf6', fog);
      this.quad(g, P(n, TW, 0), P(n, TW + 0.6, hR), P(f, TW + 0.6, hRf), P(f, TW, 0));
      // 벽 위 줄무늬 (빨강/파랑)
      const stripe = (n.idx % 8 < 4) ? '#cd2e3a' : '#0047a0';
      g.fillStyle = this.mix(stripe, '#dfeaf6', fog * 0.9);
      this.quad(g, P(n, -TW - 0.6, hL), P(n, -TW - 0.66, hL + 0.12), P(f, -TW - 0.66, hLf + 0.12), P(f, -TW - 0.6, hLf));
      this.quad(g, P(n, TW + 0.6, hR), P(n, TW + 0.66, hR + 0.12), P(f, TW + 0.66, hRf + 0.12), P(f, TW + 0.6, hRf));
      // 거리 표지 (100m 마다)
      const m = n.idx * segL;
      if (m % 100 === 0 && m > 0 && m <= BOB.len) {
        const [px, py] = P(n, -TW - 0.9, 1.9), k = F / n.z;
        if (k > 6) { g.fillStyle = '#123c8c'; g.fillRect(px - 0.35 * k, py, 0.7 * k, 0.35 * k); Art.text(g, m === BOB.len ? 'FINISH' : m + 'm', px, py + 0.18 * k, Math.max(8, 0.22 * k), '#fff', 'center', 800); }
      }
      if (n.idx * segL === BOB.len) { // 결승선
        const [lx, ly] = P(n, -TW - 0.6, 3), [rx] = P(n, TW + 0.6, 3), k = F / n.z;
        g.fillStyle = '#cd2e3a'; g.fillRect(lx, ly, rx - lx, 0.5 * k);
        Art.text(g, 'FINISH', (lx + rx) / 2, ly + 0.25 * k, Math.max(8, 0.35 * k), '#fff', 'center', 900);
      }
    }
    // 썰매
    const zs = 4.2, ks = F / zs;
    const ride = Math.abs(b.x) > 0.85 ? (Math.abs(b.x) - 0.85) : 0;
    const bx = W / 2 + (b.x * TW - camX) * ks, by = hor + camH * ks - ride * 150;
    const tilt = -Math.sign(b.x) * ride * 1.1 + this.steer * 0.05;
    this.sled(g, bx, by, ks / 115, tilt);
    this.sledPos = [bx, by];
    g.restore();
    Art.snow(g, dt, BOB.curve(b.s) * 40);
    Art.vignette(g);
    // 속도선
    if (b.v > 20) {
      g.strokeStyle = `rgba(255,255,255,${clamp((b.v - 20) / 30, 0, 0.5)})`; g.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const a = hash(i) * Math.PI * 2, r0 = 200 + ((this.t * 900 + i * 97) % 300); g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r0, hor + 60 + Math.sin(a) * r0 * 0.6); g.lineTo(W / 2 + Math.cos(a) * (r0 + 90), hor + 60 + Math.sin(a) * (r0 + 90) * 0.6); g.stroke(); }
    }
    // HUD
    Art.stat(g, 24, 20, '기록', (this.done ? this.finT : this.t).toFixed(2) + '초');
    Art.stat(g, 206, 20, '속도', Math.round(b.v * 3.6) + ' km/h');
    // 진행 막대
    Art.panel(g, W - 324, 20, 300, 66, 14);
    Art.text(g, '코스', W - 308, 40, 15, '#9fc0e6');
    Art.round(g, W - 308, 54, 268, 14, 7); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fill();
    Art.round(g, W - 308, 54, Math.max(14, 268 * clamp(b.s / BOB.len, 0, 1)), 14, 7); g.fillStyle = '#4fa8ff'; g.fill();
    if (this.phase === 'push') { const [sx, sy] = this.sledPos; Art.tag(g, '썰매 밀기!', sx, sy - 215, 22, '#fff', 'center', 900, true); this.st.drawNear(g, sx, sy - 190); }
    else if (!this.done) {
      const c = BOB.curve(b.s + b.v * 0.8);
      if (Math.abs(c) > 0.25) { const [sx, sy] = this.sledPos; Art.tag(g, c > 0 ? '→ 오른쪽' : '← 왼쪽', sx + (c > 0 ? 190 : -190), sy - 70, 34, '#ffd34d', 'center', 900, true); }
    } else Art.text(g, '결승! ' + this.finT.toFixed(2) + '초', W / 2, 160, 60, '#fff', 'center', 900, true);
    if (this.msgT > 0) { g.save(); g.globalAlpha = clamp(this.msgT / 0.3, 0, 1); Art.text(g, this.msg, W / 2, 210, 36, '#fff', 'center', 900, true); g.restore(); }
    this.cd.draw(g);
  }
  quad(g, a, b, c, d) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); }
  mix(c1, c2, t) {
    const p = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    const a = p(c1), b = p(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
  }
  // 뒤에서 본 썰매
  sled(g, x, y, s, tilt) {
    const nat = NATIONS.KOR;
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
    g.fillStyle = 'rgba(20,40,80,0.25)'; g.beginPath(); g.ellipse(0, 6, 120, 16, 0, 0, 7); g.fill();
    // 날
    g.strokeStyle = '#2a2f3a'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-70, 0); g.lineTo(-70, -16); g.moveTo(70, 0); g.lineTo(70, -16); g.stroke();
    // 헬멧 (앞 선수들)
    for (const [hx, hy, r] of [[-34, -118, 20], [34, -118, 20], [0, -128, 22]]) {
      const hg = g.createRadialGradient(hx - 6, hy - 8, 3, hx, hy, r); hg.addColorStop(0, '#5f8fe0'); hg.addColorStop(1, nat.helm);
      g.fillStyle = hg; g.beginPath(); g.arc(hx, hy, r, 0, 7); g.fill();
    }
    // 몸체
    g.beginPath(); g.moveTo(-100, -14); g.quadraticCurveTo(-112, -70, -80, -104); g.lineTo(80, -104); g.quadraticCurveTo(112, -70, 100, -14); g.closePath();
    const bg = g.createLinearGradient(0, -104, 0, -14); bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#e7ecf4'); bg.addColorStop(1, '#a9b6c8');
    g.fillStyle = bg; g.fill();
    // 태극 줄무늬
    g.fillStyle = '#cd2e3a'; g.fillRect(-104, -60, 208, 9); g.fillStyle = '#0047a0'; g.fillRect(-104, -51, 208, 9);
    g.fillStyle = '#123c8c'; Art.text(g, 'KOREA', 0, -82, 24, '#123c8c', 'center', 900);
    // 태극 원
    g.fillStyle = '#cd2e3a'; g.beginPath(); g.arc(0, -32, 12, Math.PI, 0); g.fill();
    g.fillStyle = '#0047a0'; g.beginPath(); g.arc(0, -32, 12, 0, Math.PI); g.fill();
    // 손잡이
    g.strokeStyle = '#555'; g.lineWidth = 5; g.beginPath(); g.moveTo(-96, -40); g.lineTo(-118, -44); g.moveTo(96, -40); g.lineTo(118, -44); g.stroke();
    g.restore();
  }
}
