'use strict';
// 476 «Мечты и переломы II» (числа и тексты — dreams476-data.js, окно пересмотра — dreams476-win.js).
//   1. Детская мечта: в 7–10 лет у героя-ребёнка появляется мечта (по увлечениям, кружкам, родителям, стране — h2752):
//      «стать врачом», «увидеть море», «свою собаку», «свою группу»… — запись «Детская мечта · …» и строка в «Целях».
//      В 16–18 и около тридцати — окно пересмотра: держаться, отпустить или сделать взрослой целью 296. Сбылась — запись
//      «Мечта сбылась · …» и факт финала 309.
//   2. Переломы II — вторая волна 379 на её же окне, плане и паузах: «Рано опустевший дом» (дети съехали, а вам нет
//      сорока), «Шестьдесят: что дальше», «Семьдесят». Варианты — прежние окна или цели 296, последний — «оставить как есть».
//   3. «А если бы…»: через 5–15 лет после важной развилки журнала 306 — мысль 277.1 с честным «что было бы» из итогов 309
//      (только если оно есть); кнопка — окно развилки с «Вернуться к развилке» 439 (если ранняя копия есть) и «Траекторией».
// Деньги не трогаются; отрисовка и окна не пишут (кроме ответа кнопкой); случайные числа игры не тратятся (h2752);
// старое сохранение — первый месяц только снимок; продолжение 274 — заново. Под navigator.webdriver без
// window.__dreams476On всё выключено.

const B476 = {};
for (const k of ['autonomousMonth', 'transformLife274', 'candidateList2771', 'still2771', 'acts2771', 'facts309', 'goalsHTML296', 'goalsMenu296', 'cond379', 'vars379', 'tok379'])
 B476[k] = typeof window[k] === 'function' ? window[k] : null;
const C476 = cfg476;

