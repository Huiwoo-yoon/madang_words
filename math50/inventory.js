'use strict';
// inventory.js — 만들기 땅의 제작 칸 (가방 2×2, 제작대 3×3), 상자 보관, 크리에이티브 인벤토리
// world.js의 전역 값(S, W, ITEMS, CRAFT, count, take, give, icon, nameOf …)을 그대로 써요.

// ===================== 🧩 모양 제작법 (마인크래프트 자바 에디션처럼) =====================
// [모양, 글자 순서] — 글자는 제작법 재료(r.in)를 적힌 순서대로 가리켜요. 모양이 없는 제작법은 아무 칸에나 놓으면 돼요.
const SHAPE_OF = {
  stick: [['P', 'P'], 'P'], crafting: [['PP', 'PP'], 'P'], torch: [['C', 'S'], 'CS'],
  pick: [['MMM', ' S ', ' S '], 'MS'], axe: [['MM', 'MS', ' S'], 'MS'], hoe: [['MM', ' S', ' S'], 'MS'], shovel: [['M', 'S', 'S'], 'MS'], sword: [['M', 'M', 'S'], 'MS'],
  furnace: [['CCC', 'C C', 'CCC'], 'C'], chest: [['PPP', 'P P', 'PPP'], 'P'], ladder: [['S S', 'SSS', 'S S'], 'S'], bed: [['WWW', 'PPP'], 'WP'],
  tnt: [['GSG', 'SGS', 'GSG'], 'GS'], bucket: [['I I', ' I '], 'I'], shears: [[' I', 'I '], 'I'], bow: [[' TS', 'T S', ' TS'], 'TS'],
  bowl: [['P P', ' P '], 'P'], lantern: [['NNN', 'NTN', 'NNN'], 'NT'], jack_o_lantern: [['K', 'T'], 'KT'],
  helmet: [['MMM', 'M M'], 'M'], chestplate: [['M M', 'MMM', 'MMM'], 'M'], leggings: [['MMM', 'M M', 'M M'], 'M'], boots: [['M M', 'M M'], 'M'],
  arrow: [['F', 'S', 'E'], 'FSE'], bread: [['WWW'], 'W'], sandstone: [['SS', 'SS'], 'S'], stonebrick: [['SS', 'SS'], 'S'], cut_sandstone: [['SS', 'SS'], 'S'],
  bookshelf: [['PPP', 'BBB', 'PPP'], 'PB'], paper: [['CCC'], 'C'], cake: [['SES', 'WWW'], 'WSE'], cookie: [['WSW'], 'WS'],
  golden_apple: [['GGG', 'GAG', 'GGG'], 'AG'], golden_carrot: [[' G ', 'GCG', ' G '], 'CG'], hay: [['WWW', 'WWW', 'WWW'], 'W'], wool_white: [['SS', 'SS'], 'S'],
  smoker: [[' L ', 'LFL', ' L '], 'FL'], blast: [['III', 'IFI', 'SSS'], 'FIS'], anvil: [['BBB', ' I ', 'III'], 'BI'], brewing: [[' G ', 'CCC'], 'CG'],
  enchant: [[' B ', 'DOD', 'OOO'], 'BDO'], composter: [['P P', 'P P', 'PPP'], 'P'], loom: [['SS', 'PP'], 'SP'],
};
const NINE = ['iron_block', 'gold_block', 'diamond_block', 'emerald_block', 'lapis_block', 'coal_block', 'bone_block', 'melon', 'iron_ingot'];
// 모든 제작법에 모양 붙이기 (재료 수가 모양과 맞지 않으면 '아무 칸' 제작법으로 둬요)
for (const r of CRAFT) {
  const last = r.out.split('_').pop(), it = ITEM[r.out];
  let sh = SHAPE_OF[r.out] || (it && it.cat === 'tool' && SHAPE_OF[last]) || (it && it.armor && SHAPE_OF[it.armor.slot]);
  if (!sh && NINE.includes(r.out) && Object.keys(r.in).length === 1 && Object.values(r.in)[0] === 9) sh = [['XXX', 'XXX', 'XXX'], 'X'];
  if (!sh) continue;
  const ids = Object.keys(r.in), key = {}, need = {};
  [...sh[1]].forEach((ch, i) => { key[ch] = ids[i]; });
  for (const row of sh[0]) for (const ch of row) if (ch !== ' ') need[key[ch]] = (need[key[ch]] || 0) + 1;
  if (ids.length === sh[1].length && ids.every((k) => need[k] === r.in[k])) { r.shape = sh[0]; r.key = key; }
}
const rW = (r) => (r.shape ? Math.max(...r.shape.map((x) => x.length)) : 0), rH = (r) => (r.shape ? r.shape.length : 0);
const cellsOf = (r) => Object.values(r.in).reduce((a, b) => a + b, 0);
const fits = (r, size) => (r.shape ? rW(r) <= size && rH(r) <= size : cellsOf(r) <= size * size);

