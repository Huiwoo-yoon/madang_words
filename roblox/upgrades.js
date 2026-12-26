// 업그레이드 20가지. 상점 물건과 따로이고 단계 제한이 없다. 살 때마다 값이 rate배가 된다.
// at(단계) = 게임이 쓰는 값, show(값) = 화면에 보여 줄 말. 여기 숫자만 고치면 모든 게임에 반영된다.
const soft = (L, max) => (max * L) / (L + 10); // 끝없이 오르지만 max는 넘지 않는다 (너무 세지면 놀이가 망가지는 것)
const pc = (v) => `+${+((v - 1) * 100).toFixed(2)}%`, x = (v) => `${+v.toFixed(2)}배`, sec = (v) => `+${+v.toFixed(1)}초`;
const more = (step) => (L) => 1 + step * L, plus = (step) => (L) => step * L, upTo = (max) => (L) => 1 + soft(L, max);
export const UPS = [
  { id: 'fart', game: '🍩 뿡뿡 튜브', icon: '💨', name: '방귀 힘', desc: '튜브를 더 세게 밀어요 (+50%까지)', price: 500, rate: 1.4, at: upTo(0.5), show: pc },
  { id: 'tank', icon: '🎈', name: '큰 가스통', desc: '방귀를 더 오래 뀌어요', price: 400, rate: 1.4, at: more(0.1), show: x },
  { id: 'fill', icon: '🔋', name: '가스 빨리 채우기', desc: '쉴 때 가스가 더 빨리 차요', price: 400, rate: 1.4, at: more(0.1), show: x },
  { id: 'potato', icon: '🍠', name: '왕고구마', desc: '고구마 파워가 더 오래가요', price: 500, rate: 1.4, at: plus(0.5), show: sec },
  { id: 'shield', icon: '🛡️', name: '반짝 보호막', desc: '다친 뒤에 안 다치는 시간이 길어져요', price: 600, rate: 1.4, at: plus(0.2), show: sec },
  { id: 'prize', icon: '🏁', name: '스테이지 상금', desc: '스테이지와 결승 상금이 늘어요', price: 800, rate: 1.5, at: more(0.2), show: pc },
  { id: 'coin', game: '💰 돈', icon: '🪙', name: '코인 값', desc: '길과 미로에서 먹는 코인이 비싸져요', price: 300, rate: 1.4, at: plus(5), show: (v) => `+${v}` },
  { id: 'sleep', icon: '🌙', name: '밤샘 알바', desc: '게임을 꺼 둬도 알바가 더 오래 일해요', price: 1000, rate: 1.5, at: plus(0.5), show: (v) => `+${v}시간` },
  { id: 'bite', game: '🎣 낚시터', icon: '🪱', name: '맛있는 미끼', desc: '생선이 더 빨리 물어요 (2배까지)', price: 400, rate: 1.4, at: upTo(1), show: x },
  { id: 'fist', icon: '👊', name: '돌주먹', desc: '생선을 더 세게 때려요 (2배까지)', price: 500, rate: 1.4, at: upTo(1), show: x },
  { id: 'calm', icon: '⏳', name: '느긋한 생선', desc: '생선이 더 늦게 도망가요', price: 300, rate: 1.4, at: plus(0.5), show: sec },
  { id: 'twin', icon: '🐠', name: '생선 떼', desc: '한 번에 생선이 더 잡혀요', price: 800, rate: 1.5, at: plus(0.1), show: (v) => `+${+v.toFixed(1)}마리` },
  { id: 'market', icon: '🐟', name: '생선 값', desc: '생선을 더 비싸게 팔아요', price: 600, rate: 1.5, at: more(0.2), show: pc },
  { id: 'tough', game: '⚔️ 바다 싸움터와 라이벌', icon: '💪', name: '튼튼한 몸', desc: '맞아도 덜 아파요 (절반까지)', price: 800, rate: 1.4, at: (L) => 1 - soft(L, 0.5), show: (v) => `-${+((1 - v) * 100).toFixed(2)}%` },
  { id: 'bounty', icon: '🥊', name: '싸움 상금', desc: '쓰러뜨리거나 이기면 돈을 더 받아요', price: 800, rate: 1.5, at: more(0.2), show: pc },
  { id: 'swim', icon: '🏊', name: '빠른 물장구', desc: '바다 싸움터에서 더 빨라요 (+40%까지)', price: 600, rate: 1.4, at: upTo(0.4), show: pc },
  { id: 'lunch', icon: '🍢', name: '큰 도시락', desc: '바다에서 태어날 때 어묵을 더 받아요', price: 500, rate: 1.4, at: plus(1), show: (v) => `+${v}개` },
  { id: 'shoes', game: '🪞 거울 미로', icon: '👟', name: '빠른 신발', desc: '미로에서 더 빨리 걸어요 (+50%까지)', price: 600, rate: 1.4, at: upTo(0.5), show: pc },
  { id: 'gadget', icon: '🔦', name: '오래가는 도구', desc: '거울 안경과 지도가 더 오래가요', price: 500, rate: 1.4, at: plus(1), show: sec },
  { id: 'escape', icon: '🚪', name: '탈출 상금', desc: '미로를 탈출하면 돈을 더 받아요', price: 1000, rate: 1.5, at: more(0.1), show: pc },
];
const TUBE = ['fart', 'tank', 'fill', 'potato', 'shield'];
const whole = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
export const cleanUps = (o) => Object.fromEntries(UPS.map((u) => [u.id, whole(o?.[u.id])]));
export const powers = (o) => { const L = cleanUps(o); return Object.fromEntries(UPS.map((u) => [u.id, u.at(L[u.id])])); };
export const upCost = (u, level) => Math.round(u.price * u.rate ** level);
// 온라인에서는 튜브 업그레이드마다 둘 중 높은 쪽을 함께 쓴다
export const betterUps = (a, b) => { const A = cleanUps(a), B = cleanUps(b); return Object.fromEntries(TUBE.map((k) => [k, Math.max(A[k], B[k])])); };

