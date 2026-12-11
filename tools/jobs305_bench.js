// Стенд сборки 305 «Безработица 45–54»: без браузера, по 25 странам. Работник с 25 до 64 лет: сокращения
// (payments231 layoffRisk231 × lay страны), срочные договоры (доля fixed, решение работодателя в конце — end), поиск
// работы — те же чистые функции jobs299 (odds299: перерыв, возраст, «устали искать»; цикл 2 мес. по 3 отклика,
// входящие 297). Сравнивает долю безработных 45–54 с жизнью (u45 в jobs305-data.js); BASE=1 — как до 305
// (2/3 договоров срочные на 12–24 мес., без продления, прежние сокращения, поиск включён).
//   node tools/jobs305_bench.js [N=3000] [fit=0.6]     STREET=0.5 — доля мест «с улицы»; SEARCH=0 — без фонового поиска
//   YEAR=2030 — год договоров (331.1: шаги доли fixed305 по году; YEAR=2021 — как до шага)
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const N = +(process.argv[2] || 3000), FIT = +(process.argv[3] || .6), STREET = +(process.env.STREET || .5), BASE = process.env.BASE === '1';
const ctx = vm.createContext({ console, Math });
for (const f of ['jobs299-data.js', 'jobs299.js', 'jobs305-data.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^'use strict';/, ''), ctx, { filename: f });
const J = vm.runInContext('({jobs299,jobs299Cfg,odds299,jobs305,jobs305Cfg,fixed305:typeof fixed305===\'function\'?fixed305:null})', ctx);
const YEAR = +(process.env.YEAR || 2030);
const fx305 = cc => J.fixed305 ? J.fixed305(cc, YEAR) : J.jobs305[cc].fixed[0];
const CC = Object.keys(J.jobs305);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pc = x => (Math.round(x * 1000) / 10).toFixed(1);

function life(cc, r) {
  const T = J.jobs305[cc], C = J.jobs299Cfg, B = C.burn, D = J.jobs305Cfg;
  const street = r() < STREET, stable = r() < .25;
  const out = { u: 0, n: 0, fixed: 0, emp: 0, sep: 0, lay: 0, end: 0 };
  let job = null, gap = 0, burn = 0, streak = 0, rejects = [], nextCycle = 0, startAt = -1;
  const hire = t => {
    const size = ['small', 'medium', 'large'][Math.floor(r() * 3)];
    let fixed;
    if (BASE) fixed = r() < 2 / 3;
    else fixed = r() < Math.min(.9, fx305(cc) * (street ? D.street : stable ? D.diploma : 1));
    const months = r() < .5 ? 12 : 24;
    job = { size, fixed, until: fixed ? t + months : null, cum: fixed ? months : 0, decided: false };
    gap = 0; burn = 0; streak = 0; rejects = [];
  };
  hire(0);
  for (let t = 0; t < 40 * 12; t++) {
    const age = 25 + t / 12;
    if (job) {
      // сокращение
      let p = stable ? .0015 : job.size === 'small' ? .008 : .004;
      if (!BASE) p *= T.lay;
      if (r() < p) { job = null; out.sep++; out.lay++; nextCycle = t + (C.lag || 1); }
      else if (job.fixed) {
        if (!BASE && !job.decided && t >= job.until - D.decide) {
          job.decided = true;
          const x = r(), E = T.end;
          let res = x < E.perm ? 'perm' : x < E.perm + E.renew ? 'renew' : 'end';
          if (res === 'renew' && job.cum + 12 > E.cap) res = 'perm';
          if (res === 'perm') { job.fixed = false; job.until = null; }
          if (res === 'renew') { const m = r() < .5 ? 12 : 24, add = Math.min(m, Math.max(12, E.cap - job.cum)); job.until += add; job.cum += add; job.decided = false; }
        }
        if (job && job.fixed && t >= job.until) { job = null; out.sep++; out.end++; nextCycle = t + (C.lag || 1); }
      }
    } else {
      gap++;
      if (startAt >= 0 && t >= startAt) { startAt = -1; hire(t); }
      else if (startAt < 0) {
        if (process.env.SEARCH !== '0' && t >= nextCycle) {
          nextCycle = t + C.cycle;
          const o = J.odds299(cc, FIT, { gap, age, burn });
          let got = false;
          const rej = () => { rejects = [...rejects.filter(k => t - k < B.window), t]; streak++; if (streak >= B.per && rejects.length >= B.per && burn < B.max) { streak = 0; burn++; } };
          for (let i = 0; i < C.k; i++) { if (r() < o.resume) { if (r() < o.interview) got = true; else rej(); } else rej(); }
          if (got) startAt = t + 2;
        }
        if (startAt < 0 && r() < (C.inbound || 0)) startAt = t + 1;
      }
    }
    if (age >= 45 && age < 55) { out.n++; if (!job) out.u++; else { out.emp++; if (job.fixed) out.fixed++; } }
  }
  return out;
}

console.log('== 305: безработица 45–54, ' + (BASE ? 'как до 305' : 'с 305') + ', N=' + N + ', fit ' + FIT + ', «с улицы» ' + STREET + ' ==');
console.log('cc | жизнь | стенд | разница | срочных среди работающих | уходов с работы в год: сокращение / конец договора');
let off = [];
for (const cc of CC) {
  const r = rng(305 + cc.charCodeAt(0) * 7 + cc.charCodeAt(1));
  let u = 0, n = 0, fx = 0, em = 0, lay = 0, end = 0, years = 0;
  for (let i = 0; i < N; i++) { const o = life(cc, r); u += o.u; n += o.n; fx += o.fixed; em += o.emp; lay += o.lay; end += o.end; years += 40; }
  const real = J.jobs305[cc].u45[0], game = 100 * u / n;
  if (Math.abs(game - real) > Math.max(1.5, real * .3)) off.push(cc + ' ' + pc(game / 100) + '/' + real);
  console.log([cc, real + ' ' + J.jobs305[cc].u45[1], pc(u / n), (game - real > 0 ? '+' : '') + (Math.round((game - real) * 10) / 10), pc(fx / em), pc(lay / years) + ' / ' + pc(end / years)].join(' | '));
}
console.log('В пределах ±30% (не меньше ±1,5 п. п.): ' + (CC.length - off.length) + '/' + CC.length + (off.length ? ' · мимо: ' + off.join(', ') : ''));
