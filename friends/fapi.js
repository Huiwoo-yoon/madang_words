// fapi.js — 🏡 우리 마당의 저장소
// 온라인: Supabase 표 (friends.sql) · 이 컴퓨터 전용 모드: localStorage 'blockmadang.friends' (규칙은 friends.sql과 같게)
var FAPI = (() => {
  const today = () => new Date().toLocaleDateString('sv-SE');   // 'YYYY-MM-DD' (이 컴퓨터 시간)
  if (API.online && API.client) {
    const sb = API.client;
    const q = async (p) => {
      const { data, error } = await p;
      if (error) throw new Error(/fr_|does not exist|schema cache/.test(error.message) ? '관리자가 Supabase에서 friends.sql을 실행해야 해요.' : error.message);
      return data;
    };
    const me = () => API.myId();
    return {
      online: true, today,
      async myGroups() {
        const rows = await q(sb.from('fr_members').select('group_id, role, fr_groups(name, code, owner)').eq('user_id', me()));
        return rows.map((r) => ({ id: r.group_id, role: r.role, name: r.fr_groups.name, code: r.fr_groups.code, owner: r.fr_groups.owner }));
      },
      createGroup: (name) => q(sb.rpc('fr_create_group', { p_name: name })),
      joinGroup: (code, role) => q(sb.rpc('fr_join', { p_code: code, p_role: role })),
      members: (g) => q(sb.from('fr_member_list').select('*').eq('group_id', g).order('joined_at')),
      updateMember: (g, uid, patch) => q(sb.from('fr_members').update(patch).eq('group_id', g).eq('user_id', uid)),
      removeMember: (g, uid) => q(sb.from('fr_members').delete().eq('group_id', g).eq('user_id', uid)),
      renameGroup: (g, name) => q(sb.from('fr_groups').update({ name }).eq('id', g)),
      async addMedia(g, kind, data) { return (await q(sb.from('fr_media').insert({ group_id: g, kind, data }).select('id').single())).id; },
      async media(id) { return (await q(sb.from('fr_media').select('data').eq('id', id).single())).data; },
      posts: (g) => q(sb.from('fr_posts').select('*').eq('group_id', g).order('created_at', { ascending: false }).limit(400)),
      async addPost(g, p) { return (await q(sb.from('fr_posts').insert({ group_id: g, ...p }).select('id').single())).id; },
      setHidden: (id, hidden) => q(sb.from('fr_posts').update({ hidden }).eq('id', id)),
      deletePost: (id) => q(sb.from('fr_posts').delete().eq('id', id)),
      reactions: (ids) => (ids.length ? q(sb.from('fr_reactions').select('*').in('post_id', ids)) : []),
      async toggleReaction(postId, sticker, on) {
        if (on) return q(sb.from('fr_reactions').insert({ post_id: postId, sticker }));
        return q(sb.from('fr_reactions').delete().eq('post_id', postId).eq('user_id', me()).eq('sticker', sticker));
      },
      letters: (g) => q(sb.from('fr_letters').select('*').eq('group_id', g).order('created_at', { ascending: false }).limit(300)),
      sendLetter: (g, l) => q(sb.from('fr_letters').insert({ group_id: g, ...l })),
      markRead: (id) => q(sb.from('fr_letters').update({ read_at: new Date().toISOString() }).eq('id', id)),
      guestbook: (g, owner) => q(sb.from('fr_guestbook').select('*').eq('group_id', g).eq('owner', owner).order('created_at', { ascending: false }).limit(100)),
      addGuest: (g, owner, body, sticker) => q(sb.from('fr_guestbook').insert({ group_id: g, owner, body, sticker })),
      delGuest: (id) => q(sb.from('fr_guestbook').delete().eq('id', id)),
      async visit(g, owner) { await sb.from('fr_visits').upsert({ group_id: g, owner, day: today() }, { onConflict: 'group_id,owner,visitor,day', ignoreDuplicates: true }); },
      visits: (g, owner) => q(sb.from('fr_visits').select('*').eq('group_id', g).eq('owner', owner).order('day', { ascending: false }).limit(500)),
      capsules: (g) => q(sb.from('fr_capsules').select('*').eq('group_id', g).order('open_at')),
      addCapsule: (g, c) => q(sb.from('fr_capsules').insert({ group_id: g, ...c })),
      report: (g, target, id, note) => q(sb.from('fr_reports').insert({ group_id: g, target, target_id: id, note })),
      reports: (g) => q(sb.from('fr_reports').select('*').eq('group_id', g).order('created_at', { ascending: false })),
      doneReport: (id) => q(sb.from('fr_reports').update({ done: true }).eq('id', id)),
      async trophies() { // 놀이 트로피 (보물 선반)
        const rows = await API.leaderboard();
        let world = []; try { world = await API.worldRanking(); } catch {}
        return { rows, world };
      },
    };
  }

  // ----- 이 컴퓨터 전용 모드 -----
  const KEY = 'blockmadang.friends';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const T = ['groups', 'members', 'media', 'posts', 'reactions', 'letters', 'guestbook', 'visits', 'capsules', 'reports'];
  function db() { const d = load(); T.forEach((t) => { d[t] = d[t] || []; }); d.seq = d.seq || 0; return d; }
  const save = (d) => localStorage.setItem(KEY, JSON.stringify(d));
  const me = () => API.myId();
  const users = () => { try { return Object.values(JSON.parse(localStorage.getItem('blockmadang.local')).users); } catch { return []; } };
  const isMember = (d, g) => d.members.some((m) => m.group_id === g && m.user_id === me());
  const isParent = (d, g) => d.members.some((m) => m.group_id === g && m.user_id === me() && m.role === 'parent');
  const need = (ok) => { if (!ok) throw new Error('이 모임 사람만 할 수 있어요'); };
  const now = () => new Date().toISOString();
  return {
    online: false, today,
    async myGroups() { const d = db(); return d.members.filter((m) => m.user_id === me()).map((m) => { const g = d.groups.find((x) => x.id === m.group_id); return { id: g.id, role: m.role, name: g.name, code: g.code, owner: g.owner }; }); },
    async createGroup(name) {
      const d = db(), id = 'g' + (++d.seq), code = Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
      d.groups.push({ id, name, code, owner: me(), created_at: now() });
      d.members.push({ group_id: id, user_id: me(), role: 'parent', birthday: null, room: {}, last_seen: now(), joined_at: now() });
      save(d); return { id, code };
    },
    async joinGroup(code, role) {
      const d = db(), g = d.groups.find((x) => x.code === code.trim().toUpperCase());
      if (!g) throw new Error('초대 코드가 맞지 않아요');
      if (!isMember(d, g.id)) d.members.push({ group_id: g.id, user_id: me(), role, birthday: null, room: {}, last_seen: now(), joined_at: now() });
      save(d); return g.id;
    },
    async members(g) { const d = db(), us = users(); need(isMember(d, g)); return d.members.filter((m) => m.group_id === g).map((m) => { const u = us.find((x) => x.id === m.user_id) || {}; return { ...m, nickname: u.nickname, character: u.character }; }); },
    async updateMember(g, uid, patch) { const d = db(); need(uid === me() || isParent(d, g)); Object.assign(d.members.find((m) => m.group_id === g && m.user_id === uid), patch); save(d); },
    async removeMember(g, uid) { const d = db(); need(uid === me() || isParent(d, g)); d.members = d.members.filter((m) => !(m.group_id === g && m.user_id === uid)); save(d); },
    async renameGroup(g, name) { const d = db(); need(isParent(d, g)); d.groups.find((x) => x.id === g).name = name; save(d); },
    async addMedia(g, kind, data) { const d = db(); need(isMember(d, g) && (kind !== 'photo' || isParent(d, g))); const id = ++d.seq; d.media.push({ id, group_id: g, owner: me(), kind, data }); save(d); return id; },
    async media(id) { return (db().media.find((m) => m.id === id) || {}).data; },
    async posts(g) { const d = db(); need(isMember(d, g)); return d.posts.filter((p) => p.group_id === g).reverse(); },
    async addPost(g, p) { const d = db(); need(isMember(d, g) && (p.kind !== 'album' || isParent(d, g))); const id = ++d.seq; d.posts.push({ id, group_id: g, author: me(), parent_id: null, qdate: null, body: '', media_id: null, hidden: false, created_at: now(), ...p }); save(d); return id; },
    async setHidden(id, hidden) { const d = db(), p = d.posts.find((x) => x.id === id); need(p.author === me() || isParent(d, p.group_id)); p.hidden = hidden; save(d); },
    async deletePost(id) { const d = db(), p = d.posts.find((x) => x.id === id); need(p.author === me() || isParent(d, p.group_id)); d.posts = d.posts.filter((x) => x.id !== id && x.parent_id !== id); save(d); },
    async reactions(ids) { return db().reactions.filter((r) => ids.includes(r.post_id)); },
    async toggleReaction(postId, sticker, on) {
      const d = db();
      d.reactions = d.reactions.filter((r) => !(r.post_id === postId && r.user_id === me() && r.sticker === sticker));
      if (on) d.reactions.push({ post_id: postId, user_id: me(), sticker });
      save(d);
    },
    async letters(g) { const d = db(), par = isParent(d, g); return d.letters.filter((l) => l.group_id === g && (par || l.sender === me() || l.recipient === me())).reverse(); },
    async sendLetter(g, l) { const d = db(); need(isMember(d, g)); d.letters.push({ id: ++d.seq, group_id: g, sender: me(), kind: 'letter', body: '', media_id: null, stamp: null, read_at: null, created_at: now(), ...l }); save(d); },
    async markRead(id) { const d = db(), l = d.letters.find((x) => x.id === id); if (l && l.recipient === me()) { l.read_at = now(); save(d); } },
    async guestbook(g, owner) { return db().guestbook.filter((x) => x.group_id === g && x.owner === owner).reverse(); },
    async addGuest(g, owner, body, sticker) { const d = db(); need(isMember(d, g)); d.guestbook.push({ id: ++d.seq, group_id: g, owner, author: me(), body, sticker, created_at: now() }); save(d); },
    async delGuest(id) { const d = db(); d.guestbook = d.guestbook.filter((x) => x.id !== id); save(d); },
    async visit(g, owner) { const d = db(), day = today(); if (!d.visits.some((v) => v.group_id === g && v.owner === owner && v.visitor === me() && v.day === day)) { d.visits.push({ group_id: g, owner, visitor: me(), day }); save(d); } },
    async visits(g, owner) { return db().visits.filter((v) => v.group_id === g && v.owner === owner).reverse(); },
    async capsules(g) { const d = db(), t = today(); return d.capsules.filter((c) => c.group_id === g && (c.open_at <= t || c.author === me())).sort((a, b) => (a.open_at < b.open_at ? -1 : 1)); },
    async addCapsule(g, c) { const d = db(); need(isMember(d, g)); d.capsules.push({ id: ++d.seq, group_id: g, author: me(), body: '', media_id: null, created_at: now(), ...c }); save(d); },
    async report(g, target, id, note) { const d = db(); d.reports.push({ id: ++d.seq, group_id: g, reporter: me(), target, target_id: id, note, done: false, created_at: now() }); save(d); },
    async reports(g) { const d = db(), par = isParent(d, g); return d.reports.filter((r) => r.group_id === g && (par || r.reporter === me())).reverse(); },
    async doneReport(id) { const d = db(); d.reports.find((r) => r.id === id).done = true; save(d); },
    async trophies() { const rows = await API.leaderboard(); let world = []; try { world = await API.worldRanking(); } catch {} return { rows, world }; },
  };
})();
