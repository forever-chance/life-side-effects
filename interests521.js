'use strict';
// 521 «Интересы и вкусы». Увлечения героя (s.hobbies) живут дольше и честнее:
//   1. Растут от практики: законченное занятие — интерес +2 (до 95). Гаснут без практики — прежний учёт 451
//      (hobbyTrack451); когда увлечение, которое было сильным (от 50, от 3 занятий), опускается ниже 30, — одна
//      запись «Увлечение угасло · …», в профиле — «Когда-то».
//   2. «Заражаются» от близких: партнёр, с которым живёте, и самые близкие (close350), у кого есть увлечение, которого у вас
//      нет или оно погасло, — раз в год-два может передать его (h2752): новое увлечение «Увлечение от близкого · …» или
//      «Снова потянуло · …».
//   3. Профиль вкусов одним блоком в «Характер и предпочтения» (рядом с любимым 292): 3–5 интересов, «Когда-то»,
//      любимые и нелюбимые жанры кино (что смотрели 269 и вкусы 275.22) и музыки (292).
//   4. Общее увлечение сближает: законченная встреча, разговор или визит с человеком, у которого с вами общее увлечение, —
//      тепла и близости больше в 1,2 раза, встреча по этому увлечению (кино — кино, ужин — кулинария…) — в 1,5 раза
//      (поверх отдачи 275.87, прибавка не больше 3). В списке встреч — подсказка, в карточке — «Интересы» и «общее
//      увлечение».
// Под navigator.webdriver ход жизни меняется только с window.__int521On. Отрисовка не пишет в s, Math.random не тратится,
// верхних let/var нет.

const B521 = {};
for (const k of ['finishTask', 'autonomousMonth', 'heroRows27542', 'personBuild2731', 'meetingList255', 'transformLife274'])
 B521[k] = typeof window[k] === 'function' ? window[k] : null;
const C521 = cfg521, X521 = T521;

function on521() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__int521On; } catch (e) { return true; } }
function live521() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on521(); }
function t521() { return s?.clock?.ticks ?? 0; }
function h521(k) { return typeof h2752 === 'function' ? h2752('521|' + k) : .5; }
function fin521(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function hob521(k) { try { return typeof hobbies === 'object' && hobbies[k] ? hobbies[k][0] : ''; } catch (e) { return ''; } }
function pick521(list, key) { return list[Math.floor(h521(key) * list.length) % list.length]; }
function fill521(text, p, o = {}) {
 return String(text ?? '')
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, m, f) => p?.gender === 'f' ? f : m)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function rel521(p, d) { const f = () => { try { rel(p, d); } catch (e) {} }; return typeof calm282 === 'function' ? calm282(f) : f(); }

// ---------- Увлечения героя (только чтение) ----------
function clubHobbies521() {
 const out = new Set();
 try { for (const m of s.clubs19?.memberships || []) if (m && m.status === 'active') { const h = clubsCatalog19?.[m.type]?.hobby; if (h && hob521(h)) out.add(h); } } catch (e) {}
 return out;
}
// [{k, i, n, score, club, from}] — все записанные увлечения.
function heroHobbies521() {
 const clubs = clubHobbies521(), out = [];
 for (const [k, h] of Object.entries(s?.hobbies || {})) {
  if (!hob521(k) || !h) continue;
  const i = fin521(h.interest), n = fin521(h.sessions);
  out.push({ k, i, n, club: clubs.has(k), from: h.from521 || null, past: !!h.past27568, score: i + Math.min(20, n) * 1.5 + (clubs.has(k) ? 10 : 0) });
 }
 for (const k of clubs) if (!out.some(x => x.k === k)) out.push({ k, i: 50, n: 0, club: true, from: null, past: false, score: 60 });
 return out;
}
function active521(x) { return x.i >= C521.active && (x.n >= 1 || x.club || !!x.from || x.past); }
function faded521(x) { return !x.club && x.n >= C521.faded.sessions && x.i < C521.faded.interest; }
function heroActive521() { return new Set(heroHobbies521().filter(active521).map(x => x.k)); }

// ---------- Увлечения человека (только чтение: agency55, child55 не заводятся) ----------
const OCC521 = [[/фотограф/i, 'photo'], [/повар|кондитер|пекар|шеф/i, 'cooking'], [/музык|певиц|певец|вокал|композит/i, 'music'],
 [/актёр|актер|актрис|режисс|сценар|кино/i, 'film'], [/тренер|спортсмен|фитнес/i, 'sport'], [/садов|флорист|агроном|озелен/i, 'garden'],
 [/писател|поэт|редактор|библиотек|литерат/i, 'literature']];
