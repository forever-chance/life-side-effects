'use strict';
// 524 «Здоровье и смерть людей мира по стране и полу» (числа — people524-data.js).
// • mortalityAnnual54 (events54.js) — обёртка: взрослому человеку мира (с cfg524.from лет) риск года по стране, где он
//   живёт (p.country), и полу (p.gender) — Гомпертц — Мейкхам, подобранный под цель героя 409 (target409) и 45q15
//   страны (mortality2581Country). Бросок — прежний: chance(риск) в nextYear / parentAnnualOutcome143 тратит тот же
//   один Math.random, меняется только вероятность. До 17 лет, без страны (kinDeathAge2742 — прошлое родни при
//   продолжении 274.2 и 339) и у стран без строки 409 — прежняя таблица. Герой не в s.people — его не касается.
// • parentAnnualOutcome143 — та же функция, что в events54.js, но риск инфаркта и диагнозов пожилого родителя
//   умножен на ill524(p) по стране (чаще там, где живут меньше). Множитель 1 — побайтово прежний ход.
// • Родители и опекун героя, пока ему меньше cfg524.kid.age (kid524), — прибавка нового риска к прежнему ×cfg524.kid.k
//   (сирот меньше); где новый ниже прежнего — новый.
// • Старое сохранение (нет s.people524) и продолжение прежней жизни — новые риски входят за cfg524.ramp лет
//   (w524: 0 в год y0, 1 через ramp); новая жизнь — сразу целиком.
// Под navigator.webdriver всё — только с window.__people524On. Отрисовка не пишет, Math.random не тратится.
const B524 = {};
for (const k of ['mortalityAnnual54', 'parentAnnualOutcome143', 'start', 'autonomousMonth', 'transformLife274'])
 if (typeof window[k] === 'function') B524[k] = window[k];
const Z524 = { fit: {} };

function on524() { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__people524On; }

// Таблица жизни взрослого: доля умерших с 17 до 60 лет и средний возраст смерти доживших до 16.
function life524(c, a, b) {
 const C = cfg524; let S = 1, S60 = 1, mean = 0, sq = 0;
 for (let x = 17; x <= C.maxAge; x++) {
  const q = x >= C.maxAge ? 1 : Math.min(C.cap, 1 - Math.exp(-(c + a * Math.exp(b * (x - 16)))));
  const d = S * q; mean += d * x; sq += d * x * x; S -= d;
  if (x === 60) S60 = S;
 }
 return { q45: 1 - S60, mean, sd: Math.sqrt(Math.max(0, sq - mean * mean)) };
}
// Подбор c и a для страны и пола (память страницы). null — страны нет в таблице 409.
function fit524(cc, g) {
 const key = cc + '|' + g; if (Z524.fit[key] !== undefined) return Z524.fit[key];
 const T = typeof target409 === 'function' ? target409(cc, g) : null;
 if (!Number.isFinite(T)) return (Z524.fit[key] = null);
 const C = cfg524, b = C.beta[g] || C.beta.m;
 const row = typeof mortality2581Country === 'object' ? mortality2581Country[cc] : null;
 const Q = row && Number.isFinite(row[g]) ? row[g] / 1000 : C.q45;
 const cFor = a => {
  if (life524(0, a, b).q45 >= Q) return 0;
  let lo = 0, hi = C.fit.cHi;
  for (let i = 0; i < C.fit.it; i++) { const m = (lo + hi) / 2; if (life524(m, a, b).q45 < Q) lo = m; else hi = m; }
  return (lo + hi) / 2;
 };
 let lo = C.fit.aLo, hi = C.fit.aHi; // логарифм a; средний возраст убывает с a
 for (let i = 0; i < C.fit.it; i++) {
  const m = (lo + hi) / 2, a = Math.exp(m), r = life524(cFor(a), a, b);
  if (r.mean > T) lo = m; else hi = m;
 }
 const a = Math.exp((lo + hi) / 2), c = cFor(a), r = life524(c, a, b);
 return (Z524.fit[key] = { c, a, b, T, Q, mean: r.mean, sd: r.sd, q45: r.q45 });
}
// Риск года по новой таблице (взрослый, известные страна и пол) или null.
function rate524(cc, g, age) {
 if (!cc || typeof health409Country !== 'object' || !health409Country[cc]) return null;
 if (age < cfg524.from) return null;
 const one = gg => {
  const f = fit524(cc, gg); if (!f) return null;
  if (age >= cfg524.maxAge) return 1;
  return Math.min(cfg524.cap, 1 - Math.exp(-(f.c + f.a * Math.exp(f.b * (age - 16)))));
 };
 if (g === 'm' || g === 'f') return one(g);
 const m = one('m'), f = one('f'); return m == null || f == null ? null : (m + f) / 2;
}
// Насколько новые риски уже вошли (0…1). Нет состояния — 0 (старое сохранение до первого месяца с 524).
function w524() {
 const z = s && s.people524; if (!z || !Number.isFinite(z.y0)) return 0;
 return Math.max(0, Math.min(1, (s.year - z.y0) / cfg524.ramp));
}
function ill524(p) {
 const r = p && typeof health409Country === 'object' ? health409Country[p.country] : null; if (!r) return 1;
 const I = cfg524.ill, e0 = (r.m + r.f) / 2;
 const f = Math.max(I.min, Math.min(I.max, Math.exp(-I.k * (e0 - I.mid))));
 return 1 + (f - 1) * w524();
}

// Родитель или опекун героя-ребёнка (те же роли, что у parentAnnualOutcome143).
function kid524(p) {
 const K = cfg524.kid; if (!K || !s || !(s.age < K.age)) return false;
 return ['Мать', 'Отец', 'Приёмный опекун'].includes(p.role) || (p.id != null && p.id === s.family17?.care136?.caregiverId);
}

