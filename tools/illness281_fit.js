// 281: ожидаемая смертность «до» (258.1) и «после» (281: бросок заранее, диагноз, лечение) по траекториям здоровья.
//   node tools/calibrate_death.js traj.jsonl N 100 random SEED off       — траектории (смерть только в 100)
//   node tools/illness281_fit.js traj.jsonl[,traj2.jsonl] [страны]          — таблица до/после
// По каждой траектории — точное ожидание (без случайности): вероятность дожить по годам.
//  «до»    — бросок года на возрасте A: 1 − (1 − здоровье(A))(1 − внешнее(A)) (mortality2581.js как есть);
//  «после» — бросок на A: здоровье(A+k) по прогнозу сглаженного здоровья (trendEst281, k = 1 или 2 с долей
//            illness281Cfg.k2), рак 30–60 из внешней части — тоже на A+k (slow281), остальное внешнее — на A; план
//            ставится с вероятностью риск/(1 − c), выздоравливают c (c — шанс обычного лечения, cure281 болезни, которую
//            выбрал бы pickHealth281 — по траектории); выздоровевшие — снова бросают кубик в свой день рождения.
// Политика лечения (POLICY): std — всегда обычное (или нет ответа — лечение начинается само), random — как случайный
// игрок (harness.js: кнопки окна поровну; «Только облегчить» есть, только когда шанс мал или с 80 лет), pal —
// «Только облегчить», где можно, clinic — всегда платная клиника.
// Выход по стране и полу: 45q15 (‰, с 15 до 60; у траекторий с 18 — с 18), средний и медианный возраст смерти у
// доживших до 16 — до и после, сдвиг.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const [FILE, CCS = 'jp,ru,de,in,us,eg'] = process.argv.slice(2);
const POLICY = process.env.POLICY || 'std';

const sb = { console, Math, Number, Object, Array, String, JSON, Set, s: null };
sb.window = sb; vm.createContext(sb);
const load = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^'use strict';/, '').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), sb, { filename: f });
vm.runInContext(`var deathChance258=function(age,trend){if(age<16)return 0;return Math.min(.9,.038*Math.exp(.07*(age-80))*Math.exp(.11*(65-trend)));};
 var mortality258=function(){},log=function(){},start=function(){},autonomousMonth=function(){},healthCeiling259=function(){return 100;};var __cur={},__key='';
 function ageCeiling259(age){if(age<=30)return 100;if(age<=50)return 100-.6*(age-30);if(age<=70)return 88-1.2*(age-50);return Math.max(5,64-2*(age-70));}
 function h2752(key){let x=2166136261;const t=__key+'|'+key;for(let i=0;i<t.length;i++){x^=t.charCodeAt(i);x=Math.imul(x,16777619)>>>0;}x^=x>>>16;x=Math.imul(x,0x85ebca6b)>>>0;x^=x>>>13;return (x>>>0)/4294967296;}
 function travel2758(){return __cur.veh||'walk';}
 function habits78(){return {drink:{strength:__cur.drink||0},smoke:{strength:__cur.smoke||0}};}
 function homeArea288(){return __cur.crime==null?null:{crime:__cur.crime};}
 function crimeMul288(c){return Math.max(.75,Math.min(1.5,.6+c*.015));}
 function trait2772(p,key){let v=1;for(const id of (__cur.tr||'').split(',').filter(Boolean)){const x=traitFx2772[id]?.[key];if(x!=null)v*=x;}return Math.max(.5,Math.min(1.5,v));}`, sb);
load('traits2772-data.js'); load('mortality2581-data.js'); load('mortality2581.js');
if (process.env.NO409 !== '1') { load('health409-data.js'); load('health409.js'); } /* 409: риск здоровья по стране и полу (NO409=1 — как до 409) */
load('illness281-data.js'); load('illness281.js');
const injury = fs.readFileSync(path.join(ROOT, 'injury315-data.js'), 'utf8').match(/const injury315Profs=(\{[\s\S]*?\n\});/);
if (injury) vm.runInContext('var injury315Profs=' + injury[1].replace(/\/\/[^\n]*/g, ''), sb);