// 칸에 놓인 것과 맞는 제작법 찾기 (모양은 좌우를 뒤집어도 돼요)
function matchGrid(cells, size) {
  const used = [];
  for (let i = 0; i < cells.length; i++) if (cells[i]) used.push(i);
  if (!used.length) return null;
  const xs = used.map((i) => i % size), ys = used.map((i) => Math.floor(i / size));
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
  const at = (x, y) => cells[(y0 + y) * size + x0 + x];
  for (const r of CRAFT) {
    if (!fits(r, size)) continue;
    if (r.shape) {
      if (rW(r) !== w || rH(r) !== h) continue;
      for (const flip of [false, true]) {
        let ok = true;
        for (let y = 0; y < h && ok; y++) for (let x = 0; x < w && ok; x++) {
          const ch = (r.shape[y][flip ? w - 1 - x : x] || ' '), want = ch === ' ' ? null : r.key[ch];
          if ((at(x, y) || null) !== want) ok = false;
        }
        if (ok) return r;
      }
    } else {
      const have = {};
      used.forEach((i) => { have[cells[i]] = (have[cells[i]] || 0) + 1; });
      if (Object.keys(have).length === Object.keys(r.in).length && Object.entries(r.in).every(([k, n]) => have[k] === n)) return r;
    }
  }
  return null;
}

