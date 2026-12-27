// 패드·휴대폰 조종기: 왼쪽 아래에 늘 보이는 조이스틱. 오른쪽 버튼(data-p 1~4)의 자리는 pad.css
// 손가락으로 쓰는 기기이거나 화면을 한 번이라도 손가락으로 만지면 나타난다
const on = () => document.body.classList.add('pad'), touchy = (e) => e.pointerType !== 'mouse';
// hud: 조이스틱을 넣을 곳, busy(): 참이면 그 손가락은 조이스틱으로 쓰지 않는다. { dx, dy }는 -1~1 (오른쪽, 아래가 +)
export function joystick(hud, busy = () => false) {
  const zone = document.createElement('div'), base = document.createElement('div'), knob = document.createElement('i'); zone.id = 'joyZone'; base.id = 'joy'; base.append(knob); zone.append(base); hud.prepend(zone);
  const s = { dx: 0, dy: 0, reset() { id = -1; s.dx = s.dy = 0; base.style.translate = knob.style.translate = ''; base.classList.remove('on'); } }; let id = -1, x0 = 0, y0 = 0, R = 50;
  const move = (e) => {
    const x = e.clientX - x0, y = e.clientY - y0, d = Math.hypot(x, y), k = Math.min(1, R / (d || 1)); knob.style.translate = `${x * k}px ${y * k}px`;
    const f = Math.min(1, d / R); s.dx = f < 0.15 ? 0 : (x / d) * f; s.dy = f < 0.15 ? 0 : (y / d) * f;
  };
  zone.onpointerdown = (e) => {
    if (!touchy(e)) return; e.preventDefault(); if (busy() || id >= 0) return; id = e.pointerId; zone.setPointerCapture(id);
    const b = base.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2; R = b.width * 0.36; x0 = cx; y0 = cy; base.classList.add('on');
    if (Math.hypot(e.clientX - cx, e.clientY - cy) > b.width * 0.6) { x0 = e.clientX; y0 = e.clientY; base.style.translate = `${x0 - cx}px ${y0 - cy}px`; } // 멀리 짚으면 조이스틱이 손가락으로 온다
    move(e);
  };
  zone.onpointermove = (e) => { if (e.pointerId === id) move(e); };
  zone.onpointerup = zone.onpointercancel = zone.onlostpointercapture = (e) => { if (e.pointerId === id) s.reset(); };
  addEventListener('blur', s.reset); hud.addEventListener('contextmenu', (e) => e.preventDefault());
  if (matchMedia('(pointer: coarse)').matches) on(); addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') on(); }, true);
  // 조이스틱을 잡은 채 다른 손가락으로 누르면 브라우저가 click을 만들지 않는다. 대신 눌러 준다
  hud.addEventListener('pointerup', (e) => { const b = e.target.closest?.('button'); if (!b || e.isPrimary || !touchy(e)) return; const r = b.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) b.click(); });
  return s;
}
