'use strict';
// 510 «Блог и подкаст». Числа и тексты — media510-data.js.
//   Своё медиа как долгий проект: блог или подкаст на тему вашего увлечения, работы или «о жизни» — выпуски часами
//   недели (начать и больше часов — через «Неделя не сходится», строка недели 276 «Блог о кино»). Состояние —
//   s.media510.cur {k, topic, tk, id, h, aud, q, burn, ads, don, st on/pause/end, t0, t, marks}. Месяц — один чистый
//   шаг step510(c, t) (аудитория растёт к пределу умения, удачи канала и часов, умение — к пределу навыка темы,
//   усталость тянется к равновесию от часов и лет: 6 ч — без выгорания, 10 ч — до предела; на паузе сходит; шум — h2752 по тику). Деньги — реклама и донаты по аудитории: строка
//   «Блог о кино · реклама и донаты» во внутренних lifestyleBase282.lines27514 (налог страны вычтен, в базу 266 не
//   идёт), monthlyBudget — at27514(1), зачисление — в начале lifestyleBase282.monthlyFinance; сумма на тике t —
//   доход с состояния после шагов до t−1 (incAt510: копия и те же шаги), поэтому прогноз = факт. Шум и слухи — через
//   меру известности 443 (часть media510 по аудитории; со 100 тыс. — до «страны»): сцены 443 приходят сами.
//   Выгорание 281.1 — обёртка overNow2811: усталость от выпусков на пределе — перегрузка.
// Под navigator.webdriver ход жизни меняется только с window.__media510On (без флага s побайтово). Отрисовка и окна не
// пишут в s, Math.random игры не тратится (h2752), верхних let/var нет.

const B510 = {};
for (const k of ['autonomousMonth', 'actionCatalog24', 'schedule23', 'week276', 'monthlyBudget', 'transformLife274', 'fame443', 'overNow2811'])
 B510[k] = typeof window[k] === 'function' ? window[k] : null;
const C510 = cfg510, X510 = T510;
try { if (typeof src351 !== 'undefined' && Array.isArray(src351)) src351.unshift(['media510', 'Блог и подкаст']); } catch (e) {}