// ----- 제작 칸 화면 -----
// 칸을 누르고 → 가방에서 아이템을 누르면 그 칸에 놓여요. 놓인 칸을 다시 누르면 비워요. 결과 칸을 누르면 만들어요 (시프트 = 가득).
// (재료는 만들 때 가방에서 빠져요)
const grid = { size: 2, cells: Array(4).fill(null), active: 0, pick: false };   // pick: 가방(E)에서 아이템을 누르면 칸에 놓을지 (아니면 단축 칸)
function resetGrid(size) { grid.size = size; grid.cells = Array(size * size).fill(null); grid.active = 0; grid.pick = size === 3; }
function gridNeed() { const n = {}; grid.cells.forEach((id) => { if (id) n[id] = (n[id] || 0) + 1; }); return n; }
function gridTimes() { const n = gridNeed(); let t = 64; for (const k in n) t = Math.min(t, Math.floor(count(k) / n[k])); return Object.keys(n).length ? t : 0; }
function gridHTML() {
  const r = matchGrid(grid.cells, grid.size), times = r ? gridTimes() : 0, need = gridNeed();
  const cell = (id, i) => `<div class="gcell ${i === grid.active ? 'act' : ''} ${id && count(id) < need[id] ? 'short' : ''}" data-gc="${i}" title="${id ? nameOf(id) : '빈 칸'}">${id ? icon(id) : ''}</div>`;
  return `<div class="cgrid"><div class="gbox" style="grid-template-columns:repeat(${grid.size},52px)">${grid.cells.map(cell).join('')}</div>
    <div class="garrow">➜</div>
    <div class="gcell out ${r && times ? 'ok' : ''}" data-gout="1" title="${r ? nameOf(r.out) : ''}">${r ? icon(r.out) + `<b>${r.n}</b>` : ''}</div>
    <div class="ghelp">${r ? `<b>${nameOf(r.out)} ×${r.n}</b><br>${times ? `결과 칸을 누르면 만들어요 (시프트+클릭 = ${times}번)` : '<span style="color:#b91c1c">재료가 모자라요 (빨간 칸)</span>'}`
      : '칸을 누르고 → 가방에서 재료를 눌러 놓아요.<br>놓인 칸을 다시 누르면 비워요.'}<br><button data-gclear="1">🧹 칸 비우기</button></div></div>`;
}
// 레시피 책: 누르면 칸을 채워 줘요
function bookHTML() {
  const list = CRAFT.map((r, i) => [r, i]).filter(([r]) => fits(r, grid.size));
  list.sort((a, b) => (maxTimes(b[0]) > 0) - (maxTimes(a[0]) > 0));
  return `<details class="book"><summary>📖 레시피 책 (${list.length}가지 · 누르면 칸에 놓아 줘요)</summary><div class="grid">${list.map(([r, i]) =>
    `<div class="cell ${maxTimes(r) ? '' : 'dim'}" data-gfill="${i}" title="${nameOf(r.out)}: ${Object.entries(r.in).map(([k, n]) => nameOf(k) + ' ' + n).join(', ')}">${icon(r.out)}<div>${nameOf(r.out)}</div></div>`).join('')}</div></details>`;
}
function fillGrid(r) {
  resetGrid(grid.size); grid.pick = true;
  if (r.shape) r.shape.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ' ') grid.cells[y * grid.size + x] = r.key[ch]; }));
  else { let i = 0; for (const [k, n] of Object.entries(r.in)) for (let j = 0; j < n; j++) grid.cells[i++] = k; }
  grid.active = -1;
}
function gridCraft(all) {
  const r = matchGrid(grid.cells, grid.size);
  if (!r) return;
  const times = Math.min(all ? 64 : 1, gridTimes());
  if (times <= 0) return toast('재료가 모자라요');
  const need = gridNeed();
  for (const k in need) take(k, need[k] * times);
  give(r.out, r.n * times); SFX.craft();
}
// 가방의 아이템을 누르면: 고른 칸에 놓기 (고른 칸이 없으면 빈 칸에)
function putInGrid(id) {
  let i = grid.active >= 0 && grid.active < grid.cells.length ? grid.active : grid.cells.indexOf(null);
  if (i < 0) return;
  grid.cells[i] = id;
  const next = grid.cells.indexOf(null, i + 1);
  grid.active = next;
}
function craftBody() { // 제작대 3×3
  return `${gridHTML()}<b>🎒 가방</b> <span style="font-size:13px">(칸을 고르고 아이템을 누르세요)</span>${bagGrid()}${bookHTML()}`;
}
function bagGrid(attr = 'data-item') {
  const own = CAT_INFO.map(([cat, title]) => {
    const list = ITEMS.filter((i) => i.cat === cat && count(i.id) > 0);
    return list.length ? `<div class="cat">${title}</div>` + list.map((i) => `<div class="cell" ${attr}="${i.id}" title="${i.name}">${icon(i.id)}<b>${count(i.id)}</b><div>${i.name}</div></div>`).join('') : '';
  }).join('');
  return `<div class="grid">${own || '<p>가방이 비었어요.</p>'}</div>`;
}

