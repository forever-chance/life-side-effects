'use strict';
// 445 «Взгляды I» (числа и тексты — views445-data.js, окно очереди — views445-win.js).
// Первая часть пункта 8 бэклога «Взгляды и активизм»:
//  1. Вера — ось faith 383 (только она, шкалы веры нет): строка в окне и записи «Праздничный стол» 339 и в записи
//     «Ваша свадьба» / «Гражданский союз» 359/275.80; община верующего героя — новое знакомство «Знакомство в общине»
//     (люди мира, p.comm445) и помощь в беде, пока идёт арка 334 («Община рядом»).
//  2. Активизм через «Новости страны» 333: закон страны, где вы живёте, объявлен в этом месяце (брак, усыновление,
//     донорство, многожёнство, развод 397.1, рабочая неделя, служба, пенсия, аборт из списка настоящих событий) —
//     окно «Новый закон · Тема» (views445, класс «ответ»): подписать письмо, выйти на акцию (задержат — N%: шанс по
//     стране cfg445.risk, число на кнопке = исход chance436, ключ '445|rally|…'), промолчать. Позиция героя — вектор
//     закона · оси 383; слабая позиция — окна нет. Действие чуть укрепляет взгляды (ось — в следующем месяце, только
//     у снимка 383); партнёр, который думает иначе, — напряжение с причиной 'views' 275.47. Задержание — настроение,
//     штраф (spend231 по кнопке), руководитель и результаты 18 у сохранённой company18.
//  3. Волонтёрство 348 — вид «Общественная инициатива» (civic): тем, кто в ней, окна о законах приходят чаще и при
//     слабой позиции.
//  4. Споры за столом: после «Праздничного стола» у одних из родителей — окно «Спор за столом · Имя», если чьи-то
//     оси 383 (personAxes383) далеко от ваших; «Отстоять своё · переубедите — N%» = исход.
// s пишут только ход месяца и кнопки окна; отрисовка не пишет, Math.random игры не тратится (h2752, calm445),
// верхних let/var нет. Продолжение 274 снимает s.views445. Под navigator.webdriver всё — только с window.__views445On.
const B445 = {};
for (const k of ['autonomousMonth', 'show', 'log', 'transformLife274']) if (typeof window[k] === 'function') B445[k] = window[k];
const C445 = cfg445, X445 = T445;

