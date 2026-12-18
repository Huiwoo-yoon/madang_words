// ===== 크로스컨트리 스프린트 : 언덕길 레이스, 리듬 + 내리막 웅크리기 + 체력 =====
const XC = {
  len: 600,
  h(x) { // 지형 높이(m)
    const e = smooth(0, 50, x) * smooth(XC.len + 40, XC.len - 20, x);
    return e * (6 * Math.sin(x / 55) + 2.5 * Math.sin(x / 22 + 1.3) + 0.8 * Math.sin(x / 10 + 0.4));
  },
  slope(x) { return (XC.h(x + 0.5) - XC.h(x - 0.5)); },
  // AI 속도 모델: 오르막에서 느리고 내리막에서 빠름
  aiSpeed(base, x) { return clamp(base * (1 - 1.7 * XC.slope(x)), base * 0.45, base * 1.8); },
};

EVENTS.push({
  id: 'xc', name: '크로스컨트리 스프린트', icon: '⛷️', lower: true,
  desc: '오르막과 내리막이 이어지는 600m 설원 레이스!<br>오르막은 리듬으로 힘차게, 내리막은 웅크려서 체력을 아껴요.',
  controls: [['<span class="kbd">SPACE</span>', '리듬에 맞춰 누르면 앞으로 쭉!'], ['<span class="kbd">↓</span> 누르고 있기', '내리막에서 웅크리기 (빨라지고 체력 회복)'], ['', '체력이 바닥나면 힘이 약해져요']],
  pad: ['A', 'D'],
  fmt: v => v.toFixed(2) + '초',
  sim: s => 72 + (1 - s) * 10 + rand(0, 1.5),
  create(ctx) { return new CrossCountry(ctx, this); },
});

