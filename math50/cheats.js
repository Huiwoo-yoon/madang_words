'use strict';
// cheats.js — 만들기 땅의 채팅과 명령어 (마인크래프트 자바 에디션 26.x 문법을 따라요)
// T 또는 / 로 열어요. Enter 실행 · Tab 자동 완성 · ↑↓ 지난 명령어 · Esc 닫기
// 아이템·블록 이름은 마인크래프트 이름(diamond_pickaxe, oak_log …), 이 게임 이름(diamond_pick, wood …), 한글 이름(다이아몬드 곡괭이) 모두 돼요.
// world.js의 전역 값(P, RULES, W, S, BID, ITEM, mobs, give, setBlock …)을 그대로 써요.

// ---------- 마인크래프트 이름 → 이 게임 이름 ----------
const MC_ITEM = {
  grass_block: 'grass', oak_log: 'wood', oak_wood: 'wood', oak_planks: 'planks', birch_planks: 'planks', spruce_planks: 'planks', oak_leaves: 'leaf', birch_leaves: 'birch_leaf',
  spruce_leaves: 'spruce_leaf', cobblestone: 'cobble', snow_block: 'snow', stone_bricks: 'stonebrick', hay_block: 'hay', white_wool: 'wool_white', red_wool: 'wool_red',
  blue_wool: 'wool_blue', yellow_wool: 'wool_yellow', green_wool: 'wool_green', black_wool: 'wool_black', coal_ore: 'coal', iron_ore: 'iron', gold_ore: 'gold',
  diamond_ore: 'diamond', emerald_ore: 'emerald', lapis_ore: 'lapis', redstone_ore: 'redstone', deepslate_diamond_ore: 'diamond', crafting_table: 'crafting',
  blast_furnace: 'blast', brewing_stand: 'brewing', enchanting_table: 'enchant', red_mushroom: 'mushroom', brown_mushroom: 'mushroom', oak_sapling: 'sapling',
  sugar_cane: 'sugarcane', beetroot_seeds: 'beet_seeds', porkchop: 'pork', cooked_porkchop: 'cooked_pork', cooked_beef: 'steak', red_dye: 'dye_red',
  yellow_dye: 'dye_yellow', blue_dye: 'dye_blue', green_dye: 'dye_green', lapis_lazuli: 'lapis', coal: 'coal', raw_iron: 'iron', raw_gold: 'gold',
  copper_ore: 'copper', raw_copper: 'copper', deepslate_copper_ore: 'copper', white_bed: 'bed', red_bed: 'bed', blue_bed: 'bed', carved_pumpkin_lantern: 'jack_o_lantern',
  short_grass: 'tallgrass', tall_grass: 'tallgrass', grass: 'tallgrass', carved_pumpkin: 'pumpkin', melon: 'melon',
};
const MC_TOOL_MAT = { wooden: 'wood', stone: 'stone', iron: 'iron', golden: 'gold', diamond: 'diamond' }, MC_TOOL = { pickaxe: 'pick', axe: 'axe', hoe: 'hoe', shovel: 'shovel', sword: 'sword' };
const MC_NAMES = Object.keys(MC_ITEM).concat(Object.keys(MC_TOOL_MAT).flatMap((m) => Object.keys(MC_TOOL).map((t) => `${m}_${t}`)),
  Object.keys(MOB).filter((m) => !MOB[m].noSpawn).map((m) => `${m}_spawn_egg`), ['apple', 'bread', 'cookie', 'cake', 'stick', 'diamond', 'emerald', 'iron_ingot', 'gold_ingot', 'glass', 'sand', 'dirt', 'stone']);
