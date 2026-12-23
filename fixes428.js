'use strict';
// 428 «Работа: хвосты». Числа и слова — fixes428-data.js. Что сделано и что нет — CHANGES-428.txt.
// Под navigator.webdriver всё — только с window.__fix428On (без флага s побайтово как без файлов 428).
//  1. Оплаченный творческий заказ (creativeWork47 с offer47) даёт месяцы опыта профессии и направления
//     (path16().experience.jobs, .fields, .total): месяц продвижения заказа × часы / 40. В один месяц работа, практика 343
//     и заказы вместе не дают больше месяца на профессию, направление и общий стаж — считается то, что месяц уже добавил.
//  2. Надбавка за опыт в зарплате вакансии (vacancyExperience97) видит опыт смежных направлений с весом cfg428.related,
//     как шанс отклика (jobEligibility16).
//  3. Запись об уходе с работы при переезде (finishMove16, reason 'relocation') — с профессией, работодателем и стажем;
//     переезд с семьёй (relocateWithFamily) работу снимал без записи — теперь запись такая же.
//  5а. Новая работа в той же организации (тот же работодатель и страна) — стаж выходного пособия продолжается (ключ 411).
//  4. Тексты 402: работодатель, который профессии не подходит совсем (orgMiss271 «ничего общего» или пара cfg428.oddEmp —
//     выгул собак в салоне красоты), в записях о приглашении и о документах на работу не называется; в записи о предложении с переездом, которое по курсу
//     меньше нынешнего, — почему оно всё же пришло.
//  5. Выходное пособие Кореи, Италии и Индии — по образцу ОАЭ 411 (та же формула, прогноз = факт).
//  6. Финал 309: факт о годах родных на заработках (410).
// Отрисовка не пишет в s, Math.random игры не тратится, верхних let/var нет.
const B428 = {};
for (const k of ['advanceMonth', 'vacancyExperience97', 'finishMove16', 'relocateWithFamily', 'startJob16', 'try402', 'rec402', 'eosLaw411', 'eosAmt411', 'eosPay411', 'facts309'])
 B428[k] = typeof window[k] === 'function' ? window[k] : null;
function on428() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fix428On; } catch (e) { return false; } }
function fin428(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function fill428(t, o = {}) { return String(t ?? '').replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] != null ? String(o[k]) : m); }
function prof428(id) { try { return (typeof professions16 === 'object' && professions16.find(p => p.id === id)) || null; } catch (e) { return null; } }

// ======================= 1. Творческие заказы — месяцы опыта =======================
function paid428(t) { return !!(t && t.kind === 'creativeWork47' && t.offer47 && !['completed', 'cancelled'].includes(t.state)); }
// Профессия заказа: по специализации 184 (полный метр 327 — роль), иначе по направлению портфолио (creativeRoles47).
function creativeProf428(t) {
 const sp = t.offer47?.v327?.role || t.offer47?.specialty184 || t.specialty184;
 const map = cfg428.creative.prof[t.track] || {};
 if (sp && Object.prototype.hasOwnProperty.call(map, sp) && map[sp] === null) return null;
 let id = sp ? map[sp] : null;
 if (id === 'camera' && fin428(t.offer47?.v327?.lv ?? t.offer47?.level184) >= cfg428.creative.camHigh) id = cfg428.creative.camHighProf;
 const a = id && prof428(id) ? id : null;
 const b = typeof creativeRoles47 === 'object' ? creativeRoles47[t.track] : null;
 return a || (b && prof428(b) ? b : null);
}
function snapExp428() {
 const x = s?.path16?.experience; if (!x) return null;
 return { total: fin428(x.total), jobs: { ...(x.jobs || {}) }, fields: { ...(x.fields || {}) },
  tasks: (s.clock?.tasks || []).filter(paid428).map(t => [t, fin428(t.progress)]) };
}
function creditExp428(S) {
 const x = s?.path16?.experience; if (!S || !x || s.dead) return;
 const usedT = { v: fin428(x.total) - S.total }, usedJ = {}, usedF = {};
 for (const [t, p0] of S.tasks) {
  const d = Math.min(1, Math.max(0, Math.min(fin428(t.progress), fin428(t.duration, 1)) - p0));
  if (!(d > 0)) continue;
  const pid = creativeProf428(t), p = pid ? prof428(pid) : null; if (!p) continue;
  const frac = d * Math.min(1, Math.max(0, fin428(t.hours)) / cfg428.creative.full);
  if (!(frac > 0)) continue;
  usedJ[pid] ??= fin428(x.jobs?.[pid]) - fin428(S.jobs[pid]);
  usedF[p.field] ??= fin428(x.fields?.[p.field]) - fin428(S.fields[p.field]);
  const aJ = Math.min(frac, Math.max(0, 1 - usedJ[pid])), aF = Math.min(frac, Math.max(0, 1 - usedF[p.field])), aT = Math.min(frac, Math.max(0, 1 - usedT.v));
  if (aJ > 0) { x.jobs ??= {}; x.jobs[pid] = fin428(x.jobs[pid]) + aJ; usedJ[pid] += aJ; }
  if (aF > 0) { x.fields ??= {}; x.fields[p.field] = fin428(x.fields[p.field]) + aF; usedF[p.field] += aF; }
  if (aT > 0) { x.total = fin428(x.total) + aT; usedT.v += aT; }
 }
}
if (B428.advanceMonth) advanceMonth = function (...a) {
 if (!on428() || !s || s.dead) return B428.advanceMonth.apply(this, a);
 let S = null; try { S = snapExp428(); } catch (e) { console.error(e); }
 const out = B428.advanceMonth.apply(this, a);
 try { if (S?.tasks.length) creditExp428(S); } catch (e) { console.error(e); }
 return out;
};