function on510() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__media510On; } catch (e) { return true; } }
function live510() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on510(); }
function t510() { return s?.clock?.ticks ?? 0; }
function h510(k) { return typeof h2752 === 'function' ? h2752('510|' + k) : .5; }
function fin510(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl510(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fill510(t, o = {}) {
 const hf = s?.gender === 'f';
 return String(t ?? '').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g, (m, a, b) => hf ? b : a).replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] ?? '');
}
function money510(v) { return typeof money === 'function' ? money(v).replace(' ', '\u00a0') : String(Math.round(v)); }
function num510(n) { return Math.round(fin510(n)).toLocaleString('ru-RU'); }
function st510() { return s.media510 ??= { v: 510, t0: t510(), cur: null, hist: [], n: 0, mt: -1, paidT: -1 }; }
function st510r() { return s?.media510 || null; }
function cur510() { const c = st510r()?.cur; return c && c.st !== 'end' ? c : null; }
function away510(t) { try { return typeof heroAway416 === 'function' ? heroAway416(t) : null; } catch (e) { return null; } }
function rec510(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('media510');
 try { log(title, text, X510.tag); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('media510'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function o510(c) { return { K: X510.kindC[c.k], k: X510.kind[c.k], kg: c.k === 'blog' ? 'блога' : 'подкаста', T: c.topic }; }

// ---------- Темы ----------
function topics510() {
 const out = [{ tk: 'life', topic: X510.topicLife }];
 for (const [k, v] of Object.entries(X510.topicHobby)) if (fin510(s.hobbies?.[k]?.sessions) >= 3) out.push({ tk: 'h:' + k, topic: v });
 if (s.job?.professionId) out.push({ tk: 'w:' + s.job.professionId, topic: X510.topicWork });
 return out;
}
// Навык темы (0–100) — только чтение: занятия увлечением, навык профессии 318, общая подготовка.
function skill510(c) {
 const tk = String(c?.tk || 'life');
 if (tk.startsWith('h:')) { const H = s.hobbies?.[tk.slice(2)]; return cl510(fin510(H?.sessions) * 2 + fin510(H?.interest) * .2, 0, 70); }
 if (tk.startsWith('w:')) { try { return cl510(typeof profLevel318 === 'function' ? fin510(profLevel318(tk.slice(2))) : 30, 0, 90); } catch (e) { return 30; } }
 return cl510(fin510(s.skill, 20) * .5, 0, 50);
}
function why510() {
 const W = X510.why, c = cur510();
 if (fin510(s.age) < C510.age) return W.age;
 if (c) return fill510(W.busy, o510(c));
 return '';
}

// ---------- Шаг месяца (чистый: и для месяца, и для прогноза) ----------
function step510(c, t, sk) {
 if (!c || c.st === 'end') return c;
 const G = C510.grow, Bn = C510.burn, Q = C510.q;
 let aud = fin510(c.aud);
 if (c.st === 'pause') { aud *= 1 - G.pause; c.burn = Math.max(0, fin510(c.burn) - Bn.rest); }
 else if (away510(t)) aud *= 1 - G.away;
 else {
  const top = Math.min(100, Q.top + fin510(sk) * Q.skill);
  c.q = Math.round((fin510(c.q) + (top - fin510(c.q)) * Q.k) * 100) / 100;
  const cap = G.cap * Math.pow(c.q / 100, G.qpow) * luck510(c) * Math.pow(Math.max(1, fin510(c.h)) / G.hRef, G.hp), room = Math.max(0, 1 - aud / cap);
  let r = G.r0 + c.q * G.q + fin510(c.h) * G.h + (h510('g|' + c.id + '|' + t) - .5) * G.noise * G.r0;
  if (c.ads) r *= G.ads;
  r -= Math.max(0, fin510(c.burn) - Bn.warn) * G.burnK;
  aud += aud * r * (r > 0 ? room : 1) + G.seed * fin510(c.h) * room;
  const yrs = Math.min(5, Math.max(0, (t - fin510(c.t0)) / 12));
  c.burn = cl510(fin510(c.burn) + Bn.k * Math.pow(fin510(c.h), Bn.pow) + Bn.year * yrs - Bn.rec * fin510(c.burn), 0, Bn.max);
  c.burn = Math.round(c.burn * 100) / 100;
 }
 c.aud = Math.max(0, Math.round(aud));
 c.t = t;
 return c;
}
window.step510 = step510;
// Удача канала (510 по проверке): своя у каждого канала, по зерну жизни и id — чистая функция.
function luck510(c) { const L = C510.grow.luck; return Math.pow(10, L.lo + L.span * Math.pow(h510('luck|' + c.id), L.pow)); }
window.luck510 = luck510;
function taxRate510() { try { return typeof taxRate266 === 'function' ? fin510(taxRate266()) : 0; } catch (e) { return 0; } }
function wage510() { try { return fin510(countries[s.country].wage) / 12; } catch (e) { return 0; } }
function income510(c) {
 if (!c || c.st === 'end') return 0;
 const M = C510.money, a = fin510(c.aud), W = wage510();
 let v = 0;
 if (c.ads && c.st === 'on' && a >= M.adsFrom) v += W * M.ads * a / 1e4;
 if (c.don && a >= M.donFrom) v += W * M.don * Math.pow(a / 1e4, M.donPow) * (c.st === 'pause' ? .5 : 1);
 return v * (1 - taxRate510());
}
function simAt510(t) {
 const c = cur510(); if (!c) return null;
 const x = JSON.parse(JSON.stringify(c)), sk = skill510(c);
 for (let u = fin510(c.t) + 1; u <= t - 1; u++) step510(x, u, sk);
 return x;
}
function incAt510(t) { if (!on510() || !s || s.dead) return 0; const x = simAt510(t); return x ? income510(x) : 0; }
window.incAt510 = incAt510;
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.lines27514 === 'function') {
 const b = lifestyleBase282.lines27514;
 lifestyleBase282.lines27514 = function (...a) {
  const L = b.apply(this, a);
  try {
   const c = cur510(), v = c ? incAt510(t510()) : 0;
   if (L && Array.isArray(L.inc) && v >= .5) L.inc.push({ id: 'media510', label: fill510(X510.line, o510(c)), v, note: taxRate510() > 0 ? X510.lineNote : X510.lineNote0 });
  } catch (e) { console.error(e); }
  return L;
 };
}
function credit510() {
 const z = st510r(); if (!z || !on510() || s.dead || !cur510()) return;
 const t = t510(); if (z.paidT === t) return;
 const v = incAt510(t);
 z.paidT = t;
 if (v >= .5) { s.cash = fin510(s.cash) + v; s.clock.income = fin510(s.clock.income) + v; s.clock.receiptFinance = fin510(s.clock.receiptFinance) + v; z.tot = fin510(z.tot) + v; }
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function') {
 const b = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { try { credit510(); } catch (e) { console.error(e); } return b.apply(this, a); };
}
if (B510.monthlyBudget) monthlyBudget = function (...a) {
 const b = B510.monthlyBudget.apply(this, a);
 try {
  if (b && cur510() && on510() && typeof at27514 === 'function' && !(typeof quiet282 !== 'undefined' && quiet282 > 0)) {
   const v = at27514(1, () => incAt510(t510()));
   if (v >= .5) { b.income = fin510(b.income) + v; if (Number.isFinite(b.free)) b.free += v; }
  }
 } catch (e) { console.error(e); }
 return b;
};

// ---------- Действия ----------
function start510(k, tk, h) {
 if (!live510() || why510() || !X510.kind[k]) return false;
 const T = topics510().find(x => x.tk === tk) || topics510()[0];
 let made = false;
 const go = () => {
  if (made || why510()) return;
  const z = st510(); z.n = fin510(z.n) + 1;
  z.cur = { id: 'md' + z.n, k, tk: T.tk, topic: T.topic, h, aud: 0, q: C510.q.start, burn: 0, ads: false, don: false, st: 'on', t0: t510(), t: t510(), marks: 0 };
  made = true;
  const o = o510(z.cur);
  rec510(fill510(X510.startRec[0], o), fill510(X510.startRec[1], o));
  save();
 };
 const o = { K: X510.kindC[k], T: T.topic };
 if (typeof gate276 === 'function' && !gate276({ label: fill510(X510.gate, o), hours: h, area: 'plans', go, after: () => mediaMenu510() })) return false;
 go();
 return made;
}
function setH510(h) {
 const c = cur510(); if (!live510() || !c || c.h === h) return;
 const go = () => { c.h = h; save(); };
 if (h > c.h && c.st === 'on' && typeof gate276 === 'function' && !gate276({ label: fill510(X510.gate, o510(c)), hours: h - c.h, area: 'plans', go, after: () => mediaMenu510() })) return;
 go(); mediaMenu510();
}
function toggle510(key) { const c = cur510(); if (!live510() || !c) return; c[key] = !c[key]; save(); mediaMenu510(); }
function pause510(on) {
 const c = cur510(); if (!live510() || !c) return;
 const go = () => { c.st = on ? 'pause' : 'on'; const o = o510(c), R = on ? X510.pauseRec : X510.resumeRec; rec510(fill510(R[0], o), fill510(R[1], o)); save(); };
 if (!on && typeof gate276 === 'function' && !gate276({ label: fill510(X510.gate, o510(c)), hours: c.h, area: 'plans', go, after: () => mediaMenu510() })) return;
 go(); mediaMenu510();
}
function stop510() {
 const z = st510r(), c = cur510(); if (!live510() || !c) return;
 c.st = 'end'; c.end = t510();
 (z.hist ??= []).push({ k: c.k, topic: c.topic, t0: c.t0, end: c.end, aud: c.aud });
 if (z.hist.length > 10) z.hist.shift();
 z.cur = null;
 const o = Object.assign(o510(c), { N: num510(c.aud) });
 rec510(fill510(X510.stopRec[0], o), fill510(X510.stopRec[1], o));
 save(); mediaMenu510();
}

// ---------- Месяц ----------
function month510() {
 if (!live510()) return;
 const z = st510r(), c = cur510(); if (!z || !c) return;
 const T = t510(); if (z.mt === T) return; z.mt = T;
 if (fin510(c.t) >= T) return;
 const b0 = fin510(c.burn), a0 = fin510(c.aud);
 step510(c, T, skill510(c));
 const Bn = C510.burn, o = o510(c);
 for (let i = fin510(c.marks); i < C510.marks.length; i++) {
  const m = C510.marks[i]; if (c.aud < m || a0 >= m) { if (c.aud >= m) c.marks = i + 1; continue; }
  c.marks = i + 1;
  rec510(fill510(X510.markRec[0], Object.assign({}, o, { N: num510(m) })), fill510(X510.markRec[1], Object.assign({}, o, { N: num510(m) })));
 }
 if (b0 < Bn.warn && c.burn >= Bn.warn) rec510(X510.warnRec[0], X510.warnRec[1]);
 if (b0 < Bn.bad && c.burn >= Bn.bad) rec510(X510.badRec[0], X510.badRec[1]);
 if (c.st === 'on' && c.burn >= Bn.bad) s.mood = cl510(fin510(s.mood) - Bn.mood, 0, 100);
}
if (B510.autonomousMonth) autonomousMonth = function (...a) {
 const out = B510.autonomousMonth.apply(this, a);
 try { month510(); } catch (e) { console.error(e); }
 return out;
};

// ---------- Неделя ----------
function tick510() { try { return typeof shownTick284 === 'function' ? shownTick284() : t510() + 1; } catch (e) { return t510() + 1; } }
function hours510(t) { const c = cur510(); if (!c || c.st !== 'on' || !on510() || s.dead || away510(t)) return 0; return fin510(c.h); }
window.hours510 = hours510;
if (B510.schedule23) schedule23 = function (...a) {
 const q = B510.schedule23.apply(this, a);
 try { const h = q && s ? hours510(tick510()) : 0; if (h > 0) { q.media510 = h; if (Number.isFinite(q.total)) q.total += h; } } catch (e) { console.error(e); }
 return q;
};
if (B510.week276) week276 = function (...a) {
 const w = B510.week276.apply(this, a);
 try {
  const h = s ? hours510(tick510()) : 0, c = cur510();
  if (w && Array.isArray(w.lines) && h > 0 && c) {
   const i = w.lines.findIndex(l => l.key === 'other');
   if (i >= 0) { const rest = fin510(w.lines[i].hours) - h; if (Math.abs(rest) < .05) w.lines.splice(i, 1); else w.lines[i].hours = rest; }
   const j = w.lines.findIndex(l => l.kind === 'commitment' && l.key !== 'work' && l.key !== 'study');
   w.lines.splice(j < 0 ? w.lines.length : j, 0, { key: 'media510', label: fill510(X510.week, o510(c)), hours: h, kind: 'commitment', lighten: '', area: 'plans' });
  }
 } catch (e) { console.error(e); }
 return w;
};
if (B510.overNow2811) overNow2811 = function (...a) {
 if (B510.overNow2811.apply(this, a)) return true;
 try { const c = cur510(); return !!c && c.st === 'on' && on510() && fin510(c.burn) >= C510.burn.bad; } catch (e) { return false; }
};

// ---------- Известность 443 ----------
function famePart510() {
 const c = cur510(), F = C510.fame; if (!c || !on510() || fin510(c.aud) < F.from) return 0;
 return Math.round(Math.min(F.cap, F.k * Math.log10(c.aud / F.from)) * 10) / 10;
}
window.famePart510 = famePart510;
if (B510.fame443 && typeof cfg443 === 'object') {
 fame443 = function (t, ...a) {
  const F = B510.fame443.call(this, t, ...a);
  try {
   const v = F && typeof s !== 'undefined' && s ? famePart510() : 0;
   if (v > 0) {
    const top = fin510(cur510()?.aud) >= C510.fame.country ? 2 : 1;
    if (typeof fameAdd509 === 'function') fameAdd509(F, 'media510', v, top);
    else {
     F.parts.media510 = v;
     F.score = Math.min(100, fin510(F.score) + v);
     let lv = 0; for (let i = 0; i < cfg443.lv.length; i++) if (F.score >= cfg443.lv[i]) lv = i + 1;
     if (Math.min(top, lv) > F.lv) F.lv = Math.min(top, lv);
    }
   }
  } catch (e) { console.error(e); }
  return F;
 };
 window.fame443 = fame443;
 try { if (typeof T443 === 'object' && T443.src) T443.src.media510 = X510.fameSrc; } catch (e) {}
}

// ---------- Окно ----------
function word510(v, L) { for (const [m, w] of L) if (v < m) return w; return ''; }
function mediaMenu510() {
 if (!s || s.dead) return;
 const c = cur510(), why = why510(), R = X510.rows, rows = [], opts = [];
 if (c) {
  const o = o510(c), M = C510.money;
  rows.push({ label: R.what, value: o.K + ' ' + o.T + (c.st === 'pause' ? ' · пауза' : '') });
  rows.push({ label: R.aud, value: num510(c.aud) });
  rows.push({ label: R.q, value: Math.round(fin510(c.q)) + ' · ' + word510(c.q, X510.qWord) });
  rows.push({ label: R.burn, value: word510(c.burn, X510.burnWord) });
  if (c.st === 'on') rows.push({ label: R.hours, value: c.h + ' ч' });
  const inc = incAt510(t510() + 1);
  if (inc >= .5) rows.push({ label: R.money, value: money510(inc) + ' / мес.' });
  if (c.st === 'on') for (const h of C510.hours) if (h !== c.h) opts.push({ label: fill510(X510.hoursBtn, { H: h }), hint: X510.hoursHint?.[h] || '', fn: () => setH510(h) });
  const adsOk = fin510(c.aud) >= M.adsFrom, donOk = fin510(c.aud) >= M.donFrom;
  opts.push(c.ads ? { label: X510.adsOff, fn: () => toggle510('ads') } : { label: X510.adsOn, hint: adsOk ? X510.adsOnHint : X510.adsFrom, disabled: !adsOk, why: adsOk ? '' : X510.adsFrom, fn: () => toggle510('ads') });
  opts.push(c.don ? { label: X510.donOff, fn: () => toggle510('don') } : { label: X510.donOn, hint: donOk ? X510.donOnHint : X510.donFrom, disabled: !donOk, why: donOk ? '' : X510.donFrom, fn: () => toggle510('don') });
  opts.push(c.st === 'pause' ? { label: X510.resume, fn: () => pause510(false) } : { label: X510.pause, hint: X510.pauseHint, fn: () => pause510(true) });
  opts.push({ label: fill510(X510.stop, o), fn: stop510 });
 } else if (!why) {
  for (const k of ['blog', 'podcast']) for (const T of topics510()) for (const h of [6])
   opts.push({ label: fill510(X510.startBtn, { K: X510.kindC[k], T: T.topic, H: h }), hint: X510.startHint, fn: () => { if (start510(k, T.tk, h)) mediaMenu510(); } });
 }
 opts.push({ label: 'Закрыть', fn: () => { if (typeof closeModal === 'function') closeModal(); } });
 const text = c ? '' : (why || X510.startText);
 if (typeof nextCard273 !== 'undefined') {
  const live = opts.filter(o => !o.disabled && o.label !== 'Закрыть');
  nextCard273 = { kind: 'media510', area: X510.tag, build: () => ({ rows, need: [], more: [], main: live.slice(0, 2).map(o => o.label), foot: ['Закрыть'], text: false, sub: text, moreHint: '' }) };
  try { return show(X510.menu, text, opts); } finally { nextCard273 = null; }
 }
 return show(X510.menu, text, opts);
}
window.mediaMenu510 = mediaMenu510;
if (B510.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B510.actionCatalog24.apply(this, a);
 try {
  if (on510() && s && !s.dead && Array.isArray(list)) {
   const w = cur510() ? '' : why510();
   list.push({ id: 'media510', group: 'Досуг', label: X510.action, keywords: X510.actionKw, reason: w, fn: () => mediaMenu510() });
  }
 } catch (e) { console.error(e); }
 return list;
};
if (B510.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B510.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.media510) delete F.media510; } catch (e) {}
 return out;
};