function personInt521(p) {
 const out = new Set();
 if (!p) return out;
 for (const k of [...(Array.isArray(p.agency55?.interests) ? p.agency55.interests : []), ...(Array.isArray(p.interests18) ? p.interests18 : [])]) if (hob521(k)) out.add(k);
 try { for (const t of Array.isArray(p.child55?.interests) ? p.child55.interests : []) { const h = typeof clubsCatalog19 !== 'undefined' ? (clubsCatalog19[t]?.hobby || t) : t; if (hob521(h)) out.add(h); } } catch (e) {}
 const occ = String(p.occupation || '') + ' ' + String(p.bio27?.job?.title || '');
 for (const [re, k] of OCC521) if (re.test(occ) && hob521(k)) out.add(k);
 return out;
}
function shared521(p) { if (!p || p.alive === false) return []; const H = heroActive521(); return [...personInt521(p)].filter(k => H.has(k)); }
function kindHobbies521(t) {
 if (!t) return [];
 if (t.kind === 'meeting53') return C521.kinds[t.meeting53] || [];
 if (t.kind === 'teenDate54') return C521.teenKinds[t.teenKind54] || [];
 return [];
}

// ---------- Жанры героя (только чтение) ----------
// Кино: что смотрели (жанры по счёту, от двух фильмов) и вкусы 275.22 (ужасы, мелодрамы, фантастика).
const TASTE521 = { horror: 'Хоррор', melodrama: 'Мелодрама', scifi: 'Фантастика' };
function heroGenres521() {
 const cnt = {}, like = new Set(), no = new Set();
 try {
  const x = s.films269;
  if (x && x.seen && typeof filmById269 === 'function') for (const [id, n] of Object.entries(x.seen)) {
   if (/^G/.test(id) && x.seed == null) continue;
   const f = filmById269(id); if (f?.genre) cnt[f.genre] = fin521(cnt[f.genre]) + fin521(n, 1);
  }
 } catch (e) {}
 for (const [g] of Object.entries(cnt).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 2)) like.add(g);
 try {
  const L = typeof tastesPure27553 === 'function' ? tastesPure27553() : Array.isArray(s.tastes27522) ? s.tastes27522 : [];
  for (const x of L) { const g = TASTE521[x.id]; if (!g) continue; if (x.like) { like.add(g); no.delete(g); } else if (!like.has(g)) no.add(g); }
 } catch (e) {}
 let mlike = [], mno = [];
 try { if (typeof heroMusic292 === 'function' && typeof C292 !== 'undefined' && C292) { const m = heroMusic292(); mlike = [...m.like].slice(0, 2); mno = [...m.no].slice(0, 1); } } catch (e) {}
 return { film: [...like], filmNo: [...no], music: mlike, musicNo: mno };
}
function genreWord521(g) { return (typeof filmGenrePlural269 === 'object' && filmGenrePlural269[g]) || String(g).toLowerCase(); }
function musicWord521(g) { try { return typeof genre292 === 'function' ? genre292(g) : g; } catch (e) { return g; } }

// ---------- Профиль вкусов ----------
function profileRows521() {
 if (!on521() || !s || fin521(s.age) < C521.profile.age) return [];
 const all = heroHobbies521(), act = all.filter(active521).sort((a, b) => b.score - a.score).slice(0, C521.profile.max);
 const rows = [];
 rows.push([X521.rows.interests, act.length ? act.map(x => hob521(x.k) + (x.club ? ' (' + X521.club + ')' : '')).join(', ') : X521.rows.none]);
 const old = all.filter(x => faded521(x) && !act.includes(x)).sort((a, b) => b.n - a.n).slice(0, 3);
 if (old.length) rows.push([X521.rows.faded, old.map(x => hob521(x.k)).join(', ') + X521.fadedTail]);
 if (fin521(s.age) >= 10) {
  const G = heroGenres521(), like = [...G.film.map(genreWord521), ...G.music.map(musicWord521)].filter(Boolean);
  const no = [...G.filmNo.map(genreWord521), ...G.musicNo.map(musicWord521)].filter(Boolean);
  if (like.length) rows.push([X521.rows.genres, like.join(', ')]);
  if (no.length) rows.push([X521.rows.no, no.join(', ')]);
 }
 return rows;
}
if (B521.heroRows27542) heroRows27542 = function (...a) {
 const rows = B521.heroRows27542.apply(this, a);
 try { if (Array.isArray(rows)) for (const [l, v] of profileRows521()) rows.push([esc(l), esc(v)]); } catch (e) { console.error(e); }
 return rows;
};