// ===================== 📦 상자 보관 (27칸) =====================
// 보물 상자도 처음 열면 안의 물건이 들어 있는 보통 상자가 돼요. 세상 주인 상자는 손님도 같이 써요.
const CHEST_SLOTS = 27;
let chestView = null;   // { key, inv }
function chestInv(key, cave) {
  W.chestInv = W.chestInv || {}; W.chests = W.chests || {};
  if (!W.chestInv[key]) { W.chestInv[key] = W.chests[key] ? {} : rollLoot(key, cave); W.chests[key] = 'opened'; dirtyW = true; }
  return W.chestInv[key];
}
function openChestStore(key, inv) {
  chestView = { key, inv };
  openPanel('chest', '📦 상자', chestBody());
}
function chestBody() {
  const inv = chestView.inv, kinds = Object.keys(inv).filter((k) => inv[k] > 0);
  return `<div class="note">상자 안의 것을 누르면 가방으로, 가방의 것을 누르면 상자로 옮겨요. (누르기 = 전부, 시프트+누르기 = 1개) · ${kinds.length}/${CHEST_SLOTS}칸</div>
    <b>📦 상자</b><div class="grid chestgrid">${kinds.length ? kinds.map((id) => `<div class="cell" data-cin="${id}" title="${nameOf(id)}">${icon(id)}<b>${inv[id]}</b><div>${nameOf(id)}</div></div>`).join('') : '<p>비어 있어요.</p>'}</div>
    <div class="row"><button data-call="1" ${kinds.length ? '' : 'disabled'}>📥 모두 가방으로</button></div>
    <b>🎒 가방</b>${bagGrid('data-cout')}`;
}
function chestMove(dir, id, n) {
  const inv = chestView.inv;
  if (isGuest()) { // 손님: 세상 주인에게 부탁해요
    if (dir === 'in') { const k = Math.min(n, count(id)); if (!k) return; if (!inv[id] && Object.keys(inv).length >= CHEST_SLOTS) return toast('상자가 꽉 찼어요'); take(id, k); inv[id] = (inv[id] || 0) + k; Net.send({ k: 'chestPut', key: chestView.key, id, n: k }); }
    else { Net.send({ k: 'chestTake', key: chestView.key, id, n: Math.min(n, inv[id] || 0) }); }
    return;
  }
  if (dir === 'in') {
    const k = Math.min(n, count(id));
    if (!k) return;
    if (!inv[id] && Object.keys(inv).filter((x) => inv[x] > 0).length >= CHEST_SLOTS) return toast('상자가 꽉 찼어요 (27칸)');
    take(id, k); inv[id] = (inv[id] || 0) + k;
  } else {
    const k = Math.min(n, inv[id] || 0);
    if (!k) return;
    inv[id] -= k; if (!inv[id]) delete inv[id];
    give(id, k);
  }
  dirtyW = true; SFX.pop();
}
// 상자를 부수면 안의 물건이 가방으로
function chestBroken(x, y, z) {
  const key = `${x},${y},${z}`, inv = W.chestInv && W.chestInv[key];
  if (inv) for (const [id, n] of Object.entries(inv)) if (n > 0) give(id, n);
  if (W.chestInv) delete W.chestInv[key];
  if (W.chests) delete W.chests[key];
}

// ===================== 🎨 크리에이티브 인벤토리 =====================
let crTab = 'block', crFind = '';
function creativeBody() {
  const q = crFind.trim();
  const list = ITEMS.filter((i) => (q ? i.name.includes(q) || i.id.includes(q.toLowerCase()) : i.cat === crTab));
  return `<div class="row">${CAT_INFO.map(([c, t]) => `<button data-crtab="${c}" class="${!q && c === crTab ? 'go' : ''}">${t}</button>`).join('')}</div>
    <div class="row">🔍 <input id="crFind" value="${esc(crFind)}" placeholder="이름으로 찾기" style="font:inherit;padding:6px;width:200px"> <button data-crinv="1">🎒 내 가방 · 제작</button></div>
    <div class="note">누르면 가방에 들어와요 (블록·재료는 64개, 도구·갑옷은 1개). 크리에이티브에서는 블록을 놓아도 줄지 않아요.</div>
    <div class="grid">${list.map((i) => `<div class="cell" data-cr="${i.id}" title="${i.name}">${icon(i.id)}<div>${i.name}</div></div>`).join('') || '<p>없어요.</p>'}</div>`;
}
document.addEventListener('input', (e) => {
  if (e.target.id !== 'crFind') return;
  crFind = e.target.value;
  const pos = e.target.selectionStart;
  $('pBody').innerHTML = creativeBody();
  const f = $('crFind'); f.focus(); f.setSelectionRange(pos, pos);
});