function resolveItem(raw) {
  if (!raw) return null;
  const n = raw.toLowerCase().replace(/^minecraft:/, '');
  if (ITEM[n]) return n;
  if (MC_ITEM[n] && ITEM[MC_ITEM[n]]) return MC_ITEM[n];
  let m = n.match(/^(wooden|stone|iron|golden|diamond)_(pickaxe|axe|hoe|shovel|sword)$/);
  if (m) return `${MC_TOOL_MAT[m[1]]}_${MC_TOOL[m[2]]}`;
  if ((m = n.match(/^(\w+)_spawn_egg$/)) && ITEM['egg_' + m[1]]) return 'egg_' + m[1];
  const ko = ITEMS.find((i) => i.name === raw);
  return ko ? ko.id : null;
}
function resolveBlock(raw) { // setblock·fill용 블록 (공기·물·기반암도)
  if (!raw) return null;
  const n = raw.toLowerCase().replace(/^minecraft:/, ''), alias = { cave_air: 'air', void_air: 'air', short_grass: 'tallgrass', tall_grass: 'tallgrass' }[n] || n;
  if (BID[alias] !== undefined) return alias;
  if (MC_ITEM[alias] && BID[MC_ITEM[alias]] !== undefined) return MC_ITEM[alias];
  const it = resolveItem(raw);
  return it && BID[it] !== undefined ? it : null;
}

// ---------- 채팅 창 ----------
const chatHist = [];
let histAt = 0, sugList = [], sugAt = -1;
function log(text, cls = '') {
  const d = document.createElement('div'); d.textContent = text; if (cls) d.className = cls;
  $('chatLog').appendChild(d);
  while ($('chatLog').children.length > 12) $('chatLog').firstChild.remove();
}
const ok = (t) => log(t, 'ok');
// 받침에 맞는 조사: 돼지를 / 소를 / 곡괭이를 / 돌을, 크리에이티브 모드로 / 보통으로
const batchim = (w) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : 0; };
const eul = (w) => w + (batchim(w) ? '을' : '를');
const ro = (w) => w + (batchim(w) && batchim(w) !== 8 ? '으로' : '로');
function openChat(prefix) {
  chatOpen = true; mining = false;
  for (const k in keys) keys[k] = false;
  document.body.classList.add('chat');
  $('chat').classList.remove('hidden');
  if (document.pointerLockElement) document.exitPointerLock();
  const i = $('chatIn'); i.value = prefix; histAt = chatHist.length;
  setTimeout(() => { i.focus(); i.setSelectionRange(i.value.length, i.value.length); suggest(); }, 0);
}
function closeChat() {
  chatOpen = false;
  document.body.classList.remove('chat');
  $('chat').classList.add('hidden'); $('chatIn').blur();
  if (!dead) enterPlay();
}
$('chatIn').addEventListener('keydown', (e) => {
  e.stopPropagation();
  const i = $('chatIn');
  if (e.key === 'Escape') { e.preventDefault(); return closeChat(); }
  if (e.key === 'Enter') { e.preventDefault(); if (e.isComposing) return; const v = i.value; closeChat(); return run(v); }
  if (e.key === 'Tab') { e.preventDefault(); return complete(); }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    if (sugList.length > 1) { sugAt = (sugAt + (e.key === 'ArrowUp' ? -1 : 1) + sugList.length) % sugList.length; return drawSug(); }
    histAt = Math.max(0, Math.min(chatHist.length, histAt + (e.key === 'ArrowUp' ? -1 : 1)));
    i.value = chatHist[histAt] || ''; suggest();
  }
});
$('chatIn').addEventListener('input', suggest);
$('chatIn').addEventListener('keyup', (e) => e.stopPropagation());