function on445() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__views445On; } catch (e) { return true; } }
function live445() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on445(); }
function t445() { return s?.clock?.ticks ?? 0; }
function h445(k) { return typeof h2752 === 'function' ? h2752('445|' + k) : .5; }
function fin445(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl445(v, a, b) { return Math.max(a, Math.min(b, v)); }
function calm445(key, fn) {
 const keep = Math.random; let a = Math.floor(h445('calm|' + key) * 4294967296) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
function rel445(p, d, key) { if (!p || p.alive === false) return; try { calm445('rel|' + key + '|' + p.id, () => rel(p, d)); } catch (e) { console.error(e); } }
// [м|ж] — герой, <м|ж> — человек g.n; {X} — подстановки.
function fill445(t, o = {}, n = null) {
 const f = s?.gender === 'f';
 return String(t || '')
  .replace(/\[([^\]|]*)\|([^\]]*)\]/g, (m, a, b) => f ? b : a)
  .replace(/<([^>|]*)\|([^>]*)>/g, (m, a, b) => n === 'f' ? b : a)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function heroAx445() { try { return typeof heroAxes383 === 'function' ? heroAxes383() : null; } catch (e) { return null; } }
function personAx445(p) { try { return p && typeof personAxes383 === 'function' ? personAxes383(p) : null; } catch (e) { return null; } }
function faith445(ax) { return fin445((ax || heroAx445() || {}).faith); }
function st445() { return s?.views445 || null; }
function away445(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}
function waits445() { return !!s && ((s.pending || []).some(q => q?.type === 'views445') || (s.director277?.g?.held || []).some(h => h?.q?.type === 'views445')); }
function freq445() { try { return typeof freq277 === 'function' ? freq277('views445') : 1; } catch (e) { return 1; } }
function ym445() { try { if (typeof nowYM333 === 'function') return nowYM333(); } catch (e) {} return fin445(s?.year, 2026) * 12 + fin445(s?.clock?.month); }
function civic445() { return s?.vol348?.cur?.k === 'civic'; }
function partner445() { try { return typeof currentPartner === 'function' ? currentPartner() || null : null; } catch (e) { return null; } }
function rec445(title, text, tag = 'Взгляды') {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('views445');
 try { log(title, text, tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('views445'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}

// ---------- Законы «Новостей страны» 333 ----------
// Вектор закона: ключ cfg445.vec и тема окна; null — не закон, о котором спорят.
function lawOf445(e) {
 if (!e) return null;
 const k = e.kind, v = e.v;
 if (k === 'marry') return ['marry', 'union'].includes(v) ? { vec: 'marry', topic: 'marry' } : null;
 if (k === 'adopt') return v ? { vec: 'adopt', topic: 'adopt' } : null;
 if (k === 'donor') return v ? { vec: 'donor', topic: 'donor' } : null;
 if (k === 'poly') return { vec: 'poly', topic: 'poly' };
 if (k === 'divorce397') return { vec: 'divorce397', topic: 'divorce397' };
 if (k === 'week') return { vec: 'week', topic: 'week' };
 if (k === 'draft') return v && Number.isFinite(+v.m) ? { vec: +v.m > fin445(v.from) ? 'draftUp' : 'draftDown', topic: 'draft' } : null;
 if (k === 'draftBack') return { vec: 'draftUp', topic: 'draftBack' };
 if (k === 'draftEnd') return { vec: 'draftDown', topic: 'draftEnd' };
 if (k === 'draftWomen') return { vec: 'draftWomen', topic: 'draftWomen' };
 if (k === 'retire') return { vec: fin445(v) > 0 ? 'retireUp' : 'retireDown', topic: 'retire' };
 if (k === 'hand') { const id = String(e.id || '').replace(/^r\|/, ''), h = C445.hand[id]; return h ? { vec: h, topic: 'abort' } : null; }
 return null;
}
// Позиция героя: −1 (против) … +1 (за).
function support445(vec, ax = heroAx445()) {
 const v = C445.vec[vec]; if (!v || !ax) return 0;
 let n = 0, w = 0;
 for (const [a, x] of Object.entries(v)) { n += x * fin445(ax[a]); w += Math.abs(x); }
 return w ? Math.round(n / w * 1000) / 1000 : 0;
}
function mainAx445(vec) { const v = C445.vec[vec] || {}; return Object.keys(v).sort((a, b) => Math.abs(v[b]) - Math.abs(v[a]))[0] || 'trad'; }
function risk445(cc = s.country, y = s.year) {
 const r = C445.risk[cc]; if (!r) return C445.riskDef;
 let v = r.s[0][1]; for (const [a, x] of r.s) if (y >= a) v = x;
 return v;
}
function events445(cc) { try { return typeof all333 === 'function' ? all333(cc) : []; } catch (e) { return []; } }
function lawMonth445(z, t) {
 const now = ym445();
 if (z.lcc !== s.country) { z.lcc = s.country; z.lym = now; return; }
 const from = fin445(z.lym, now);
 if (now <= from) return;
 z.lym = now;
 if (now - from > 3) return; // пропущенные месяцы (откат) — тихо
 if (fin445(s.age) < C445.age || away445(t) || (s.pending || []).length || waits445()) return;
 const L = C445.law, gap = L.gap[0] + Math.floor(h445('gap|' + fin445(z.n)) * (L.gap[1] - L.gap[0] + 1));
 if (z.last != null && t - z.last < gap) return;
 const civ = civic445();
 for (const e of events445(s.country)) {
  const a = e.ay * 12 + e.am; if (a <= from || a > now || e.city) continue;
  const law = lawOf445(e); if (!law) continue;
  const sup = support445(law.vec);
  if (Math.abs(sup) < (civ ? L.civicMin : L.min)) continue;
  if (h445('law|' + e.id + '|' + t) >= Math.min(.95, L.p * (civ ? L.civicP : 1) * freq445())) continue;
  s.pending.push({ type: 'views445', k: 'law', e: e.id, t });
  return;
 }
}

// ---------- Окно ----------
function shown445(q) { const z = st445(); if (!z || q.shown445 != null) return; q.shown445 = t445(); z.last = t445(); z.n = fin445(z.n) + 1; }
function skip445(q) {
 if (s.pending[0] === q) s.pending.shift();
 save();
 if (s.pending.length) return resolvePending();
 if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
 render();
}
function close445(q) { if (s.pending[0] === q) s.pending.shift(); }
function show445(title, text, opts) {
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'views445', area: 'Взгляды', build: () => ({ rows: [], need: [], more: [], main: opts.slice(0, 2).map(o => o.label), foot: opts.slice(2).map(o => o.label), text: false, sub: text, mainSecondary: true, moreHint: '' }) };
  try { return show(title, "", opts); } finally { nextCard273 = null; }
 }
 return show(title, text, opts);
}
function lawData445(q) {
 const e = events445(s.country).find(x => x.id === q.e); if (!e) return null;
 const law = lawOf445(e); if (!law) return null;
 const sup = support445(law.vec);
 return { e, law, sup, pro: sup >= 0, topic: X445.law.topic[law.topic] || '' };
}
function shiftPend445(vec, sgn) {
 const z = st445(); if (!z) return;
 const pend = z.pend ??= { ax: {} };
 for (const [a, x] of Object.entries(C445.vec[vec] || {})) {
  const d = Math.sign(x) * sgn; if (!d) continue;
  pend.ax[a] = Math.round((fin445(pend.ax[a]) + C445.law.shift * d * Math.min(1, Math.abs(x))) * 1000) / 1000;
 }
}
function partnerHit445(vec, key) {
 const P = partner445(); if (!P) return '';
 const pa = personAx445(P), ha = heroAx445(), a = mainAx445(vec);
 if (!pa || !ha || Math.abs(fin445(pa[a]) - fin445(ha[a])) < C445.law.partnerGap) return '';
 const go = () => rel445(P, { strain: C445.law.partnerStrain }, key);
 try { typeof withCause27547 === 'function' ? withCause27547('views', go, null, []) : go(); } catch (e) { go(); }
 return fill445(X445.law.partner, { P: P.name });
}
function jail445(D, key) {
 const J = C445.jail, R = risk445();
 let fine = 0;
 try { fine = Math.round(fin445(c().cost) / 12 * J.fine); } catch (e) { fine = 0; }
 if (fine > 0) { try { if (!spend231(fine, 'Штраф')) fine = 0; } catch (e) { fine = 0; } }
 s.mood = cl445(fin445(s.mood, 50) + C445.law.mood.jail, 0, 100);
 let work = '';
 const co = s.job?.company18;
 if (co) {
  co.manager = cl445(fin445(co.manager, 55) + (R >= C445.ban ? J.banBoss : J.boss), 0, 100);
  co.performance = cl445(fin445(co.performance, 50) + J.perf, 0, 100);
  work = X445.law.jailWork;
 }
 const amt = fine > 0 && typeof money === 'function' ? money(fine) : (fine > 0 ? String(fine) : '');
 rec445(fill445(X445.law.recJail, { T: D.topic }), fill445(X445.law.recJailTxt, { X: amt }).replace(/, штраф \.$|, штраф $/, '.') + work);
}
function decideLaw445(q, how, ok) {
 const D = lawData445(q), z = st445(); if (!D || !z) return;
 const L = X445.law, key = 'law|' + q.e + '|' + q.t, sg = D.pro ? 1 : -1;
 (z.acts ??= []).push({ t: t445(), k: D.law.topic, how: how === 'rally' && ok ? 'jail' : how, pro: D.pro });
 if (z.acts.length > 20) z.acts.splice(0, z.acts.length - 20);
 if (how === 'quiet') return;
 shiftPend445(D.law.vec, sg);
 if (how === 'sign') {
  s.mood = cl445(fin445(s.mood, 50) + C445.law.mood.sign, 0, 100);
  const tail = partnerHit445(D.law.vec, key);
  rec445(fill445(L.recSign, { T: D.topic }), (D.pro ? L.recSignFor : L.recSignAgainst) + tail);
  return;
 }
 if (ok) { jail445(D, key); partnerHit445(D.law.vec, key); return; }
 s.mood = cl445(fin445(s.mood, 50) + C445.law.mood.rally, 0, 100);
 const tail = partnerHit445(D.law.vec, key);
 rec445(fill445(L.recRally, { T: D.topic }), (D.pro ? L.recRallyFor : L.recRallyAgainst) + tail);
}
function lawWin445(q) {
 const D = lawData445(q); if (!D) return skip445(q);
 const L = X445.law, R = risk445(), title = fill445(L.title, { T: D.topic.charAt(0).toUpperCase() + D.topic.slice(1) });
 let news = '';
 try { const ft = typeof full333 === 'function' ? full333(D.e) : null; if (ft && ft[1]) news = String(ft[1]).trim() + ' '; } catch (e) {}
 const text = news + (D.pro ? L.forTxt : L.againstTxt) + (civic445() ? L.civic : '') + (R >= C445.ban ? L.riskHigh : R >= .1 ? L.riskMid : L.riskLow);
 const wrap = (how) => (ok) => { if (s.pending[0] !== q) return; close445(q); decideLaw445(q, how, ok); };
 const opts = [
  { label: D.pro ? L.signFor : L.signAgainst, hint: L.signHint, noTry351: true, fn: () => wrap('sign')(false) },
  typeof chanceOpt436 === 'function'
   ? chanceOpt436(L.rally, '445|rally|' + q.e + '|' + q.t, R, ok => wrap('rally')(ok), { word: L.rallyWord, fine: true })
   : { label: L.rally, noTry351: true, fn: () => wrap('rally')(h445('rally|' + q.e + '|' + q.t) < R) },
  { label: L.quiet, hint: L.quietHint, noTry351: true, fn: () => wrap('quiet')(false) }
 ];
 shown445(q);
 return show445(title, text, opts);
}

// ---------- Спор за праздничным столом ----------
function tableOdds445(p) {
 const O = C445.table.odds;
 return Math.round(cl445(O.base + fin445(p?.inner?.trust, 50) * O.trust + fin445(p?.inner?.strain, 10) * O.strain, O.min, O.max) * 100) / 100;
}
// Кто за столом думает иначе: самый далёкий по осям; ось — с самой большой разницей.
function argue445(list) {
 const ha = heroAx445(); if (!ha) return null;
 let best = null;
 for (const p of list || []) {
  const pa = personAx445(p); if (!pa) continue;
  const g = typeof gap383 === 'function' ? fin445(gap383(ha, pa)) : 0;
  if (g < C445.table.gap) continue;
  let ax = null, d = 0;
  for (const a of Object.keys(X445.hol.ax)) { const x = Math.abs(fin445(pa[a]) - fin445(ha[a])); if (x > d) { d = x; ax = a; } }
  if (!ax || d < C445.table.axGap) continue;
  if (!best || g > best.g) best = { p, ax, g };
 }
 return best;
}
function tableSide445(text) {
 const T = String(text || '');
 if (/ — у ваших родителей/.test(T)) return 'mine';
 if (/ — у родителей /.test(T)) return 'theirs';
 if (/ — в двух домах/.test(T)) return 'split';
 return null;
}
function tablePeople445(side) {
 try {
  const ok = p => typeof inCountry339 === 'function' ? inCountry339(p) : !!p && p.alive !== false;
  const mine = typeof myParents339 === 'function' ? myParents339().filter(ok) : [];
  const P = typeof partner339 === 'function' ? partner339() : null;
  const theirs = P && typeof inlawParents339 === 'function' ? inlawParents339(P).filter(ok) : [];
  return side === 'mine' ? mine : side === 'theirs' ? theirs : side === 'split' ? mine.concat(theirs) : mine.concat(theirs);
 } catch (e) { return []; }
}
function tableWin445(q) {
 const p = typeof living === 'function' ? living(q.n) : null;
 if (!p || !X445.hol.ax[q.ax]) return skip445(q);
 const T = X445.table, o = { N: p.name, X: X445.hol.ax[q.ax] }, n = p.gender, key = 'table|' + q.n + '|' + q.t;
 const done = fn => () => { if (s.pending[0] !== q) return; close445(q); try { fn(); } catch (e) { console.error(e); } };
 const opts = [
  typeof chanceOpt436 === 'function'
   ? chanceOpt436(T.push, '445|table|' + q.n + '|' + q.t, tableOdds445(p), ok => done(() => {
    if (ok) { rel445(p, { trust: 2, strain: -1 }, key); rec445(fill445(T.rec, o, n), fill445(T.recOk, o, n), 'Семья'); }
    else { rel445(p, { strain: C445.table.strain }, key); rec445(fill445(T.rec, o, n), fill445(T.recNo, o, n), 'Семья'); }
   })(), { word: T.pushWord })
   : { label: T.push, noTry351: true, fn: done(() => {}) },
  { label: T.calm, hint: T.calmHint, noTry351: true, fn: done(() => rec445(fill445(T.rec, o, n), fill445(T.recCalm, o, n), 'Семья')) },
  { label: T.give, hint: T.giveHint, noTry351: true, fn: done(() => { rel445(p, { affection: 1 }, key); s.mood = cl445(fin445(s.mood, 50) - 1, 0, 100); rec445(fill445(T.rec, o, n), fill445(T.recGive, o, n), 'Семья'); }) }
 ];
 shown445(q);
 return show445(fill445(T.title, o, n), fill445(T.text, o, n), opts);
}
function openWin445(q) {
 if (!live445() || !st445() || fin445(s.age) < C445.age) return skip445(q);
 if (q.k === 'law') { if (away445(t445())) return skip445(q); return lawWin445(q); }
 if (q.k === 'table') return tableWin445(q);
 return skip445(q);
}
window.openWin445 = openWin445;

// ---------- Вера: праздничный стол, свадьба ----------
function holFaith445() {
 const f = faith445(), H = X445.hol;
 if (f >= C445.faith.on) return H.faith;
 if (f <= C445.faith.low) {
  const kin = tablePeople445('both').some(p => faith445(personAx445(p)) >= C445.faith.on);
  return kin ? H.faithKin : H.none;
 }
 return '';
}
if (B445.show) show = function (title, text, ...rest) {
 try {
  if (live445() && typeof T339 !== 'undefined' && title === T339.hol?.title && typeof text === 'string' && text) {
   const A = argue445(tablePeople445('both'));
   text = text + holFaith445() + (A ? fill445(X445.hol.hint, { N: A.p.name, X: X445.hol.ax[A.ax] }) : '');
  }
 } catch (e) { console.error(e); }
 return B445.show.call(this, title, text, ...rest);
};
function wedFaith445() {
 const P = partner445(), hf = faith445() >= C445.faith.on, pf = P ? faith445(personAx445(P)) >= C445.faith.on : false, W = X445.wed;
 if (hf && pf) return W.both;
 if (hf) return W.faith;
 if (pf && P) return fill445(W.partner, { P: P.name }, P.gender);
 return '';
}
if (B445.log) log = function (title, text, ...rest) {
 let side = null;
 try {
  if (live445() && typeof title === 'string') {
   if (typeof T339 !== 'undefined' && title === T339.hol?.rec) {
    side = tableSide445(text);
    if (side && faith445() >= C445.faith.on) text = String(text || '') + X445.hol.recFaith;
   } else if (/^(Ваша свадьба|Гражданский союз)$/.test(title)) text = String(text || '') + wedFaith445();
  }
 } catch (e) { console.error(e); }
 const out = B445.log.call(this, title, text, ...rest);
 try {
  if (side && fin445(s.age) >= C445.age && !waits445()) {
   const A = argue445(tablePeople445(side));
   if (A) s.pending.push({ type: 'views445', k: 'table', n: A.p.id, ax: A.ax, t: t445() });
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Община ----------
function acq445() { return (s.people || []).filter(p => p.alive && p.id !== 'player' && ['Знакомый', 'Друг'].includes(p.role) && p.country === s.country).length; }
function commMonth445(z, t) {
 const M = C445.comm;
 if (faith445() < C445.faith.on || fin445(s.age) < C445.age || away445(t)) return;
 if (z.comm != null && t - z.comm < M.gap) return;
 if (acq445() >= M.few || h445('comm|' + t) >= Math.min(.5, M.p * freq445())) return;
 const city = typeof residenceCity === 'function' ? residenceCity() : s.housing?.city;
 const age = Math.max(18, Math.round(fin445(s.age, 30) + (h445('comm|age|' + t) * 2 - 1) * 10));
 const p = calm445('comm|' + t, () => {
  const q = socialPerson115('Знакомый', age, s.country, city, 'local');
  q.country = s.country; q.city18 = city; q.comm445 = t;
  s.people.push(q); try { enrichPerson(q); } catch (e) { console.error(e); }
  return q;
 });
 z.comm = t;
 if (p) rec445(fill445(X445.comm.meetT, { N: p.name }), fill445(X445.comm.meet, { N: p.name }, p.gender));
}
function arcMonth445(z, t) {
 const A = s.fate334?.arc;
 if (!A || A.t0 == null || z.arc === A.t0 || faith445() < C445.faith.on) return;
 z.arc = A.t0;
 const city = typeof residenceCity === 'function' ? residenceCity() : s.housing?.city;
 const near = (s.people || []).filter(p => p.alive && p.comm445 != null && p.country === s.country && (!city || p.city18 === city));
 if (!near.length && h445('arc|' + A.t0) >= .5) return;
 s.mood = cl445(fin445(s.mood, 50) + C445.comm.arcMood, 0, 100);
 for (const p of near.slice(0, 2)) rel445(p, { affection: C445.comm.arcAff, trust: 1 }, 'arc|' + A.t0);
 rec445(X445.comm.arcT, X445.comm.arc);
}

// ---------- Месяц ----------
function month445() {
 if (!live445()) return;
 const t = t445();
 let z = st445();
 if (!z) { s.views445 = { v: 445, t0: t, mt: t, lcc: s.country, lym: ym445() }; return; }
 if (z.mt === t) return;
 z.mt = t;
 // Ответы прошлого месяца: ось взглядов 383 — только здесь и только у снимка.
 if (z.pend) {
  const V = s.view383;
  if (V?.f != null && V.ax) for (const [k, dv] of Object.entries(z.pend.ax || {})) if (Number.isFinite(V.ax[k])) V.ax[k] = Math.round(cl445(V.ax[k] + dv, -1, 1) * 10000) / 10000;
  delete z.pend;
  try { if (typeof memo383clear === 'function') memo383clear(); } catch (e) {}
 }
 lawMonth445(z, t);
 commMonth445(z, t);
 arcMonth445(z, t);
}
if (B445.autonomousMonth) autonomousMonth = function (...a) {
 const out = B445.autonomousMonth.apply(this, a);
 try { month445(); } catch (e) { window.__err445 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B445.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B445.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.views445) delete F.views445; } catch (e) {}
 return out;
};

// ---------- Волонтёрство 348: «Общественная инициатива» ----------
// Вид добавляется при загрузке, только когда 445 включена (иначе список видов 348 и его броски прежние).
try {
 if (on445() && typeof vol348Kinds !== 'undefined' && typeof vol348Order !== 'undefined' && !vol348Kinds.civic) {
  vol348Kinds.civic = C445.civic; vol348Order.push('civic');
  if (typeof vol348T !== 'undefined') { vol348T.kinds.civic = X445.civic; vol348T.scenes.civic = X445.civicScenes; }
 }
} catch (e) { console.error(e); }