class CrossCountry {
  constructor(ctx, ev) {
    this.ctx = ctx; this.ev = ev; this.cd = new Countdown(); this.st = new Stride(0.62);
    this.x = 0; this.v = 0; this.t = 0; this.ph = 0; this.sta = 100; this.lastPush = 9; this.tuck = false;
    this.done = false; this.finT = 0; this.result = null; this.camY = 0;
    this.ghosts = ctx.opponents.slice(0, 3).map((o, i) => {
      const target = ev.sim(o.str);
      return { o, x: 0, v: 0, target, base: XC.len / target, ph: rand(0, 6), done: false, time: 0, lane: i };
    });
    // 목표 시간에 맞게 기본 속도 보정 (미리 시뮬레이션)
    for (const gh of this.ghosts) {
      for (let it = 0; it < 6; it++) {
        let x = 0, t = 0; while (x < XC.len) { x += XC.aiSpeed(gh.base, x) * 0.05; t += 0.05; }
        gh.base *= t / gh.target;
      }
    }
  }
  update(dt) {
    this.cd.update(dt);
    if (!this.cd.go) return;
    this.t += dt;
    const sl = XC.slope(this.x);
    if (!this.done) {
      this.tuck = Input.is('D');
      const r = this.tuck ? 0 : this.st.update(dt, Input.tap('A'));
      if (this.tuck) this.st.t = 0.0;
      this.lastPush += dt;
      if (r) {
        const tired = this.sta < 20 ? 0.45 : 1;
        const downhill = sl < -0.06 ? 0.35 : 1;
        this.v += [0, 0.5, 1.35, 1.8][r] * tired * downhill;
        this.sta -= r === 3 ? 4.2 : 3.6; this.lastPush = 0;
      }
      this.sta += (this.tuck ? 13 : this.lastPush > 0.9 ? 8 : 3.6) * dt;
      this.sta = clamp(this.sta, 0, 100);
      const c = this.tuck ? 0.011 : 0.03;
      this.v += (-9.8 * sl * 0.85 - c * this.v * this.v - 0.15) * dt;
      if (this.tuck && sl > 0.03) this.v -= 1.2 * dt;  // 오르막에서 웅크리면 손해
      this.v = Math.max(0, this.v);
    } else this.v = Math.max(0, this.v - 3 * dt);
    this.x += this.v * dt; this.ph += this.v * dt * 0.42;
    if (!this.done && this.x >= XC.len) { this.done = true; this.finT = this.t - (this.x - XC.len) / Math.max(1, this.v); Sfx.cheer(); }
    for (const gh of this.ghosts) {
      const tv = gh.done ? 1 : XC.aiSpeed(gh.base, gh.x);
      gh.v += clamp(tv - gh.v, -4, 3) * dt;
      gh.x += gh.v * dt; gh.ph += gh.v * dt * 0.42;
      if (!gh.done && gh.x >= XC.len) { gh.done = true; gh.time = gh.target; }
    }
    if (this.done && !this.result && this.ghosts.every(gh => gh.done)) {
      this.result = [{ player: true, value: this.finT }, ...this.ghosts.map(gh => ({ opp: gh.o, value: gh.time }))];
    }
  }
  pose(ph, x, tuck, v) {
    const sl = XC.slope(x);
    if (tuck) return { torso: 1.15, head: -0.8, thF: 1.3, shF: -0.6, thB: 1.2, shB: -0.7, arF: 1.0, faF: 1.6, arB: 0.9, faB: 1.5, poleF: -1.35, poleB: -1.4 };
    const a = Math.sin(ph), b = -a, k = clamp(v / 6, 0.2, 1);
    return {
      torso: 0.45 + sl * 0.8, head: -0.2,
      thF: 0.05 + 0.55 * a * k, shF: -0.25 + 0.2 * a * k, thB: 0.05 + 0.55 * b * k, shB: -0.25 + 0.2 * b * k,
      arF: 0.2 + 1.0 * b * k, faF: 0.5 + 0.9 * b * k, arB: 0.2 + 1.0 * a * k, faB: 0.5 + 0.9 * a * k,
      poleF: -0.35 + 0.3 * b, poleB: -0.35 + 0.3 * a,
    };
  }
  draw(g, dt) {
    const PPM = 30, sx = 420;
    const camX = this.x * PPM - sx;
    this.camY = lerp(this.camY, XC.h(this.x), 0.08);
    const base = 520;
    const Y = h => base - (h - this.camY) * PPM * 0.75;
    Art.sky(g, '#123063', '#5d93cf', '#e2f0fc');
    Art.sun(g, 300, 140, 260);
    Art.mountains(g, camX * 0.05, 360 + this.camY * 2, 230, 3.7, '#7896bf');
    Art.mountains(g, camX * 0.12, 420 + this.camY * 4, 170, 8.1, '#557aa6');
    Art.forest(g, camX * 0.3, 450 + this.camY * 8, 0.9, '#2a5a50', 30, 11);
    Art.forest(g, camX * 0.55, 480 + this.camY * 12, 1.2, '#1f4a42', 44, 21);
    // 지형
    g.beginPath(); g.moveTo(0, H);
    for (let px = -10; px <= W + 10; px += 6) { const wx = (px + camX) / PPM; g.lineTo(px, Y(XC.h(wx))); }
    g.lineTo(W + 10, H); g.closePath();
    const tg = g.createLinearGradient(0, 380, 0, H); tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#bcd5ee');
    g.fillStyle = tg; g.fill();
    // 클래식 주로 홈 2줄
    for (const off of [10, 16]) {
      g.strokeStyle = 'rgba(120,160,210,0.55)'; g.lineWidth = 2; g.beginPath();
      for (let px = -10; px <= W + 10; px += 6) { const wx = (px + camX) / PPM; const y = Y(XC.h(wx)) + off; px > -10 ? g.lineTo(px, y) : g.moveTo(px, y); }
      g.stroke();
    }
    // 거리 표지 + 결승선
    for (let m = 100; m <= XC.len; m += 100) {
      const px = m * PPM - camX; if (px < -200 || px > W + 200) continue;
      const y = Y(XC.h(m));
      if (m === XC.len) {
        g.fillStyle = '#cd2e3a'; g.fillRect(px - 120, y - 190, 10, 190); g.fillRect(px + 110, y - 190, 10, 190);
        Art.panel(g, px - 130, y - 225, 260, 46, 10); Art.text(g, 'FINISH', px, y - 202, 28, '#fff', 'center', 900);
      } else {
        g.fillStyle = '#123c8c'; g.fillRect(px - 2, y - 70, 4, 70);
        Art.panel(g, px - 40, y - 100, 80, 32, 8); Art.text(g, m + 'm', px, y - 84, 17, '#fff', 'center', 800);
      }
    }
    // 앞쪽 나무 (전경)
    for (let i = Math.floor(camX / 260) - 1; i < camX / 260 + 7; i++) {
      if (hash(i * 3.1) < 0.45) continue;
      const wx = i * 260 + hash(i) * 120, px = wx - camX * 1.0, gx = (px + camX) / PPM;
      Art.pine(g, px, Y(XC.h(gx)) + 70, 2.2, '#173d36');
    }
    // 고스트 선수들
    for (const gh of this.ghosts) {
      const px = gh.x * PPM - camX; if (px < -80 || px > W + 80) continue;
      const y = Y(XC.h(gh.x)), ang = Math.atan(XC.slope(gh.x) * 0.75);
      g.save(); g.globalAlpha = 0.8; g.translate(px, y + 12); g.rotate(-ang);
      Art.athlete(g, 0, 0, 1.05, this.pose(gh.ph, gh.x, XC.slope(gh.x) < -0.08, gh.v), gh.o.nat, { ground: true, ski: true, poles: true, skiLen: 54, skiCol: '#444' });
      g.restore(); Art.flag(g, gh.o.code, px, y - 72, 22);
    }
    // 나
    { const y = Y(XC.h(this.x)), ang = Math.atan(XC.slope(this.x) * 0.75);
      g.save(); g.translate(sx, y + 13); g.rotate(-ang);
      Art.athlete(g, 0, 0, 1.25, this.pose(this.ph, this.x, this.tuck, this.v), NATIONS.KOR, { ground: true, ski: true, poles: true, skiLen: 58, skiCol: '#cd2e3a' });
      g.restore(); if (this.t < 3) Art.marker(g, sx, y - 175);
      this.meY = y; }
    Art.snow(g, dt, this.v * 3);
    Art.vignette(g);
    // HUD
    Art.stat(g, 24, 20, '기록', (this.done ? this.finT : this.t).toFixed(2) + '초');
    Art.stat(g, 206, 20, '남은 거리', Math.max(0, Math.ceil(XC.len - this.x)) + 'm');
    Art.stat(g, 388, 20, '속도', Math.round(this.v * 3.6) + ' km/h');
    // 체력 바
    Art.panel(g, W - 300, 20, 276, 66, 14);
    Art.text(g, '체력', W - 284, 40, 15, '#9fc0e6');
    Art.round(g, W - 284, 54, 244, 18, 9); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fill();
    const sc = this.sta > 50 ? '#26d07c' : this.sta > 20 ? '#ffd34d' : '#ff5a6a';
    Art.round(g, W - 284, 54, Math.max(18, 244 * this.sta / 100), 18, 9); g.fillStyle = sc; g.fill();
    // 순위
    const ahead = this.ghosts.filter(gh => gh.done ? (!this.done || gh.time < this.finT) : gh.x > this.x).length;
    Art.stat(g, W - 300, 96, '현재 순위', (ahead + 1) + '위 / 4', 276);
    const sl = XC.slope(this.x);
    if (!this.done) {
      const gy = this.meY - 140;
      if (this.tuck) Art.tag(g, '웅크리는 중 · 체력 회복', sx, gy + 8, 20, '#bfe8ff', 'center', 900, true);
      else this.st.drawNear(g, sx, gy);
      // 작은 체력 막대 (게이지 바로 아래)
      Art.round(g, sx - 60, gy + 26, 120, 7, 3.5); g.fillStyle = 'rgba(8,18,40,0.5)'; g.fill();
      Art.round(g, sx - 60, gy + 26, Math.max(7, 120 * this.sta / 100), 7, 3.5); g.fillStyle = this.sta > 50 ? '#26d07c' : this.sta > 20 ? '#ffd34d' : '#ff5a6a'; g.fill();
      if (sl < -0.08 && !this.tuck) Art.tag(g, '내리막! ↓ 웅크리기', sx + 150, gy + 60, 24, '#ffd34d', 'left', 900, true);
      else if (sl > 0.08 && this.tuck) Art.tag(g, '오르막! ↓ 떼고 SPACE', sx + 150, gy + 60, 24, '#ff8b8b', 'left', 900, true);
      if (this.sta < 20) Art.tag(g, '헉헉… 체력 부족!', sx + 150, gy + 92, 22, '#ff8b8b', 'left', 900, true);
    } else Art.text(g, '결승! ' + this.finT.toFixed(2) + '초', W / 2, 180, 60, '#fff', 'center', 900, true);
    this.cd.draw(g);
  }
}
