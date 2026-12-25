'use strict';
// 509 «Альбом». Числа и тексты — album509-data.js.
//   Герой, который умеет в музыку (работа или опыт музыканта и вокалиста, занятия музыкой, имя в музыке 262), пишет
//   свои песни: сингл или альбом — работа над материалом часами недели (начать и больше часов — через «Неделя не
//   сходится», строка недели 276 «Сингл «…»»), месяцы засчитываются, только когда вы дома и здоровы (heroAway416,
//   sickNow92). Готово — запись: в студии (spend231 = кнопка, звук чище) или дома (бесплатно, проще); выход — самим
//   или через лейбл (шанс на кнопке = исход, chanceOpt436; взял — аванс сразу, дальше часть прослушиваний). Интерес
//   слушателей при выходе — от качества, репутации 262 «музыка», известности 443 и шума по зерну; деньги
//   прослушиваний — отрезком, равными долями (как seg326): строка «Прослушивания · «…»» во внутренних
//   lifestyleBase282.lines27514 (налог страны уже вычтен, в базу 266 не идёт — как авторские по наследству 341),
//   monthlyBudget — at27514(1), зачисление — в начале lifestyleBase282.monthlyFinance: прогноз = факт. Через 1–2
//   месяца — отзывы прежней функцией 313 (reviewsFor313) и сдвиг репутации, как у работ 313. После выхода — «Концерт
//   со своими песнями» раз в полгода: сколько придёт, билеты и зал — на кнопке = исход (h2752 по тику). Вышедшее
//   прибавляет к мере известности 443 (часть album509), забывается.
// Под navigator.webdriver ход жизни меняется только с window.__album509On (без флага s побайтово). Отрисовка и окна не
// пишут в s, Math.random игры не тратится (h2752), верхних let/var нет.

const B509 = {};
for (const k of ['autonomousMonth', 'actionCatalog24', 'schedule23', 'week276', 'monthlyBudget', 'transformLife274', 'fame443'])
 B509[k] = typeof window[k] === 'function' ? window[k] : null;
const C509 = cfg509, X509 = T509;
try { if (typeof src351 !== 'undefined' && Array.isArray(src351)) src351.unshift(['album509', 'Свои песни']); } catch (e) {}