// ---------- 명령어 도우미 ----------
const toks = (line) => line.match(/@\w(\[[^\]]*\])?|\S+/g) || [];
const nick = () => M50.nickname || '나';
const isSelf = (t) => !t || ['@s', '@p', '@a', '@r'].includes(t) || t === nick();
function selectEntities(t) { // → [{player:true}] 또는 몹 목록
  if (isSelf(t)) return [{ player: true }];
  const m = t.match(/^@e(?:\[(.*)\])?$/);
  if (!m) throw new Error(`대상을 찾을 수 없어요: ${t}  (@s = 나, @e = 모든 것, @e[type=pig] = 돼지)`);
  const ty = ((m[1] || '').match(/type=(!?)(?:minecraft:)?(\w+)/) || []);
  const not = ty[1] === '!', type = ty[2];
  let list = [{ player: true }, ...mobs];
  if (type) list = list.filter((x) => (x.player ? type === 'player' : x.type === type) !== not);
  const lim = (m[1] || '').match(/limit=(\d+)/);
  if (lim) list = list.slice(0, +lim[1]);
  return list;
}
function num(tok, what, min = -Infinity, max = Infinity) {
  const v = Number(tok);
  if (tok === undefined || !isFinite(v)) throw new Error(`${what}에 숫자를 써요: ${tok ?? '(비어 있음)'}`);
  if (v < min || v > max) throw new Error(`${what}은(는) ${min} ~ ${max} 사이예요`);
  return v;
}
function coord(tok, base, center) {
  if (tok === undefined) throw new Error('좌표 세 개(x y z)가 필요해요. ~ 는 지금 내 자리예요 (예: ~ ~5 ~)');
  if (tok.startsWith('~')) return base + (tok.length > 1 ? num(tok.slice(1), '좌표') : 0);
  const v = num(tok, '좌표');
  return center && Number.isInteger(v) ? v + .5 : v;
}
const pos3 = (a, i, center) => [coord(a[i], P.x, center), coord(a[i + 1], P.y, false), coord(a[i + 2], P.z, center)];
const bpos = (a, i) => pos3(a, i, false).map(Math.floor);
function moveTo(e, x, y, z) {
  if (e.player) { P.x = Math.max(.31, Math.min(WORLD - .31, x)); P.y = y; P.z = Math.max(.31, Math.min(WORLD - .31, z)); P.vy = 0; fallTop = P.y; }
  else { e.x = x; e.y = y; e.z = z; e.vy = 0; }
}
const BOOL_RULES = { keep_inventory: 'keepInventory', advance_time: 'doDaylightCycle', natural_health_regeneration: 'naturalRegeneration',
  fall_damage: 'fallDamage', drowning_damage: 'drowningDamage', spawn_mobs: 'doMobSpawning' };
const OLD_RULE = Object.fromEntries(Object.entries(BOOL_RULES).map(([k, v]) => [v.toLowerCase(), k]));
const EFFECTS = ['speed', 'slowness', 'haste', 'jump_boost', 'regeneration', 'instant_health', 'instant_damage', 'saturation', 'night_vision', 'slow_falling',
  'water_breathing', 'hunger', 'resistance', 'levitation', 'poison', 'fire_resistance', 'invisibility'];
const BIOMES = { plains: 'plains', sunflower_plains: 'plains', meadow: 'plains', forest: 'forest', birch_forest: 'forest', dark_forest: 'forest', flower_forest: 'forest',
  desert: 'desert', snowy_plains: 'snowy', snowy_taiga: 'snowy', ice_spikes: 'snowy', windswept_hills: 'mountain', jagged_peaks: 'mountain', stony_peaks: 'mountain',
  mountain: 'mountain', beach: 'beach', ocean: 'ocean', deep_ocean: 'ocean', warm_ocean: 'ocean', frozen_ocean: 'frozen', deep_frozen_ocean: 'frozen' };
const MODES = { survival: 'survival', s: 'survival', 0: 'survival', creative: 'creative', c: 'creative', 1: 'creative',
  adventure: 'adventure', a: 'adventure', 2: 'adventure', spectator: 'spectator', sp: 'spectator', 3: 'spectator' };

