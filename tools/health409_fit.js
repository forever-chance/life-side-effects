// 409: продолжительность жизни по стране и полу — до/после и подбор (без браузера).
//   node tools/calibrate_death.js traj.jsonl N 100 random SEED off        — траектории здоровья (смерть только в 100)
//   node tools/health409_fit.js traj1.jsonl,traj2.jsonl [страны]          — таблица до/после
//   FIT=1 node tools/health409_fit.js …                                    — подбор health409Age (и typ), печатает строку
// По каждой траектории — точное ожидание (без случайности): вероятность дожить по годам при риске здоровья и внешней
// части 258.1. «До» — файлы из git (REF, по умолчанию ef955e9d — сборка 405, до 409), «после» — файлы рабочей папки.
// Политики (random, worker, care…) весят поровну; работник со своим делом «сам» не идёт в смесь (как mortality2581_fit).
// Траектории своего пола, если их не меньше MING (6), иначе все.
// Выход по стране и полу: цель (средний возраст смерти доживших до 16 из e0), e0 в игре, средний, медиана, разброс (SD),
// доля умерших до 60 (45q15, ‰), доля доживших до 95 — до и после.
const fs = require('fs'), path = require('path'), vm = require('vm'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const [FILE, CCS0] = process.argv.slice(2);
const REF = process.env.REF || 'ef955e9d';
const C = require('./lib/countries');
const CCS = (CCS0 || C.KNOWN.join(',')).split(',');
const MING = +(process.env.MING || 6);

const PRE = `var deathChance258=function(age,trend){if(age<16)return 0;return Math.min(.9,.038*Math.exp(.07*(age-80))*Math.exp(.11*(65-trend)));};
 var mortality258=function(){},log=function(){},start=function(){};var __cur={};
 function ageCeiling259(age){if(age<=30)return 100;if(age<=50)return 100-.6*(age-30);if(age<=70)return 88-1.2*(age-50);return Math.max(5,64-2*(age-70));}
 function travel2758(){return __cur.veh||'walk';}
 function habits78(){return {drink:{strength:__cur.drink||0},smoke:{strength:__cur.smoke||0}};}
 function homeArea288(){return __cur.crime==null?null:{crime:__cur.crime};}
 function crimeMul288(c){return Math.max(.75,Math.min(1.5,.6+c*.015));}
 function trait2772(p,key){let v=1;for(const id of (__cur.tr||'').split(',').filter(Boolean)){const x=traitFx2772[id]?.[key];if(x!=null)v*=x;}return Math.max(.5,Math.min(1.5,v));}`;
function sandbox(read, with409) {
  const sb = { console, Math, Number, Object, Array, String, JSON, s: null };
  sb.window = sb; vm.createContext(sb);
  const load = f => vm.runInContext(read(f).replace(/^'use strict';/, '').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), sb, { filename: f });
  vm.runInContext(PRE, sb);
  load('traits2772-data.js'); load('mortality2581-data.js'); load('mortality2581.js');
  if (with409) { load('health409-data.js'); load('health409.js'); }
  const inj = read('injury315-data.js').match(/const injury315Profs=(\{[\s\S]*?\n\});/);
  if (inj) vm.runInContext('var injury315Profs=' + inj[1].replace(/\/\/[^\n]*/g, ''), sb);
  return sb;
}
const disk = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const git = f => execSync('git show ' + REF + ':' + f, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
const NOW = sandbox(disk, process.env.NO409 !== '1');
if (NOW.health409Cfg) { if (process.env.B409) NOW.health409Cfg.b = +process.env.B409; if (process.env.BF409) NOW.health409Cfg.bf = +process.env.BF409; if (process.env.BETA409) NOW.health409Cfg.beta = +process.env.BETA409; if (process.env.FADE409) NOW.health409Cfg.fade = process.env.FADE409.split(',').map(Number); } /* подбор: B409, BF409 (у женщин), BETA409 */
const OLD = process.env.NOBEFORE === '1' ? null : sandbox(git, false);
const H = NOW; // данные 409 (цели) — из рабочей папки
if (typeof H.target409 !== 'function') { const t = sandbox(disk, true); H.target409 = t.target409; H.health409Country = t.health409Country; }

const lives = FILE.split(',').flatMap(f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))).filter(r => r.years?.length > 5 && !r.fatal);
if (process.env.WORKER_BIZ !== '1') for (let i = lives.length - 1; i >= 0; i--) { const r = lives[i]; if (r.policy === 'worker' && !r.nobiz && (r.seed + r.idx) % 2 === 1) lives.splice(i, 1); }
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
const ALLT = lives.map(r => ({ g: r.start.gender || r.cfg?.gender, cc: r.start.country, pol: r.policy, t: prep(r) }));
function weigh(list) { const pol = {}; for (const x of list) pol[x.pol] = (pol[x.pol] || 0) + 1; const n = Object.keys(pol).length; return list.map(x => ({ ...x, w: 1 / (pol[x.pol] * n) })); }
const BYG = { m: null, f: null };
for (const g of ['m', 'f']) { const own = ALLT.filter(x => x.g === g); BYG[g] = weigh(own.length >= MING ? own : ALLT); }