// ---------- Карточка человека ----------
if (B521.personBuild2731) personBuild2731 = function (p, ...a) {
 const card = B521.personBuild2731.call(this, p, ...a);
 try {
  if (on521() && card && p && p.alive !== false && fin521(p.inner?.trust) >= C521.profile.cardTrust && (p.age ?? 0) >= 6) {
   const ints = [...personInt521(p)].map(hob521).filter(Boolean);
   if (ints.length && Array.isArray(card.more)) card.more.push({ title: X521.card.interests, text: ints.join(', ') + '.' });
   const sh = shared521(p).map(hob521).filter(Boolean);
   if (sh.length && Array.isArray(card.rows)) {
    const note = X521.card.shared + sh.join(', '), now = card.rows.find(r => r.label === 'Сейчас');
    if (now) now.note = [now.note, note].filter(Boolean).join(' · ');
   }
  }
 } catch (e) { console.error(e); }
 return card;
};

// ---------- Список встреч: подсказка «общее увлечение» ----------
if (B521.meetingList255) meetingList255 = function (id, ...r) {
 if (!on521() || !s) return B521.meetingList255.call(this, id, ...r);
 let p = null; try { p = living(id); } catch (e) { p = null; }
 const sh = p ? new Set(shared521(p)) : new Set();
 if (!sh.size || typeof meetingKinds53 !== 'object') return B521.meetingList255.call(this, id, ...r);
 const real = show;
 show = function (title, text, opts, ...x) {
  show = real;
  try {
   if (Array.isArray(opts)) for (const o of opts) {
    if (!o || o.disabled) continue;
    const kind = Object.keys(meetingKinds53).find(k => meetingKinds53[k]?.name === o.label);
    if (kind && (C521.kinds[kind] || []).some(k => sh.has(k))) o.hint = [o.hint, X521.hint].filter(Boolean).join(' · ');
   }
  } catch (e) { console.error(e); }
  return real.call(this, title, text, opts, ...x);
 };
 try { return B521.meetingList255.call(this, id, ...r); } finally { show = real; }
};