// ---------- 명령어 ----------
// [쓰는 법, 설명, 실행]
const CMDS = {
  gamemode: ['/gamemode <survival|creative|adventure|spectator> [대상]', '게임 모드 바꾸기', (a) => {
    const m = MODES[(a[0] || '').toLowerCase()];
    if (!m) throw new Error('모드: survival(서바이벌) · creative(크리에이티브) · adventure(모험) · spectator(관전자)');
    selectEntities(a[1]);
    RULES.mode = m; P.fly = m === 'spectator'; fallTop = P.y; safeUntil = 0;
    if (m === 'creative') toast('🕊️ 스페이스를 두 번 누르면 날 수 있어요');
    ok(`게임 모드를 ${ro(MODE_KO[m] + ' 모드')} 바꿨어요`);
  }],
  give: ['/give <대상> <아이템> [개수]', '아이템 받기', (a) => {
    selectEntities(a[0]);
    const id = resolveItem(a[1]);
    if (!id) throw new Error(`없는 아이템이에요: ${a[1] ?? '(비어 있음)'}`);
    const n = a[2] === undefined ? 1 : num(a[2], '개수', 1, 6400);
    give(id, Math.floor(n)); ok(`${nameOf(id)} ${Math.floor(n)}개를 ${nick()}에게 줬어요`);
  }],
  tp: ['/tp [대상] <x y z> | /tp [대상] <대상>', '순간 이동 (~ = 지금 자리, 예: /tp ~ ~10 ~)', (a) => {
    if (!a.length) throw new Error(CMDS.tp[0]);
    const startsWithTarget = /^@|^[^\d~.-]/.test(a[0]) && a.length !== 3 && a.length !== 5;
    const who = startsWithTarget ? selectEntities(a[0]) : [{ player: true }], rest = startsWithTarget ? a.slice(1) : a;
    let dest;
    if (rest.length === 1) { const t = selectEntities(rest[0])[0]; if (!t) throw new Error('갈 곳의 대상이 없어요'); dest = t.player ? [P.x, P.y, P.z] : [t.x, t.y, t.z]; }
    else dest = pos3(rest, 0, true);
    if (rest.length >= 5) { P.yaw = -num(rest[3], '방향') * Math.PI / 180 + Math.PI; P.pitch = -num(rest[4], '각도') * Math.PI / 180; }
    who.forEach((e) => moveTo(e, ...dest));
    ok(`${who.length > 1 ? who.length + '개를' : eul(who[0].player ? nick() : MOB[who[0].type].name)} ${dest.map((v) => v.toFixed(1)).join(', ')} 자리로 옮겼어요`);
  }],
  time: ['/time <set|add|query> <값>', '시간 바꾸기 (day, noon, night, midnight, sunrise, sunset 또는 틱 수)', (a) => {
    const named = { day: 1000, noon: 6000, sunset: 12000, night: 13000, midnight: 18000, sunrise: 23000 };
    const ticks = (t) => { if (named[t] !== undefined) return named[t]; const m = (t || '').match(/^(\d+(?:\.\d+)?)([tsd]?)$/); if (!m) throw new Error(`시간 값이 이상해요: ${t}`); return +m[1] * { t: 1, '': 1, s: 20, d: 24000 }[m[2]]; };
    if (a[0] === 'set') { RULES.time = ticks(a[1]) % 24000; ok(`시간을 ${Math.floor(RULES.time)}틱으로 맞췄어요`); }
    else if (a[0] === 'add') { RULES.time = (RULES.time + ticks(a[1])) % 24000; ok(`시간을 ${a[1]} 앞으로 보냈어요 (지금 ${Math.floor(RULES.time)})`); }
    else if (a[0] === 'query') ok(`지금 시간: ${Math.floor(RULES.time)}틱`);
    else throw new Error(CMDS.time[0]);
  }],
  weather: ['/weather <clear|rain|thunder>', '날씨 바꾸기 (하늘 색이 바뀌어요)', (a) => {
    if (!['clear', 'rain', 'thunder'].includes(a[0])) throw new Error(CMDS.weather[0]);
    RULES.weather = a[0]; ok({ clear: '☀️ 맑은 날씨로 바꿨어요', rain: '🌧 비가 오는 날씨로 바꿨어요', thunder: '⛈ 천둥 치는 날씨로 바꿨어요' }[a[0]]);
  }],
  effect: ['/effect give <대상> <효과> [초|infinite] [세기] · /effect clear [대상] [효과]', '효과 걸기 (speed, jump_boost, regeneration, night_vision …)', (a) => {
    if (a[0] === 'clear') {
      selectEntities(a[1]);
      const e = a[2] && a[2].replace(/^minecraft:/, '');
      if (!e || e === 'speed') eff.speed = 0; if (!e || e === 'jump_boost') eff.jump = 0;
      for (const k in effx) if (!e || k === e) delete effx[k];
      return ok(e ? `${EFFECT_KO[e] || e} 효과를 지웠어요` : '효과를 모두 지웠어요');
    }
    if (a[0] !== 'give') throw new Error(CMDS.effect[0]);
    selectEntities(a[1]);
    const e = (a[2] || '').replace(/^minecraft:/, '');
    if (!EFFECTS.includes(e)) throw new Error(`없는 효과예요: ${a[2] ?? '(비어 있음)'}  (예: ${EFFECTS.slice(0, 6).join(', ')} …)`);
    const sec = a[3] === undefined ? 30 : a[3] === 'infinite' ? Infinity : num(a[3], '시간(초)', 1, 1000000), amp = a[4] === undefined ? 0 : num(a[4], '세기', 0, 255);
    const until = performance.now() + sec * 1000;
    if (e === 'speed') eff.speed = until; else if (e === 'jump_boost') eff.jump = until;
    else if (e === 'instant_health') { P.hp = Math.min(20, P.hp + 4 * 2 ** amp); drawVitals(); }
    else if (e === 'instant_damage') hurt(6 * 2 ** amp, 'magic');
    else effx[e] = { until, amp };
    ok(`${EFFECT_KO[e] || e}${amp ? ' ' + (amp + 1) : ''} 효과를 걸었어요${e.startsWith('instant') ? '' : sec === Infinity ? ' (끝없이)' : ` (${sec}초)`}`);
  }],
  kill: ['/kill [대상]', '쓰러뜨리기 (@s = 나, @e[type=pig] = 돼지들)', (a) => {
    const list = selectEntities(a[0] || '@s');
    let n = 0;
    list.forEach((e) => { if (e.player) { if (!dead) { P.hp = 0; die('kill'); n++; } } else { e.dead = true; n++; } });
    mobs = mobs.filter((m) => !m.dead);
    ok(`${n}개를 쓰러뜨렸어요`);
  }],
  summon: ['/summon <동물·몬스터> [x y z]', '동물·몬스터 부르기 (pig, cow, zombie, skeleton, creeper, spider …)', (a) => {
    const t = (a[0] || '').replace(/^minecraft:/, '');
    if (!MOB[t] || MOB[t].noSpawn) throw new Error(`부를 수 있는 것: ${Object.keys(MOB).filter((k) => !MOB[k].noSpawn).join(', ')}`);
    const [x, y, z] = a.length >= 4 ? pos3(a, 1, true) : [P.x - Math.sin(P.yaw) * 2, P.y, P.z - Math.cos(P.yaw) * 2];
    spawnMob(t, x, y, z, !MOB[t].hostile); ok(`${eul(MOB[t].name)} 불렀어요`);
  }],
  setblock: ['/setblock <x y z> <블록> [replace|keep|destroy]', '블록 하나 놓기', (a) => {
    const [x, y, z] = bpos(a, 0), b = resolveBlock(a[3]);
    if (!b) throw new Error(`없는 블록이에요: ${a[3] ?? '(비어 있음)'}`);
    if (y < 0 || y >= H || !inWorld(x, z)) throw new Error('세상 밖이에요');
    if (a[4] === 'keep' && getBlock(x, y, z)) throw new Error('그 자리에 이미 블록이 있어요');
    setBlock(x, y, z, BID[b]); ok(`${x}, ${y}, ${z}에 ${eul(b === 'air' ? '공기' : nameOf(b))} 놓았어요`);
  }],
  fill: ['/fill <x1 y1 z1> <x2 y2 z2> <블록> [replace [블록]|keep|hollow|outline|destroy]', '네모 칸을 블록으로 채우기 (32768칸까지)', (a) => {
    const p1 = bpos(a, 0), p2 = bpos(a, 3), b = resolveBlock(a[6]);
    if (!b) throw new Error(`없는 블록이에요: ${a[6] ?? '(비어 있음)'}`);
    const lo = p1.map((v, i) => Math.min(v, p2[i])), hi = p1.map((v, i) => Math.max(v, p2[i]));
    lo[1] = Math.max(0, lo[1]); hi[1] = Math.min(H - 1, hi[1]);
    const vol = (hi[0] - lo[0] + 1) * (hi[1] - lo[1] + 1) * (hi[2] - lo[2] + 1);
    if (vol > 32768) throw new Error(`너무 넓어요: ${vol}칸 (32768칸까지)`);
    const mode = a[7] || 'replace', only = mode === 'replace' && a[8] ? resolveBlock(a[8]) : null;
    if (mode === 'replace' && a[8] && !only) throw new Error(`없는 블록이에요: ${a[8]}`);
    let n = 0;
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      if (!inWorld(x, z)) continue;
      const edge = x === lo[0] || x === hi[0] || y === lo[1] || y === hi[1] || z === lo[2] || z === hi[2], cur = getBlock(x, y, z);
      let id = BID[b];
      if (mode === 'keep' && cur) continue;
      if (only && cur !== BID[only]) continue;
      if (mode === 'outline' && !edge) continue;
      if (mode === 'hollow' && !edge) id = 0;
      if (cur === id) continue;
      setBlock(x, y, z, id); n++;
    }
    ok(`${n}칸을 바꿨어요`);
  }],
  clear: ['/clear [대상] [아이템] [개수]', '가방 비우기 (조심! 수학 게임 가방과 같아요)', (a) => {
    selectEntities(a[0]);
    if (a[1]) {
      const id = resolveItem(a[1]); if (!id) throw new Error(`없는 아이템이에요: ${a[1]}`);
      const n = Math.min(count(id), a[2] === undefined ? Infinity : num(a[2], '개수', 0));
      take(id, n); return ok(`${nameOf(id)} ${n}개를 지웠어요`);
    }
    const total = Object.values(S.blocks).reduce((x, y) => x + y, 0);
    if (!confirm(`가방의 아이템 ${total}개를 모두 지울까요? 수학 게임에서 받은 아이템도 같이 사라지고, 되돌릴 수 없어요.`)) return log('그만뒀어요');
    S.blocks = {}; S.ench = {}; dirtyS = true; renderHotbar(); ok(`아이템 ${total}개를 지웠어요`);
  }],
  spawnpoint: ['/spawnpoint [대상] [x y z]', '다시 살아날 자리 정하기', (a) => {
    selectEntities(a[0]);
    const [x, y, z] = a.length >= 4 ? pos3(a, 1, true) : [Math.floor(P.x) + .5, Math.floor(P.y), Math.floor(P.z) + .5];
    RULES.spawnpoint = { x, y, z }; ok(`다시 살아날 자리를 ${Math.floor(x)}, ${Math.floor(y)}, ${Math.floor(z)} 자리로 정했어요`);
  }],
  setworldspawn: ['/setworldspawn [x y z]', '세상의 처음 자리 정하기', (a) => {
    const [x, , z] = a.length >= 3 ? pos3(a, 0, true) : [Math.floor(P.x) + .5, 0, Math.floor(P.z) + .5];
    W.spawn = { x, z }; ok(`세상의 처음 자리를 ${Math.floor(x)}, ${Math.floor(z)} 자리로 정했어요`);
  }],
  seed: ['/seed', '이 세상의 씨앗 번호', () => ok(`씨앗: [${W.seed}]`)],
  difficulty: ['/difficulty [peaceful|easy|normal|hard]', '난이도 (평화로움이면 배고프지 않고 하트가 저절로 차요)', (a) => {
    const ko = { peaceful: '평화로움', easy: '쉬움', normal: '보통', hard: '어려움' };
    if (!a[0]) return ok(`지금 난이도: ${ko[RULES.difficulty]}`);
    if (!ko[a[0]]) throw new Error(CMDS.difficulty[0]);
    RULES.difficulty = a[0]; drawDiff(); ok(`난이도를 ${ro(ko[a[0]])} 바꿨어요`);
  }],
  gamerule: ['/gamerule <규칙> [true|false]', '게임 규칙 (keep_inventory, advance_time, fall_damage, …)', (a) => {
    if (!a[0]) throw new Error(`규칙: ${Object.keys(BOOL_RULES).join(', ')}`);
    const r = BOOL_RULES[a[0]] ? a[0] : OLD_RULE[a[0].toLowerCase()];
    if (!r) throw new Error(`없는 규칙이에요: ${a[0]}  (규칙: ${Object.keys(BOOL_RULES).join(', ')})`);
    if (a[1] === undefined) return ok(`${r} = ${RULES[r]}`);
    if (a[1] !== 'true' && a[1] !== 'false') throw new Error('true 또는 false 를 써요');
    if (r === 'keep_inventory' && a[1] === 'false') throw new Error('이 세상에서는 죽어도 가방이 그대로예요 (keep_inventory는 늘 true)');
    RULES[r] = a[1] === 'true'; ok(`${r} 규칙을 ${a[1] === 'true' ? '켰어요 (true)' : '껐어요 (false)'}`);
  }],
  locate: ['/locate biome <바이옴>', '가까운 바이옴 찾기 (desert, snowy_plains, ocean …)', (a) => {
    if (a[0] !== 'biome') throw new Error('지금은 /locate biome 만 돼요');
    const want = BIOMES[(a[1] || '').replace(/^minecraft:/, '')];
    if (!want) throw new Error(`바이옴: ${Object.keys(BIOMES).join(', ')}`);
    for (let r = 0; r <= 4000; r += 32) for (let k = 0, n = Math.max(1, Math.floor(r / 16)); k < n; k++) {
      const ang = k / n * Math.PI * 2, x = Math.floor(P.x + Math.cos(ang) * r), z = Math.floor(P.z + Math.sin(ang) * r);
      if (inWorld(x, z) && terrain(x, z).biome === want) return ok(`${BIOME_KO[want]}: ${x}, ~, ${z} (${r}블록 떨어진 곳)  → /tp ${x} ${topAt(x, z) + 1} ${z}`);
    }
    throw new Error('4000블록 안에서 찾지 못했어요');
  }],
  enchant: ['/enchant <대상> efficiency [단계]', '손에 든 도구에 효율 붙이기 (1~5)', (a) => {
    selectEntities(a[0]);
    if ((a[1] || '').replace(/^minecraft:/, '') !== 'efficiency') throw new Error('이 세상에는 효율(efficiency) 마법만 있어요');
    const id = held(); if (!id || !toolOf(id)) throw new Error('도구를 손에 들어요');
    const lv = a[2] === undefined ? 1 : num(a[2], '단계', 1, 5);
    S.ench[id] = lv; dirtyS = true; renderHotbar(); ok(`${nameOf(id)}에 효율 ${lv}단계를 붙였어요`);
  }],
  xp: ['/xp', '경험치 (이 세상에는 없어요)', () => { throw new Error('이 세상에는 경험치가 없어요'); }],
  say: ['/say <말>', '모두에게 말하기', (a) => { log(`[${nick()}] ${a.join(' ')}`, 'me'); if (window.Net && Net.room) Net.send({ k: 'chat', n: `[${nick()}]`, text: a.join(' ') }); }],
  me: ['/me <행동>', '행동 말하기', (a) => log(`* ${nick()} ${a.join(' ')}`, 'me')],
  help: ['/help [명령어]', '명령어 보기', (a) => {
    const c = a[0] && CMDS[a[0].replace(/^\//, '')];
    if (c) return log(`${c[0]}\n  ${c[1]}`);
    log('명령어 (Tab = 자동 완성):\n' + Object.entries(CMDS).filter(([k]) => !ALIAS[k]).map(([, v]) => `${v[0]}  — ${v[1]}`).join('\n'));
  }],
};
const HOST_ONLY = new Set(['time', 'weather', 'difficulty', 'gamerule', 'setworldspawn', 'summon']);
const ALIAS = { teleport: 'tp', experience: 'xp', '?': 'help', tell: 'say' };
for (const [k, v] of Object.entries(ALIAS)) CMDS[k] = CMDS[v];

function run(line) {
  line = line.trim();
  if (!line) return;
  chatHist.push(line); histAt = chatHist.length;
  if (!line.startsWith('/')) { log(`<${nick()}> ${line}`, 'me'); if (window.Net && Net.room) Net.send({ k: 'chat', n: nick(), text: line.slice(0, 200) }); return; }
  const [cmd, ...args] = toks(line.slice(1));
  const c = CMDS[(cmd || '').toLowerCase()];
  if (!c) return log(`알 수 없는 명령어예요: /${cmd || ''}  (/help 로 명령어 보기)`, 'err');
  if (window.Net && Net.guest && (HOST_ONLY.has(cmd.toLowerCase()) || (c === CMDS.kill && args[0] && !isSelf(args[0]))))
    return log('세상 주인만 쓸 수 있는 명령어예요 (같이하기 중)', 'err');
  try { c[2](args); } catch (e) { log(e.message, 'err'); }
  dirtyS = true; dirtyW = true; drawVitals(); renderHotbar();
}

// ---------- 자동 완성 (Tab) ----------
function options(words, at) {
  if (at === 0) return Object.keys(CMDS).map((k) => '/' + k);
  const cmd = (CMDS[words[0]] && Object.keys(CMDS).find((k) => CMDS[k] === CMDS[words[0]] && !ALIAS[k])) || words[0];
  const ITEMNAMES = () => MC_NAMES.concat(ITEMS.map((i) => i.id));
  const T = ['@s', '@e', '@e[type=pig]', '@e[type=!player]'];
  const map = {
    gamemode: [['survival', 'creative', 'adventure', 'spectator'], T],
    give: [T, ITEMNAMES(), ['1', '16', '64']],
    time: [['set', 'add', 'query'], words[1] === 'query' ? ['daytime'] : ['day', 'noon', 'sunset', 'night', 'midnight', 'sunrise']],
    weather: [['clear', 'rain', 'thunder']],
    effect: [['give', 'clear'], T, EFFECTS, ['30', '60', 'infinite'], ['0', '1', '2']],
    kill: [T], summon: [Object.keys(MOB).filter((k) => !MOB[k].noSpawn)], difficulty: [['peaceful', 'easy', 'normal', 'hard']],
    gamerule: [Object.keys(BOOL_RULES), ['true', 'false']], locate: [['biome'], Object.keys(BIOMES)], enchant: [T, ['efficiency'], ['1', '2', '3', '4', '5']],
    setblock: [['~'], ['~'], ['~'], BDEF.filter((d) => d.item || ['air', 'water', 'bedrock'].includes(d.key)).map((d) => d.key).concat(Object.keys(MC_ITEM)), ['replace', 'keep', 'destroy']],
    fill: [['~'], ['~'], ['~'], ['~'], ['~'], ['~'], BDEF.filter((d) => d.item || ['air', 'water'].includes(d.key)).map((d) => d.key).concat(Object.keys(MC_ITEM)), ['replace', 'keep', 'hollow', 'outline', 'destroy']],
    clear: [T, ITEMNAMES()], tp: [['~', '@s', '@e[type=pig]']], spawnpoint: [T], help: [Object.keys(CMDS)],
  }[cmd];
  return (map && map[at - 1]) || [];
}
function suggest() {
  const v = $('chatIn').value;
  sugList = []; sugAt = -1;
  if (v.startsWith('/')) {
    const words = v.slice(1).split(' '), at = words.length - 1, part = words[at].toLowerCase().replace(/^minecraft:/, '');
    const all = [...new Set(options(words, at))];
    sugList = all.filter((o) => o.replace(/^\//, '').toLowerCase().startsWith(part.replace(/^\//, ''))).slice(0, 40);
    if (at === 0) sugList = all.filter((o) => o.slice(1).startsWith(part)).slice(0, 40);
    if (sugList.length) sugAt = 0;
    if (!sugList.length && at === 0 && !part) sugList = all;
  }
  drawSug();
}
function drawSug() {
  const v = $('chatIn').value, words = v.slice(1).split(' '), c = CMDS[words[0]];
  const usage = c && words.length > 1 ? `<div style="color:#9cf">${c[0]}</div>` : '';
  $('chatSug').innerHTML = usage + sugList.map((o, i) => `<div class="${i === sugAt ? 'on' : ''}">${o}</div>`).join('');
  $('chatSug').style.display = usage || sugList.length ? 'block' : 'none';
}
function complete() {
  if (!sugList.length) return;
  const i = $('chatIn'), words = i.value.slice(1).split(' '), pick = sugList[Math.max(0, sugAt)];
  words[words.length - 1] = words.length === 1 ? pick.slice(1) : pick;
  i.value = '/' + words.join(' ') + ' ';
  suggest();
}

// 독: 하트 반 칸까지만 줄어요 (마인크래프트처럼)
setInterval(() => {
  if (dead || !hasEff('poison')) return;
  effx.poison.t = (effx.poison.t || 0) + .25;
  if (effx.poison.t >= 1.25 / (effx.poison.amp + 1)) { effx.poison.t = 0; if (P.hp > 1) { safeUntil = 0; hurt(1, 'magic'); } }
}, 250);
