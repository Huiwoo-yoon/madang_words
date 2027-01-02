// 숨바꼭질 상점 화면: 도구, 가방 아이템 20가지, 변장, 알바 5가지, 업그레이드 20가지. 모두 +1과 +100으로 살 수 있다. 아이템은 개수와 레벨을 따로 산다
import { DISGUISES, cut, TOOLS, ITEMS, BAG, about, UPS, ALBA, albaRate, albaMax, won } from './economy.js?v=015fdb33';
const $ = (id) => document.getElementById(id), STEPS = [1, 100];

export function initShop(wallet, farm, sfx, onDress) {
  const say = (ok, no = '돈이 모자라요!') => { (ok ? sfx.coin : sfx.no)(); $('shopMsg').textContent = ok ? '' : no; show(); };
  const row = (kind, k, t) => {
    const item = kind === 'items', sells = (item ? ['items', 'ilv'] : [kind]).flatMap((what) => STEPS.map((n) => [what, n]));
    const el = document.createElement('div'); el.className = 'item'; el.innerHTML = `<span class="ic">${t.icon}</span><div><b>${t.name} <em></em></b><small class="desc">${t.desc}</small>${t.at ? '<small class="now"></small>' : ''}</div><span class="buys">${sells.map(() => '<button></button>').join('')}</span>`; el.classList.toggle('goods', item);
    const buttons = [...el.querySelectorAll('button')]; buttons.forEach((b, i) => (b.onclick = () => { const full = wallet.offer(sells[i][0], k, sells[i][1]).n < 1; say(!full && wallet.buy(sells[i][0], k, sells[i][1]), full ? '벌써 최고 레벨이에요!' : undefined); }));
    return (d) => {
      const n = d[item ? 'ilv' : kind][k]; el.querySelector('em').textContent = item ? `Lv.${won(n + 1)} · ${won(d.items[k])}개` : `Lv.${won(n)}`; if (item) el.querySelector('.desc').textContent = about(t, n);
      if (t.at) el.querySelector('.now').textContent = n >= t.top ? `${t.show(t.at(n))} (최고!)` : `${t.show(t.at(n))} → ${t.show(t.at(n + 1))}`;
      buttons.forEach((b, i) => { const [what, step] = sells[i], o = wallet.offer(what, k, step, d), unit = what === 'items' ? '개' : '레벨'; b.innerHTML = o.n < 1 ? '최고!' : `<small>+${o.n}${unit}</small>💰 ${won(o.price)}`; b.setAttribute('aria-label', o.n < 1 ? `${t.name} 최고 레벨` : `${t.name} ${o.n}${unit} 사기, ${won(o.price)}원`); b.classList.toggle('poor', o.n < 1 || o.price > d.coins); b.hidden = step > 1 && o.n < 2; });
      return el;
    };
  };
  const rows = [[TOOLS[0], 'ups'], ...ITEMS.slice(0, 2).map((t) => [t, 'items']), [TOOLS[1], 'ups'], [TOOLS[2], 'ups']].map(([t, kind]) => ['tools5', row(kind, t.id, t)]);
  rows.push(...BAG.map((t) => ['bagShop', row('items', t.id, t)]));
  rows.push(...ALBA.map((t, i) => ['alba', row('alba', i, t)]), ...UPS.map((t) => ['more', row('ups', t.id, t)]));
  rows.push(...DISGUISES.map((t) => {
    const el = document.createElement('div'); el.className = 'item'; el.innerHTML = `<span class="ic">${t.icon}</span><div><b>${t.name}</b><small>${t.trick}m 안의 숨은 사람이 속아서 3배 자주 웃고, AI가 늦게 알아채요</small></div><button></button>`; const b = el.querySelector('button'); b.onclick = () => { say(wallet.dress(t.id)); onDress(); };
    return ['disguises', (d) => { const has = d.owned.includes(t.id), on = d.wear === t.id, price = cut(t.price, d.rebirth); el.classList.toggle('on', on); b.textContent = on ? '벗기' : has ? '입기' : `💰 ${won(price)}`; b.setAttribute('aria-label', `${t.name} ${on ? '벗기' : has ? '입기' : `사기, ${won(price)}원`}`); b.classList.toggle('poor', !has && price > d.coins); return el; }];
  }));
  const first = wallet.read(); for (const [box, draw] of rows) $(box).append(draw(first));
  function money(d = wallet.read()) {
    const r = albaRate(d.alba); farm.set(d.alba); document.body.classList.toggle('hired', d.alba[0] > 0); for (const e of document.querySelectorAll('.coins')) e.textContent = `💰 ${won(d.coins)}`;
    $('rate').textContent = r ? `1초에 💰 ${r < 100 ? +r.toFixed(1) : won(r)}` : '먼저 알바생을 뽑으세요';
  }
  function show() {
    const d = wallet.read(); money(d); for (const [, draw] of rows) draw(d);
    const most = albaMax(structuredClone(d), ALBA); $('albaMax').textContent = `있는 돈으로 최대 업그레이드 (${won(most)}번)`; $('albaMax').classList.toggle('poor', !most);
  }
  $('albaMax').onclick = () => say(wallet.buyAlbaMax());
  $('openShop').onclick = () => { $('menu').hidden = true; $('shop').hidden = false; $('shopMsg').textContent = ''; $('shop').scrollTop = 0; show(); };
  $('closeShop').onclick = () => { $('shop').hidden = true; $('menu').hidden = false; };
  setInterval(() => { wallet.tick(); $('shop').hidden ? money() : show(); }, 1000); wallet.tick(); money();
}
