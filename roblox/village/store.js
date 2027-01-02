// 마을 상점: 집 바깥 색과 미니룸 물건. 모두 우리 마당의 미니룸(room)에 저장되고, 물건을 놓는 것은 미니룸 꾸미기에서 한다
import { ROOFS, OUTS } from './paint.js?v=077846d4';

const css = (n) => '#' + n.toString(16).padStart(6, '0'), picture = (c) => { const q = document.createElement('canvas'); q.width = 48; q.height = 48; q.getContext('2d').drawImage(c, 0, 0, 48, 48, 0, 0, 48, 48); return `<img alt="" src="${q.toDataURL()}">`; };
const TABS = [
  { key: 'roof', name: '🏠 지붕 색', list: ROOFS, pic: (k) => `<i style="background:${css(ROOFS[k][1])}"></i>`, price: (v) => v[2], label: (v) => v[0], now: (R) => R.house?.roof || 'red', put: (R, k) => { R.house = { ...R.house, roof: k }; } },
  { key: 'out', name: '🎨 벽 색', list: OUTS, pic: (k) => `<i style="background:${css(OUTS[k][1])}"></i>`, price: (v) => v[2], label: (v) => v[0], now: (R) => R.house?.out || 'cream', put: (R, k) => { R.house = { ...R.house, out: k }; } },
  { key: 'item', name: '🛋️ 가구·소품', list: ITEMS, pic: (k) => `<img alt="" src="${Iso.thumb(ITEMS, k)}">`, price: (v) => v[2], label: (v) => v[1] },
  { key: 'wall', name: '🖼️ 거실 벽지', list: WALLS, pic: (k) => picture(Iso.wallTex(k)), price: (v) => v[1], label: (v) => v[0], now: (R) => R.wall, put: (R, k) => { R.wall = k; } },
  { key: 'floor', name: '🟫 거실 바닥', list: FLOORS, pic: (k) => picture(Iso.floorTex(k)), price: (v) => v[1], label: (v) => v[0], now: (R) => R.floor, put: (R, k) => { R.floor = k; } },
];
// getClub: 지금 모임, onRoom(room): 방이 바뀌었을 때, onClose
export function initStore(getClub, onRoom, onClose) {
  const el = document.createElement('div'); el.id = 'store'; el.hidden = true; el.innerHTML = '<section class="card"><header><b>🛍️ 마을 상점</b><span></span></header><nav></nav><div class="goods"></div><p role="status"></p><div class="row"><button class="buy"></button><button class="done">다 봤어요</button></div></section>'; document.body.append(el);
  const q = (s) => el.querySelector(s), note = (s) => { q('p').textContent = s; }; let tab = TABS[0], pick = null, R = null, busy = false;
  const own = (k) => tab.key !== 'item' && (!tab.price(tab.list[k]) || !!R.owned[`${tab.key}:${k}`]);
  // 방은 살 때마다 새로 읽어서 그 칸만 고친다
  async function read() { const c = getClub(); if (!c?.g) return null; const m = (await FAPI.members(c.g.id)).find((x) => x.user_id === c.me.id); return m && fixRoom(Object.assign({ wall: 'plain', floor: 'wood', owned: {}, placed: [] }, m.room)); }
  function show() {
    q('header span').textContent = `💎 ${HOST.gems().toLocaleString('ko-KR')}`; q('nav').hidden = q('.goods').hidden = !R; q('.buy').hidden = !R || !pick; if (!R) return;
    [...q('nav').children].forEach((b, i) => b.setAttribute('aria-pressed', TABS[i] === tab)); if (pick) { const v = tab.list[pick], on = tab.now?.(R) === pick; q('.buy').textContent = own(pick) ? (on ? '쓰는 중이에요' : `${tab.label(v)} 쓰기`) : `${tab.label(v)} 사기 · 💎 ${tab.price(v)}`; q('.buy').disabled = busy || (own(pick) && on); }
    for (const b of q('.goods').children) { const k = b.dataset.k, n = R.owned[k]; b.setAttribute('aria-pressed', k === pick); b.lastElementChild.textContent = tab.now?.(R) === k ? '✔ 쓰는 중' : own(k) ? '내 것' : `💎 ${tab.price(tab.list[k])}${tab.key === 'item' && n ? ` · ${n}개` : ''}`; }
  }
  function goods() { pick = null; q('.goods').innerHTML = Object.entries(tab.list).map(([k, v]) => `<button data-k="${k}">${tab.pic(k)}<b>${tab.label(v)}</b><small></small></button>`).join(''); q('.goods').scrollTop = 0; show(); }
  TABS.forEach((t) => { const b = document.createElement('button'); b.textContent = t.name; b.onclick = () => { tab = t; note(''); goods(); }; q('nav').append(b); });
  q('.goods').onclick = (e) => { const b = e.target.closest('button'); if (b) { pick = b.dataset.k; note(''); show(); } };
  q('.buy').onclick = async () => {
    if (busy || !pick) return; busy = true; const k = pick, t = tab, price = own(k) ? 0 : t.price(t.list[k]); let paid = false; note('잠깐만요…'); show();
    try {
      if (price && !(paid = await HOST.pay(price))) note('💎가 모자라요. 놀이에서 더 모아 와요!');
      else {
        const N = await read(); if (!N) throw new Error('모임에서 방을 찾지 못함'); if (t.key === 'item') N.owned[k] = (N.owned[k] || 0) + 1; else { if (price) N.owned[`${t.key}:${k}`] = 1; t.put(N, k); }
        const c = getClub(); await FAPI.updateMember(c.g.id, c.me.id, { room: N }); R = N; onRoom(R); note(t.key === 'item' ? '샀어요! 내 집의 🎨 꾸미기에서 놓아 봐요.' : t.key === 'roof' || t.key === 'out' ? '집 색을 바꿨어요! 밖에 나가서 봐요.' : '거실을 바꿨어요!');
      }
    } catch (e) { console.warn('상점에서 사지 못함', e); let back = !paid; if (paid) back = await HOST.pay(-price).catch(() => false); note(back ? '사지 못했어요. 💎는 그대로예요. 잠시 뒤에 다시 해 봐요.' : '사지 못했어요. 부모님께 말씀드려 주세요.'); }
    busy = false; show();
  };
  q('.done').onclick = () => { if (busy) return; el.hidden = true; onClose(); };
  return async () => { el.hidden = false; R = null; pick = null; note('물건을 꺼내는 중이에요…'); show(); try { await Iso.prepare(ITEMS); R = await read(); note(R ? '' : '우리 마당 모임에 들어가면 물건을 살 수 있어요.'); } catch (e) { console.warn('상점을 열지 못함', e); note('상점을 열지 못했어요. 잠시 뒤에 다시 와 봐요.'); } if (R) goods(); else show(); };
}