function on509() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__album509On; } catch (e) { return true; } }
function live509() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on509(); }
function t509() { return s?.clock?.ticks ?? 0; }
function h509(k) { return typeof h2752 === 'function' ? h2752('509|' + k) : .5; }
function fin509(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl509(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fill509(t, o = {}) {
 const hf = s?.gender === 'f';
 return String(t ?? '').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g, (m, a, b) => hf ? b : a).replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] ?? '');
}
function money509(v) { return typeof money === 'function' ? money(v).replace(' ', '\u00a0') : String(Math.round(v)); }
function st509() { return s.album509 ??= { v: 509, t0: t509(), cur: null, rel: [], n: 0, labT: -999, gigT: -999, mt: -1, paidT: -1 }; }
function st509r() { return s?.album509 || null; }
function wage509(cc) { try { return fin509(countries[cc || s.country].wage) / 12; } catch (e) { return 0; } }
function cost509(cc) { try { return fin509(countries[cc || s.country].cost); } catch (e) { return 0; } }
function span509(n) { n = Math.max(1, Math.round(n)); return n + ' мес.'; }
function since509(t) { try { return typeof since436 === 'function' ? since436(t) : 'через ' + Math.max(1, t - t509()) + ' мес.'; } catch (e) { return ''; } }
function rec509(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('album509');
 try { log(title, text, X509.tag); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('album509'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function away509(t) { try { return typeof heroAway416 === 'function' ? heroAway416(t) : null; } catch (e) { return null; } }
function sick509() { try { return (typeof sickNow92 === 'function' && sickNow92()) || !!s.illness; } catch (e) { return false; } }
function fameLv509(t) { try { return typeof fame443 === 'function' && typeof cfg443 === 'object' ? fin509(fame443(t)?.lv) : 0; } catch (e) { return 0; } }
function rep509() { return fin509(s?.reputation262?.music?.value, 1) || 1; }
function kindK509(c) { return X509.kindName[c?.kind] || X509.kindName.single; }
function kindC509(c) { return X509.kindNameC[c?.kind] || X509.kindNameC.single; }

// ---------- Кто может ----------
function jobs509() { return s?.path16?.experience?.jobs || {}; }
function who509() {
 const W = C509.who, J = jobs509();
 if (W.profs.includes(s.job?.professionId)) return true;
 if (W.profs.some(p => fin509(J[p]) >= W.expMonths)) return true;
 if (fin509(s.hobbies?.music?.sessions) >= W.sessions) return true;
 return rep509() >= W.rep;
}
// Навык 0–100 — только чтение (занятия музыкой, навык профессии 318).
function skill509() {
 let v = 0;
 const H = s.hobbies?.music;
 if (H) v = Math.max(v, Math.min(55, fin509(H.sessions) * 2 + fin509(H.interest) * .15));
 const J = jobs509();
 for (const p of C509.who.profs) {
  if (s.job?.professionId !== p && !(fin509(J[p]) > 0)) continue;
  try { if (typeof profLevel318 === 'function') v = Math.max(v, fin509(profLevel318(p))); } catch (e) {}
 }
 v += (rep509() - 1) * 25;
 return cl509(v, 0, 100);
}
function idol509() { const st = s.idol?.stage; return !!st && ['trainee', 'debut', 'artist', 'show', 'fmove'].includes(st); }
function why509() {
 const W = X509.whyShort, z = st509r();
 if (fin509(s.age) < C509.age) return W.age;
 if (idol509()) return W.idol;
 if (!who509()) return W.who;
 if (z?.cur) return fill509(W.busy, { T: z.cur.title });
 return '';
}

// ---------- Работа над песнями ----------
function title509(id) {
 const L = X509.titles, used = new Set((st509r()?.rel || []).map(r => r.title));
 const i0 = Math.floor(h509('title|' + id) * L.length) % L.length;
 for (let k = 0; k < L.length; k++) { const t = L[(i0 + k) % L.length]; if (!used.has(t)) return t; }
 return L[i0];
}
function monthsLeft509(c) { const K = C509.kinds[c.kind]; return Math.max(1, Math.ceil((K.need - fin509(c.prog)) / (fin509(c.h, 4) / 4) - 1e-9)); }
function startAlbum509(kind, h) {
 if (!live509() || why509() || !C509.kinds[kind]) return false;
 const z0 = st509r(), id = 'al' + (fin509(z0?.n) + 1), title = title509(id);
 let made = false;
 const go = () => {
  if (made || why509()) return;
  const z = st509();
  z.n = fin509(z.n) + 1;
  z.cur = { id, kind, title, h, prog: 0, q: 0, t0: t509(), st: 'work' };
  made = true;
  const o = { K: kindC509(z.cur), k: kindK509(z.cur), T: title };
  rec509(fill509(X509.startRec[0], o), fill509(X509.startRec[1], o));
  save();
 };
 if (typeof gate276 === 'function' && !gate276({ label: fill509(X509.gate, { K: X509.kindNameC[kind], T: title }), hours: h, area: 'plans', go, after: () => albumMenu509() })) return false;
 go();
 return made;
}
function setHours509(h) {
 const z = st509r(), c = z?.cur;
 if (!live509() || !c || c.st !== 'work' || c.h === h) return;
 const go = () => { c.h = h; save(); };
 if (h > c.h && typeof gate276 === 'function' && !gate276({ label: fill509(X509.gate, { K: kindC509(c), T: c.title }), hours: h - c.h, area: 'plans', go, after: () => albumMenu509() })) return;
 go(); albumMenu509();
}
function stop509() {
 const z = st509r(), c = z?.cur; if (!live509() || !c) return;
 const o = { K: kindC509(c), T: c.title };
 z.cur = null;
 rec509(fill509(X509.stopRec[0], o), fill509(X509.stopRec[1], o));
 save(); albumMenu509();
}
function monthWork509(z, T) {
 const c = z.cur; if (!c || c.st !== 'work') return;
 if (away509(T) || sick509()) return;
 const K = C509.kinds[c.kind], Q = C509.q, step = fin509(c.h, 4) / 4;
 const qm = cl509(Q.base + skill509() * Q.skillK + (h509('q|' + c.id + '|' + T) - .5) * Q.noise + (c.h - 4) * .8, 0, Q.cap);
 const p0 = fin509(c.prog), p1 = Math.min(K.need, p0 + step), d = p1 - p0;
 if (d <= 0) return;
 c.q = Math.round(((fin509(c.q) * p0 + qm * d) / p1) * 10) / 10;
 c.prog = Math.round(p1 * 100) / 100;
 if (c.prog >= K.need - 1e-9) c.st = 'ready';
}

// ---------- Запись и выход ----------
function studioCost509(c) { return Math.round(cost509() * C509.kinds[c.kind].studio); }
function canPay509(v) { if (fin509(s.age) >= 18) return fin509(s.cash) + 1e-6 >= v; try { return typeof canPay23 === 'function' ? canPay23(v) : false; } catch (e) { return false; } }
function record509(how) {
 const z = st509r(), c = z?.cur; if (!live509() || !c || c.st !== 'ready') return false;
 if (how === 'studio') {
  const v = studioCost509(c);
  if (!canPay509(v)) { toast(X509.noMoney); return false; }
  if (!spend231(v, 'Запись в студии')) return false;
  c.q = cl509(fin509(c.q) + C509.q.studio, 0, 100);
 } else c.q = cl509(fin509(c.q) + C509.q.home, 0, 100);
 c.rec = how; c.st = 'rec';
 save(); albumMenu509(); return true;
}
function labOdds509(c) {
 const L = C509.label;
 return cl509(L.base + fin509(c.q) * L.q + (rep509() - 1) * L.rep + fameLv509() * L.fame, L.min, L.max);
}
function interest509(c, how) {
 const I = C509.interest;
 return Math.round(cl509(I.base + fin509(c.q) * I.q + (rep509() - 1) * I.rep + fameLv509() * I.fame + (how === 'label' ? I.label : 0) + (h509('int|' + c.id) - .5) * I.noise, 0, 100));
}
function iWord509(A) { for (const [m, w] of X509.interestWord) if (A < m) return w; return ''; }
function release509(how, adv) {
 const z = st509r(), c = z?.cur; if (!live509() || !c || c.st !== 'rec') return false;
 const K = C509.kinds[c.kind], M = C509.money, T = t509(), A = interest509(c, how), W = wage509();
 const total = Math.round(W * K.k * Math.pow(A / 100, M.pow) * (how === 'label' ? M.label : M.self));
 const rd = C509.reviews, rev = { at: T + rd[0] + Math.floor(h509('rev|' + c.id) * (rd[1] - rd[0] + 1)), rep: Math.round(rep509() * 1000) / 1000 };
 const r = { id: c.id, kind: c.kind, title: c.title, how, rec: c.rec, t: T, A, q: c.q, cc: s.country, total, m: K.months, t0: T + 1, adv: Math.round(fin509(adv)), rev };
 z.rel.push(r); z.cur = null;
 try { if (typeof reputation262 === 'function') { const R = reputation262('music'); R.value = Math.min(3, R.value + K.rep * (A / 100) * (3 - R.value) / 2); R.last = T; } } catch (e) {}
 const o = { K: kindC509(r), k: kindK509(r), T: r.title, I: iWord509(A) };
 rec509(fill509(X509.outRec[0], o), fill509(X509.outRec[1], o));
 save(); return true;
}
function label509(ok) {
 const z = st509r(), c = z?.cur; if (!live509() || !c || c.st !== 'rec') return;
 z.labT = t509();
 const o = { K: kindC509(c), k: kindK509(c), T: c.title };
 if (ok) {
  const W = wage509(), K = C509.kinds[c.kind];
  const adv = Math.round(W * K.k * C509.money.adv * (fin509(c.q) / 100) * (1 - taxRate509()));
  s.cash = fin509(s.cash) + adv;
  rec509(fill509(X509.labYesRec[0], o), fill509(X509.labYesRec[1], Object.assign(o, { S: money509(adv) })));
  release509('label', adv);
 } else {
  rec509(fill509(X509.labNoRec[0], o), fill509(X509.labNoRec[1], o));
  save();
 }
 albumMenu509();
}

// ---------- Деньги ----------
function taxRate509() { try { return typeof taxRate266 === 'function' ? fin509(taxRate266()) : 0; } catch (e) { return 0; } }
function fx509(cc) { try { const v = typeof fxRate86 === 'function' ? fxRate86(cc) : 1; return Number.isFinite(v) && v > 0 ? v : 1; } catch (e) { return 1; } }
function relAt509(t) {
 const z = st509r(); if (!z || !Array.isArray(z.rel) || !on509() || s.dead) return [];
 const rate = taxRate509(), out = [];
 for (const r of z.rel) {
  if (!(t >= r.t0 && t < r.t0 + r.m)) continue;
  const v = fin509(r.total) / Math.max(1, r.m) * fx509(r.cc) * (1 - rate);
  if (v >= .5) out.push({ id: 'album509:' + r.id, label: fill509(X509.line, { T: r.title }), v, note: fill509(rate > 0 ? X509.lineNote : X509.lineNote0, { M: span509(r.t0 + r.m - t) }) });
 }
 return out;
}
window.relAt509 = relAt509;
function sum509(t) { return relAt509(t).reduce((n, r) => n + r.v, 0); }
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.lines27514 === 'function') {
 const b = lifestyleBase282.lines27514;
 lifestyleBase282.lines27514 = function (...a) {
  const L = b.apply(this, a);
  try { if (L && Array.isArray(L.inc)) for (const r of relAt509(t509())) L.inc.push(r); } catch (e) { console.error(e); }
  return L;
 };
}
function credit509() {
 const z = st509r(); if (!z || !on509() || s.dead) return;
 const t = t509(); if (z.paidT === t) return;
 const v = sum509(t);
 z.paidT = t;
 if (v >= .5) { s.cash = fin509(s.cash) + v; s.clock.income = fin509(s.clock.income) + v; s.clock.receiptFinance = fin509(s.clock.receiptFinance) + v; }
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function') {
 const b = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { try { credit509(); } catch (e) { console.error(e); } return b.apply(this, a); };
}
if (B509.monthlyBudget) monthlyBudget = function (...a) {
 const b = B509.monthlyBudget.apply(this, a);
 try {
  if (b && st509r()?.rel?.length && on509() && typeof at27514 === 'function' && !(typeof quiet282 !== 'undefined' && quiet282 > 0)) {
   const v = at27514(1, () => sum509(t509()));
   if (v >= .5) { b.income = fin509(b.income) + v; if (Number.isFinite(b.free)) b.free += v; }
  }
 } catch (e) { console.error(e); }
 return b;
};

// ---------- Концерт со своими песнями ----------
function lastRel509() { const R = st509r()?.rel || []; return R.length ? R[R.length - 1] : null; }
// Концерт: слушатели — от самого «живого» релиза (интерес забывается за gig.fade мес.), зал — fix сразу и доля сборов.
function gigRel509(T) {
 const G = C509.gig; let best = null, A = 0;
 for (const x of st509r()?.rel || []) { const v = fin509(x.A) * Math.exp(-Math.max(0, T - fin509(x.t)) / G.fade); if (!best || v > A) { best = x; A = v; } }
 return best ? { r: best, A } : null;
}
function gigCalc509(T) {
 const R = gigRel509(T), G = C509.gig; if (!R) return null;
 const lv = fameLv509(T), n = Math.max(5, Math.round((G.fans + R.A * G.k * (1 + lv * .5)) * (1 + (h509('gig|' + T) - .5) * G.noise)));
 const a = Math.round(n * cost509() * G.ticket), fix = Math.round(cost509() * G.hall), b = fix + Math.round(a * G.venue);
 return { r: R.r, n, a, b, fix, net: a - b };
}
function gigWhy509() {
 const z = st509r(), T = t509();
 if (!z || !lastRel509()) return '-';
 if (T - fin509(z.gigT, -999) < C509.gig.gap) return fill509(X509.gigWhy, { D: since509(fin509(z.gigT) + C509.gig.gap) });
 if (away509(T)) return X509.gigWhyAway;
 const g = gigCalc509(T); if (g && !canPay509(g.fix)) return X509.noMoney; /* платите зал сразу; доля площадки — из сборов */
 return '';
}
function gig509() {
 if (!live509() || gigWhy509()) return;
 const z = st509(), T = t509(), g = gigCalc509(T); if (!g) return;
 const net = g.net > 0 ? Math.round(g.net * (1 - taxRate509())) : g.net;
 // 509 по проверке: убыток — через spend231 (у героя до 18 зал оплачивают взрослые, как студию), прибыль — на счёт.
 if (net < 0 && !spend231(-net, 'Свой концерт')) return;
 z.gigT = T;
 if (net > 0) s.cash = fin509(s.cash) + net;
 s.mood = cl509(fin509(s.mood) + C509.gig.mood, 0, 100);
 try { if (typeof reputation262 === 'function') { const R = reputation262('music'); R.value = Math.min(3, R.value + C509.gig.rep * (3 - R.value) / 2); } } catch (e) {}
 const R = net >= 0 ? fill509(X509.gigUp, { S: money509(net) }) : fill509(X509.gigDown, { S: money509(-net) });
 rec509(fill509(X509.gigRec[0], { T: g.r.title }), fill509(X509.gigRec[1], { N: g.n, R }));
 save(); albumMenu509();
}

// ---------- Отзывы ----------
function settleRev509(r) {
 if (typeof reviewsFor313 !== 'function') { r.rev.done = true; return; }
 const I = { id: 'album509:' + r.id, track: 'music', book: false, nk: 'album', title: r.title, genre: '', cc: r.cc, L: r.how === 'label' ? 3 : 1, q: Math.round(fin509(r.q)), key: null, acting: false };
 const res = reviewsFor313(I, { rep: r.rev.rep });
 Object.assign(r.rev, { done: true, n: res.n, tone: res.tone, c: res.c, a: res.a, items: res.items });
 try {
  if (typeof reputation262 === 'function' && res.tone !== 'mixed' && typeof reviews313 === 'object') {
   const R = reputation262('music'), P = reviews313.rep;
   R.value = res.tone === 'rave' ? Math.min(3, R.value + P.up * (3 - R.value) / 2) : Math.max(.8, R.value - P.down);
  }
 } catch (e) {}
 const lines = res.items.map(it => typeof line313 === 'function' ? line313(it) : it.who + ': «' + it.q + '»').join(' ');
 rec509(fill509(res.n > 1 ? X509.revTitle : X509.revOne, { T: r.title }), fill509(X509.revText, { K: kindC509(r), T: r.title }) + lines);
}

// ---------- Месяц ----------
function month509() {
 if (!live509()) return;
 const z = st509r(); if (!z) return;
 const T = t509(); if (z.mt === T) return; z.mt = T;
 try { monthWork509(z, T); } catch (e) { console.error(e); }
 for (const r of z.rel || []) if (r.rev && !r.rev.done && T >= r.rev.at) { try { settleRev509(r); } catch (e) { console.error(e); r.rev.done = true; } }
}
if (B509.autonomousMonth) autonomousMonth = function (...a) {
 const out = B509.autonomousMonth.apply(this, a);
 try { month509(); } catch (e) { console.error(e); }
 return out;
};

// ---------- Неделя ----------
function tick509() { try { return typeof shownTick284 === 'function' ? shownTick284() : t509() + 1; } catch (e) { return t509() + 1; } }
function hours509(t) {
 const c = st509r()?.cur;
 if (!c || c.st !== 'work' || !on509() || s.dead || away509(t)) return 0;
 return fin509(c.h, 4);
}
window.hours509 = hours509;
if (B509.schedule23) schedule23 = function (...a) {
 const q = B509.schedule23.apply(this, a);
 try { const h = q && s ? hours509(tick509()) : 0; if (h > 0) { q.album509 = h; if (Number.isFinite(q.total)) q.total += h; } } catch (e) { console.error(e); }
 return q;
};
if (B509.week276) week276 = function (...a) {
 const w = B509.week276.apply(this, a);
 try {
  const h = s ? hours509(tick509()) : 0, c = st509r()?.cur;
  if (w && Array.isArray(w.lines) && h > 0 && c) {
   const i = w.lines.findIndex(l => l.key === 'other');
   if (i >= 0) { const rest = fin509(w.lines[i].hours) - h; if (Math.abs(rest) < .05) w.lines.splice(i, 1); else w.lines[i].hours = rest; }
   const j = w.lines.findIndex(l => l.kind === 'commitment' && l.key !== 'work' && l.key !== 'study');
   w.lines.splice(j < 0 ? w.lines.length : j, 0, { key: 'album509', label: fill509(X509.week, { K: kindC509(c), T: c.title }), hours: h, kind: 'commitment', lighten: '', area: 'plans' });
  }
 } catch (e) { console.error(e); }
 return w;
};

// ---------- Известность 443 ----------
function famePart509(t) {
 const z = st509r(), F = C509.fame; if (!z?.rel?.length || !on509()) return 0;
 t = Number.isFinite(t) ? t : t509();
 let v = 0;
 for (const r of z.rel) if (t >= r.t) v += fin509(r.A) * F.k * Math.exp(-(t - r.t) / F.decay);
 return Math.round(Math.min(F.cap, v) * 10) / 10;
}
window.famePart509 = famePart509;
// Прибавить творческую часть к мере 443 (509, 510): уровень — не выше top; «знают только за нетворческое» 486 снимается,
// только если без вклада 486 (F.c486) мера сама доходит до «города»; «откуда» — заново, как у 486.
function fameAdd509(F, key, v, top) {
 const lvOf = x => { let l = 0; for (let i = 0; i < cfg443.lv.length; i++) if (x >= cfg443.lv[i]) l = i + 1; return l; };
 F.parts = F.parts || {};
 F.parts[key] = v;
 F.score = Math.min(100, fin509(F.score) + v);
 const lv = Math.min(top, lvOf(F.score));
 if (lv > F.lv) F.lv = lv;
 if (F.civ486 && Math.min(top, lvOf(F.score - fin509(F.c486))) > 0) F.civ486 = false;
 try { F.src = Object.entries(F.parts).filter(([k, x]) => k !== 'adj' && x >= 2).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, x]) => ({ k, v: Math.round(x * 10) / 10, label: (typeof T443 === 'object' && T443.src || {})[k] || k })); } catch (e) {}
}
window.fameAdd509 = fameAdd509;
if (B509.fame443 && typeof cfg443 === 'object') {
 fame443 = function (t, ...a) {
  const F = B509.fame443.call(this, t, ...a);
  try {
   const v = F && typeof s !== 'undefined' && s ? famePart509(t) : 0;
   if (v > 0) fameAdd509(F, 'album509', v, 1);
  } catch (e) { console.error(e); }
  return F;
 };
 window.fame443 = fame443;
 try { if (typeof T443 === 'object' && T443.src) T443.src.album509 = X509.fameSrc; } catch (e) {}
}

