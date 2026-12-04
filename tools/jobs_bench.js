// Стенд сборки 299 «Поиск работы и шансы»: чистые функции jobs299.js без браузера, по 25 странам.
// node tools/jobs_bench.js [N=4000]  — было/стало: месяцы поиска, предложений на отклик, поступление, повышения, кастинг.
// FIT=0.6 — «подходите» ищущего (по умолчанию 0,6 — средняя квалификация), MULT=1 — общий регулятор jobs299Cfg.mult.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const N = +(process.argv[2] || 4000), FIT = +(process.env.FIT || .6);
const ctx = vm.createContext({ console, Math });
for (const f of ['jobs299-data.js', 'jobs299.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^'use strict';/, ''), ctx, { filename: f });
const J = vm.runInContext('({jobs299,jobs299Cfg,base299,odds299,admit299,slotChance299,cast299,seek299,halfMonth299,gapF299,burnF299,piOf299})', ctx);
if (process.env.MULT) J.jobs299Cfg.mult = +process.env.MULT;
const CC = Object.keys(J.jobs299);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const med = a => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const q90 = a => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length * .9)]; };
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, pc = x => Math.round(x * 1000) / 10 + '%';
// Доля нашедших к концу каждого цикла → «половина нашла к месяцу» (как halfMonth299).
function half(times, cycle, lag = J.jobs299Cfg.lag || 0, max = 600) { const F = []; for (let c = 0; c * cycle < max; c++) F.push(times.filter(t => t <= cycle * (c + 1) + lag).length / times.length); const L = J.jobs299Cfg.lag; J.jobs299Cfg.lag = lag; try { return J.halfMonth299(F, cycle); } finally { J.jobs299Cfg.lag = L; } }

// Было: фоновый поиск — один отклик раз в 3 мес., пока нет живых; резюме = fit, собеседование = min(0,95, fit + 0,15).
function oldSearch(fit, r) {
  for (let t = 0; t < 600; t += 3) if (r() < fit && r() < Math.min(.95, fit + .15)) return t + 3; // первый отклик — в конце первого месяца
  return 600;
}
// Стало: раз в 2 мес. до 3 откликов; перерыв с первого отклика, «устали искать» по отказам (как reject299).
function newSearch(cc, fit, r, { age = 30, gap = true } = {}) {
  const C = J.jobs299Cfg, B = C.burn; let burn = 0, streak = 0, rejects = [], apps = 0;
  const rej = t => { rejects = [...rejects.filter(k => t - k < B.window), t]; streak++; if (streak >= B.per && rejects.length >= B.per && burn < B.max) { streak = 0; burn++; } };
  for (let t0 = 0; t0 < 600; t0 += C.cycle) {
    const t = t0 + (C.lag || 0); // как в игре: первый отклик — в конце первого месяца поиска
    const o = J.odds299(cc, fit, { gap: gap ? t : 0, age, burn }), res = [];
    let got = false;
    for (let i = 0; i < C.k; i++) { apps++; const pass = r() < o.resume; res.push(pass ? (r() < o.interview ? 'offer' : 'int') : 'cv'); }
    for (const x of res) if (x === 'cv') rej(t + 1);
    for (const x of res) { if (x === 'int') rej(t + 2); if (x === 'offer') got = true; }
    // Входящее предложение 297 (без работы — 2% в месяц, снова через 24 мес. после прихода; собеседование ≈ 0,75) — постоянной частотой, как в подборе базы.
    if (!got) for (let k = 0; k < C.cycle && !got; k++) if (r() < (C.inbound || 0)) return { t: t0 + k + 1 + (C.lag || 0), apps, inb: 1 };
    if (got) return { t: t + 2, apps };
  }
  return { t: 600, apps };
}