function setS(sb, cc, g, a, cur) {
  sb.__cur = cur; sb.s = { age: a, gender: g, country: cc, job: cur.prof ? { professionId: cur.prof } : null, clock: { ticks: 1e6 }, mort2581: { t0: -1e9 }, people: [],
    transport56: {}, habits78: { drink: { strength: cur.drink || 0 }, smoke: { strength: cur.smoke || 0 } }, character43: { ids: (cur.tr || '').split(',').filter(Boolean) } };
}
function stats(sb, cc, g, list) {
  let W = 0, q15 = 0, kidAge = 0, q45 = 0, mean = 0, m2 = 0, p95 = 0; const all = {};
  for (const { t, w } of list) {
    W += w;
    let K = 1, ka = 0;
    for (let a = 2; a <= 15; a++) { setS(sb, cc, g, a, t[a].cur); const e = sb.extChance2581(a); ka += a * K * e; K *= 1 - e; }
    q15 += w * (1 - K); kidAge += w * ka;
    let S = 1, S60 = 1, m = 0, mm = 0, s95 = 0;
    for (let a = 16; a <= 100; a++) {
      setS(sb, cc, g, a, t[a].cur);
      const h = sb.mortality2581Base.deathChance258(a, t[a].trend), e = sb.extChance2581(a);
      const p = a >= 100 ? 1 : Math.min(.9, 1 - (1 - h) * (1 - e));
      all[a] = (all[a] || 0) + w * S * p; m += a * S * p; mm += a * a * S * p;
      if (a === 95) s95 = S;
      S *= 1 - p; if (a === 60) S60 = S;
    }
    q45 += w * (1 - S60); mean += w * m; m2 += w * mm; p95 += w * s95;
  }
  let c = 0, med = 100; for (let a = 16; a <= 100; a++) { c += (all[a] || 0) / W; if (c >= .5) { med = a; break; } }
  const M = mean / W, Q = q15 / W;
  return { M, med, sd: Math.sqrt(Math.max(0, m2 / W - M * M)), q45: 1000 * q45 / W, p95: 100 * p95 / W, e0: (1 - Q) * M + kidAge / W };
}
function clearMemo(sb) { for (const k of ['part409Memo', 'scale409Memo', 'scale2581Memo']) if (sb[k]) for (const x of Object.keys(sb[k])) delete sb[k][x]; }

if (process.env.FIT === '1') {
  // typ — средний множитель здоровья 16–60 у смеси политик (обоих полов): e^(beta·(обычное − сглаженное)·k), k — как в health409.
  let sw = 0, sv = 0;
  for (const g of ['m', 'f']) for (const { t, w } of BYG[g]) for (let a = 16; a <= 60; a++) { { const d = NOW.ref409(a) - t[a].trend, k = d > 0 && NOW.fade409 ? 1 - NOW.fade409(a) : 1; sv += w * Math.exp(NOW.health409Cfg.beta * d * k); sw += w; } }
  NOW.health409Cfg.typ = +(sv / sw).toFixed(3);
  // typD — средняя добавка недостатка здоровья (deficit409) в год у той же смеси, 16–60.
  if (typeof NOW.deficit409 === 'function') { let dw = 0, dv = 0; for (const g of ['m', 'f']) for (const { t, w } of BYG[g]) for (let a = 16; a <= 60; a++) { dv += w * NOW.deficit409(a, t[a].trend); dw += w; } NOW.health409Cfg.typD = +(dv / dw).toFixed(5); }
  clearMemo(NOW);
  const out = {};
  for (const cc of CCS) {
    out[cc] = {};
    for (const g of ['m', 'f']) {
      const goal = NOW.target409(cc, g); let lo = 55, hi = 110;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2; NOW.health409Age[cc] ??= {}; NOW.health409Age[cc][g] = mid; clearMemo(NOW);
        if (stats(NOW, cc, g, BYG[g]).M < goal) lo = mid; else hi = mid;
      }
      out[cc][g] = +((lo + hi) / 2).toFixed(1); NOW.health409Age[cc][g] = out[cc][g]; clearMemo(NOW);
    }
  }
  console.log('typ: ' + NOW.health409Cfg.typ + ', typD: ' + NOW.health409Cfg.typD);
  console.log('const health409Age={\n ' + CCS.map(cc => `${cc}:{m:${out[cc].m},f:${out[cc].f}}`).join(',') + '\n};');
}
const pol = {}; for (const r of lives) pol[r.policy] = (pol[r.policy] || 0) + 1;
console.log('траекторий: ' + lives.length + ' (' + Object.entries(pol).map(([k, v]) => k + ' ' + v).join(', ') + ', политики поровну; м ' + ALLT.filter(x => x.g === 'm').length + ', ж ' + ALLT.filter(x => x.g === 'f').length + ')' + (OLD ? ', до — ' + REF : ''));
const f1 = x => x.toFixed(1);
console.log(['стр', 'пол', 'e0', 'цель M16', 'e0 до', 'e0 после', 'M16 до', 'M16 после', 'мед. до', 'мед. после', 'SD до', 'SD после', '45q15 цель', '45q15 до', '45q15 после', '95+ до %', '95+ после %'].join('\t'));
for (const cc of CCS) for (const g of ['m', 'f']) {
  clearMemo(NOW); if (OLD) clearMemo(OLD);
  const a = stats(NOW, cc, g, BYG[g]), b = OLD ? stats(OLD, cc, g, BYG[g]) : null;
  const row = H.health409Country[cc];
  console.log([cc, g, row ? row[g] : '—', f1(H.target409(cc, g) || 0), b ? f1(b.e0) : '—', f1(a.e0), b ? f1(b.M) : '—', f1(a.M), b ? b.med : '—', a.med, b ? f1(b.sd) : '—', f1(a.sd),
    NOW.mortality2581Country[cc]?.[g] ?? '—', b ? b.q45.toFixed(0) : '—', a.q45.toFixed(0), b ? f1(b.p95) : '—', f1(a.p95)].join('\t'));
}
