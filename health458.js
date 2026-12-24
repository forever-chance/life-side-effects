'use strict';
// 458 «Здоровье: настроение, менопауза, мягкий режим» (числа и тексты — health458-data.js).
// 1. Настроение тянется к цели (275.45: шаг mood27545.k к moodBase27545 каждый месяц). Новые слагаемые обычного уровня —
//    только чтение хранимого: партнёр (тепло и напряжение p.inner), ближняя родня (средняя близость close350 без партнёра
//    и друзей), работа (руководитель сохранённого s.job.company18 — company18() не зовётся, он заводит состояние; перегрузка
//    недели s.time276.strain). Каждое — строкой в «Почему настроение такое» 351 (сумма = moodBase27545). Сезон уже есть
//    с 437 (season437) — второй раз не считается.
// 2. Менопауза героини — возраст по зерну жизни meno458() 45–55 (h2752, ключ героя в heroKeys27568). Конец собственной
//    фертильности: fertEnd458() — его читают conceptionChance (outcomes.js) и окна 275.62 (fixes27562.js, «458») вместо
//    порога 50; до менопаузы и после 50 — малый шанс (cfg458.meno.late). За год до менопаузы — приливы месяц-другой:
//    в месяце усталость +fat и настроение −mood, запись «Приливы», мысль 277.1 «Сходить к врачу» и «Найти действие» →
//    окно врача (цена — quote284 по страховке или платная клиника, spend231 = кнопка; приём по очереди 284 — позже).
//    В год менопаузы — запись «Менопауза» (и у части героинь приливы возвращаются).
// 3. Мягкий режим смертности — «Помощь → Настройки → Здоровье · как в жизни / мягче» (s.health458.mode, переходит в
//    продолжение 274): риск «от здоровья» (mortality2581Base.deathChance258 — его же берёт болезнь 281) и внешний 258.1
//    (extChance2581) × cfg458.soft.k. Бросок — тот же один Math.random в mortality258; финал 309 и прогноз не меняются.
// Под navigator.webdriver всё выключено без window.__health458On (мягкий режим в тестах — ещё и window.__health458Soft,
// пока режим не выбран кнопкой). Отрисовка не пишет в s, Math.random игры не тратится, верхних let/var нет.
const B458 = {};
for (const k of ['moodBase27545', 'moodParts351', 'autonomousMonth', 'candidateList2771', 'still2771', 'acts2771',
 'actionCatalog24', 'transformLife274', 'settings277', 'extChance2581'])
 B458[k] = typeof window[k] === 'function' ? window[k] : null;
const C458 = cfg458, X458 = T458, M458 = { mute: false };

