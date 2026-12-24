// 474: моделирование баланса по числам sport474-data.js (без браузера). node tools/sport474_sim.js [N]
//  — оценки к 17 годам по рейтингу школы (0 — школа без рейтинга, старое сохранение) и со спортшколой:
//    четверть — прежний gradeTerm (±6 равномерно), потом подтяжка к цели школы и −0,3 спортшколы (не ниже 45);
//  — уровень спортшколы к 17, доля взятых на просмотре и лиги взятых (вход 8–14 лет, талант от порога приглашения).
const fs = require('fs'), path = require('path'), vm = require('vm');
const sb = {}; vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'sport474-data.js'), 'utf8') + ';this.C=cfg474;', sb);
const C = sb.C, S = C.school, N = +process.argv[2] || 20000;
const cl = v => Math.max(0, Math.min(100, v));
function grades(r, sport) {
  let sum = 0, lo = 0;
  for (let i = 0; i < N; i++) {
    let g = 65;
    for (let q = 0; q < 44; q++) {
      g = cl(g + (Math.random() * 12 - 6));
      if (r) g = cl(g + S.pull * (S.mid + S.step * (r - 3) - g));
      if (sport && g > C.gradeFloor) g = Math.max(C.gradeFloor, g + C.grade);
    }
    sum += g; if (g < 40) lo++;
  }
  return 'средняя ' + (sum / N).toFixed(1) + ', ниже 40 — ' + (100 * lo / N).toFixed(1) + '%';
}
for (const r of [0, 1, 2, 3, 4, 5]) console.log('рейтинг ' + (r || '—') + ': ' + grades(r, false) + ' · со спортшколой: ' + grades(r, true));
const R = C.rank, L = C.lg, T = C.trial;
let rs = 0, tr = 0; const lg = [0, 0, 0];
for (let i = 0; i < N; i++) {
  const tal = C.inv.tal + Math.random() * (1 - C.inv.tal), age0 = C.inv.age[0] + Math.floor(Math.random() * Math.random() * (C.inv.age[1] - C.inv.age[0] + 1));
  let r = 10, skill = 10 + Math.random() * 30;
  for (let m = 0; m < (T.age - age0) * 12; m++) { r = Math.min(R.cap, r + (R.base * (.4 + tal) + skill * R.skill) * (1 - r / R.cap)); skill = Math.min(100, skill + .8); }
  rs += r;
  if (Math.random() < Math.max(T.lo, Math.min(T.hi, T.base + r * T.k))) { tr++; const x = r + (Math.random() - .5) * 2 * L.noise; lg[x >= L.cut[1] ? 2 : x >= L.cut[0] ? 1 : 0]++; }
}
console.log('уровень к ' + T.age + ': ' + (rs / N).toFixed(1) + ' · взяли на просмотре: ' + (100 * tr / N).toFixed(1) + '% · лиги взятых: вторая ' + (100 * lg[0] / tr).toFixed(1) + '%, первая ' + (100 * lg[1] / tr).toFixed(1) + '%, высшая ' + (100 * lg[2] / tr).toFixed(1) + '%');