// ---------- Окно ----------
function qWord509(q) { for (const [m, w] of X509.qWord) if (q < m) return w; return ''; }
function albumMenu509() {
 if (!s || s.dead) return;
 const z = st509r(), c = z?.cur, why = why509(), R = X509.rows, rows = [], opts = [];
 if (c) {
  rows.push({ label: R.what, value: kindC509(c) + ' «' + c.title + '»' });
  if (c.st === 'work') {
   const K = C509.kinds[c.kind];
   rows.push({ label: R.prog, value: fill509(X509.progLine, { N: Math.round(fin509(c.prog) / K.need * 100), M: span509(monthsLeft509(c)) }) });
   rows.push({ label: R.hours, value: c.h + ' ч' });
   for (const h of C509.hours) if (h !== c.h) opts.push({ label: fill509(X509.hoursBtn, { H: h }), fn: () => setHours509(h) });
  } else rows.push({ label: R.prog, value: X509.readyLine });
  if (fin509(c.prog) > 0) rows.push({ label: R.q, value: Math.round(fin509(c.q)) + ' · ' + qWord509(fin509(c.q)) });
  if (c.st === 'ready') {
   const v = studioCost509(c), ok = canPay509(v);
   opts.push({ label: fill509(X509.recStudio, { S: money509(v) }), hint: ok ? fill509(X509.recStudioHint, { N: C509.q.studio }) : X509.noMoney, disabled: !ok, why: ok ? '' : X509.noMoney, fn: () => record509('studio') });
   opts.push({ label: X509.recHome, hint: X509.recHomeHint, fn: () => record509('home') });
  }
  if (c.st === 'rec') {
   opts.push({ label: X509.rel, hint: X509.relHint, fn: () => { release509('self', 0); albumMenu509(); } });
   const T = t509(), wait = T - fin509(z.labT, -999) < C509.label.retry;
   const lw = wait ? fill509(X509.labNo, { D: since509(fin509(z.labT) + C509.label.retry) }) : '';
   if (typeof chanceOpt436 === 'function') opts.push(chanceOpt436(X509.lab, '509|lab|' + c.id + '|' + T, labOdds509(c), ok => label509(ok), { word: X509.labWord, why: lw }));
  }
  opts.push({ label: fill509(X509.stop, { T: c.title }), fn: stop509 });
 } else if (!why) {
  for (const kind of ['single', 'album']) for (const h of C509.hours) {
   const K = C509.kinds[kind];
   opts.push({ label: fill509(X509.startBtn[kind], { H: h }), hint: fill509(X509.startHint, { M: span509(Math.ceil(K.need / (h / 4))), H: h }), fn: () => { if (startAlbum509(kind, h)) albumMenu509(); } });
  }
 }
 const rel = z?.rel || [];
 if (rel.length) rows.push({ label: R.rel, value: rel.slice(-3).map(r => fill509(X509.relList, { K: kindC509(r), T: r.title, Y: typeof dateLabel86 === 'function' ? dateLabel86(r.t) : '' })).join('; ') });
 const mo = sum509(t509() + 1);
 if (mo >= .5) rows.push({ label: R.money, value: money509(mo) + ' / мес.' });
 const gw = gigWhy509();
 if (gw !== '-') {
  const g = gigCalc509(t509());
  opts.push({ label: fill509(X509.gigBtn, { N: g ? g.n : 0 }), hint: gw || fill509(X509.gigHint, { A: money509(g.a), B: money509(g.b) }), disabled: !!gw, why: gw, noTry351: true, fn: gig509 });
 }
 opts.push({ label: 'Закрыть', fn: () => { if (typeof closeModal === 'function') closeModal(); } });
 const text = c ? '' : (why || X509.startText);
 if (typeof nextCard273 !== 'undefined') {
  const live = opts.filter(o => !o.disabled && o.label !== 'Закрыть');
  nextCard273 = { kind: 'album509', area: X509.tag, build: () => ({ rows, need: [], more: [], main: live.slice(0, 2).map(o => o.label), foot: ['Закрыть'], text: false, sub: text, moreHint: '' }) };
  try { return show(X509.menu, text, opts); } finally { nextCard273 = null; }
 }
 return show(X509.menu, text, opts);
}
window.albumMenu509 = albumMenu509;
if (B509.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B509.actionCatalog24.apply(this, a);
 try {
  if (on509() && s && !s.dead && Array.isArray(list)) {
   const z = st509r(), w = z?.cur || z?.rel?.length ? '' : why509();
   list.push({ id: 'album509', group: 'Досуг', label: X509.action, keywords: X509.actionKw, reason: w, fn: () => albumMenu509() });
  }
 } catch (e) { console.error(e); }
 return list;
};
// 509 по проверке: прослушивания вышедших песен умершего героя — наследнику-продолжателю, по его доле в деле о
// наследстве героя (estates58), строками авторских по наследству 341 (royAt341: прогноз, строка и зачисление — там же,
// налог страны вычитается так же). Только когда 341 включена (lab341), только остаток отрезка после смерти.
function heirRows509(O, R) {
 const q = (O?.estates58?.cases || []).find(q => q?.person === 'player'), h = q?.heirs?.find(h => h.person === R?.id);
 const sh = fin509(h?.share); if (!(sh > 0)) return [];
 const T = fin509(O?.clock?.ticks), out = [];
 for (const r of O?.album509?.rel || []) {
  if (!r || !(fin509(r.m) > 0)) continue;
  const from = Math.max(T + 1, fin509(r.t0)), n = fin509(r.t0) + r.m - from;
  if (n > 0) out.push({ b: 'album509:' + r.id, t: r.title, cc: r.cc || O.country, per: fin509(r.total) / r.m * sh, from, n });
 }
 return out.filter(r => r.per > 0);
}
window.heirRows509 = heirRows509;
function heir509(F, O, R) {
 if (!F || !O || !on509() || typeof lab341 !== 'function' || !lab341()) return;
 const rows = heirRows509(O, R); if (!rows.length) return;
 const names = [...new Set(rows.map(r => '«' + String(r.t || '').replace(/[«»]/g, '') + '»'))].join(', ');
 const had = !!F.div341?.roy?.length;
 F.div341 = F.div341 || { v: 1 };
 F.div341.roy = (F.div341.roy || []).concat(rows);
 F.div341.note = had && F.div341.note ? F.div341.note + ' ' + fill509(X509.heirMore, { T: names }) : fill509(X509.heirOnly, { T: names });
}
if (B509.transformLife274) transformLife274 = function (F, O, R, ...r) {
 const out = B509.transformLife274.call(this, F, O, R, ...r);
 try { if (F && F !== O) { heir509(F, O, R); if (F.album509) delete F.album509; } } catch (e) { console.error(e); }
 return out;
};
