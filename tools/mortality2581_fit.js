// 258.1: ожидаемая смертность по траекториям здоровья (без браузера).
//   node tools/calibrate_death.js traj.jsonl N 100 random SEED off     — траектории (смерть только в 100)
//   node tools/mortality2581_fit.js traj.jsonl [страны] [HEALTH]          — таблица до/после
// По каждой траектории считается точное ожидание: вероятность дожить по годам при прежнем риске здоровья
// (health259.js: deathChance258) и при сумме двух составляющих (mortality2581.js). Сглаженное здоровье — как в игре
// (каждый год 30% нового). Поправки поведения — по снятым в траектории машине, привычкам, работе, району и чертам.
// «Свои» — траектории этой страны, «все» — все траектории (форма здоровья мало зависит от страны).
// Выход: 15q1 (‰, дети с 1 до 15), 45q15 (‰, с 15 до 60; цель — таблица страны), средний и медианный возраст смерти
// у доживших до 16 — до и после. HEALTH — подставить другое cfg.health (подбор). MULMEAN=1 — напечатать среднее поведение.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const [FILE, CCS = 'jp,nl,de,ru,eg,in', HEALTH] = process.argv.slice(2);

const sb = { console, Math, Number, Object, Array, String, JSON, s: null };
sb.window = sb; vm.createContext(sb);
const load = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^'use strict';/, '').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), sb, { filename: f });
// Нужное из игры: прежний риск здоровья (health259), данные и функции 258.1 (обёртки игры заглушены).
vm.runInContext(`var deathChance258=function(age,trend){if(age<16)return 0;return Math.min(.9,.038*Math.exp(.07*(age-80))*Math.exp(.11*(65-trend)));};
 var mortality258=function(){},log=function(){},start=function(){};var __cur={};
 function travel2758(){return __cur.veh||'walk';}
 function habits78(){return {drink:{strength:__cur.drink||0},smoke:{strength:__cur.smoke||0}};}
 function homeArea288(){return __cur.crime==null?null:{crime:__cur.crime};}
 function crimeMul288(c){return Math.max(.75,Math.min(1.5,.6+c*.015));}
 function trait2772(p,key){let v=1;for(const id of (__cur.tr||'').split(',').filter(Boolean)){const x=traitFx2772[id]?.[key];if(x!=null)v*=x;}return Math.max(.5,Math.min(1.5,v));}`, sb);
load('traits2772-data.js'); /* 258.1: ключ death.external — в данных 277.2 */
load('mortality2581-data.js'); load('mortality2581.js');
if (process.env.NO409 !== '1') { vm.runInContext('function ageCeiling259(age){if(age<=30)return 100;if(age<=50)return 100-.6*(age-30);if(age<=70)return 88-1.2*(age-50);return Math.max(5,64-2*(age-70));}', sb); load('health409-data.js'); load('health409.js'); } /* 409: риск здоровья по стране и полу (NO409=1 — как до 409); полная таблица до/после — tools/health409_fit.js */
if (HEALTH) sb.mortality2581Cfg.health = +HEALTH;
if (process.env.MULMEAN_SET) sb.mortality2581Cfg.mulMean = +process.env.MULMEAN_SET;
if (process.env.HOLD) sb.mortality2581Cfg.hold = +process.env.HOLD; /* подбор: HOLD, FADE — после 60 */
if (process.env.SHAPE_M) { const [h, b, r] = process.env.SHAPE_M.split(',').map(Number); Object.assign(sb.mortality2581Cfg.shape.m, { hump: [h, 23, 9], base: b, rise: r }); } /* подбор формы */
if (process.env.SHAPE_F) { const [h, b, r] = process.env.SHAPE_F.split(',').map(Number); Object.assign(sb.mortality2581Cfg.shape.f, { hump: [h, 22, 9], base: b, rise: r }); }
if (process.env.FADE) sb.mortality2581Cfg.fade = +process.env.FADE;
const injury = fs.readFileSync(path.join(ROOT, 'injury315-data.js'), 'utf8').match(/const injury315Profs=(\{[\s\S]*?\n\});/);
if (injury) vm.runInContext('var injury315Profs=' + injury[1].replace(/\/\/[^\n]*/g, ''), sb);