function wd458() { try { return typeof navigator !== 'undefined' && !!navigator.webdriver; } catch (e) { return false; } }
function on458() { return !wd458() || !!window.__health458On; }
function live458() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on458(); }
function t458() { return s?.clock?.ticks ?? 0; }
function h458(k) { return typeof h2752 === 'function' ? h2752('458|' + k) : .5; }
function fin458(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl458(v, a, b) { return Math.max(a, Math.min(b, v)); }
function r458(v) { return Math.round(v * 100) / 100; }
function z458() { return s?.health458 && typeof s.health458 === 'object' ? s.health458 : null; }
function fill458(t, o = {}) { return String(t ?? '').replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m).replace(/\{X\}/g, o.X ?? ''); }
function money458(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
try { if (typeof heroKeys27568 !== 'undefined' && Array.isArray(heroKeys27568) && !heroKeys27568.includes('2752|458|')) heroKeys27568.push('2752|458|'); } catch (e) {}

// ======================= 1. Настроение: партнёр, родные, работа =======================
function partnerPart458() {
 let P = null; try { P = typeof currentPartner === 'function' ? currentPartner() : null; } catch (e) { P = null; }
 if (!P || P.alive === false) return null;
 const C = C458.mood.partner, st = fin458(P.inner?.strain), af = fin458(P.inner?.affection, 50);
 if (st >= C.strainHi) return { k: 'hi', v: C.v.hi };
 if (st >= C.strainMid) return { k: 'mid', v: C.v.mid };
 if (af >= C.warm) return { k: 'warm', v: C.v.warm };
 if (af >= C.ok) return { k: 'ok', v: C.v.ok };
 return null;
}
function kinPart458() {
 let P = null; try { P = typeof currentPartner === 'function' ? currentPartner() : null; } catch (e) {}
 const L = [];
 let near = 0;
 for (const p of s.people || []) {
  if (!p || p.alive === false || p.id === 'player' || (P && p.id === P.id) || p.role === 'Друг' || p.role === 'Бывший партнер') continue;
  try { if (typeof close350 === 'function' && close350(p)) { L.push(fin458(p.bond, 50)); if (!p.country || p.country === s.country) near++; } } catch (e) {}
 }
 if (!L.length) return null;
 const C = C458.mood.kin, m = L.reduce((a, b) => a + b, 0) / L.length;
 if (m >= C.good && near > 0) return { k: 'good', v: C.v.good }; /* 458 по проверке: «рядом» — кто-то из близких в вашей стране */
 if (m < C.bad) return { k: 'bad', v: C.v.bad };
 return null;
}
function workParts458() {
 const out = [], C = C458.mood.work, j = s.job;
 if (!j) return out;
 const co = j.company18;
 if (co && Number.isFinite(co.manager)) {
  if (co.manager >= C.mgrHi) out.push({ k: 'hi', v: C.v.hi });
  else if (co.manager < C.mgrLo) out.push({ k: 'lo', v: C.v.lo });
 }
 if (fin458(s.time276?.strain) >= C.strain.at && !(fin458(s.time276?.strainCool) > 0)) out.push /* 458 по проверке: нехватка в этом месяце, как overNow2811 */({ k: 'strain', v: C.strain.v });
 return out;
}
function moodRows458() {
 if (M458.mute || !live458() || fin458(s.age) < C458.mood.age) return [];
 const X = X458.mood, rows = [];
 try { const a = partnerPart458(); if (a) rows.push({ k: 'partner458', label: X.partner[a.k], v: a.v }); } catch (e) { console.error(e); }
 try { const a = kinPart458(); if (a) rows.push({ k: 'kin458', label: X.kin[a.k], v: a.v }); } catch (e) { console.error(e); }
 try { for (const a of workParts458()) rows.push({ k: 'work458' + a.k, label: X.work[a.k], v: a.v }); } catch (e) { console.error(e); }
 return rows;
}
function moodPart458() { return r458(moodRows458().reduce((n, r) => n + r.v, 0)); }
window.moodRows458 = moodRows458;
if (B458.moodBase27545) moodBase27545 = function (...a) {
 const T = B458.moodBase27545.apply(this, a);
 try { return T + moodPart458(); } catch (e) { console.error(e); return T; }
};
if (B458.moodParts351) moodParts351 = function (...a) {
 const R1 = B458.moodParts351.apply(this, a);
 try {
  const add = moodRows458(); if (!R1 || !add.length) return R1;
  M458.mute = true; let R0; try { R0 = B458.moodParts351.apply(this, a); } finally { M458.mute = false; }
  if (!R0 || !Array.isArray(R0.rows)) return R1;
  const rows = R0.rows.filter(r => r.k !== 'rest'); rows.push(...add);
  const rest = fin458(R1.T) - rows.reduce((n, r) => n + r.v, 0);
  if (Math.abs(rest) > 1e-9) rows.push({ k: 'rest', label: (R0.rows.find(r => r.k === 'rest') || {}).label || 'Прочее', v: rest });
  return { T: R1.T, rows };
 } catch (e) { console.error(e); return R1; }
};

// ======================= 2. Менопауза =======================
function meno458() {
 const A = C458.meno.age, u = (h458('meno|a') + h458('meno|b')) / 2;
 return Math.min(A[1], A[0] + Math.floor(u * (A[1] - A[0] + 1)));
}
window.meno458 = meno458;
function fertOn458() { return live458() && s.gender === 'f'; }
function fertEnd458() { return fertOn458() ? meno458() : 50; }
function fertLate458(method) { return method === 'ivf' ? C458.meno.late.ivf : C458.meno.late.natural; }
Object.assign(window, { fertOn458, fertEnd458, fertLate458 });
function flushNow458(t = t458()) { const m = z458()?.m; return !!(m && Number.isFinite(m.fl) && t <= m.fl && !(Number.isFinite(m.docAt) && t >= m.docAt)); }
window.flushNow458 = flushNow458;
function rec458(key) {
 const r = X458.rec[key]; if (!Array.isArray(r)) return false;
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('health458');
 try { log(fill458(r[0]), fill458(r[1]), X458.area, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('health458'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function flushLen458(r, k) { return r[0] + Math.floor(h458(k) * (r[1] - r[0] + 1)); }
function wantedKids458() {
 try {
  const w = typeof prefs2772 === 'function' ? prefs2772(s)?.kids : s.childrenWish;
  const n = (s.people || []).filter(p => p && p.alive !== false && (p.bio27?.parents || []).includes('player')).length; /* 458 по проверке: дети, которые уже есть */
  return w === 'yes' ? n === 0 : Number.isFinite(w) && w > n;
 } catch (e) { return false; }
}
function carrying458() { try { return typeof carrying2581 === 'function' && !!carrying2581(); } catch (e) { return false; } }
function menoMonth458(z, t) {
 if (s.gender !== 'f') return;
 const M = meno458(), age = fin458(s.age), m = z.m, preg = carrying458();
 if (!m) {
  if (age >= M + 2) { z.m = { st: 'post', t: -1 }; return; }
  // 458 по проверке: не во время беременности (после родов); запись не прошла — попробуем в следующем месяце
  if (age >= M - C458.meno.pre && !preg && rec458(age >= M ? (wantedKids458() ? 'menoKids' : 'meno') : 'pre')) {
   z.m = age >= M ? { st: 'post', t, tm: t } : { st: 'pre', t, fl: t + flushLen458(C458.meno.flush, 'fl') - 1 };
  }
  return;
 }
 if (m.st === 'pre' && age >= M && !preg) {
  if (rec458(wantedKids458() ? 'menoKids' : 'meno') || age >= M + 2) {
   m.st = 'post'; m.tm = t;
   if (!Number.isFinite(m.docAt) && h458('again') < C458.meno.again && rec458('again')) { m.fl = t + flushLen458(C458.meno.againFlush, 'fl2') - 1; m.ag = 1; }
  }
 }
 // приливы этого месяца (не во время беременности)
 if (!preg && flushNow458(t)) {
  if (s.clock) s.clock.fatigue = cl458(fin458(s.clock.fatigue) + C458.meno.fat, 0, 100);
  s.mood = cl458(fin458(s.mood, 50) - C458.meno.mood, 0, 100);
 }
 // врач: приём по очереди 284 наступил
 if (Number.isFinite(m.docAt) && t >= m.docAt && !m.docDone) {
  m.docDone = t;
  if (s.clock) s.clock.fatigue = cl458(fin458(s.clock.fatigue) - C458.meno.docFat, 0, 100);
  s.mood = cl458(fin458(s.mood, 50) + C458.meno.docMood, 0, 100);
 }
}
// Окно врача.
function docQuote458() {
 try { if (typeof quote284 === 'function') return quote284(C458.meno.doc); } catch (e) { console.error(e); }
 return null;
}
function docWhy458(cost) {
 if (Number.isFinite(z458()?.m?.docAt)) return X458.doc.done;
 if (cost > 0 && fin458(s.cash) < cost) return fill458(X458.doc.cash, { X: money458(cost) });
 return '';
}
function doc458(kind) {
 const z = z458(), m = z?.m; if (!live458() || !m || Number.isFinite(m.docAt)) return;
 const Q = docQuote458(), t = t458();
 const pay = kind === 'paid' ? fin458(Q?.paid?.pay) : fin458(Q?.ins?.pay), q = kind === 'paid' ? 0 : fin458(Q?.ins?.queue);
 if (docWhy458(pay)) { if (typeof toast === 'function') toast(docWhy458(pay)); return; }
 if (pay > 0) { if (typeof spend231 === 'function') spend231(pay, 'Врач'); else s.cash -= pay; }
 try { if (kind !== 'paid' && typeof useDed284 === 'function') useDed284(pay, fin458(Q?.ins?.ded)); } catch (e) {}
 m.docAt = t + q; m.docKind = kind;
 if (q <= 0) {
  m.docDone = t;
  if (s.clock) s.clock.fatigue = cl458(fin458(s.clock.fatigue) - C458.meno.docFat, 0, 100);
  s.mood = cl458(fin458(s.mood, 50) + C458.meno.docMood, 0, 100);
  rec458('doc');
 } else rec458('docWait');
 try { if (typeof save === 'function') save(); if (typeof render === 'function') render(); } catch (e) {}
}
function menoMenu458() {
 if (!live458() || !z458()?.m) return;
 const D = X458.doc, Q = docQuote458(), opts = [];
 const ip = fin458(Q?.ins?.pay), iw = docWhy458(ip), qn = fin458(Q?.ins?.queue);
 opts.push({ label: ip > 0 ? fill458(D.ins, { X: money458(ip) }) : D.insFree, hint: qn > 0 ? fill458(D.insWait, { X: qn + ' мес.' }) : D.hint, disabled: !!iw, why: iw, noTry351: true, fn: () => doc458('ins') });
 if (Q?.paid) { const pp = fin458(Q.paid.pay), pw = docWhy458(pp); opts.push({ label: fill458(D.paid, { X: money458(pp) }), hint: D.hint, disabled: !!pw, why: pw, noTry351: true, fn: () => doc458('paid') }); }
 opts.push({ label: D.no, hint: D.noHint, fn: () => {} });
 show(D.title, D.text, opts);
}
window.menoMenu458 = menoMenu458;
function docOpen458() { const m = z458()?.m; return !!(m && !Number.isFinite(m.docAt) && (flushNow458() || (m.st !== 'post' || t458() - fin458(m.tm, -99) < 12))); }

// ======================= 3. Мягкий режим смертности =======================
function soft458() {
 if (!live458()) return false;
 const z = z458();
 if (z?.mode) return z.mode === 'soft';
 return wd458() && !!window.__health458Soft;
}
window.soft458 = soft458;
function k458() { return soft458() ? C458.soft.k : 1; }
try {
 if (typeof mortality2581Base === 'object' && mortality2581Base && typeof mortality2581Base.deathChance258 === 'function') {
  const base = mortality2581Base.deathChance258;
  mortality2581Base.deathChance258 = function (...a) { const v = base.apply(this, a); const k = k458(); return k === 1 ? v : v * k; };
 }
} catch (e) { console.error(e); }
if (B458.extChance2581) extChance2581 = function (...a) { const v = B458.extChance2581.apply(this, a); const k = k458(); return k === 1 ? v : v * k; };
function setMode458(m) {
 if (!s) return;
 if (!z458()) s.health458 = { v: 458, t0: null, mt: null };
 s.health458.mode = m;
 try { if (typeof save === 'function') save(); } catch (e) {}
}
function modeMenu458() {
 if (!s) return;
 const S = X458.set, cur = soft458() ? 'soft' : 'life';
 show(S.title, S.text, [['life', S.life, S.hLife], ['soft', S.soft, S.hSoft]].map(([k, l, h]) => ({ label: (cur === k ? '✓ ' : '') + l, hint: h, fn: () => { setMode458(k); setTimeout(settings277, 0); } })));
}
window.modeMenu458 = modeMenu458;
if (B458.settings277) settings277 = function (...a) {
 if (!live458()) return B458.settings277.apply(this, a);
 const sh = show;
 show = function (title, text, opts, ...rest) {
  if (title === 'Настройки' && Array.isArray(opts) && s) {
   const i = opts.findIndex(o => o?.label === 'Закрыть');
   const o = { label: fill458(X458.set.row, { X: X458.set.names[soft458() ? 'soft' : 'life'] }), fn: () => setTimeout(modeMenu458, 0) };
   opts = i >= 0 ? [...opts.slice(0, i), o, ...opts.slice(i)] : [...opts, o];
  }
  return sh.call(this, title, text, opts, ...rest);
 };
 try { return B458.settings277.apply(this, a); } finally { show = sh; }
};
try { if (typeof searchWords27536 === 'object' && searchWords27536.settings27536 && !/здоровье/.test(searchWords27536.settings27536)) searchWords27536.settings27536 += ' здоровье смертность мягче'; } catch (e) {}

// ======================= Месяц, продолжение, мысли, «Найти действие» =======================
function month458() {
 if (!live458()) return;
 const t = t458();
 let z = z458();
 if (!z) { s.health458 = z = { v: 458, t0: null, mt: null }; }
 if (z.t0 == null) {
  z.t0 = t; z.mt = t;
  // старое сохранение, новая жизнь, наследник: менопауза, которая уже позади, — без записи
  if (s.gender === 'f' && fin458(s.age) >= meno458()) z.m = { st: 'post', t: -1 };
  return;
 }
 if (z.mt === t) return;
 z.mt = t;
 menoMonth458(z, t);
}
if (B458.autonomousMonth) autonomousMonth = function (...a) {
 const out = B458.autonomousMonth.apply(this, a);
 try { month458(); } catch (e) { window.__err458 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B458.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B458.transformLife274.call(this, F, O, ...r);
 try {
  if (F && F !== O) {
   const mode = O?.health458?.mode;
   if (mode) F.health458 = { v: 458, t0: null, mt: null, mode }; else delete F.health458;
  }
 } catch (e) {}
 return out;
};
function thinkCands458() {
 const out = [];
 if (!live458() || !flushNow458() || Number.isFinite(z458()?.m?.docAt)) return out;
 const m = z458().m, L = s.job ? X458.th.text.concat(X458.th.work) : X458.th.text; /* 458 по проверке: о работе — только работающей */
 out.push({ src: 'health458', key: 'health458:' + m.t + ':' + fin458(m.ag), w: .7, make: () => ({ sub: 'meno', text: L[Math.floor(h458('th|' + m.t) * L.length) % L.length] }) });
 return out;
}
if (B458.candidateList2771) candidateList2771 = function (...a) {
 const out = B458.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thinkCands458()); } catch (e) { console.error(e); }
 return out;
};
if (B458.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'health458') return B458.still2771.call(this, cur, ...a);
 try { return live458() && flushNow458() && !Number.isFinite(z458()?.m?.docAt); } catch (e) { return false; }
};
if (B458.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'health458') return B458.acts2771.call(this, cur, ...a);
 return [{ label: X458.th.btn, fn: () => menoMenu458() }];
};
if (B458.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B458.actionCatalog24.apply(this, a);
 try {
  if (live458() && z458()?.m && Array.isArray(list) && docOpen458()) { /* 458 по проверке: только когда к врачу идти есть смысл */
   list.push({ id: 'health458', group: 'Здоровье', label: X458.action.label, keywords: X458.action.kw, reason: '', fn: () => menoMenu458() });
  }
 } catch (e) { console.error(e); }
 return list;
};