if (B524.mortalityAnnual54) mortalityAnnual54 = function (p) {
 const r = B524.mortalityAnnual54(p);
 if (!on524() || !p || !s || p.id === 'player') return r;
 const w = w524(); if (w <= 0) return r;
 let n = rate524(p.country, p.gender, p.age); if (n == null) return r;
 if (p.bio27?.health < 35) n *= 1.4;
 n = Math.min(.8, n);
 if (kid524(p)) n = Math.min(n, r + (n - r) * cfg524.kid.k);
 return r + (n - r) * w;
};

// Та же функция, что в events54.js; F — множитель инфаркта и диагнозов по стране (1 — прежний ход).
function pao524(p, F) {
 const risk = mortalityAnnual54(p);
 if (!['Мать', 'Отец', 'Приёмный опекун'].includes(p.role) && p.id !== s.family17?.care136?.caregiverId)
  return chance(risk) ? '' : null;
 const state = p.parentHealth143;
 const accidentRate = p.age >= 65 ? .002 : .001;
 const cardiacRate = (p.age < 40 ? .0002 : p.age < 60 ? .001 : .0045) * F;
 const illnessRate = (p.age < 40 ? .0015 : p.age < 60 ? .004 : .009) * F;
 const accidents = parentAccidents143.filter(row => !row[3] || row[3](p));
 if (chance(risk)) {
  const total = accidents.reduce((sum, row) => sum + row[1], 0);
  const causes = accidents.map(([name, weight, fatality]) => [name, accidentRate * weight / total * fatality]);
  causes.push(['Инфаркт', cardiacRate * .1]);
  if (state?.status === 'active' && state.kind === 'illness') causes.push([state.name, risk * .45]);
  const remaining = risk - causes.reduce((sum, row) => sum + row[1], 0);
  causes.push(['Естественные причины', Math.max(0, remaining)]);
  return weightedParentEvent143(causes)[0];
 }
 if (state?.status === 'active') return null;
 if (state?.status === 'remission' && s.clock.ticks - state.since <= 36 && chance(.05)) {
  state.status = 'active'; state.due = s.clock.ticks + 9;
  parentHealthNews143(p, 'Болезнь вернулась', state.name + '. Возобновилось лечение.');
  return null;
 }
 const roll = Math.random();
 if (roll < accidentRate) {
  const [name] = weightedParentEvent143(accidents);
  p.parentHealth143 = { kind: 'injury', name, status: 'active', due: s.clock.ticks + (chance(.16) ? rnd(4, 9) : rnd(1, 3)) };
  if (chance(.3)) p.parentHealth143.careUnavailableUntil = Math.min(p.parentHealth143.due, s.clock.ticks + 2);
  parentHealthNews143(p, name, 'Началось восстановление.');
 } else if (roll < accidentRate + cardiacRate * .9) {
  p.parentHealth143 = { kind: 'injury', name: 'Инфаркт', status: 'active', due: s.clock.ticks + (chance(1 / 6) ? rnd(4, 9) : rnd(1, 3)) };
  if (chance(.55)) p.parentHealth143.careUnavailableUntil = Math.min(p.parentHealth143.due, s.clock.ticks + 2);
  parentHealthNews143(p, 'Инфаркт', 'Острое состояние удалось пережить. Началось восстановление.');
 } else if (roll < accidentRate + cardiacRate * .9 + illnessRate && !state?.kind) {
  const diagnosis = weightedParentEvent143(parentDiagnoses143.filter(row => p.age >= (row[6] ?? 0)));
  const [name, , min, max] = diagnosis;
  p.parentHealth143 = { kind: 'illness', name, status: 'active', due: s.clock.ticks + rnd(min, max) };
  if (chance(name === 'Инсульт' || name === 'Тяжёлая пневмония' ? .5 : .15)) p.parentHealth143.careUnavailableUntil = Math.min(p.parentHealth143.due, s.clock.ticks + 2);
  parentHealthNews143(p, 'Поставили диагноз', name + '.');
 }
 return null;
}
// Копия заменяет только прежнюю функцию events54.js: если до 524 её кто-то обернул, копия обошла бы обёртку —
// тогда множитель болезней не действует (риск смерти по стране — в mortalityAnnual54 — всё равно действует).
const PAO524 = !!B524.parentAnnualOutcome143 && /^function parentAnnualOutcome143\(p\)\{/.test(String(B524.parentAnnualOutcome143));
if (B524.parentAnnualOutcome143) parentAnnualOutcome143 = function (p) {
 if (!on524() || !p || !PAO524) return B524.parentAnnualOutcome143(p);
 const F = ill524(p);
 return F === 1 ? B524.parentAnnualOutcome143(p) : pao524(p, F);
};

// Новая жизнь — новые риски сразу.
if (B524.start) start = function (...a) {
 const r = B524.start.apply(this, a);
 if (on524() && s && !s.people524 && !(typeof continuing274!=='undefined'&&continuing274)) s.people524 = { v: 524, y0: s.year - cfg524.ramp };
 return r;
};
// Старое сохранение — с первого месяца, постепенно.
if (B524.autonomousMonth) autonomousMonth = function (...a) {
 if (on524() && s && !s.dead && !s.people524) s.people524 = { v: 524, y0: s.year };
 return B524.autonomousMonth.apply(this, a);
};
// Продолжение 274: мир прежней жизни — с её ступенью; прежняя без 524 — постепенно с года продолжения.
if (B524.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B524.transformLife274.call(this, F, O, ...r);
 if (on524() && F) {
  const z = O && O.people524;
  F.people524 = z && Number.isFinite(z.y0) ? { v: 524, y0: z.y0 } : { v: 524, y0: F.year };
 }
 return out;
};