// ======================= 2. Смежные направления в зарплате =======================
if (B428.vacancyExperience97) vacancyExperience97 = function (profession, employerKey, ...rest) {
 if (!on428() || !profession) return B428.vacancyExperience97.call(this, profession, employerKey, ...rest);
 try {
  const experience = path16().experience;
  const exact = experience.jobs?.[profession.id] ?? (s.job?.professionId === profession.id ? (s.job.tenure || 0) * 12 : 0);
  const adjacent = Math.max(0, (experience.fields?.[profession.field] || 0) - exact);
  const rel = (typeof fields16 === 'object' && fields16[profession.field]?.related) || [];
  const related = rel.reduce((n, f) => n + fin428(experience.fields?.[f]) * cfg428.related, 0);
  const months = Math.max(0, exact) + Math.min(48, adjacent + related) * .25;
  let hash = 2166136261;
  for (const char of String(employerKey)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  const scale = (hash >>> 0) % 100;
  const maxPremium = scale < 22 ? 0 : .12 + .43 * (scale - 22) / 77;
  const out = 1 + maxPremium * Math.log1p(Math.min(months, 240) / 24) / Math.log(11);
  if (Number.isFinite(out)) return out;
 } catch (e) { console.error(e); }
 return B428.vacancyExperience97.call(this, profession, employerKey, ...rest);
};

// ======================= 3. Запись об уходе при переезде =======================
if (B428.finishMove16) finishMove16 = function (...a) {
 if (!on428() || !s?.job) return B428.finishMove16.apply(this, a);
 let snap = null, n0 = 0, E = null;
 try {
  const j = s.job;
  E = s.path16?.experience?.employment || null; n0 = E ? E.length : 0;
  const m = Math.round(fin428(j.company18?.months, fin428(j.tenure) * 12));
  snap = { title: j.title, prof: j.professionId || null, emp: String(j.employer || j.company18?.name || ''), eid: j.company18?.id ?? null, m: Math.max(0, m) };
 } catch (e) { console.error(e); }
 const out = B428.finishMove16.apply(this, a);
 try {
  const L = s.path16?.experience?.employment;
  if (snap && L) for (const e of L.slice(L === E ? n0 : 0)) {
   if (!e || e.reason !== 'relocation' || e.title !== snap.title || e.end !== s.clock.ticks) continue;
   if (e.profession == null && snap.prof) e.profession = snap.prof;
   if (!e.employer && snap.emp) e.employer = snap.emp;
   if (e.employerId == null && snap.eid != null) e.employerId = snap.eid;
   if (e.months299 == null && snap.m > 0) e.months299 = snap.m;
  }
 } catch (e) { console.error(e); }
 return out;
};

function jobSnap428(j) {
 if (!j) return null;
 return { j, title: j.title, prof: j.professionId || null, emp: String(j.employer || j.company18?.name || ''), eid: j.company18?.id ?? null,
  m: Math.max(0, Math.round(fin428(j.company18?.months, fin428(j.tenure) * 12))) };
}
// Переезд с семьёй в другую страну (relocateWithFamily, family-school.js) обнулял s.job без записи в истории работ.
if (B428.relocateWithFamily) relocateWithFamily = function (...a) {
 if (!on428() || !s?.job) return B428.relocateWithFamily.apply(this, a);
 const S = jobSnap428(s.job), cc0 = s.country, E0 = s.path16?.experience?.employment, n0 = E0 ? E0.length : 0;
 const out = B428.relocateWithFamily.apply(this, a);
 try {
  const L = s.path16?.experience?.employment, T = s.clock.ticks;
  if (S && L && s.job !== S.j && s.country !== cc0 && !L.slice(L === E0 ? n0 : 0).some(e => e && e.end === T && e.title === S.title)) {
   const e = { title: S.title, end: T, reason: 'relocation' };
   if (S.prof) e.profession = S.prof;
   if (S.emp) e.employer = S.emp;
   if (S.eid != null) e.employerId = S.eid;
   if (S.m > 0) e.months299 = S.m;
   L.push(e);
  }
 } catch (e) { console.error(e); }
 return out;
};
// Новая работа в той же организации (тот же работодатель, страна места работы): для выходного пособия 411 — та же работа,
// стаж продолжается (ключ и начало — прежние).
if (B428.startJob16) startJob16 = function (...a) {
 const before = s?.job;
 const out = B428.startJob16.apply(this, a);
 try {
  const j = s?.job;
  if (on428() && before && j && j !== before && Number.isFinite(before.t411) && before.k411) {
   const e0 = String(before.employer || before.company18?.name || ''), e1 = String(j.employer || j.company18?.name || '');
   const c0 = before.workplace?.country || s.country, c1 = j.workplace?.country || s.country;
   if (e0 && e0 === e1 && c0 === c1) { j.t411 = before.t411; j.k411 = before.k411; }
  }
 } catch (e) { console.error(e); }
 return out;
};

// ======================= 4. Тексты 402 =======================
function empFix428(v) {
 const A = v?.abroad402; if (!A || !v.employer || typeof orgRoster271 !== 'function') return;
 const r = orgRoster271(A.cc, A.city); if (!r?.all?.length) return;
 const p = prof428(v.profession); if (!p) return;
 const q = orgPrefs271(p), none = orgMissLevels271.none;
 const cur = r.all.find(e => e.name === v.employer); if (!cur) return;
 const odd = cfg428.oddEmp[p.id];
 if (odd && new RegExp(odd, 'i').test(cur.type)) { v.noEmp428 = 1; return; }
 if (orgMiss271(q, cur) >= none) v.noEmp428 = 1;
}
if (B428.try402) try402 = function (E, p, key, ...rest) {
 const v = B428.try402.call(this, E, p, key, ...rest);
 if (v && on428()) { try { empFix428(v); } catch (e) { console.error(e); } }
 return v;
};
if (B428.rec402) rec402 = function (title, text, ...rest) {
 if (on428() && typeof T402 === 'object' && String(title || '').startsWith(String(T402.permitRec).split('{')[0])) {
  try {
   const odd = (path16().jobApplications || []).find(a => a?.abroad402 && a.vacancy?.noEmp428 && a.vacancy.employer && String(text).startsWith(a.vacancy.employer + ' '));
   if (odd) text = T428.permitEmp + String(text).slice(odd.vacancy.employer.length);
  } catch (e) { console.error(e); }
 }
 if (on428() && typeof T402 === 'object' && String(title || '').startsWith(String(T402.rec).split('{')[0])) {
  try {
   const app = (path16().jobApplications || []).at(-1), v = app?.vacancy, A = v?.abroad402;
   /* 428: «Документы на работу · Страна» — без названия работодателя, которого не называет и приглашение. */
   if (A && app.abroad402) {
    if (v.noEmp428 && v.employer) text = String(text).replace(' · ' + v.employer + ':', ':');
    const cur = typeof curPay297 === 'function' ? curPay297() : null;
    const cE = fin428(countries[A.cc]?.cost), cH = fin428(c()?.cost);
    if (A.how === 'move' && cur > 0 && cE > 0 && cH > 0 && localAmount16(v.salary, v.country) < cur)
     text += fill428(T428.cheaper, { IN: typeof in402 === 'function' ? in402(A.cc) : '', M: money(fin428(v.salary) / cE * cH / 12) });
   }
  } catch (e) { console.error(e); }
 }
 return B428.rec402.call(this, title, text, ...rest);
};

// ======================= 5. Выходное пособие других стран =======================
function eosRow428(law) { return !money411Cfg.eos[law] && cfg428.eos[law] ? cfg428.eos[law] : null; }
if (B428.eosLaw411) eosLaw411 = function (j, ...rest) {
 const r = B428.eosLaw411.call(this, j, ...rest);
 if (r || !on428()) return r;
 try {
  if (!j || !s || s.age < 18 || j.pred411) return null;
  const cc = typeof empCc411 === 'function' ? empCc411(j) : j.workplace?.country;
  return cc && eosRow428(cc) ? cc : null;
 } catch (e) { console.error(e); return null; }
};
if (B428.eosAmt411) eosAmt411 = function (law, months, salary, ...rest) {
 const R = on428() ? eosRow428(law) : null;
 if (!R) return B428.eosAmt411.call(this, law, months, salary, ...rest);
 if (months < R.min) return 0;
 const y = months / 12, basic = fin428(salary) / 12 * R.basic;
 const days = R.first * Math.min(y, R.years) + R.after * Math.max(0, y - R.years);
 return Math.max(0, Math.min(basic / 30 * days, basic * R.capMonths));
};
if (B428.eosPay411) eosPay411 = function (S, months, ...rest) {
 if (!S || !on428() || !eosRow428(S.law)) return B428.eosPay411.call(this, S, months, ...rest);
 if (eosPaid411(S.k)) return;
 const z = st411();
 z.eos[S.k] = t411();
 const keys = Object.keys(z.eos); if (keys.length > 24) delete z.eos[keys[0]];
 const v = eosAmt411(S.law, months, S.sal) * fx411(S.cur, s.country);
 if (!(v >= .5)) return;
 s.cash += v; s.clock.income = fin428(s.clock.income) + v;
 if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance += v;
 const [h, x] = S.emp ? T428.eosRec : T428.eosRecJob, W = T428.eos[S.law] || '';
 rec411(fill428(h, { E: S.emp, J: S.job }), fill428(x, { E: S.emp, J: S.job, X: money411(v), Y: ym411(months), W }));
};

// ======================= 6. Финал 309: родные на заработках =======================
function ofwFact428(H) {
 const C = H?.ofw410?.c; if (!C) return null;
 const T = fin428(H.clock?.ticks), list = [];
 for (const [id, c] of Object.entries(C)) {
  if (!c) continue;
  let m = fin428(c.tot);
  if (c.st === 'on' && Number.isFinite(c.t0)) m += Math.max(0, Math.min(T, fin428(c.t1, T)) - c.t0);
  const p = (H.people || []).find(q => q && q.id === id);
  if (p && m >= 12) list.push({ p, m });
 }
 list.sort((a, b) => b.m - a.m || String(a.p.id).localeCompare(String(b.p.id)));
 const top = list[0]; if (!top || top.m < 24) return null;
 const yrs = Math.floor(top.m / 12), pl = typeof plural273 === 'function' ? plural273 : (n, a, b, c) => c;
 const Y = yrs + ' ' + pl(yrs, 'год', 'года', 'лет');
 const g = top.p.gender === 'f' ? 1 : 0;
 const t = (list.length > 1 ? T428.ofw.more : T428.ofw.one).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => g ? b : a);
 return { k: 'ofw428', v: yrs, score: Math.round((cfg428.ofwScore[0] + Math.min(cfg428.ofwScore[1], yrs / 10)) * 100) / 100, text: fill428(t, { N: top.p.name || '', Y, K: T428.ofw.many[list.length] || fill428(T428.ofw.manyN, { K: list.length }) }) };
}
if (B428.facts309) facts309 = function (L, ...a) {
 const out = B428.facts309.call(this, L, ...a);
 try {
  if (!on428() || L?.child || !Array.isArray(out)) return out;
  const f = ofwFact428(L?.H);
  if (f) {
   if (typeof f309cap === 'function') f.text = f309cap(f.text);
   out.push(f);
   out.sort((x, y) => y.score - x.score || String(x.k).localeCompare(String(y.k)));
  }
 } catch (e) { console.error(e); }
 return out;
};
