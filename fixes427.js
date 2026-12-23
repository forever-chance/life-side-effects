'use strict';
// 427 «Сверка №28» (номер меньше, но выходит после 430). Слова — fixes427-data.js. Отчёт сверки — CHANGES-427.txt.
//  1. Прогноз выходного пособия 411/428 видит прибавку за стаж 421 до конца работы: salAt411 звал несуществующую
//     tenSim421 — теперь зарплата к концу работы считается месяц за месяцем, как месяц (salarySim294, потом
//     tenStepAt421) — salTen427. Только прогноз, s не пишется; работает, когда идёт 421 (on421).
//  2. «Выходное пособие · …» (411/428) и «Прибавка за стаж» (421) — всегда в «Истории»: мимо годового предела и
//     «6 за 10 лет» (обёртка decide277 по источнику money411 / fix421).
//  3. «Та же организация» для пособия 428 и прибавки за стаж 421 — одно правило org427: название организации (у работы
//     без названия — то, что даст ей company18: employerFor271 по стране, городу и профессии), та же страна и город.
//     Новая работа там же — t411/k411 и ten421 переходят с прежней (421 больше не начинает стаж заново).
//  4. Работодатель обанкротился (334 × 275.95): его вакансии — с причиной «Работодатель обанкротился» (jobEligibility16:
//     ни принять, ни выйти), живые отклики и офферы к нему в конце месяца отзываются (status 'cancelled', запись о
//     предложении и принятом месте).
//  6. Откат 421: за один шаг — не больше одной прибавки за стаж; пропущенные годовщины только догоняют счёт.
//  9. «Финансы»: «на счёте сейчас N ₩» — знак валюты не отрывается от числа; «итог — 1 октября» — дата одной строкой.
// Под navigator.webdriver ход жизни (2, 3, 4, 6) — только с window.__fix427On; 1 и 9 — без флага (прогноз и экран).
// Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.
const B427 = {};
for (const k of ['salAt411', 'decide277', 'startJob16', 'jobEligibility16', 'advanceMonth', 'tenStepAt421', 'financeBuild2734', 'fakeJob411', 'eosLine411', 'employer297'])
 B427[k] = typeof window[k] === 'function' ? window[k] : null;