// FILE — один файл или несколько через запятую; политики (random, worker, care…) весят поровну (POLICY_EQUAL=0 — по числу жизней).
const lives = FILE.split(',').flatMap(f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))).filter(r => r.years?.length > 5 && !r.fatal);
// Работник со своим делом «сам» (calibrate_death worker, нечётные SEED + номер) — перегрузка годами, отдельный крайний
// случай: в смесь не идёт (WORKER_BIZ=1 — оставить). «Типичный» работник — работа 40 ч и дорога.
if (process.env.WORKER_BIZ !== '1') for (let i = lives.length - 1; i >= 0; i--) { const r = lives[i]; if (r.policy === 'worker' && !r.nobiz && (r.seed + r.idx) % 2 === 1) lives.splice(i, 1); }
const pol = {}; for (const r of lives) pol[r.policy] = (pol[r.policy] || 0) + 1;
const eq = process.env.POLICY_EQUAL !== '0', npol = Object.keys(pol).length;
// По траектории: здоровье и поведение по возрасту, сглаженное здоровье как в mortality258.
function prep(r) {
  const by = {}; for (const y of r.years) by[y.age] = y;
  const ages = Object.keys(by).map(Number).sort((a, b) => a - b), first = ages[0];
  const out = []; let trend = null;
  for (let a = 1; a <= 100; a++) {
    const y = by[a] || by[ages.find(x => x >= a)] || by[ages[ages.length - 1]];
    const h = y.health; trend = trend == null ? h : trend + .3 * (h - trend);
    if (a < first) trend = h;
    const m = y.m2581 || {};
    out[a] = { trend, cur: { veh: m.veh, drink: y.drink || 0, smoke: y.smoke || 0, crime: m.crime, tr: m.tr || '', prof: m.prof } };
  }
  return out;
}
const T = lives.map(r => ({ cc: r.start.country, t: prep(r), w: eq ? 1 / (pol[r.policy] * npol) : 1 / lives.length }));
let mulSum = 0, mulN = 0;
let __w = 1;
function ext(cc, g, a, cur) {
  sb.__cur = cur; sb.s = { age: a, gender: g, country: cc, job: cur.prof ? { professionId: cur.prof } : null, clock: { ticks: 1e6 }, mort2581: { t0: -1e9 }, people: [],
    transport56: {}, habits78: { drink: { strength: cur.drink || 0 }, smoke: { strength: cur.smoke || 0 } }, character43: { ids: (cur.tr || '').split(',').filter(Boolean) } };
  if (a >= 16 && a <= 60) { mulSum += sb.mult2581() * __w; mulN += __w; }
  return sb.extChance2581(a);
}
function stats(cc, g, list, withExt) {
  let q15 = 0, q45 = 0, mean = 0, ages = [];
  let W = 0;
  for (const { t, w: w0 } of list) {
    const w = w0; W += w; __w = w;
    let K = 1; if (withExt) for (let a = 2; a <= 15; a++) K *= 1 - ext(cc, g, a, t[a].cur);
    q15 += w * (1 - K);
    let S = 1, S60 = null, m = 0; const dist = [];
    for (let a = 16; a <= 100; a++) {
      const e0 = ext(cc, g, a, t[a].cur), h = sb.mortality2581Base.deathChance258(a, t[a].trend), e = withExt ? e0 : 0; /* 409: s (страна и пол) — до риска здоровья */
      const p = a >= 100 ? 1 : Math.min(.9, 1 - (1 - h) * (1 - e));
      dist.push([a, S * p]); m += a * S * p; S *= 1 - p;
      if (a === 60) S60 = S;
    }
    q45 += w * (1 - S60); mean += w * m; ages.push([w, dist]);
  }
  const n = W;
  // Медиана смеси распределений.
  const all = {}; for (const [w, d] of ages) for (const [a, x] of d) all[a] = (all[a] || 0) + w * x / n;
  let c = 0, med = 100; for (let a = 16; a <= 100; a++) { c += all[a] || 0; if (c >= .5) { med = a; break; } }
  return { q15: 1000 * q15 / n, q45: 1000 * q45 / n, mean: mean / n, med };
}
const rows = [];
for (const cc of CCS.split(',')) for (const g of ['m', 'f']) {
  const own = T.filter(x => x.cc === cc), list = own.length >= 2 ? own : T;
  const target = sb.mortality2581Country[cc][g];
  const b = stats(cc, g, T, false), a = stats(cc, g, T, true), ao = own.length >= 2 ? stats(cc, g, own, true) : null;
  rows.push([cc, g, target, sb.mortality2581Country[cc].k, a.q15.toFixed(1), b.q45.toFixed(0), a.q45.toFixed(0), ao ? ao.q45.toFixed(0) + ' (' + own.length + ')' : '—',
    ((a.q45 / target - 1) * 100).toFixed(0) + '%', b.mean.toFixed(1), a.mean.toFixed(1), (a.mean - b.mean).toFixed(1), b.med, a.med]);
}
console.log('траекторий: ' + T.length + ' (' + Object.entries(pol).map(([k, v]) => k + ' ' + v).join(', ') + (eq ? ', политики поровну' : '') + ')' + (HEALTH ? ', cfg.health=' + HEALTH : ''));
console.log(['стр', 'пол', '45q15 цель', '15q1 цель', '15q1', '45q15 до', '45q15 после', 'после, свои', 'откл.', 'средн. до', 'средн. после', 'сдвиг', 'мед. до', 'мед. после'].join('\t'));
for (const r of rows) console.log(r.join('\t'));
if (process.env.MULMEAN) console.log('среднее поведение 16–60: ' + (mulSum / mulN).toFixed(3));
