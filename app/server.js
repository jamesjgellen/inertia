/* Everything that talks to the Cortelo database, and turns matches into what the screens show. Levels are never stored: they are worked out from the approved matches every time. */
window.LIVE = (() => {
  // Publishable key: safe to be public. What people can see and do is enforced by the database.
  const API = window.CORTELO_API || 'https://xyppzfkhticqhjfoggrq.supabase.co', PUB = 'sb_publishable_NEnMxjXG9Nx9wbNa7w6W2Q_KBGTGh4i', KEY = 'cortelo-session', E = window.Engine;
  let ses = null, me = null, players = [], matches = [], rated = {}, style = {}, back = {}, keen = [], S = E.replay([]), by = {}, stamp = '', at = 0;
  try { ses = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const keep = s => { ses = s && s.access_token ? { access_token: s.access_token, refresh_token: s.refresh_token, exp: Date.now() + s.expires_in * 1e3 } : null; try { ses ? localStorage.setItem(KEY, JSON.stringify(ses)) : localStorage.removeItem(KEY); } catch {} };
  const words = (b, st) => { const c = b && (b.error_code || b.code), m = b && (b.message || b.msg) || ''; if (c === 'invalid_credentials') return "That username and password don't match."; if (c === 'P0001') return m; if (st === 429) return 'Too many tries. Wait a few minutes and try again.'; return 'Something went wrong. Please try again.'; };
  async function http(path, o = {}, t) {
    let r; try { r = await fetch(API + path, { ...o, headers: { apikey: PUB, 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}), ...o.headers } }); } catch { const e = new Error("Can't reach Cortelo. Check your connection and try again."); e.offline = true; throw e; }
    const x = await r.text(); let b = null; try { b = x ? JSON.parse(x) : null; } catch {} if (!r.ok) { const e = new Error(words(b, r.status)); e.status = r.status; throw e; } return b;
  }
  let again = null;
  async function token() {
    if (!ses) throw Object.assign(new Error('Sign in first.'), { out: true });
    if (ses.exp - Date.now() < 6e4) { again = again || http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: ses.refresh_token }) }).then(keep).finally(() => { again = null; }); try { await again; } catch (e) { if (e.status === 400 || e.status === 401 || e.status === 403) { keep(null); throw Object.assign(new Error('You have been signed out. Sign in again.'), { out: true }); } throw e; } }
    return ses.access_token;
  }
  const rpc = async (f, a = {}) => http('/rest/v1/rpc/' + f, { method: 'POST', body: JSON.stringify(a) }, await token());
  async function all(q) { const out = []; for (let n = 0; ; n += 1000) { const b = await http('/rest/v1/' + q, { headers: { Range: `${n}-${n + 999}` } }, await token()); out.push(...b); if (b.length < 1000) return out; } }
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  /* fetches everything; true if anything changed since last time */
  async function load() {
    const [id, p, m, mp, st, bg, rt, kn] = await Promise.all([rpc('my_player'), all('players?select=id,username,name&order=id'), all('matches?select=id,seq,played_on,type,sets,club,status,submitted_by&order=seq'), all('match_players?select=match_id,player_id,team,side&order=match_id,player_id'), all('style_answers?select=side,hand,role,zone,risk&order=created_at.desc&limit=1'), all('player_background?select=*'), all('partner_ratings?select=match_id,fit&order=match_id'), all('interest?select=feature')]);
    if (!id) { keep(null); throw Object.assign(new Error("That account isn't part of Cortelo."), { out: true }); }
    at = Date.now(); const now = JSON.stringify([id, p, m, mp, rt, today()]); by = Object.fromEntries(p.map(x => [x.id, x])); players = p; me = by[id]; style = st[0] || {}; back = bg[0] || {}; keen = kn.map(k => k.feature); rated = Object.fromEntries(rt.map(r => [r.match_id, r.fit]));
    const seats = {}; mp.forEach(x => (seats[x.match_id] = seats[x.match_id] || []).push(x)); const side = (i, t) => (seats[i] || []).filter(x => x.team === t).sort((a, b) => a.side < b.side ? -1 : 1).map(x => x.player_id);
    matches = m.map(x => ({ id: x.id, seq: x.seq, date: x.played_on, type: x.type, sets: x.sets, club: x.club, status: x.status, by: x.submitted_by, teamA: side(x.id, 1), teamB: side(x.id, 2) })).filter(x => x.teamA.length === 2 && x.teamB.length === 2);
    S = E.replay(counted()); const changed = now !== stamp; stamp = now; return changed;
  }
  const counted = () => matches.filter(m => m.status === 'confirmed'), has = (m, i) => m.teamA.includes(i) || m.teamB.includes(i), here = p => !/^gone_/.test(p.username);
  const tidy = n => String(n).replace(/[<>&"]/g, ''), label = i => { const p = by[i]; if (!p) return 'Former player'; if (i === (me && me.id)) return 'You'; const twin = here(p) && (p.name.toLowerCase() === 'you' || players.some(q => q.id !== i && here(q) && q.name.toLowerCase() === p.name.toLowerCase())); return tidy(p.name) + (twin ? ` (${p.username})` : ''); };
  const pts = i => S.players[i] ? S.players[i].points : E.CFG.start, conf = i => E.confidence(counted(), i, today()), nice = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '').replace('Sept', 'Sep');
  /* one match from my side: day, us, them, score, won, change, expected %, actual %, bad-day cap, id, date, them (ids), us (ids), club */
  const row = m => { const a = m.teamA.includes(me.id), us = a ? m.teamA : m.teamB, them = a ? m.teamB : m.teamA, L = S.log[m.id], c = L && L.changes[me.id], pc = q => Math.round(100 * (a ? q : 1 - q)), mine = [me.id, ...us.filter(i => i !== me.id)]; return [nice(m.date), mine.map(label).join(' + '), them.map(label).join(' + '), m.sets.map(q => a ? q.join('-') : `${q[1]}-${q[0]}`).join(' '), (E.setsWon(m.sets) > 0) === a ? 1 : 0, c ? Math.round(c.to) - Math.round(c.from) : null, L ? pc(L.expected) : 50, L ? pc(L.actual) : 50, c && c.guarded ? 1 : 0, m.id, m.date, them, mine, m.club || '']; };
  const nth = i => i + (['th', 'st', 'nd', 'rd'][i % 100 > 10 && i % 100 < 14 ? 0 : i % 10] || 'th'), last = i => { const m = E.order(counted()).filter(q => q.type === 'competitive' && has(q, i)).at(-1), c = m && S.log[m.id].changes[i]; return c ? Math.round(c.to) - Math.round(c.from) : null; };
  function badges(g, rank) { // g: my matches that count, newest first
    const old = [...g].reverse(); let run = 0, best = 0; old.forEach(m => { run = m[4] ? run + 1 : 0; best = Math.max(best, run); }); const first = m => m[3].split(' ')[0].split('-').map(Number), mates = new Set(old.filter(m => m[4]).map(m => m[12][1]));
    return [['1', 'First win', old.some(m => m[4]), 'Win a match.'], ['▲', 'Giant slayer', old.some(m => m[4] && m[6] <= 46), "Beat a pair you weren't expected to beat."], ['5', 'Five in a row', best >= 5, 'Win five matches in a row.'], ['↺', 'Comeback', old.some(m => m[4] && first(m)[0] < first(m)[1]), 'Lose the first set and still win.'], ['6-0', 'Clean set', old.some(m => m[3].split(' ').includes('6-0')), 'Win a set 6-0.'], ['4', 'Good company', mates.size >= 4, 'Win with four different partners.'], ['10', '10 matches', g.length >= 10, 'Play ten matches that count.'], ['50', '50 matches', g.length >= 50, 'Play fifty matches that count.'], ['1st', 'Top of the table', rank === 1, 'Be first in the table. It goes if someone passes you.']];
  }
  /* fills in the padel screens */
  function fill(x) {
    const c = conf(me.id), mine = E.order(matches.filter(m => has(m, me.id))).reverse(), ok = mine.filter(m => m.status === 'confirmed').map(row), g = ok.filter(m => m[5] !== null), h = (S.players[me.id] || { history: [] }).history.map(q => Math.round(q.points)), score = Math.round(pts(me.id));
    x.score = score; x.m = ok; x.g = g; x.tr = h.length ? [Math.round(S.log[g.at(-1)[9]].changes[me.id].from), ...h.slice(0, -1), score] : []; x.conf = c.label + ' confidence'; x.name = 'Padel';
    const t = players.filter(here).map(p => ({ p, c: conf(p.id) })).sort((a, b) => b.c.ranked - a.c.ranked || (b.c.n > 0) - (a.c.n > 0) || pts(b.p.id) - pts(a.p.id)); let k = 0; x.t = t.map(({ p, c }) => [label(p.id), Math.round(pts(p.id)), last(p.id), p.id, c.ranked ? ++k : 0, c.n]);
    const pos = x.t.find(r => r[3] === me.id)[4]; x.rank = pos ? [nth(pos), `of ${k} ranked player${k === 1 ? '' : 's'}`] : [E.CFG.rankAfter - c.n, `more match${E.CFG.rankAfter - c.n === 1 ? '' : 'es'} to be ranked`];
    const prs = Object.values(S.pairs).filter(q => q.ids.includes(me.id)).map(q => { const o = q.ids.find(i => i !== me.id); return [label(o), q.wins, q.n, Math.round(100 * q.extra / q.n), o]; }).sort((a, b) => (b[2] >= 5) - (a[2] >= 5) || b[3] - a[3]); x.pairs = prs;
    const top = prs.find(q => q[2] >= 5 && q[3] > 0), jump = Math.max(0, ...g.map(m => m[5])); x.best = top ? [`+${top[3]}%`, `with ${top[0]}`] : jump ? [`+${jump}`, 'your biggest jump'] : ['–', 'biggest jump so far'];
    const met = {}; g.forEach(m => m[11].forEach(i => { if (!by[i] || !here(by[i])) return; const q = met[i] = met[i] || [0, 0]; q[m[4] ? 0 : 1]++; })); const riv = Object.entries(met).filter(([, q]) => q[0] + q[1] >= 3).sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1] || b[1][1] - a[1][1])[0]; x.rival = riv ? [label(riv[0]), riv[1][0], riv[1][1], riv[0]] : null;
    const mon = today().slice(0, 7), gain = {}; counted().filter(m => m.date.startsWith(mon) && m.type === 'competitive').forEach(m => Object.entries(S.log[m.id].changes).forEach(([i, q]) => { if (by[i] && here(by[i])) gain[i] = (gain[i] || 0) + Math.round(q.to) - Math.round(q.from); })); x.month = new Date(today() + 'T12:00').toLocaleDateString('en-GB', { month: 'long' }); x.race = Object.entries(gain).sort((a, b) => b[1] - a[1]).map(([i, v]) => [label(i), v, i]);
    x.badges = badges(g, pos); const other = m => m.teamA.includes(me.id) !== m.teamA.includes(m.by); x.todo = mine.filter(m => m.status === 'pending' && other(m)).reverse(); x.wait = mine.filter(m => m.status === 'pending' && !other(m)); x.sent = mine.filter(m => m.status === 'disputed');
    return x;
  }
  /* four: me, partner, and the two opposite, as ids */
  const expect = f => E.predict(S, { teamA: [f[0], f[1]], teamB: [f[2], f[3]] }, () => null).skill;
  const fair = f => { const [a, ...o] = f; return [0, 1, 2].map(i => { const r = o.filter((_, j) => j !== i), q = [a, o[i], ...r]; return [Math.abs(expect(q) - .5), q]; }).sort((x, y) => x[0] - y[0])[0][1]; };
  const signIn = async (u, p) => { keep(await http('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: u.trim().replace(/^@/, '').toLowerCase() + '@players.cortelo.invalid', password: p }) })); }, account = b => http('/functions/v1/account', { method: 'POST', body: JSON.stringify(b) });
  return { load, fill, label, row, expect, fair, today, nice, tidy, checkSets: E.checkSets, signIn, signOut() { const t = ses && ses.access_token; keep(null); me = null; stamp = ''; if (t) http('/auth/v1/logout?scope=local', { method: 'POST' }, t).catch(() => {}); },
    async join(d) { const r = await account({ action: 'join', ...d }); await signIn(d.username, d.password); return r.recovery; }, async recover(d) { const r = await account({ action: 'recover', ...d }); await signIn(d.username, d.password); return r.recovery; },
    submit: (f, swapped, type, sets, date, club) => rpc('submit_match', { p_played_on: date, p_type: type, p_sets: sets, a_left: f[swapped ? 1 : 0], a_right: f[swapped ? 0 : 1], b_left: f[3], b_right: f[2], p_club: club || null }),
    decide: (id, yes) => rpc('decide_match', { p_match: id, p_agree: yes }), fix: (id, sets) => rpc('fix_match', { p_match: id, p_sets: sets }), withdraw: id => rpc('withdraw_match', { p_match: id }),
    rate: async (id, n) => { await rpc('rate_partner', { p_match: id, p_fit: n }); rated[id] = n; }, saveStyle: s => rpc('save_style', { p_side: s.side || null, p_hand: s.hand || null, p_role: s.role || null, p_zone: s.zone || null, p_risk: s.risk || null }),
    saveBack: b => rpc('save_background', { p_age: b.age || null, p_gender: b.gender || null, p_since: b.since || null, p_often: b.often || null, p_main: b.main_sport || null, p_others: b.other_sports || null }), tellMe: async f => { await rpc('tell_me', { p_feature: f }); keen.push(f); }, remove: () => rpc('delete_my_account'),
    get in() { return !!ses; }, get me() { return me; }, get rated() { return rated; }, get style() { return style; }, get back() { return back; }, get keen() { return keen; }, get at() { return at; }, others: () => players.filter(p => me && p.id !== me.id && here(p)).sort((a, b) => a.name.localeCompare(b.name)), find: id => matches.find(m => m.id === id), user: i => by[i] && here(by[i]) ? '@' + by[i].username : '' };
})();