console.log('== A. Поиск работы: fit ' + FIT + ', безработный 30 лет, N=' + N + (J.jobs299Cfg.mult !== 1 ? ', mult ' + J.jobs299Cfg.mult : '') + ' ==');
console.log('cc | цель seek | база резюме | собес. | на отклик (fit) | было: медиана/половина/P90 | стало: медиана/половина/P90 | откликов на предложение | 50 лет, половина | fit 0,9, половина');
const rows = [];
for (const cc of CC) {
  const b = J.base299(cc), o = J.odds299(cc, FIT, {}), ro = rng(11), rn = rng(13), rn2 = rng(17), rn3 = rng(19);
  const old = [], neu = [], apps = [], old50 = [], hi = [];
  for (let i = 0; i < N; i++) { old.push(oldSearch(FIT, ro)); const x = newSearch(cc, FIT, rn); neu.push(x.t); apps.push(x.apps); old50.push(newSearch(cc, FIT, rn2, { age: 50 }).t); hi.push(newSearch(cc, .9, rn3).t); }
  const h = half(neu, 2);
  rows.push({ cc, seek: J.seek299(cc), h, perApp: o.total });
  console.log([cc, J.seek299(cc), r2(b.pr), r2(o.interview), pc(o.total), med(old) + '/' + r1(half(old, 3, 1)) + '/' + q90(old), med(neu) + '/' + r1(h) + '/' + q90(neu), r1(apps.reduce((a, b) => a + b, 0) / N), r1(half(old50, 2)), r1(half(hi, 2))].join(' | '));
}
const off = rows.filter(r => Math.abs(r.h - r.seek) > 1);
console.log('«Половина нашла» в пределах цели ±1 мес.: ' + (rows.length - off.length) + '/' + rows.length + (off.length ? ' · мимо: ' + off.map(r => r.cc + ' ' + r1(r.h) + '/' + r.seek).join(', ') : ''));
const pa = rows.map(r => r.perApp);
console.log('Предложений на отклик при fit ' + FIT + ': было ' + pc(FIT * Math.min(.95, FIT + .15)) + ' везде, стало ' + pc(Math.min(...pa)) + '…' + pc(Math.max(...pa)));

console.log('\n== D. Поступление: было / стало (навык 50, оценки 65; язык на 2 ступени выше нужного) ==');
const curAdm = (sel, g = 65, k = 50, lg = 2) => Math.max(.05, Math.min(.95, .55 + g * .004 + k * .002 + lg * .04 - sel * .006));
console.log('cc | отбор 35 | 59 | 83 | 83, оценки 90, навык 80 | отказ: настроение');
for (const cc of CC) {
  const row = [35, 59, 83].map(sel => r2(curAdm(sel)) + '/' + r2(J.admit299(cc, 'bachelor', sel, 65, 50).p));
  row.push(r2(curAdm(83, 90, 80)) + '/' + r2(J.admit299(cc, 'bachelor', 83, 90, 80).p));
  row.push(J.jobs299Cfg.uniMood.onceCc.includes(cc) ? J.jobs299Cfg.uniMood.once : J.jobs299Cfg.uniMood.base);
  console.log(cc + ' | ' + row.join(' | ') + (J.jobs299[cc].uni.retry ? ' · «Год подготовки»' : ''));
}

console.log('\n== C. Повышения за 10 лет: средняя компания, результаты 75, ступень 1 → (было: только срок ступени) ==');
// Было: инициатива руководителя раз в год, повышение — как только прошёл срок ступени (36/60/84 мес.) и результаты от 65.
// Стало: ещё и место выше в этом году (slotChance299); разговор — тот же срок.
const wait = [0, 36, 60, 84];
function promos(cc, slot, r, perf = 75, size = 'medium') {
  let rank = 1, since = 0, n = 0;
  for (let y = 0; y < 10; y++) {
    since += 12; if (rank >= 4) continue;
    if (since >= wait[rank] && perf >= 65 && (!slot || r() < J.slotChance299(cc, size, rank, perf))) { rank++; since = 0; n++; }
  }
  return n;
}
console.log('cc | было | стало (средняя) | стало (большая, 80) | малая, 60');
for (const cc of CC) {
  const r = rng(23), a = [], b = [], c = [], d = [];
  for (let i = 0; i < 2000; i++) { a.push(promos(cc, false, r)); b.push(promos(cc, true, r)); c.push(promos(cc, true, r, 80, 'large')); d.push(promos(cc, true, r, 60, 'small')); }
  const m = x => r2(x.reduce((s, v) => s + v, 0) / x.length);
  console.log([cc, m(a), m(b), m(c), m(d)].join(' | '));
}
const ri = J.jobs299Cfg.raise.init;
console.log('Прибавка: разговор было +12% (часть +5%), стало +' + Math.round((J.jobs299Cfg.raise.full - 1) * 100) + '% (часть +' + Math.round((J.jobs299Cfg.raise.part - 1) * 100) + '%); инициатива руководителя было +12% каждый год, стало с шансом ' +
  r2(Math.max(ri.lo, Math.min(ri.hi, ri.base + (75 - ri.perf) * ri.per))) + ' в год при результатах 75, +' + ri.gain.map(x => Math.round(x * 100)).join('…') + '% (индексацию даёт инфляция 294).');

console.log('\n== E. Кастинг: было / стало (навык 60, качество 60, работ 3) ==');
const curCast = (k, q, n) => Math.max(.1, Math.min(.9, .25 + k * .004 + q * .002 + Math.min(3, n) * .03));
console.log(CC.map(cc => cc + ' ' + r2(curCast(60, 60, 3)) + '/' + r2(J.cast299(cc, 60, 60, 3))).join(' · '));
