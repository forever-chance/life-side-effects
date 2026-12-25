'use strict';
// 499 «Приёмный ребёнок как фон» (данные — adopt499-data.js, окно — adopt499-win.js).
// Малая доля новых жизней (adopt499Cfg.share, по зерну жизни h2752): герой с рождения приёмный — его усыновили
// младенцем, а мама и папа, которые есть в игре, — приёмные родители (в древе 90 — связь «Усыновление»: обёртка
// treeGraph90 только читает). Своей механики опеки нет: родители — прежние люди с ролями «Мать»/«Отец», деньги семьи,
// опека 136/300, братья и сёстры 274 — как у всех; adoption141 (усыновление из приёмной семьи) не трогается.
// Как герой узнаёт — план при старте (s.adopt499.plan): расскажут родители (возраст по долям), сам найдёт документы,
// или только тест ДНК 431 (совпадений с родителями нет — обёртки dnaKin431, dnaOrigins431, dnaLines431). Сцена
// «Правда об усыновлении» — один раз, окном через шлюз 277b (очередь 'adopt499', класс «ответ»), с вариантами; ответ
// двигает отношения с родителями (rel под calm282) и настроение. Узнавшему взрослому — «Найти действие» → «Родная семья».
// Под navigator.webdriver всё выключено без window.__adopt499On. Отрисовка не пишет в s, Math.random игры не тратится,
// верхних let/var нет. Продолжение 274 снимает s.adopt499.
const B499a = {};
for (const k of ['start', 'autonomousMonth', 'treeGraph90', 'dossierBirthStory87', 'dnaKin431', 'dnaOrigins431', 'dnaLines431', 'dnaTake431',
 'actionCatalog24', 'transformLife274', 'portraitParents33'])
 B499a[k] = typeof window[k] === 'function' ? window[k] : null;
