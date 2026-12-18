// ===== 그림 도구: 하늘, 산, 나무, 관중, 눈, 선수 =====
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const Art = {
  text(g, s, x, y, size, col = '#fff', align = 'left', weight = 700, shadow = false) {
    g.font = `${weight} ${size}px "Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif`;
    g.textAlign = align; g.textBaseline = 'middle';
    if (shadow) { g.save(); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = size * 0.25; g.shadowOffsetY = size * 0.06; }
    g.fillStyle = col; g.fillText(s, x, y);
    if (shadow) g.restore();
  },
  // 어두운 말풍선 위 글자: 눈·얼음처럼 밝은 배경 위에서도 잘 보이게
  tag(g, s, x, y, size, col = '#fff', align = 'center') {
    g.font = `900 ${size}px "Pretendard","Apple SD Gothic Neo","Noto Sans KR",sans-serif`;
    const w = g.measureText(s).width + size * 0.9, h = size * 1.45;
    const x0 = align === 'left' ? x - size * 0.45 : align === 'right' ? x - w + size * 0.45 : x - w / 2;
    this.round(g, x0, y - h / 2, w, h, h / 2); g.fillStyle = 'rgba(8,18,40,0.68)'; g.fill();
    this.text(g, s, x, y + 1, size, col, align, 900);
  },
  round(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  },
  panel(g, x, y, w, h, r = 14) {
    g.save(); this.round(g, x, y, w, h, r);
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(18,36,70,0.72)'); gr.addColorStop(1, 'rgba(6,14,32,0.78)');
    g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(170,215,255,0.28)'; g.lineWidth = 1.5; g.stroke(); g.restore();
  },
  // HUD 한 칸: 작은 제목 + 큰 값
  stat(g, x, y, label, value, w = 170) {
    this.panel(g, x, y, w, 66, 14);
    this.text(g, label, x + 16, y + 19, 15, '#9fc0e6', 'left', 700);
    this.text(g, value, x + 16, y + 45, 27, '#fff', 'left', 800);
  },
  shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const f = v => clamp(Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt), 0, 255);
    return `rgb(${f(r)},${f(gg)},${f(b)})`;
  },

  // ---------- 배경 ----------
  sky(g, c1 = '#0e2a5c', c2 = '#4c86c9', c3 = '#cfe6fb') {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, c3);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  },
  sun(g, x, y, r = 260) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,252,235,0.95)'); gr.addColorStop(0.08, 'rgba(255,245,220,0.6)'); gr.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  },
  peak(wx, seed) {
    return 0.62 * (1 - Math.abs(Math.sin(wx * 0.0016 + seed))) ** 1.4
         + 0.38 * (1 - Math.abs(Math.sin(wx * 0.0043 + seed * 1.7))) ** 1.2;
  },
  // off: 가로 스크롤 값, base: 산 밑 y, amp: 높이
  mountains(g, off, base, amp, seed, col, snow = true) {
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, base - amp * this.peak(x + off, seed));
    g.lineTo(W, H); g.closePath();
    const gr = g.createLinearGradient(0, base - amp, 0, base); gr.addColorStop(0, this.shade(col, 0.15)); gr.addColorStop(1, col);
    g.fillStyle = gr; g.fill();
    if (snow) {
      g.save(); g.clip();
      const sg = g.createLinearGradient(0, base - amp, 0, base - amp * 0.35);
      sg.addColorStop(0, 'rgba(255,255,255,0.95)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg; g.fillRect(0, base - amp, W, amp);
      g.restore();
    }
  },
  pine(g, x, y, s, col = '#1d4a3c', snow = true) {
    g.fillStyle = '#3b2a1e'; g.fillRect(x - 3 * s, y - 10 * s, 6 * s, 10 * s);
    for (let i = 0; i < 3; i++) {
      const w = (22 - i * 5) * s, ty = y - (10 + i * 16) * s, th = 26 * s;
      g.beginPath(); g.moveTo(x - w, ty); g.lineTo(x, ty - th); g.lineTo(x + w, ty); g.closePath();
      g.fillStyle = col; g.fill();
      if (snow) {
        g.beginPath(); g.moveTo(x - w * 0.45, ty - th * 0.55); g.lineTo(x, ty - th); g.lineTo(x + w * 0.45, ty - th * 0.55);
        g.quadraticCurveTo(x, ty - th * 0.4, x - w * 0.45, ty - th * 0.55); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
      }
    }
  },
  // 나무 줄 (패럴랙스). gap: 나무 간격(px)
  forest(g, off, y, s, col, gap = 46, seedOff = 0) {
    const i0 = Math.floor(off / gap) - 1;
    for (let i = i0; i < i0 + W / gap + 3; i++) {
      const h = hash(i + seedOff);
      const x = i * gap - off + h * gap * 0.6;
      this.pine(g, x, y + h * 10 * s, s * (0.75 + h * 0.5), col);
    }
  },
  // 관중석: 알록달록한 점 + 깃발
  crowd(g, off, y, h, rows = 7) {
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#1b2b48'); gr.addColorStop(1, '#2c4268');
    g.fillStyle = gr; g.fillRect(0, y, W, h);
    const cols = ['#ff5a6a', '#ffd34d', '#5ab0ff', '#ffffff', '#7dff9b', '#ff9a3c', '#c58cff', '#cd2e3a', '#0047a0'];
    const cw = 14, rh = h / rows;
    const i0 = Math.floor(off / cw) - 1;
    for (let r = 0; r < rows; r++) {
      for (let i = i0; i < i0 + W / cw + 3; i++) {
        const hv = hash(i * 7.3 + r * 91.1);
        if (hv < 0.12) continue;
        const x = i * cw - off + (r % 2) * 7, yy = y + r * rh + rh * 0.55;
        g.fillStyle = cols[Math.floor(hv * 97) % cols.length];
        g.beginPath(); g.arc(x, yy, cw * 0.32, 0, 7); g.fill();
        g.fillStyle = '#f1c9a5'; g.beginPath(); g.arc(x, yy - rh * 0.42, cw * 0.2, 0, 7); g.fill();
        if (hv > 0.985) { // 태극기 흔드는 관중
          const fx = x + 3, fy = yy - rh * 1.3;
          g.fillStyle = '#fff'; g.fillRect(fx, fy, 18, 12);
          g.fillStyle = '#cd2e3a'; g.beginPath(); g.arc(fx + 9, fy + 6, 3.5, Math.PI, 0); g.fill();
          g.fillStyle = '#0047a0'; g.beginPath(); g.arc(fx + 9, fy + 6, 3.5, 0, Math.PI); g.fill();
          g.strokeStyle = '#555'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy + 22); g.stroke();
        }
      }
    }
  },

  // ---------- 눈 내리기 ----------
  flakes: Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: rand(0.8, 3.2), v: rand(25, 70), p: rand(0, 6) })),
  snow(g, dt, wind = 0) {
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const f of this.flakes) {
      f.y += f.v * dt * (f.r / 2); f.p += dt; f.x += (Math.sin(f.p) * 12 - wind * f.r) * dt;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      if (f.x < -10) f.x += W + 20; if (f.x > W + 10) f.x -= W + 20;
      g.globalAlpha = 0.35 + f.r * 0.18; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  },
  vignette(g) {
    const gr = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,10,30,0.45)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  },
  // 화살표 + YOU 표시
  marker(g, x, y, label = 'YOU', col = '#ffd34d') {
    const b = Math.sin(performance.now() / 180) * 4;
    g.fillStyle = col; g.beginPath(); g.moveTo(x - 9, y - 16 + b); g.lineTo(x + 9, y - 16 + b); g.lineTo(x, y - 4 + b); g.closePath(); g.fill();
    this.text(g, label, x, y - 30 + b, 17, col, 'center', 900, true);
  },
  flag(g, code, x, y, size = 26) { this.text(g, NATIONS[code].flag, x, y, size, '#fff', 'center', 400); },

  // ---------- 선수 (옆모습 관절 인형) ----------
  // 각도는 "아래 방향" 기준 라디안, +면 앞(오른쪽)으로. p: torso, thF/shF/thB/shB(허벅지/정강이), arF/faF/arB/faB(팔/아래팔)
  // opt.ground=true 이면 y는 땅 높이(발이 닿는 곳), 아니면 y는 엉덩이 위치.
  athlete(g, x, y, s, p, nat, opt = {}) {
    const L = 27 * s, lw = 9.5 * s;
    const pt = (o, a, l) => [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l];
    let hip = [0, 0];
    const kB = pt(hip, p.thB, L), fB = pt(kB, p.shB, L), kF = pt(hip, p.thF, L), fF = pt(kF, p.shF, L);
    const oy = opt.ground ? y - Math.max(fB[1], fF[1]) - 3 * s : y;
    g.save(); g.translate(x, oy);
    const sh = [Math.sin(p.torso) * L * 1.15, -Math.cos(p.torso) * L * 1.15];
    const eB = pt(sh, p.arB, L * 0.78), hB = pt(eB, p.faB, L * 0.72), eF = pt(sh, p.arF, L * 0.78), hF = pt(eF, p.faF, L * 0.72);
    const hd = [sh[0] + Math.sin(p.torso + (p.head || 0)) * L * 0.48, sh[1] - Math.cos(p.torso + (p.head || 0)) * L * 0.48];
    g.lineCap = 'round'; g.lineJoin = 'round';
    const poly = (pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); };
    const dark = this.shade(nat.suit, -0.35), main = nat.suit;
    const foot = (f, back) => {
      const c = back ? '#2a2f3a' : '#3a4150';
      if (opt.blade) { poly([[f[0] - 9 * s, f[1] + 2 * s], [f[0] + 13 * s, f[1] + 2 * s]], '#cfd8e6', 2.6 * s); poly([[f[0] - 6 * s, f[1]], [f[0] + 7 * s, f[1]]], c, 5 * s); }
      else if (opt.ski) {
        const a = opt.skiAng || 0, len = (opt.skiLen || 46) * s, ca = Math.cos(a), sa = Math.sin(a);
        const off = back ? -3 * s : 0;
        g.strokeStyle = back ? this.shade(opt.skiCol || '#e33', -0.3) : (opt.skiCol || '#e33'); g.lineWidth = 3.6 * s;
        g.beginPath(); g.moveTo(f[0] - ca * len * 0.42, f[1] + off - sa * len * 0.42 + 3 * s); g.lineTo(f[0] + ca * len * 0.58, f[1] + off + sa * len * 0.58 + 3 * s); g.stroke();
        poly([[f[0] - 4 * s, f[1]], [f[0] + 5 * s, f[1]]], c, 6 * s);
      } else poly([[f[0] - 4 * s, f[1]], [f[0] + 6 * s, f[1]]], c, 6 * s);
    };
    const pole = (h, back) => {
      if (!opt.poles) return;
      const a = (back ? p.poleB : p.poleF) ?? -0.4;
      poly([[h[0], h[1] - 4 * s], [h[0] + Math.sin(a) * L * 2.1, h[1] + Math.cos(a) * L * 2.1]], back ? '#777' : '#ddd', 2.2 * s);
    };
    // 뒤쪽 팔다리
    poly([hip, kB, fB], dark, lw); foot(fB, true);
    pole(hB, true); poly([sh, eB, hB], dark, lw * 0.8);
    // 몸통
    poly([hip, sh], main, lw * 1.55);
    g.save(); g.globalAlpha = 0.9; poly([[hip[0] * 0.6 + sh[0] * 0.4, hip[1] * 0.6 + sh[1] * 0.4], sh], nat.trim, lw * 0.55); g.restore();
    if (opt.bib) { // 등번호 조끼
      const m = [(hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2];
      g.fillStyle = '#fff'; g.beginPath(); g.arc(m[0], m[1], 6 * s, 0, 7); g.fill();
    }
    // 머리 + 헬멧 + 고글
    g.fillStyle = '#f1c9a5'; g.beginPath(); g.arc(hd[0], hd[1], 8.5 * s, 0, 7); g.fill();
    const ha = p.torso + (p.head || 0);
    g.fillStyle = nat.helm; g.beginPath(); g.arc(hd[0], hd[1], 9.6 * s, -Math.PI / 2 + ha - 1.75, -Math.PI / 2 + ha + 1.35); g.closePath(); g.fill();
    g.fillStyle = 'rgba(20,25,40,0.9)';
    const gx = hd[0] + Math.sin(ha + 1.35) * 6 * s, gy = hd[1] - Math.cos(ha + 1.35) * 6 * s;
    g.beginPath(); g.ellipse(gx, gy, 3.6 * s, 2.6 * s, ha, 0, 7); g.fill();
    // 앞쪽 팔다리
    poly([hip, kF, fF], main, lw); foot(fF, false);
    poly([sh, eF, hF], this.shade(main, 0.08), lw * 0.8); pole(hF, false);
    g.fillStyle = nat.trim; g.beginPath(); g.arc(hF[0], hF[1], 3.6 * s, 0, 7); g.fill();
    g.restore();
  },
  // 자주 쓰는 자세
  poseSkate(ph, lean = 1.15) {
    const a = Math.sin(ph), b = -a;
    return {
      torso: lean, head: -0.55,
      thF: 0.2 + 0.62 * a, shF: -0.45 + 0.28 * a,
      thB: 0.2 + 0.62 * b, shB: -0.45 + 0.28 * b,
      arF: 0.1 + 1.1 * b, faF: 0.4 + 1.1 * b, arB: 0.1 + 1.1 * a, faB: 0.4 + 1.1 * a,
    };
  },
  poseStand() { return { torso: 0.05, head: 0, thF: 0.05, shF: 0, thB: -0.05, shB: 0, arF: 0.15, faF: 0.2, arB: -0.1, faB: -0.05 }; },
};