// ===================== 창 열기·누르기 (world.js가 부른다) =====================
function invBodyGrid() { // 가방(E): 단축 칸 + 2×2 제작 + 가방 + 레시피 책
  const bar = S.hotbar.map((id, i) => `<div class="slot ${i === sel ? 'sel' : ''} ${id && !count(id) ? 'empty' : ''}" data-slot="${i}">${id ? icon(id) + `<b>${count(id) || ''}</b>` : ''}</div>`).join('');
  const ely = count('elytra') ? `<div class="row"><button data-ely="1">${S.elytraOn !== false ? '🪽 겉날개를 입었어요 (벗기)' : '🪽 겉날개 입기'}</button>
    <span style="font-size:13px">겉날개를 입으면 흉갑은 못 입어요. 떨어지는 중에 스페이스를 누르면 날아요.</span></div>` : '';
  return `<div class="invwrap"><div><b>단축 칸</b> <span style="font-size:13px">(단축 칸을 고르고 가방 아이템을 누르면 들어가요)</span><div id="invbar">${bar}</div>${ely}
    ${bagGrid()}
    <div class="note" style="margin-top:10px">📦 블록 마당 가방의 블록(끝말잇기·타자연습에서 모은 것)을 이 땅으로 가져올 수 있어요. 한 번 가져오면 되돌릴 수 없어요.
      <div id="shared"><button data-shared="load">📦 블록 마당 블록 보기</button></div></div></div>
    <div><b>🧩 2×2 제작</b> <span style="font-size:13px">(더 큰 것은 제작대에서 3×3)</span>${gridHTML()}${bookHTML()}</div></div>`;
}
// 누르기: 처리했으면 true
function invClick(e) {
  const t = (sel) => e.target.closest(sel);
  let c;
  if ((c = t('[data-gc]'))) { const i = +c.dataset.gc; grid.pick = true; if (grid.cells[i]) { grid.cells[i] = null; grid.active = i; } else grid.active = i; return true; }
  if (t('[data-gout]')) { gridCraft(e.shiftKey); return true; }
  if (t('[data-gclear]')) { resetGrid(grid.size); return true; }
  if ((c = t('[data-gfill]'))) { fillGrid(CRAFT[+c.dataset.gfill]); return true; }
  if ((c = t('[data-cin]'))) { chestMove('out', c.dataset.cin, e.shiftKey ? 1 : 1e9); return true; }
  if ((c = t('[data-cout]'))) { chestMove('in', c.dataset.cout, e.shiftKey ? 1 : 1e9); return true; }
  if (t('[data-call]')) { Object.keys(chestView.inv).forEach((id) => chestMove('out', id, 1e9)); return true; }
  if ((c = t('[data-cr]'))) { const it = ITEM[c.dataset.cr]; give(it.id, it.cat === 'tool' || it.armor ? 1 : 64); SFX.pop(); return true; }
  if ((c = t('[data-crtab]'))) { crTab = c.dataset.crtab; crFind = ''; return true; }
  if (t('[data-crinv]')) { resetGrid(2); openPanel('inv', '🎒 가방', invBodyGrid()); return 'done'; }
  if (t('[data-ely]')) { S.elytraOn = S.elytraOn === false; dirtyS = true; return true; }
  // 가방 아이템: 제작대에서는 칸에, 가방(E)에서는 칸을 골랐으면 칸에, 아니면 단축 칸에
  if ((c = t('[data-item]')) && (panel === 'crafting' || (panel === 'inv' && grid.pick))) { putInGrid(c.dataset.item); return true; }
  return false;
}
