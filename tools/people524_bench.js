// Стенд сборки 524 на условных людях: возраст смерти доживших до 16 по странам и полу — до 524 (mortalityAnnual54
// events54.js) и с 524 (people524.js), таблицей жизни и Монте-Карло.
//   node tools/people524_bench.js            — таблица по всем странам 409
//   N=20000 node tools/people524_bench.js    — сколько условных людей на страну и пол в Монте-Карло
//   CC=ru,jp,ke node tools/people524_bench.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ctx = { console, Math, Number, Object, navigator: {}, s: { year: 2030, people524: { y0: 1900 } } };
ctx.window = ctx; vm.createContext(ctx);
const ev = src => vm.runInContext(src, ctx);
ev(read('health409-data.js').replace(/^'use strict';/, '').replace(/const (\w+)=/g, 'var $1='));
ev(read('mortality2581-data.js').replace(/^'use strict';/, '').replace(/const (\w+)=/g, 'var $1='));
const h409 = read('health409.js');
ev(h409.match(/function g409[^\n]*\n/)[0]);
ev(h409.match(/function target409\(cc,g\)\{[^]*?\n\}\n/)[0]);
ev(read('events54.js').match(/function mortalityAnnual54[^\n]*\n/)[0]);
ev(read('people524-data.js').replace(/^'use strict';/, '').replace(/const cfg524=/, 'var cfg524='));
ev('var B524={},Z524={fit:{}};');
const p524 = read('people524.js');
for (const fn of ['life524', 'fit524', 'rate524']) ev(p524.match(new RegExp('function ' + fn + '\\([^]*?\\n\\}\\n'))[0]);
const OLD = p => ctx.mortalityAnnual54(p);
const NEW = p => { const n = ctx.rate524(p.country, p.gender, p.age); return n == null ? OLD(p) : n; };

function table(fn, cc, g) { // таблица жизни: доживших до 16 → средний, СКО, медиана, доли
 let S = 1, mean = 0, sq = 0, med = null, d60 = 0, p90 = 0;
 for (let x = 17; x <= 111; x++) {
  const q = x >= 111 ? 1 : Math.min(.8, fn({ age: x, country: cc, gender: g, bio27: { health: 80 } }));
  const d = S * q; mean += d * x; sq += d * x * x; S -= d;
  if (med == null && S <= .5) med = x; if (x <= 60) d60 += d; if (x >= 90) p90 += d;
 }
 return { mean, sd: Math.sqrt(sq - mean * mean), med, d60, p90 };
}
function mc(fn, cc, g, n, seed) { // Монте-Карло: тот же один бросок в год
 let st = seed >>> 0; const rnd = () => { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; };
 let sum = 0, sum2 = 0;
 for (let i = 0; i < n; i++) { let x = 16; for (;;) { x++; if (x > 111 || rnd() < Math.min(.8, fn({ age: x, country: cc, gender: g }))) break; } sum += x; sum2 += x * x; }
 const m = sum / n; return { mean: m, sd: Math.sqrt(sum2 / n - m * m) };
}
const N = +process.env.N || 4000;
const list = (process.env.CC || Object.keys(ctx.health409Country).join(',')).split(',');
const f1 = v => v.toFixed(1), pc = v => (v * 100).toFixed(0) + '%';
console.log('страна пол | цель409 | до 524: средн ± ско, медиана, умерли до 60, дожили до 90 | с 524: то же | МК с 524 (N=' + N + ')');
const out = [];
for (const cc of list) for (const g of ['m', 'f']) {
 const T = ctx.target409(cc, g), a = table(OLD, cc, g), b = table(NEW, cc, g), m = mc(NEW, cc, g, N, cc.charCodeAt(0) * 31 + (g === 'f' ? 7 : 3));
 out.push({ cc, g, T, a, b, m });
 console.log(`${cc} ${g} | ${f1(T)} | ${f1(a.mean)} ± ${f1(a.sd)}, ${a.med}, ${pc(a.d60)}, ${pc(a.p90)} | ${f1(b.mean)} ± ${f1(b.sd)}, ${b.med}, ${pc(b.d60)}, ${pc(b.p90)} | ${f1(m.mean)} ± ${f1(m.sd)}`);
}
// Сироты: доля детств, где отец (25–42 при рождении героя) или мать (24–37) умирает до 18 лет героя — 17 бросков
// в дни рождения героя 1…17 (s.age < 18 после прибавки в nextYear). До 524 / с 524 без смягчения / с 524 (cfg524.kid).
{
 const p1 = v => (v * 100).toFixed(1) + '%';
 const K = ctx.cfg524.kid ? ctx.cfg524.kid.k : 1;
 const kidRate = (k, cc, g, x) => { const r = OLD({ age: x }), n = ctx.rate524(cc, g, x); return n == null ? r : Math.min(n, r + (n - r) * k); };
 const die = (fn, a0) => { let S = 1; for (let i = 1; i <= 17; i++) S *= 1 - fn(a0 + i); return 1 - S; };
 const avg = (fn, lo, hi) => { let v = 0; for (let a = lo; a <= hi; a++) v += die(fn, a); return v / (hi - lo + 1); };
 const any = (k, cc) => { if (k == null) { const f = avg(x => OLD({ age: x }), 25, 42), m = avg(x => OLD({ age: x }), 24, 37); return 1 - (1 - f) * (1 - m); }
  const f = avg(x => kidRate(k, cc, 'm', x), 25, 42), m = avg(x => kidRate(k, cc, 'f', x), 24, 37); return 1 - (1 - f) * (1 - m); };
 console.log('\nСироты: родитель умер до 18 лет героя | до 524 | с 524 без смягчения | с 524 (родителям героя-ребёнка ×' + K + ')');
 let s1 = 0, s2 = 0;
 for (const cc of list) { const a = any(null, cc), b = any(1, cc), c = any(K, cc); s1 += b; s2 += c; console.log(`${cc} | ${p1(a)} | ${p1(b)} | ${p1(c)}`); }
 console.log(`в среднем по странам | ${p1(any(null, 'nl'))} | ${p1(s1 / list.length)} | ${p1(s2 / list.length)}`);
}
if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(out));
const bad = out.filter(r => Math.abs(r.b.mean - r.T) > .3);
console.log(bad.length ? 'РАСХОЖДЕНИЕ с целью у: ' + bad.map(r => r.cc + r.g).join(', ') : 'Средний возраст смерти с 524 — по цели 409 у всех (±0,3 года).');
process.exit(bad.length ? 1 : 0);