const lives = FILE.split(',').flatMap(f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))).filter(r => r.years?.length > 5 && !r.fatal);
if (process.env.WORKER_BIZ !== '1') for (let i = lives.length - 1; i >= 0; i--) { const r = lives[i]; if (r.policy === 'worker' && !r.nobiz && (r.seed + r.idx) % 2 === 1) lives.splice(i, 1); }
const pol = {}; for (const r of lives) pol[r.policy] = (pol[r.policy] || 0) + 1;
const npol = Object.keys(pol).length;
function prep(r) {
  const by = {}; for (const y of r.years) by[y.age] = y;
  const ages = Object.keys(by).map(Number).sort((a, b) => a - b), first = ages[0];
  const out = []; let trend = null;
  for (let a = 1; a <= 100; a++) {
    const y = by[a] || by[ages.find(x => x >= a)] || by[ages[ages.length - 1]];
    const h = y.health; trend = trend == null ? h : trend + .3 * (h - trend);
    if (a < first) trend = h;
    const m = y.m2581 || {};
    out[a] = { trend, health: h, fit: y.fitness ?? 20, cur: { veh: m.veh, drink: y.drink || 0, smoke: y.smoke || 0, crime: m.crime, tr: m.tr || '', prof: m.prof } };
  }
  return out;
}
const T = lives.map((r, i) => ({ cc: r.start.country, t: prep(r), w: 1 / (pol[r.policy] * npol), key: 'life' + i + '|' + r.seed + '|' + r.idx }));
function setS(cc, g, a, x, key) {
  sb.__cur = x.cur; sb.__key = key;
  sb.s = { age: a, gender: g, country: cc, health: x.health, health259: { fitness: x.fit }, job: x.cur.prof ? { professionId: x.cur.prof } : null, clock: { ticks: 1e6, fatigue: 30 }, mort2581: { t0: -1e9 }, people: [],
    transport56: {}, habits78: { drink: { strength: x.cur.drink || 0 }, smoke: { strength: x.cur.smoke || 0 } }, character43: { ids: (x.cur.tr || '').split(',').filter(Boolean) } };
}
// Шанс, который выйдет на деле при политике лечения, у болезни с обычным шансом c.
function realized(c, kind, age, cc) {
  const C = sb.illness281Cfg, pf = Math.max(0, C.paid.base + (1 - (sb.illness281Country[cc] ?? .85)) * C.paid.slope);
  const cl = Math.min(.95, c + pf * (1 - c)), palOk = kind === 'frail' || c < C.palMax || age >= C.palAge;
  if (kind === 'frail') return 0;
  if (POLICY === 'pal') return palOk ? 0 : c;
  if (POLICY === 'clinic') return cl;
  if (POLICY === 'random') return palOk ? (c + cl) / 3 : (c + cl) / 2; // harness.js: кнопки поровну
  return c;
}
function stats(cc, g, list) {
  let W = 0; const res = { old: { q45: 0, mean: 0, dist: {} }, neu: { q45: 0, mean: 0, dist: {} }, y: { all: 0, ext: 0 } };
  const C = sb.illness281Cfg;
  for (const { t, w, key } of list) {
    W += w;
    // «до»
    { let S = 1, S60 = null, m = 0;
      for (let a = 16; a <= 100; a++) {
        setS(cc, g, a, t[a], key);
        const h = sb.mortality2581Base.deathChance258(a, t[a].trend), e = sb.extChance2581(a);
        const p = a >= 100 ? 1 : Math.min(.9, 1 - (1 - h) * (1 - e));
        if (a <= 30 && h + e > 0) { res.y.all += w * S * p; res.y.ext += w * S * p * e / (h + e); }
        res.old.dist[a] = (res.old.dist[a] || 0) + w * S * p; m += a * S * p; S *= 1 - p; if (a === 60) S60 = S;
      }
      res.old.q45 += w * (1 - S60); res.old.mean += w * m; }
    // «после»: F — свободные; PD[j] — план, смерть через j бросков; PC[j] — выздоровеют, снова свободны через j.
    { let F = 1, PD = [0, 0, 0], PC = [0, 0, 0], S60 = null, m = 0; const D = {};
      const die = (a, x) => { D[a] = (D[a] || 0) + x; };
      for (let a = 16; a <= 100; a++) {
        // день рождения a: кто должен умереть — умирает; выздоровевшие — свободны
        die(a, PD[0]); F += PC[0];
        PD = [PD[1], PD[2], 0]; PC = [PC[1], PC[2], 0];
        if (a >= 100) { die(a, F + PD[0] + PC[0] + PD[1] + PC[1]); F = 0; PD = [0, 0, 0]; PC = [0, 0, 0]; break; }
        setS(cc, g, a, t[a], key);
        // ожидающие (план через год): только внезапная внешняя часть
        const efA = sb.eFast281(a);
        for (const j of [0, 1]) { die(a, PD[j] * efA); PD[j] *= 1 - efA; die(a, PC[j] * efA); PC[j] *= 1 - efA; }
        // свободные
        const e = sb.extChance2581(a), conv = a >= C.extFrom, ef = conv ? e * (1 - sb.slow281(a)) : e;
        if (a < C.from) { die(a, F * ef); F *= 1 - ef; continue; }
        const q2 = sb.k2share281(a), ws = [[1, 1 - q2], [2, q2]];
        let Fn = 0;
        for (const [k, wk] of ws) {
          const A2 = a + k;
          if (A2 > 99) { const h = sb.mortality2581Base.deathChance258(a, t[a].trend), p = Math.min(.9, 1 - (1 - h) * (1 - e)); die(a, F * wk * p); Fn += F * wk * (1 - p); continue; }
          setS(cc, g, a, t[a], key);
          const te = sb.trendEst281(a, t[a].trend, k), h = Math.min(.9, sb.mortality2581Base.deathChance258(A2, te));
          const es = conv ? sb.extChance2581(A2) * sb.slow281(A2) : 0;
          const dh = sb.pickHealth281(A2, a), de = es > 0 ? sb.pickExt281(A2, a) : null;
          const ch = sb.cure281(dh, A2, cc), ce = de ? sb.cure281(de, A2, cc) : 0;
          const ph = Math.min(C.cap, h / (1 - ch)), pe = de ? Math.min(C.cap, es / (1 - ce)) : 0;
          const Pt = Math.min(C.cap, 1 - (1 - ph) * (1 - pe) * (1 - ef)), sum = ph + pe + ef || 1;
          const now = F * wk * Pt * ef / sum, plh = F * wk * Pt * ph / sum, ple = F * wk * Pt * pe / sum;
          die(a, now);
          const rh = realized(ch, sb.illness281List[dh].kind, A2, cc), re = de ? realized(ce, sb.illness281List[de].kind, A2, cc) : 0;
          PD[k - 1] += plh * (1 - rh) + ple * (1 - re); PC[k - 1] += plh * rh + ple * re;
          Fn += F * wk * (1 - Pt);
        }
        F = Fn;
        if (a === 60) S60 = F + PD[0] + PD[1] + PC[0] + PC[1];
      }
      let tot = 0; for (const [a, x] of Object.entries(D)) { res.neu.dist[a] = (res.neu.dist[a] || 0) + w * x; m += a * x; tot += x; }
      res.neu.q45 += w * (1 - S60); res.neu.mean += w * m; }
  }
  const out = {};
  for (const k of ['old', 'neu']) {
    let c = 0, med = 100; for (let a = 16; a <= 100; a++) { c += (res[k].dist[a] || 0) / W; if (c >= .5) { med = a; break; } }
    out[k] = { q45: 1000 * res[k].q45 / W, mean: res[k].mean / W, med };
  }
  out.young = { q: 1000 * res.y.all / W, ext: res.y.all ? res.y.ext / res.y.all : 0 };
  return out;
}
console.log('траекторий: ' + T.length + ' (' + Object.entries(pol).map(([k, v]) => k + ' ' + v).join(', ') + ', политики поровну); лечение: ' + POLICY );
console.log(['стр', 'пол', '45q15 цель', '45q15 до', '45q15 после', 'откл.', 'средн. до', 'средн. после', 'сдвиг', 'мед. до', 'мед. после', '16–30 ‰', 'внешн. 16–30'].join('\t'));
for (const cc of CCS.split(',')) for (const g of ['m', 'f']) {
  const own = T.filter(x => x.cc === cc), list = process.env.OWN === '1' && own.length >= 2 ? own : T;
  const r = stats(cc, g, list), tg = sb.mortality2581Country[cc][g];
  console.log([cc, g, tg, r.old.q45.toFixed(0), r.neu.q45.toFixed(0), ((r.neu.q45 / r.old.q45 - 1) * 100).toFixed(1) + '%', r.old.mean.toFixed(2), r.neu.mean.toFixed(2), (r.neu.mean - r.old.mean).toFixed(2), r.old.med, r.neu.med, r.young.q.toFixed(1), Math.round(r.young.ext * 100) + '%'].join('\t'));
}
