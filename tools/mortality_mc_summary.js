// Сводка прямого прогона смертности: node tools/mortality_mc_summary.js ПАПКА  (строки «{…} -> ВОЗРАСТ dead» из *.log или *.out).
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || '.';
const lives = [];
for (const f of fs.readdirSync(dir).filter(f => /^mc_?.*\.(log|out)$/.test(f)))
  for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/"gender":"([mf])"[^}]*"age":(\d+)\} -> (\d+) (\w+)/g))
    lives.push({ g: m[1], start: +m[2], age: +m[3] });
const mean = a => a.length ? (a.reduce((n, x) => n + x, 0) / a.length).toFixed(1) : '—';
for (const [g, goal, q] of [['m', 62.0, 373], ['f', 64.3, 339]]) {
  const all = lives.filter(x => x.g === g), born = all.filter(x => x.start === 0), grown = all.filter(x => x.age >= 16);
  const early = grown.filter(x => x.age < 60).length;
  console.log(`${g}: жизней ${all.length}; дожившие до 16 — умирают в среднем в ${mean(grown.map(x => x.age))} (цель подбора ${goal}); ` +
    `из них до 60 — ${grown.length ? Math.round(1000 * early / grown.length) : '—'}‰ (подбор ${q}); с рождения — средняя ${mean(born.map(x => x.age))} (${born.length})`);
}