function on499a() { try { return !!s && (!(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__adopt499On); } catch (e) { return false; } }
function fin499a(x, d = 0) { x = Number(x); return Number.isFinite(x) ? x : d; }
function t499a() { return fin499a(s?.clock?.ticks); }
function h499a(k) { return typeof h2752 === 'function' ? h2752('499a|' + k) : .5; }
function z499a() { return s && s.adopt499 && typeof s.adopt499 === 'object' ? s.adopt499 : null; }
function adopted499() { const z = z499a(); return !!(z && z.on); }
function plural499a(n, f) { n = Math.abs(n) % 100; const n1 = n % 10; return n > 10 && n < 20 ? f[2] : n1 > 1 && n1 < 5 ? f[1] : n1 === 1 ? f[0] : f[2]; }
function moText499a(m) { return m + ' ' + plural499a(m, T499a.mo); }
function pars499a() {
 const z = z499a(), ids = new Set(z?.par || []);
 const L = (s?.people || []).filter(p => p && p.alive && ['Мать', 'Отец'].includes(p.role) && (!ids.size || ids.has(p.id)));
 return L.sort((a, b) => (a.role === 'Мать' ? 0 : 1) - (b.role === 'Мать' ? 0 : 1));
}
function parWord499a(L, cap) {
 const P = T499a.par, mom = L.some(p => p.role === 'Мать'), dad = L.some(p => p.role === 'Отец');
 const k = mom && dad ? 'both' : mom ? 'mom' : dad ? 'dad' : 'both';
 return cap ? P[k + 'C'] : P[k];
}
// [м|ж] — герой, <м|ж> — родитель o.one; {X} — подстановки (ключи из заглавных букв).
function fill499a(text, o = {}) {
 const one = o.one || null;
 return String(text ?? '')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/<([^<>|]*)\|([^<>]*)>/g, (_, m, f) => one?.gender === 'f' || one?.role === 'Мать' ? f : m)
  .replace(/\{([A-Z]+)\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function rec499a(head, text, o = {}) {
 const n0 = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('adopt499');
 try { log(fill499a(head, o), fill499a(text, o), T499a.area, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('adopt499'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== n0;
}

// ======================= Старт =======================
function band499a(L, r) { let a = r, sum = L.reduce((n, x) => n + x[2], 0) || 1; for (const [lo, hi, w] of L) { a -= w / sum; if (a < 0) return [lo, hi]; } return L[L.length - 1].slice(0, 2); }
function between499a(lo, hi, r) { return lo + Math.floor(r * (hi - lo + 1)); }
function plan499a() {
 const C = adopt499Cfg, A = fin499a(s.age), out = { mo: between499a(C.mo[0], C.mo[1], h499a('mo')), known: 0, plan: null };
 if (A < 18) {
  const r = h499a('plan');
  if (r < C.birth.tell) { const [lo, hi] = band499a(C.birth.tellAge, h499a('band')); out.plan = { k: 'tell', age: between499a(lo, hi, h499a('age')) }; }
  else if (r < C.birth.tell + C.birth.found) out.plan = { k: 'found', age: between499a(C.birth.foundAge[0], C.birth.foundAge[1], h499a('age')) };
 } else {
  const r = h499a('plan');
  if (r < C.adult.known) out.known = 1;
  else if (r < C.adult.known + C.adult.tell) out.plan = { k: 'tell', age: A + between499a(C.adult.tellIn[0], C.adult.tellIn[1], h499a('age')) };
 }
 return out;
}
function setup499a() {
 if (!s || s.dead || s.adopt499) return false;
 if (typeof continuing274 !== 'undefined' && continuing274) return false;
 if (h499a('share') >= adopt499Cfg.share) return false;
 const L = (s.people || []).filter(p => p && p.alive && ['Мать', 'Отец'].includes(p.role));
 if (!L.length) return false;
 const P = plan499a();
 s.adopt499 = { v: 499, on: 1, t0: t499a(), age0: fin499a(s.age), mo: P.mo, par: L.map(p => p.id), known: P.known, src: P.known ? 'early' : null, plan: P.plan, q: null, dnaT: null };
 repaint499a();
 const o = { M: moText499a(P.mo), P: parWord499a(L), PC: parWord499a(L, true) };
 rec499a(T499a.rec, fin499a(s.age) < 18 ? T499a.recBorn : P.known ? T499a.recKnown : T499a.recAdultQuiet, o);
 return true;
}
// 499 (рецензия): портрет героя игра подбирает при старте «в родителей» (portraitParents33 → compatiblePortraits49 —
// тон кожи и волосы мамы и папы, source 'family49'). У приёмного ребёнка внешность от приёмных родителей не наследуется:
// для героя родителей у портрета нет, а уже выбранный «семейный» портрет подбирается заново (по происхождению, как у
// усыновлённого 49). Портрет, выбранный на экране новой жизни (creation36), не трогается. Подбор — visualHash49, без Math.random.
if (B499a.portraitParents33) portraitParents33 = function (p, ...a) {
 try { if (p && p === s && on499a() && adopted499()) return []; } catch (e) {}
 return B499a.portraitParents33.call(this, p, ...a);
};
function repaint499a() {
 try {
  if (!s.portrait33 || s.portrait33.source !== 'family49' || typeof assignPortrait33 !== 'function') return;
  const keep = s.portrait33, look = s.appearance49, V = s.visual49, held = V?.holders?.player;
  // счёт «сколько раз портрет выдан» (visual49.used) — без старого портрета героя: новый засчитает rememberVisual49
  if (V && held === keep.id) { delete V.holders.player; if (V.used?.[held] > 0) V.used[held]--; }
  delete s.portrait33;
  try { assignPortrait33(s); } catch (e) { console.error(e); }
  if (!s.portrait33) { s.portrait33 = keep; if (look) s.appearance49 = look; if (V && held === keep.id) { V.holders.player = held; V.used[held] = (V.used[held] || 0) + 1; } }
 } catch (e) { console.error(e); }
}
if (B499a.start) start = function (...a) {
 const out = B499a.start.apply(this, a);
 try { if (on499a() && setup499a() && typeof render === 'function') render(); } catch (e) { console.error(e); }
 return out;
};

// ======================= Когда узнаёт =======================
const famRe499a = /(289|291|298|300|303|307|311|324|338|339|342|363|410|445|446|447|452|461)$|^(kid|move)2781$/;
function waits499a(re) { return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || ''))); }
function mine499aWaits() { return (s?.pending || []).some(q => q?.type === 'adopt499') || (s?.director277?.g?.held || []).some(h => h?.q?.type === 'adopt499'); }
function canTell499a() {
 const L = pars499a(); if (!L.length) return false;
 if (fin499a(s.age) < 18) return typeof homeParents298 === 'function' ? homeParents298().length > 0 : true;
 return L.some(p => p.country === s.country);
}
function due499a(z, T) {
 if (z.known || z.q != null) return null;
 if (z.dnaT != null && T > z.dnaT) return 'dna';
 const P = z.plan; if (!P) return null;
 if (fin499a(s.age) < P.age) return null;
 if (P.k === 'tell') {
  if (canTell499a()) return 'tell';
  if (fin499a(s.age) < 17) { z.plan = { k: 'found', age: Math.max(13, fin499a(s.age) + 1) }; return null; }
  if (fin499a(s.age) >= adopt499Cfg.lastAge) { z.plan = null; return null; }
  z.plan = { k: 'tell', age: fin499a(s.age) + 1 }; return null;
 }
 if (P.k === 'found') {
  if (fin499a(s.age) >= 13 && pars499a().length) return 'found';
  if (fin499a(s.age) >= adopt499Cfg.lastAge) { z.plan = null; return null; }
  z.plan = { k: 'found', age: fin499a(s.age) + 1 }; return null;
 }
 return null;
}
// 499 (правка): окно с выбором — не раньше adopt499Cfg.small (6) лет, по правилу 300. Рассказали в 4–5 — только
// запись детским текстом (знает с детства); с долей back.p ребёнок сам вернётся к теме в back.age лет — окно 'back'.
function small499a(z, T) {
 const L = pars499a(), one = L.length === 1 ? L[0] : null, o = { one, PC: parWord499a(L, true), P: parWord499a(L) }, C = adopt499Cfg;
 z.known = 1; z.src = 'tell'; z.t = T; z.pick = 'small'; z.plan = null; z.dnaT = null;
 const f = C.fx.small || {};
 if (L.length && (f.aff || f.trust || f.strain)) relAll499a(L, { affection: f.aff || 0, trust: f.trust || 0, strain: f.strain || 0 });
 if (C.back && h499a('back') < C.back.p) z.back = { age: between499a(C.back.age[0], C.back.age[1], h499a('backAge')) };
 try { for (const p of L) remember(p, 'та сказка о том, как вас нашли'); } catch (e) {}
 rec499a(T499a.head, one ? T499a.small.one : T499a.small.pl, o);
}
function backDue499a(z) {
 const b = z.back; if (!b || b.done || b.q != null) return false;
 const A = fin499a(s.age);
 if (A >= 18) { b.done = 'late'; return false; }
 return A >= fin499a(b.age, 99) && canTell499a();
}
function month499a() {
 const z = z499a(); if (!z || !z.on || s.dead) return;
 const T = t499a();
 if (z.mt === T) return; z.mt = T;
 if (z.known) {
  if (!backDue499a(z)) return;
  if ((s.pending || []).length || waits499a(famRe499a) || mine499aWaits()) return;
  z.back.q = T;
  s.pending.push({ type: 'adopt499', k: 'back', t: T, node: 'adopt|' + T });
  return;
 }
 if (z.q != null) return;
 if ((s.pending || []).length || waits499a(famRe499a) || mine499aWaits()) return;
 try { if (typeof heroAway416 === 'function' && heroAway416(T) && fin499a(s.age) >= 18) return; } catch (e) {}
 const k = due499a(z, T); if (!k) return;
 if (k === 'tell' && fin499a(s.age) < fin499a(adopt499Cfg.small, 6)) { small499a(z, T); return; }
 z.q = T;
 s.pending.push({ type: 'adopt499', k, t: T, node: 'adopt|' + T });
}
if (B499a.autonomousMonth) autonomousMonth = function (...a) {
 const out = B499a.autonomousMonth.apply(this, a);
 try { if (on499a() && s && !s.dead) month499a(); } catch (e) { console.error(e); }
 return out;
};

// ======================= Окно =======================
function relAll499a(L, d) { for (const p of L) { try { if (typeof calm282 === 'function') calm282(() => rel(p, d)); else rel(p, d); } catch (e) { console.error(e); } } }
function vars499a(q) {
 const L = pars499a(), A = fin499a(s.age), C = adopt499Cfg.fx, O = T499a.o, R = T499a.r;
 const one = L.length === 1 ? L[0] : null, o = { one, PC: parWord499a(L, true), P: parWord499a(L) };
 const act = (key, rkey) => () => {
  if (s.pending[0] !== q) return;
  s.pending.shift();
  const z = z499a(); if (!z) return;
  if (q.k === 'back') { if (z.back) { z.back.done = 1; z.back.pick = key; z.back.t = t499a(); } }
  else { z.known = 1; z.src = q.k; z.t = t499a(); z.pick = key; z.plan = null; z.dnaT = null; }
  const f = C[key] || {};
  if (L.length && (f.aff || f.trust || f.strain)) relAll499a(L, { affection: f.aff || 0, trust: f.trust || 0, strain: f.strain || 0 });
  if (f.mood) s.mood = Math.max(0, Math.min(100, fin499a(s.mood) + f.mood));
  if (key === 'search') z.search = t499a();
  try { for (const p of L) remember(p, 'тот разговор об усыновлении'); } catch (e) {}
  rec499a(T499a.head, R[rkey || key], o);
 };
 const op = (label, key, rkey) => ({ label, noTry351: true, fn: act(key, rkey) });
 let text, opts;
 if (q.k === 'back') {
  text = fill499a(one ? T499a.back.one : T499a.back.pl, o);
  opts = [op(O.hug, 'hug'), op(O.ask, 'ask'), op(O.run, 'run')];
 } else if (q.k === 'tell') {
  const band = A < 10 ? 'kid' : A < 18 ? 'teen' : 'adult', V = T499a.tell[band];
  text = fill499a(one ? V.one : V.pl, o);
  opts = A < 18 ? [op(O.hug, 'hug'), op(O.ask, 'ask'), op(O.run, 'run')] : [op(O.hug, 'hug'), op(O.askAdult, 'ask'), op(O.runAdult, 'run', 'runAdult')];
 } else if (q.k === 'found') {
  text = fill499a(T499a.found, o);
  opts = [op(O.direct, 'direct'), op(O.hide, 'hide'), op(O.hurt, 'hurt')];
 } else {
  text = fill499a(T499a.dna, o);
  opts = [op(O.call, 'call'), op(O.search, 'search'), op(O.keep, 'keep')];
 }
 return { title: T499a.head, text, opts };
}
function openWin499a(q) {
 const skip = () => {
  s.pending.shift();
  const z = z499a(); if (z && !z.known) z.q = null;
  if (z && q.k === 'back' && z.back && !z.back.done) z.back.q = null;
  try { save(); } catch (e) {}
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 const z = z499a();
 if (!s || s.dead || !on499a() || !z || !z.on) return skip();
 if (q.k === 'back' ? !(z.known && z.back && !z.back.done && fin499a(s.age) < 18) : z.known) return skip();
 if (q.k === 'tell' && fin499a(s.age) < fin499a(adopt499Cfg.small, 6)) { small499a(z, t499a()); return skip(); }
 if ((q.k === 'tell' || q.k === 'back') && !canTell499a()) return skip();
 const v = vars499a(q);
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'adopt499', area: T499a.area, build: () => ({ rows: [], need: [], more: [], main: v.opts.slice(0, 2).map(x => x.label), foot: v.opts.slice(2).map(x => x.label), text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
window.openWin499a = openWin499a;

// ======================= Древо, досье, тест ДНК =======================
if (B499a.treeGraph90) treeGraph90 = function (...a) {
 const g = B499a.treeGraph90.apply(this, a);
 try {
  const z = z499a();
  if (on499a() && z && z.on && g && Array.isArray(g.edges)) {
   const ids = new Set(z.par || []);
   g.edges = g.edges.map(e => e && e.b === 'player' && ids.has(e.a) && e.kind === 'kin' ? { ...e, kind: 'adopted' } : e);
  }
 } catch (e) { console.error(e); }
 return g;
};
if (B499a.dossierBirthStory87) dossierBirthStory87 = function (b, ...a) {
 const html = B499a.dossierBirthStory87.call(this, b, ...a);
 try {
  const z = z499a();
  if (on499a() && z && z.on) return html + '<p class="adopt499">' + esc(fill499a(T499a.dossier, { M: moText499a(z.mo) })) + '</p>';
 } catch (e) { console.error(e); }
 return html;
};
// 499 (рецензия): по крови приёмному ребёнку родня только его собственные потомки (дети, внуки) — у них u 0 по древу;
// родня через приёмных родителей (u > 0) — нет. Раньше обёртка отдавала пустой список и теряла и детей.
if (B499a.dnaKin431) dnaKin431 = function (...a) {
 if (!(on499a() && adopted499()) || typeof blood431 !== 'function') return B499a.dnaKin431.apply(this, a);
 const keep = blood431;
 blood431 = function (p, ...b) {
  if (!keep.call(this, p, ...b)) return false;
  let r = null; try { r = typeof kinRelation2757 === 'function' ? kinRelation2757(p) : null; } catch (e) { r = null; }
  return !!r && r.kind === 'blood' && fin499a(r.u, 1) === 0;
 };
 try { return B499a.dnaKin431.apply(this, a); } finally { blood431 = keep; }
};
if (B499a.dnaOrigins431) dnaOrigins431 = function (...a) {
 if (!(on499a() && adopted499()) || typeof parents431 !== 'function') return B499a.dnaOrigins431.apply(this, a);
 const keep = parents431; parents431 = () => [];
 try { return B499a.dnaOrigins431.apply(this, a); } finally { parents431 = keep; }
};
if (B499a.dnaLines431) dnaLines431 = function (R, ...a) {
 const out = B499a.dnaLines431.call(this, R, ...a);
 try {
  const z = z499a();
  if (on499a() && z && z.on && R && fin499a(R.t) >= fin499a(z.t0) && typeof out === 'string') return out + '\n\n' + T499a.dnaLine;
 } catch (e) { console.error(e); }
 return out;
};
if (B499a.dnaTake431) dnaTake431 = function (...a) {
 const out = B499a.dnaTake431.apply(this, a);
 try { const z = z499a(); if (out && on499a() && z && z.on && !z.known && z.dnaT == null) z.dnaT = t499a(); } catch (e) { console.error(e); }
 return out;
};
function familyMenu499a() {
 const opts = [];
 if (typeof dnaMenu431 === 'function') opts.push({ label: T499a.actionDna, fn: () => dnaMenu431() });
 opts.push({ label: T499a.actionClose, fn: () => {} });
 show(T499a.action, T499a.actionText, opts);
}
if (B499a.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B499a.actionCatalog24.apply(this, a);
 try {
  const z = z499a();
  if (on499a() && z && z.on && z.known && !s.dead && fin499a(s.age) >= 18 && Array.isArray(list))
   list.push({ id: 'adopt499', group: 'Семья', label: T499a.action, keywords: T499a.actionKw, reason: '', fn: () => familyMenu499a() });
 } catch (e) { console.error(e); }
 return list;
};
if (B499a.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B499a.transformLife274.call(this, F, O, ...r);
 try { if (F && F.adopt499) delete F.adopt499; } catch (e) {}
 return out;
};
// Семейные окна других сборок ждут сцену усыновления (как 477, 452).
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || (on499a() && mine499aWaits()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}