const STEPS = [1, 100]; // 한 번에 올리는 단계
// 화면. class="upBtn" 단추로 열고, 게임마다 같은 것을 쓴다. onClose: 닫을 때 메뉴를 새로 그릴 일
export function initUps(wallet, sfx, won, onClose = () => {}) {
  const $ = (id) => document.getElementById(id), el = document.createElement('div'); el.id = 'ups'; el.hidden = true;
  el.innerHTML = '<section class="card"><header><h1>업그레이드</h1><span class="cash"></span></header><p class="msg" role="status"></p><div class="list"></div><button class="go">돌아가기</button></section>';
  document.body.append(el); const q = (s) => el.querySelector(s);
  const rows = UPS.map((u) => {
    if (u.game) { const h = document.createElement('h2'); h.textContent = u.game; q('.list').append(h); }
    const d = document.createElement('div'); d.className = 'item'; d.innerHTML = `<span class="ic">${u.icon}</span><div><b>${u.name} <em></em></b><small>${u.desc}</small><small class="now"></small></div><span class="buys">${STEPS.map(() => '<button></button>').join('')}</span>`;
    d.querySelectorAll('button').forEach((b, i) => (b.onclick = () => { const ok = wallet.buyUp(u, STEPS[i]); (ok ? sfx.coin : sfx.no || sfx.bounce)(); q('.msg').textContent = ok ? '' : '돈이 모자라요!'; show(); }));
    q('.list').append(d); return d;
  });
  function show() {
    const d = wallet.read(), L = wallet.ups(); q('.cash').textContent = `💰 ${won(d.coins)}`;
    rows.forEach((e, i) => {
      const u = UPS[i], n = L[u.id]; e.querySelector('em').textContent = `Lv.${won(n)}`;
      e.querySelector('.now').textContent = `${n ? u.show(u.at(n)) : '지금은 없음'} → ${u.show(u.at(n + 1))}`;
      e.querySelectorAll('button').forEach((b, k) => { const s = STEPS[k], price = wallet.upPrice(u, s); b.innerHTML = `<small>+${s}레벨</small>💰 ${won(price)}`; b.setAttribute('aria-label', `${u.name} ${s}레벨 올리기, ${won(price)}원`); b.classList.toggle('poor', price > d.coins); });
    });
  }
  for (const b of document.querySelectorAll('.upBtn')) b.onclick = () => { $('menu').hidden = true; el.hidden = false; el.scrollTop = 0; q('.msg').textContent = ''; show(); };
  q('.go').onclick = () => { el.hidden = true; $('menu').hidden = false; onClose(); };
  setInterval(() => { if (!el.hidden) show(); }, 1000);
}
