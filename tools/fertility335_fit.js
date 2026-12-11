// 335: подбор чисел пар (fert335Fit) по таблице стран fert335Country — без браузера, теми же чистыми функциями, что игра
// (fertility335.js). Модель одной женщины: с 18 лет месячный шанс пары (fert335PairHaz × pm, плюс G0 — прежний путь
// autonomy55, который в игре тоже есть), семья через fert335Cfg.union месяцев (не раньше 22 лет), решение пары
// (fert335Target), первый ребёнок к желаемому возрасту, удача по возрасту (fert335Ok), повтор, промежутки — как в игре.
// Подбор: pm — доля с парой к 40 = ever; z — бездетных к 45 = less; lam — детей к 45 = cfr.
//   node tools/fertility335_fit.js            — подобрать и записать в fertility335-data.js (между /*FIT335*/)
//   CHECK=1 — только показать, что даёт нынешняя запись; G0=0.003 — месячный шанс пары прежним путём (autonomy55: план «Личная жизнь», не больше трёх новых планов в месяц на весь мир — с ростом родни реже; стенд 335: у родни без 335 пара к 40 — 79%, с 335 и без своей пары 335 — ниже); N=20000.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'fertility335-data.js');
const N = +(process.env.N || 20000), G0 = +(process.env.G0 || 0.003), CHECK = process.env.CHECK === '1';
const ctx = { console, Math, Object, Number, Array, Set, JSON };
vm.createContext(ctx);
const src = fs.readFileSync(DATA, 'utf8');
vm.runInContext(src.replace(/const (fert335\w+)=/g, 'var $1='), ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'fertility335.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^function /gm, 'function '), ctx);
const C = ctx.fert335Cfg;

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function sim(cc, fit, seed = 1) {
  const r = rng(seed); const cdf = new Float64Array(50 * 12); let surv = 1;
  for (let m = 18 * 12; m < 50 * 12; m++) { const a = m / 12, h = ctx.fert335PairHaz(cc, a, fit.pm, fit) + G0; cdf[m] = 1 - surv * (1 - h); surv *= 1 - h; }
  let less = 0, kids = 0, firstSum = 0, firstN = 0, paired = 0;
  for (let i = 0; i < N; i++) {
    let pairAt = null; const x = r();
    for (let m = 18 * 12; m < 50 * 12; m++) if (x < cdf[m]) { pairAt = m; break; }
    if (pairAt != null && pairAt < 40 * 12) paired++;
    if (pairAt == null) { less++; continue; }
    const u = Math.max(pairAt + C.union, C.unionAge * 12);
    const T = ctx.fert335Target(cc, r(), r(), fit);
    let n = 0, first = null;
    if (T > 0) {
      const A = ctx.fert335FirstAge(cc, r(), r(), fit);
      let next = Math.round(12 * (A - 0.75));
      if (next < u) next = u + Math.floor(r() * 12);
      let tries = 0;
      while (n < T) {
        const age = next / 12;
        if (age >= C.maxAge + 1) break;
        const birth = next + 9;
        if (r() < ctx.fert335Ok(age)) { if (birth < 45 * 12) { n++; if (first == null) first = birth / 12; } next = birth + ctx.fert335Gap(r()); tries++; }
        else { tries++; next += C.retry; if (age >= C.noRetry && r() < 0.5) break; }
      }
    }
    if (!n) less++; else { firstSum += first; firstN++; }
    kids += n;
  }
  return { less: less / N, cfr: kids / N, first: firstN ? firstSum / firstN : null, ever: paired / N };
}

function solve(cc) {
  const row = ctx.fert335Country[cc]; let fit = { pm: 1, z: 0.1, lam: 0.8, fa: 0, sh: 0 };
  for (let it = 0; it < 3; it++) {
    { let lo = -8, hi = 3; for (let k = 0; k < 11; k++) { fit.fa = (lo + hi) / 2; const v = sim(cc, fit, 10).first; if (v < row.first) lo = fit.fa; else hi = fit.fa; } fit.fa = (lo + hi) / 2; }
    if (fit.fa < -7.5) { let lo = -8, hi = 0; for (let k = 0; k < 11; k++) { fit.sh = (lo + hi) / 2; const v = sim(cc, fit, 10).first; if (v < row.first) lo = fit.sh; else hi = fit.sh; } fit.sh = (lo + hi) / 2; }
    let lo = 0.05, hi = 8; for (let k = 0; k < 14; k++) { fit.pm = (lo + hi) / 2; const e = sim(cc, fit, 11).ever; if (e < row.ever) lo = fit.pm; else hi = fit.pm; } fit.pm = (lo + hi) / 2;
    lo = 0; hi = 0.6; for (let k = 0; k < 11; k++) { fit.z = (lo + hi) / 2; const v = sim(cc, fit, 12).less; if (v < row.less) lo = fit.z; else hi = fit.z; } fit.z = (lo + hi) / 2;
    lo = 0; hi = 4; for (let k = 0; k < 11; k++) { fit.lam = (lo + hi) / 2; const v = sim(cc, fit, 13).cfr; if (v < row.cfr) lo = fit.lam; else hi = fit.lam; } fit.lam = (lo + hi) / 2;
  }
  return { pm: +fit.pm.toFixed(3), z: +fit.z.toFixed(3), lam: +fit.lam.toFixed(3), fa: +fit.fa.toFixed(2), sh: +fit.sh.toFixed(2) };
}

const out = {};
for (const cc of Object.keys(ctx.fert335Country)) {
  const fit = CHECK ? (ctx.fert335Fit[cc] || { pm: 1, z: 0.1, lam: 0.8 }) : solve(cc);
  out[cc] = fit;
  const r = sim(cc, fit, 99), row = ctx.fert335Country[cc];
  console.log(cc.padEnd(3), 'pm', fit.pm, 'fa', fit.fa, 'sh', fit.sh || 0, 'z', fit.z, 'lam', fit.lam, '| бездетных', (r.less * 100).toFixed(1) + '% (' + Math.round(row.less * 100) + ')', 'детей', r.cfr.toFixed(2) + ' (' + row.cfr + ')', '1-й', r.first.toFixed(1) + ' (' + row.first + ')', 'пара к 40', (r.ever * 100).toFixed(0) + '% (' + Math.round(row.ever * 100) + ')');
}
if (!CHECK) {
  const line = '/*FIT335*/const fert335Fit={' + Object.entries(out).map(([k, v]) => k + ':{pm:' + v.pm + ',z:' + v.z + ',lam:' + v.lam + ',fa:' + v.fa + (v.sh ? ',sh:' + v.sh : '') + '}').join(',') + '};/*/FIT335*/';
  fs.writeFileSync(DATA, src.replace(/\/\*FIT335\*\/[\s\S]*?\/\*\/FIT335\*\//, line));
  console.log('записано в fertility335-data.js');
}