// ---------- Общее ----------
function on476() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__dreams476On; } catch (e) { return true; } }
function t476() { return s?.clock?.ticks ?? 0; }
function h476(k) { return typeof h2752 === 'function' ? h2752('476|' + k) : .5; }
function fin476(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function pick476(list, k) { return Array.isArray(list) && list.length ? list[Math.floor(h476(k) * list.length) % list.length] : (list || ''); }
function cap476(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
function plural476(n, a, b, c) { return typeof plural273 === 'function' ? plural273(n, a, b, c) : c; }
function yrs476(n) { n = Math.max(1, Math.round(fin476(n, 1))); return n + ' ' + plural476(n, 'год', 'года', 'лет'); }
function given476(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
// [м|ж] — герой; {м|ж} — человек (g); {X} — подстановки.
function fill476(text, o = {}, g) {
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => g === 'f' ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function rd476() { return s?.dreams476 || null; }
function st476() {
 const z = s.dreams476 ??= { v: 476, init: null, mt: null, d: null, rv: {}, fk: null, fkDone: [], fkN: 0, fkLast: null };
 z.rv ??= {}; z.fkDone ??= [];
 return z;
}
function freq476() { try { return typeof freq277 === 'function' ? fin476(freq277('dreams476'), 1) : 1; } catch (e) { return 1; } }
function rec476(ctx, title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push(ctx);
 try { log(title, text, 'Жизнь', ctx === 'dreams476i'); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(ctx); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function mood476(d) { if (!d) return; s.mood = typeof clamp === 'function' ? clamp(fin476(s.mood, 50) + d) : Math.max(0, Math.min(100, fin476(s.mood, 50) + d)); }
function city476() { try { return typeof residenceCity === 'function' ? residenceCity() : s.housing?.city || ''; } catch (e) { return s.housing?.city || ''; } }
function waits476(re) { return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || ''))); }
// Окна семьи и судьбы (как у 379): пересмотр их ждёт.
const fam476 = /(289|291|298|300|303|307|311|324|334|337|338|339|342|359|361|363|379)$|^(kid|move)2781$|^dx281$/;

// ---------- 1. Детская мечта ----------
function seaPlace476(cc, city) { try { return typeof seaPlace435 === 'function' && !!seaPlace435(cc, city); } catch (e) { return false; } }
function dogs476() {
 return (s.pets || []).filter(p => p && p.alive !== false && p.kind === 'dog' && (typeof familyPetMine270 !== 'function' || familyPetMine270(p))).map(p => p.id);
}
function parents476() { return (s.people || []).filter(p => p && p.alive !== false && ['Мать', 'Отец'].includes(p.role)); }
function hobbyN476(h) { return fin476(s.hobbies?.[h]?.sessions); }
function clubOn476(type) { return (s.clubs19?.memberships || []).some(m => m && m.status === 'active' && m.type === type); }
// Вес мечты: что вокруг ребёнка (родители, увлечения, кружки, дом, страна).
function seedW476(k) {
 const D = C476.dreams[k]; if (!D) return 0;
 let w = fin476(D.w, 1);
 const P = parents476(), occ = P.map(p => String(p.occupation || '')).join(' | ');
 if (D.parent && D.parent.test(occ)) w *= 3;
 if (D.hobby && s.hobbies?.[D.hobby]) w *= 2.5;
 if (D.club && clubOn476(D.club)) w *= 2.5;
 switch (k) {
  case 'sea': if (seaPlace476(s.country, city476())) w = 0; break;
  case 'dog': if ((s.pets || []).some(p => p && p.alive !== false && p.kind === 'dog')) w = 0; else if ((s.pets || []).some(p => p && p.alive !== false)) w *= 1.3; break;
  case 'house': w *= s.housing?.mode === 'own' ? .5 : s.background === 'low' ? 1.6 : 1; break;
  case 'abroad': if (P.some(p => p.country && p.country !== s.country)) w *= 2; break;
  case 'band': if (/музык|певиц|певец/i.test(occ)) w *= 2; break;
  case 'art': if (/художни|дизайн|иллюстр/i.test(occ)) w *= 2; break;
  case 'sport': if (/тренер|спорт/i.test(occ)) w *= 2; break;
 }
 return w;
}
function seedKind476() {
 const ks = Object.keys(C476.dreams), ws = ks.map(seedW476), sum = ws.reduce((a, b) => a + b, 0);
 if (!(sum > 0)) return null;
 let r = h476('kind|' + (s.visualSeed33 || '') + '|' + (s.saveId || '')) * sum;
 for (let i = 0; i < ks.length; i++) { r -= ws[i]; if (r < 0) return ks[i]; }
 return ks[ks.length - 1];
}
function seedAge476() { const A = C476.seed.age; return A[0] + Math.floor(h476('seedAge|' + (s.visualSeed33 || '')) * (A[1] - A[0] + 1)); }
function seedMonth476(z, t) {
 if (z.d || s.dead) return false;
 const a = fin476(s.age), A = seedAge476();
 if (a < A || a > C476.seed.last) return false;
 if (a === A && h476('seed|' + t) >= C476.seed.p) return false;
 const k = seedKind476(); if (!k) return false;
 z.d = { k, t0: t, a0: a, cc0: s.country, city0: city476(), dogs0: dogs476(), st: 'on' };
 rec476('dreams476o', T476.rec + ' · ' + T476.name[k], fill476(pick476(T476.seed[k], 'seedText|' + t)));
 return true;
}
// Профессия мечты — нынешняя работа или любая, где вы уже работали.
function profIn476(re) {
 if (!re) return false;
 const name = id => { try { return typeof profession16 === 'function' ? profession16(id)?.name || '' : ''; } catch (e) { return ''; } };
 const j = s.job;
 if (j && (re.test(String(j.title || '')) || j.professionId && re.test(name(j.professionId)))) return true;
 const J = s.path16?.experience?.jobs || {};
 return Object.keys(J).some(id => fin476(J[id]) > 0 && re.test(name(id)));
}
// Сбылась ли мечта: только по тому, что игра хранит.
function done476(d) {
 const k = d.k, D = C476.dreams[k] || {};
 switch (k) {
  case 'doctor': case 'teacher': return profIn476(D.prof);
  case 'band': case 'art': case 'sport': return hobbyN476(D.hobby) >= fin476(C476.done[k], 12) || profIn476(D.prof);
  case 'sea': {
   const trip = (s.travel52?.trips || []).some(x => x && ['completed', 'interrupted'].includes(x.status) && fin476(x.closed, -1) > d.t0 && seaPlace476(x.country, x.city));
   return trip || seaPlace476(s.country, city476()) && (city476() !== d.city0 || s.country !== d.cc0);
  }
  case 'abroad': return !!d.cc0 && s.country !== d.cc0;
  case 'dog': return dogs476().some(id => !(d.dogs0 || []).includes(id));
  case 'house': return fin476(s.age) >= 18 && (s.properties || []).some(p => p && !p.share274);
 }
 return false;
}
function doneMonth476(z, t) {
 const d = z.d;
 if (!d || d.st === 'done') return false;
 let ok = false; try { ok = done476(d); } catch (e) { ok = false; }
 if (!ok) return false;
 d.st = 'done'; d.done = t; d.da = fin476(s.age);
 mood476(C476.mood.done);
 rec476('dreams476i', T476.doneRec + ' · ' + T476.name[d.k], fill476(T476.done[d.k] || '', { A: yrs476(d.a0) }));
 return true;
}
// Пересмотр: в своём возрасте — окно в очередь.
function revAge476(n) { const R = C476.rev[n]; return R.age[0] + Math.floor(h476('revAge|' + n + '|' + (s.visualSeed33 || '')) * (R.age[1] - R.age[0] + 1)); }
function revOpen476(z, n) {
 const d = z.d;
 if (!d || !['on', 'keep'].includes(d.st) || z.rv[n]) return false;
 const a = fin476(s.age), R = C476.rev[n];
 return a >= revAge476(n) && a <= R.last;
}
function revMonth476(z, t) {
 if (waits476(/^dream476$/)) return false;
 for (const n of [1, 2]) {
  if (!revOpen476(z, n)) continue;
  if (fin476(s.age) === revAge476(n) && h476('rev|' + n + '|' + t) >= C476.rev.p) return false;
  if ((s.pending || []).length || waits476(fam476)) return false;
  z.rv[n] = { at: t };
  s.pending.push({ type: 'dream476', k: n, t });
  return true;
 }
 return false;
}
function goalKind476(d) { return C476.dreams[d?.k]?.goal || null; }
function goalCtx476(kind) { return kind === 'home' ? { op: s.housing?.mode === 'own' ? 'buy' : 'rent' } : {}; }
function goalName476(kind) { try { return typeof goalTexts296 === 'object' ? goalTexts296[kind]?.name || '' : ''; } catch (e) { return ''; } }
function goalWhy476(kind) {
 if (!kind || typeof setGoal296 !== 'function') return T476.goalNo;
 try { if (typeof activeOf296 === 'function' && activeOf296(kind)) return T476.goalHas; } catch (e) {}
 try { return typeof why296 === 'function' ? why296(kind, goalCtx476(kind)) || '' : ''; } catch (e) { return ''; }
}
function revData476(n) {
 const z = rd476(), d = z?.d; if (!d || !['on', 'keep'].includes(d.st)) return null;
 return { n, d, z };
}
function tok476(d, kind) { return { X: T476.inf[d.k], Q: T476.name[d.k], A: yrs476(d.a0), Y: yrs476(s.age), G: goalName476(kind) }; }
function decide476(n, id) {
 const z = st476(), d = z.d, t = t476(); if (!d) return;
 const kind = goalKind476(d), o = tok476(d, kind);
 let out = id;
 if (id === 'goal') {
  let g = null;
  try { g = typeof setGoal296 === 'function' ? setGoal296(kind, kind, goalCtx476(kind)) : null; } catch (e) { console.error(e); g = null; }
  if (g) { d.st = 'goal'; d.goal = g.id; mood476(C476.mood.goal); } else { d.st = 'keep'; out = 'keep'; mood476(C476.mood.keep); }
 } else if (id === 'keep') { d.st = 'keep'; mood476(C476.mood.keep); }
 else { d.st = 'let'; out = 'let'; mood476(n === 2 ? C476.mood.let2 : C476.mood.let1); }
 (z.rv[n] ??= { at: t }).pick = out; z.rv[n].t = t;
 rec476('dreams476', T476.rec + ' · ' + T476.name[d.k], fill476(T476.out[out]?.[n] || '', o));
}
function build476(n) {
 const R = revData476(n); if (!R) return null;
 const d = R.d, kind = goalKind476(d), o = tok476(d, kind);
 const text = cap476(fill476(pick476(T476.rev[n], 'revText|' + n + '|' + d.t0), o));
 const why = goalWhy476(kind);
 const L = k => ({ label: fill476(T476.opt[k].l, o), hint: fill476(T476.opt[k].h, o) });
 const opts = [
  { ...L('keep'), noTry351: true, id476: 'keep', fn: () => decide476(n, 'keep') },
  { ...L('goal'), noTry351: true, id476: 'goal', disabled: !!why, why: why || undefined, fn: () => { if (!why) decide476(n, 'goal'); } },
  { ...L(n === 2 ? 'let2' : 'let1'), noTry351: true, id476: 'let', fn: () => decide476(n, 'let') }
 ];
 return { title: T476.head, text, opts };
}
function show476(v) {
 const vis = v.opts.filter(o => !o.disabled).map(o => o.label);
 if (typeof nextCard273 !== 'undefined' && vis.length) {
  const all = v.opts.map(o => o.label);
  nextCard273 = { kind: 'dream476', area: 'Жизнь', build: () => ({ rows: [], need: [], more: [], main: all.slice(0, 2), foot: all.slice(2), text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
function openWin476(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !on476()) return skip();
 const n = q.k, z = st476();
 if (!revData476(n) || z.rv[n]?.pick) return skip();
 const v = build476(n); if (!v) return skip();
 if (z.rv[n] && z.rv[n].shown == null) z.rv[n].shown = t476();
 const opts = v.opts.map(o => ({ ...o, fn: () => { if (s.pending[0] !== q) return; s.pending.shift(); o.fn(); } }));
 return show476({ ...v, opts });
}
// Строка «Цели».
function row476() {
 const d = rd476()?.d; if (!d || !on476() || !['on', 'keep', 'goal', 'done'].includes(d.st)) return null;
 return { label: T476.goalsRow, value: T476.name[d.k], note: fill476(T476.state[d.st] || '', { A: yrs476(d.a0), B: yrs476(d.da) }) };
}
if (B476.goalsHTML296) goalsHTML296 = function (...a) {
 const html = B476.goalsHTML296.apply(this, a);
 try {
  const r = row476(); if (!r || !s || s.dead) return html;
  const E = typeof esc === 'function' ? esc : (x => String(x));
  const dd = '<div class="dream476"><dt>' + E(r.label) + '</dt><dd>' + E(cap476(r.value + ' · ' + r.note)) + '</dd></div>';
  if (html && html.includes('</dl>')) return html.replace('</dl>', dd + '</dl>');
  const L = typeof goalLines296 === 'object' ? goalLines296 : { window: 'Цели', open: 'Цели' };
  const open = typeof goalsOpen296 === 'function' ? goalsOpen296() : true;
  return html + '<div class="traits27542 goals296"><details class="goals296-box"' + (open ? ' open' : '') + '><summary>' + E(L.window) + '</summary>'
   + '<dl class="biography traits-rows27542">' + dd + '</dl><button class="small goals296-open" onclick="goalsMenu296()">' + E(L.open) + '</button></details></div>';
 } catch (e) { console.error(e); return html; }
};
if (B476.goalsMenu296) goalsMenu296 = function (...a) {
 const r = row476();
 if (!r) return B476.goalsMenu296.apply(this, a);
 const sh = show;
 show = function (...x) {
  try {
   if (typeof nextCard273 !== 'undefined' && nextCard273 && nextCard273.kind === 'goals296' && !nextCard273.r476) {
    const b = nextCard273.build; nextCard273.r476 = 1;
    nextCard273.build = (...y) => { const o = b(...y); try { o.rows = [r, ...(o.rows || [])]; } catch (e) {} return o; };
   }
  } catch (e) { console.error(e); }
  return sh.apply(this, x);
 };
 try { return B476.goalsMenu296.apply(this, a); } finally { show = sh; }
};

// ---------- 2. Переломы II: новые виды на машинерии 379 ----------
const MINE476 = new Set(['nestE', 't60', 't70']);
if (typeof turn379Cfg === 'object' && typeof turn379T === 'object' && B476.cond379 && B476.vars379) {
 const C = turn379Cfg, T = turn379T, X = T476.turn;
 for (const k of MINE476) { C.kinds[k] ??= C476.turn.kinds[k]; C.p[k] ??= C476.turn.p[k]; }
 { const o = C.order, at = (k, a) => { if (!o.includes(k)) { const i = o.indexOf(a); o.splice(i < 0 ? o.length : i + 1, 0, k); } };
  at('nestE', 'nest'); at('t60', 't50'); at('t70', 't60'); }
 for (const f of ['rec', 'head', 'text', 'opt', 'out', 'short', 'th', 'echo', 'echoKind', 'year']) if (T[f] && X[f]) for (const k of Object.keys(X[f])) T[f][k] ??= X[f][k];
 const max0 = C.max;
 try { Object.defineProperty(C, 'max', { configurable: true, enumerable: true, get: () => on476() ? C476.turn.max : max0 }); } catch (e) { console.error(e); }
}
function turnDone476(k) { return !!(s?.turn379?.done?.[k] || []).length; }
function kid476() {
 try {
  return (s.people || []).filter(p => typeof ownKid379 === 'function' && ownKid379(p) && fin476(p.age) >= 18 && !(typeof livesWithMe379 === 'function' && livesWithMe379(p)))
   .sort((a, b) => fin476(b.age) - fin476(a.age))[0] || null;
 } catch (e) { return null; }
}
function cond476(k) {
 if (typeof adult379 !== 'function' || !adult379()) return null;
 if (typeof inAge379 === 'function' && !inAge379(k)) return null;
 switch (k) {
  case 'nestE': {
   if (turnDone476('nest') || typeof kidsHome379 !== 'function' || kidsHome379().length) return null;
   const L = typeof lastLeft379 === 'function' ? lastLeft379() : null, t = t476();
   if (!L || L.p.alive === false || t < L.t || t - L.t > C476.turn.kinds.nestE.fresh) return null;
   return { why: [], p: L.p };
  }
  case 't60': return { why: [], p: kid476() };
  case 't70': { const p = kid476(); return { why: [], p, far: !!p && typeof far379 === 'function' && far379(p) }; }
 }
 return null;
}
if (B476.cond379) cond379 = function (k, ...a) {
 if (!MINE476.has(k)) {
  if (k === 'nest' && on476() && turnDone476('nestE')) return null;
  return B476.cond379.call(this, k, ...a);
 }
 if (!on476()) return null;
 try { return cond476(k); } catch (e) { console.error(e); return null; }
};
if (B476.tok379) tok379 = function (k, d, ...a) {
 const o = B476.tok379.call(this, k, d, ...a);
 try { if (MINE476.has(k) && d?.p && typeof given379 === 'function') o.N = given379(d.p); } catch (e) {}
 return o;
};
if (B476.vars379) vars379 = function (k, d, ...a) {
 if (!MINE476.has(k)) return B476.vars379.call(this, k, d, ...a);
 const out = [], add = (id, go, o = {}) => out.push({ id, go, ...o });
 const goal = (key, kind, ctx) => { try { return typeof goal379 === 'function' ? goal379(key, kind, ctx) : false; } catch (e) { return false; } };
 const go = id => { try { if (typeof launch379 === 'function') launch379(id); } catch (e) {} };
 const fn = n => typeof window[n] === 'function';
 const P = typeof partner379 === 'function' ? partner379() : null, p = d?.p || null;
 const see = () => {
  if (typeof mirror342Cfg !== 'undefined') goal('see342:' + p.id, 'see342', { pid: p.id, name: p.name, n: 0, need: mirror342Cfg.see.need });
  if (fn('meetingsMenu53')) meetingsMenu53(p.id);
 };
 switch (k) {
  case 'nestE':
   if (P) add('pair', () => { goal('travel', 'travel'); if (fn('meetingsMenu53')) meetingsMenu53(P.id); }, { goal: 1 });
   add('work', () => { goal('work', 'work'); go('vacancies58'); }, { goal: 1 });
   add('hobby', () => { goal('hobby', 'hobby'); go('clubs'); }, { goal: 1 });
   break;
  case 't60':
   add('trip', () => { goal('travel', 'travel'); go('travel52'); }, { goal: 1 });
   if (p) add('kids', see, { goal: 1 });
   add('learn', () => { goal('hobby', 'hobby'); go('clubs'); }, { goal: 1 });
   if (fn('volMenu348') && out.length < 3) add('vol', () => volMenu348());
   break;
  case 't70':
   if (p && d.far && fn('moveOptions68')) add('move', () => moveOptions68('family', p.id));
   else if (p) add('kids', see, { goal: 1 });
   if (fn('willMenu27582') && !s.will27582) add('will', () => willMenu27582());
   add('hobby', () => { goal('hobby', 'hobby'); go('clubs'); }, { goal: 1 });
   break;
 }
 add('keep', null, { keep: 1 });
 return out;
};

// ---------- 3. «А если бы…»: развилка вспоминается при жизни ----------
function forkCands476(z, t) {
 const F = C476.fork, W = typeof forks306Cfg === 'object' ? forks306Cfg.w || {} : {};
 return (s.forks306?.list || []).filter(r => r && r.by === 'player' && F.kinds.includes(r.kind) && !z.fkDone.includes(r.i)
  && t - fin476(r.t, t) >= F.from && t - fin476(r.t, t) <= F.to)
  .sort((a, b) => fin476(W[b.kind]) - fin476(W[a.kind]) || fin476(a.t) - fin476(b.t));
}
// Честное «что было бы» — та же функция, что в итогах 309, на нынешней жизни (только чтение).
function forkView476(r) {
 if (typeof life309 !== 'function' || typeof forkView309 !== 'function') return null;
 let keep = null, set = false;
 try { if (typeof finaleH309 !== 'undefined') { keep = finaleH309; finaleH309 = s; set = true; } } catch (e) {}
 try {
  const v = forkView309(life309(s, s), r);
  return v && v.what && v.pick ? v : null;
 } catch (e) { return null; }
 finally { if (set) finaleH309 = keep; }
}
function forkMonth476(z, t) {
 const F = C476.fork;
 if (z.fk && t - z.fk.t > F.live) z.fk = null;
 if (z.fk || fin476(z.fkN) >= F.max || z.fkLast != null && t - z.fkLast < F.gap || fin476(s.age) < F.minAge) return false;
 const L = forkCands476(z, t); if (!L.length) return false;
 if (h476('fk|' + t) >= F.p * freq476()) return false;
 const r = L[0];
 z.fkDone = [...z.fkDone, r.i].slice(-40);
 const v = forkView476(r); if (!v) return false;
 z.fk = { i: r.i, t, rt: fin476(r.t), kind: r.kind, who: r.who?.[0] || null, head: String(v.head || ''), pick: String(v.pick || ''), alt: (v.alt || []).map(String), what: String(v.what), label: String(v.label || '') };
 z.fkN = fin476(z.fkN) + 1; z.fkLast = t;
 return true;
}
function forkWho476(id) { return id == null ? null : (s.people || []).find(p => p && p.id === id) || null; }
function forkMenu476(i) {
 if (!s || s.dead || !on476()) return;
 const f = rd476()?.fk; if (!f || f.i !== i) return;
 const U = T476.fork, opts = [];
 const r = (s.forks306?.list || []).find(q => q && q.i === i);
 try {
  if (r && typeof on439 === 'function' && on439() && typeof state439 === 'function' && s.saveId) {
   const st = state439(s.saveId, s, r);
   if (st && st.ok) opts.push({ label: U.go, hint: typeof T439 === 'object' && typeof T439.goWhen === 'function' ? T439.goWhen(st.when, st.n, st.late) : '', fn: () => forkAsk439(s.saveId, i, 'list') });
  }
 } catch (e) { console.error(e); }
 opts.push({ label: U.traj, fn: () => { if (typeof setTab === 'function') setTab('trajectory'); } });
 opts.push({ label: U.close, fn: () => {} });
 const text = [fill476(U.lead, { Y: yrs476((t476() - f.rt) / 12) }), cap476(f.head) + '.', f.pick, f.alt.join(' '), (f.label ? f.label + ': ' : '') + f.what].filter(Boolean).join(' ');
 show(U.title, text, opts);
}

// ---------- Месяц ----------
function month476() {
 if (!s || s.dead || !s.clock || !on476()) return;
 const z = st476(), t = t476();
 if (z.mt === t) return;
 z.mt = t;
 // Мягкий вход: первый месяц (новая жизнь, старое сохранение, продолжение 274) — только снимок.
 if (z.init == null) { z.init = t; return; }
 try { if (!z.d) seedMonth476(z, t); else if (!doneMonth476(z, t)) revMonth476(z, t); } catch (e) { window.__err476 = String(e && e.stack || e); console.error(e); }
 try { forkMonth476(z, t); } catch (e) { window.__err476 = String(e && e.stack || e); console.error(e); }
}
if (B476.autonomousMonth) autonomousMonth = function (...a) {
 const out = B476.autonomousMonth.apply(this, a);
 try { month476(); } catch (e) { window.__err476 = String(e && e.stack || e); console.error(e); }
 return out;
};

// ---------- Мысль 277.1 «А если бы…» ----------
function thoughtCands476() {
 const out = [];
 if (!on476() || !s || s.dead) return out;
 const f = rd476()?.fk; if (!f) return out;
 const list = T476.fork.th[f.kind] || []; if (!list.length) return out;
 const P = forkWho476(f.who);
 out.push({ src: 'fork476', key: 'fork476:' + f.i, w: 3, make: () => ({ i: f.i, text: fill476(pick476(list, 'th|' + f.i), { N: given476(P) }, P?.gender) }) });
 return out;
}
if (B476.candidateList2771) candidateList2771 = function (...a) {
 const out = B476.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thoughtCands476()); } catch (e) { console.error(e); }
 return out;
};
if (B476.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'fork476') return B476.still2771.call(this, cur, ...a);
 try { const f = rd476()?.fk; return !!(on476() && f && f.i === cur.i); } catch (e) { return false; }
};
if (B476.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'fork476') return B476.acts2771.call(this, cur, ...a);
 return [{ label: T476.fork.btn, fn: () => { try { if (typeof answered27536 === 'function') answered27536(cur); } catch (e) {} forkMenu476(cur.i); } }];
};

// ---------- Финал 309: сбывшаяся детская мечта ----------
if (B476.facts309) facts309 = function (L, ...a) {
 const out = B476.facts309.call(this, L, ...a);
 try {
  const d = L?.H?.dreams476?.d;
  if (!d || d.st !== 'done' || L.child || !Array.isArray(out)) return out;
  const text = fill476(T476.fact, { X: T476.inf[d.k], A: yrs476(d.a0), B: yrs476(d.da) });
  out.push({ k: 'dream476', v: 1, score: 1.15, text: typeof f309cap === 'function' ? f309cap(text) : cap476(text) });
  out.sort((x, y) => y.score - x.score || String(x.k).localeCompare(String(y.k)));
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Продолжение 274: мечты прежнего героя новому не переходят ----------
if (B476.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B476.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.dreams476) delete F.dreams476; } catch (e) { console.error(e); }
 return out;
};