// ---------- finishTask: практика растит интерес, общее увлечение сближает ----------
function person521(t) {
 const id = t.kind === 'meeting53' ? t.person53 : t.kind === 'teenDate54' ? t.person54 : t.targetId;
 return id ? s.people?.find(p => p.id === id && p.alive !== false) || null : null;
}
if (B521.finishTask) finishTask = function (t, ...a) {
 if (!t || !s || s.dead || !on521()) return B521.finishTask.call(this, t, ...a);
 const kind = t.kind, was = t.state;
 if (kind === 'hobby') {
  const out = B521.finishTask.call(this, t, ...a);
  try {
   const h = s.hobbies?.[t.hobby];
   if (h && t.state === 'completed' && was !== 'completed') h.interest = Math.min(C521.max, Math.max(fin521(h.interest), fin521(h.interest) + C521.grow));
  } catch (e) { console.error(e); }
  return out;
 }
 if (!['meeting53', 'visit', 'talk', 'teenDate54'].includes(kind) || was === 'completed' || was === 'cancelled') return B521.finishTask.call(this, t, ...a);
 let p = null, pre = null, sh = [], hk = [];
 try {
  p = person521(t);
  if (p && p.inner) { sh = shared521(p); hk = kindHobbies521(t).filter(k => sh.includes(k)); pre = { a: fin521(p.inner.affection), b: fin521(p.bond), head: s.log?.[0] }; }
 } catch (e) { pre = null; }
 const out = B521.finishTask.call(this, t, ...a);
 try {
  if (pre && sh.length && t.state === 'completed' && !s.dead) {
   const M = hk.length ? C521.meet.kind : C521.meet.shared, cap = C521.meet.cap;
   const da = fin521(p.inner.affection) - pre.a, db = fin521(p.bond) - pre.b;
   if (da > 0) p.inner.affection = Math.min(100, Math.round((fin521(p.inner.affection) + Math.min(cap, da * (M - 1))) * 10) / 10);
   if (db > 0) { p.bond = Math.min(100, Math.round(fin521(p.bond) + Math.min(cap, db * (M - 1)))); p.lastBond = p.bond; }
   if (hk.length && (da > 0 || db > 0)) {
    let e = null; for (const x of s.log || []) { if (x === pre.head) break; if (String(x.text || '').includes(p.name)) { e = x; break; } }
    if (e && !e.v521) { e.v521 = 1; const old = e.text; e.text = String(e.text || '') + fill521(pick521(X521.meetAdd, 'm|' + t.id), p, { H: hob521(hk[0]) }); const cp = e.timeline88Id != null ? s.timeline88?.events?.[e.timeline88Id] : null; if (cp && cp.text === old) cp.text = e.text; }
   }
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Месяц: заражение и угасание ----------
function rec521(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('int521');
 try { log(title, text, X521.tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('int521'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function away521(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}
function catchCands521() {
 const C = C521.catch, P = typeof currentPartner === 'function' ? currentPartner() : null, H = heroHobbies521(), act = new Set(H.filter(active521).map(x => x.k));
 const out = [];
 for (const p of s.people || []) {
  if (!p || p.alive === false || fin521(p.age) < 6) continue;
  const isP = P && P.id === p.id && (typeof livesWith75 === 'function' ? livesWith75(p) : !!p.cohabit);
  let close = false; try { close = typeof close350 === 'function' ? close350(p) : false; } catch (e) { close = false; }
  if (!isP && !(close && fin521(p.bond) >= C.bond)) continue;
  for (const k of personInt521(p)) if (!act.has(k)) out.push({ p, k, w: isP ? C.partner : C.close, old: H.find(x => x.k === k) || null });
 }
 return out;
}
function month521() {
 if (!live521()) return;
 const t = t521(), z = s.int521;
 if (!z || z.v !== 521) {
  const pk = {}, gone = {};
  for (const x of heroHobbies521()) { pk[x.k] = x.i; if (faded521(x)) gone[x.k] = t; }
  s.int521 = { v: 521, t0: t, mt: t, ct: t, pk, gone, n: 0 };
  return;
 }
 if (z.mt === t) return;
 z.mt = t;
 // Угасание: было сильным — опустилось ниже порога.
 for (const x of heroHobbies521()) {
  z.pk[x.k] = Math.max(fin521(z.pk[x.k]), x.i);
  if (x.i >= C521.faded.peak && z.gone[x.k] != null) delete z.gone[x.k];
  if (z.gone[x.k] == null && faded521(x) && fin521(z.pk[x.k]) >= C521.faded.peak && fin521(s.age) >= C521.catch.age) {
   z.gone[x.k] = t;
   rec521(fill521(X521.fadeTitle, null, { H: hob521(x.k) }), fill521(pick521(X521.fadeText, 'f|' + x.k + '|' + t), null, { H: hob521(x.k) }));
   break;
  }
 }
 // Заражение от близких.
 const C = C521.catch;
 if (fin521(s.age) < C.age || t - fin521(z.ct, t) < C.gap || away521(t)) return;
 const L = catchCands521(); if (!L.length) return;
 const sum = Math.min(C.cap, L.reduce((n, x) => n + x.w, 0));
 if (h521('c|' + t) >= sum) return;
 let r = h521('cw|' + t) * L.reduce((n, x) => n + x.w, 0), c = L[L.length - 1];
 for (const x of L) { if (r < x.w) { c = x; break; } r -= x.w; }
 const H = hob521(c.k);
 s.hobbies ??= {};
 const h = s.hobbies[c.k];
 if (h) {
  h.interest = Math.min(C521.max, Math.max(fin521(h.interest), C521.active) + C.revive);
  h.from521 ??= c.p.id;
  rec521(fill521(X521.reviveTitle, c.p, { H }), fill521(pick521(X521.reviveText, 'rt|' + t), c.p, { N: c.p.name, H }));
 } else {
  s.hobbies[c.k] = { interest: C.start[0] + Math.round(h521('cs|' + t) * (C.start[1] - C.start[0])), sessions: 0, from521: c.p.id };
  rec521(fill521(X521.catchTitle, c.p, { H }), fill521(pick521(X521.catchText, 'ct|' + t), c.p, { N: c.p.name, H }));
 }
 try { remember(c.p, 'Вы втянулись в «' + H + '» — с ' + (c.p.gender === 'f' ? 'её' : 'его') + ' подачи.'); } catch (e) {}
 z.ct = t; z.n = fin521(z.n) + 1;
}
if (B521.autonomousMonth) autonomousMonth = function (...a) {
 const out = B521.autonomousMonth.apply(this, a);
 try { month521(); } catch (e) { window.__err521 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B521.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B521.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.int521) delete F.int521; } catch (e) {}
 return out;
};