function on427() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fix427On; } catch (e) { return false; } }
function fin427(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function fill427(t, o = {}) { return String(t ?? '').replace(/\{([A-Z])\}/g, (m, k) => o[k] != null ? String(o[k]) : m); }

// ---------- 1. Зарплата к концу работы с прибавкой за стаж ----------
// Как обёртка withSteps294 421: от тика покоя T месяц за месяцем — индексация 294, потом годовщина 421. null — годовщины
// в (T, t] нет или 421 не идёт: тогда прежний расчёт (только 294).
function salTen427(j0, t) {
 if (!j0 || typeof tenStepAt421 !== 'function' || typeof tenTag421 !== 'function' || typeof on421 !== 'function' || !on421()) return null;
 let T = s.clock.ticks; try { if (typeof rest294Now === 'function') T = rest294Now().T; } catch (e) {}
 const j = { ...j0 }, tag0 = tenTag421(j, T);
 if (fin427(tag0.t0) + 12 * (fin427(tag0.n) + 1) > t) return null;
 if (typeof tenOk421 === 'function' && !tenOk421(j)) return null;
 const kT = j.trainee305, end = kT ? fin427(kT.until) + fin427(kT.svc321?.m) : -Infinity;
 let tag = tag0;
 for (let m = T + 1; m <= t; m++) {
  if (!kT && typeof salarySim294 === 'function') { const x = salarySim294(j, m); if (Number.isFinite(x?.sal)) j.salary = x.sal; if (x?.tag) j.idx294 = x.tag; }
  const y = tenStepAt421(j, j.salary, tag, m, m < end ? false : null); j.salary = y.sal; tag = y.tag;
 }
 return Number.isFinite(j.salary) ? j.salary : null;
}
if (B427.salAt411) salAt411 = function (j0, t, ...rest) {
 try { const v = salTen427(j0, t); if (v != null) return v; } catch (e) { console.error(e); }
 return B427.salAt411.call(this, j0, t, ...rest);
};

// ---------- 2. Деньги без записи — нет ----------
const must427 = /^(Выходное пособие · |Прибавка за стаж)/;
if (B427.decide277) decide277 = function (cls, title, ...rest) {
 try {
  if (on427() && must427.test(String(title)) && typeof ctx277 !== 'undefined' && Array.isArray(ctx277) && (ctx277.includes('money411') || ctx277.includes('fix421'))) return true;
 } catch (e) { console.error(e); }
 return B427.decide277.call(this, cls, title, ...rest);
};

// ---------- 3. Та же организация ----------
// fb — запасное имя (то, что company18 даст работе без названия) только для прежней работы: вакансия без названия
// (297 убрал имя нынешнего работодателя) — другая организация.
function org427(j, fb) {
 if (!j) return null;
 const cc = j.workplace?.country || s.country, city = j.workplace?.city || '';
 let n = String(j.employer || j.company18?.name || '');
 if (!n && fb) try { if (typeof employerFor271 === 'function') n = String(employerFor271(cc, city || (typeof residenceCity === 'function' ? residenceCity() : ''), j.professionId) || ''); } catch (e) {}
 return n ? { n, cc, city } : null;
}
function sameOrg427(a, b) {
 const x = org427(a, true), y = org427(b, false);
 return !!x && !!y && x.n === y.n && x.cc === y.cc && (!x.city || !y.city || x.city === y.city);
}
if (B427.startJob16) startJob16 = function (...a) {
 const before = s?.job, T = s?.clock?.ticks ?? 0;
 let tag = null, b411 = null;
 try {
  if (on427() && before) {
   if (typeof tenTag421 === 'function') tag = { ...tenTag421(before, T) };
   b411 = { ...before }; if (typeof mark411 === 'function') mark411(b411, T);
  }
 } catch (e) { console.error(e); }
 const out = B427.startJob16.apply(this, a);
 try {
  const j = s?.job;
  if (on427() && before && j && j !== before && sameOrg427(before, j)) {
   if (tag && Number.isFinite(tag.t0)) j.ten421 = tag;
   if (b411 && Number.isFinite(b411.t411) && b411.k411) { j.t411 = b411.t411; j.k411 = b411.k411; }
  } else if (on427() && before && j && j !== before && b411 && j.k411 && j.k411 === b411.k411) {
   // Перенос 428 (по имени и стране) у организации, которую 427 считает другой, — снимается: одно правило для 411 и 421.
   delete j.t411; delete j.k411; if (typeof mark411 === 'function') mark411(j, s.clock.ticks);
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- 4. Обанкротившийся работодатель ----------
function bank427(v) { try { return on427() && !!v && typeof bankrupt95 === 'function' && bankrupt95(v); } catch (e) { return false; } }
if (B427.jobEligibility16) jobEligibility16 = function (v, ...rest) {
 const r = B427.jobEligibility16.call(this, v, ...rest);
 try {
  if (r && Array.isArray(r.why) && bank427(v) && !r.why.includes(T427.bankWhy)) return { ...r, why: [...r.why, T427.bankWhy] };
 } catch (e) { console.error(e); }
 return r;
};
const live427 = new Set(['submitted', 'interview', 'interviewing', 'offered', 'accepted']);
function bankSweep427() {
 if (!on427() || !s || s.dead || !s.fix27595?.bk?.length || typeof path16 !== 'function') return;
 const x = path16();
 for (const a of x?.jobApplications || []) {
  if (!a || !live427.has(a.status) || !bank427(a.vacancy)) continue;
  const was = a.status;
  a.status = 'cancelled'; a.bk427 = s.clock.ticks;
  // Дела отклика (резюме, собеседование) — из расписания: часы недели свободны.
  try {
   const L = s.clock?.tasks || [], drop = L.filter(q => q && (q.kind === 'pathJob' || q.kind === 'pathInterview') && q.application === a.id);
   if (drop.length) { s.clock.tasks = L.filter(q => !drop.includes(q)); for (const q of drop) if (typeof archiveTask05 === 'function') archiveTask05(q, 'cancelled'); }
  } catch (e) { console.error(e); }
  if (was === 'offered' || was === 'accepted') {
   const E = a.vacancy.employer || '', inb = !!a.vacancy.inbound297 || /^inbound/.test(String(a.id));
   try { log(fill427(T427.bankTitle, { E }), fill427(inb ? T427.bankText297 : T427.bankText, { E, J: a.vacancy.title || '' }), 'Работа'); } catch (e) { console.error(e); }
  }
 }
}
if (B427.advanceMonth) advanceMonth = function (...a) {
 const out = B427.advanceMonth.apply(this, a);
 try { bankSweep427(); } catch (e) { console.error(e); }
 return out;
};

// Входящее предложение 297 не называет банкрота: другой работодатель того же типа, иначе без названия.
if (B427.employer297) employer297 = function (v, key, ...rest) {
 const out = B427.employer297.call(this, v, key, ...rest);
 try {
  if (v && v.employer && bank427(v)) {
   const now = [s.job?.employer, s.job?.company18?.name].filter(Boolean);
   let pick = null;
   if (typeof employerFor271 === 'function') for (let k = 0; k < 12 && !pick; k++) {
    let n = null; try { n = employerFor271(v.country, v.city, v.profession, 'o297|' + key + '|b' + k); } catch (e) {}
    if (n && !now.includes(n) && !bank427({ ...v, employer: n })) pick = n;
   }
   if (pick) v.employer = pick; else delete v.employer;
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- 1б. Прогноз: оффер 382 в той же организации — работа продолжается ----------
// Месяц через startJob16 переносит t411/k411 и ten421 — прогноз (fakeJob411) делает то же, и строки пособия нет.
if (B427.fakeJob411) fakeJob411 = function (v, ...rest) {
 const f = B427.fakeJob411.call(this, v, ...rest);
 try {
  const real = s.job;
  if (on427() && f && real && !real.pred411 && sameOrg427(real, f)) {
   const T = s.clock.ticks, b = { ...real };
   if (typeof mark411 === 'function') mark411(b, T);
   if (Number.isFinite(b.t411) && b.k411) { f.t411 = b.t411; f.k411 = b.k411; }
   if (typeof tenTag421 === 'function') f.ten421 = { ...tenTag421(real, T) };
  }
 } catch (e) { console.error(e); }
 return f;
};
if (B427.eosLine411) eosLine411 = function (L, ctx, ...rest) {
 const real = ctx?.job, j = s.job;
 if (on427() && real && j && j !== real && j.pred411 && j.k411 && typeof eosKey411 === 'function' && j.k411 === eosKey411(real, ctx.T)) {
  s.job = real;
  try { return B427.eosLine411.call(this, L, ctx, ...rest); } finally { s.job = j; }
 }
 return B427.eosLine411.call(this, L, ctx, ...rest);
};

// ---------- 6. Откат 421: не больше одной прибавки за шаг ----------
if (B427.tenStepAt421) tenStepAt421 = function (j, sal, tag, t, ok, ...rest) {
 try {
  if (on427() && tag) {
   const t0 = fin427(tag.t0); let n = fin427(tag.n), k = 0;
   while (k < 1200 && t0 + 12 * (n + k + 1) <= t) k++;
   if (k > 1) return B427.tenStepAt421.call(this, j, sal, { t0, n: n + k - 1 }, t, ok, ...rest);
  }
 } catch (e) { console.error(e); }
 return B427.tenStepAt421.call(this, j, sal, tag, t, ok, ...rest);
};

// ---------- 9. «Финансы» на узком экране ----------
function cur427() {
 try { const L = [...new Set(Object.values(countries).map(x => x?.currency).filter(Boolean))].sort((a, b) => b.length - a.length); return L.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'); } catch (e) { return ''; }
}
function nb427(str) {
 const alt = cur427(); if (!alt || typeof str !== 'string') return str;
 return str.replace(new RegExp('(\\d) (' + alt + ')', 'g'), '$1\u00a0$2');
}
if (B427.financeBuild2734) financeBuild2734 = function (...a) {
 const card = B427.financeBuild2734.apply(this, a);
 try { for (const r of card?.rows || []) if (r && typeof r.note === 'string' && /^на счёте/.test(r.note)) r.note = nb427(r.note); } catch (e) { console.error(e); }
 return card;
};
try { if (typeof T408 === 'object' && T408 && typeof T408.finHead === 'string') T408.finHead = T408.finHead.replace('1 {M}', '1\u00a0{M}'); } catch (e) {}
