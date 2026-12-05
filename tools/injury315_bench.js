// Стенд сборки 315: калибровка травм и конца карьеры без браузера — те же чистые функции, что в игре (блок pure315
// injury315.js) и числа injury315-data.js.
//   node tools/injury315_bench.js [N=20000] [группа=dance] [политика=back]
// Политика: back — возвращаться и оставаться, пока можно (иначе уходить); leave — уходить при первой развилке.
// Печатает: долю закончивших карьеру из-за травмы и по возрасту, средний и медианный возраст конца карьеры, долю со
// старой травмой, травм за карьеру. Форма — как в игре у работающего (равновесие: спад к 20 и тяга работы к fit).
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const N = +(process.argv[2] || 20000), KIND = process.argv[3] || 'dance', POLICY = process.argv[4] || 'back';
const code = fs.readFileSync(path.join(ROOT, 'injury315.js'), 'utf8');
const pure = code.slice(code.indexOf('// pure315:start'), code.indexOf('// pure315:end'));
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'injury315-data.js'), 'utf8').replace(/^const /gm, 'var ') + '\n' + pure.replace(/^function /gm, 'var _f=function ').replace(/var _f=function (\w+)/g, 'var $1=function '), ctx);
const { injury315Kinds: Ks, injury315Cfg: C, riskYear315, perMonth315, retParts315, stayParts315, ageChance315, chronicChance315 } = ctx;
const K = Ks[KIND];
const rnd = Math.random;
const res = { injury: 0, age: 0, still: 0, ends: [], chronic: 0, inj: 0, windows: 0 };
for (let n = 0; n < N; n++) {
  const sh = C.agePick.shift[0] + Math.floor(rnd() * (C.agePick.shift[1] - C.agePick.shift[0] + 1));
  let age = 20, fit = 55, chronic = false, recentUntil = -1, busyUntil = -1, end = null, cause = null, lastAgeAsk = -1;
  const hist = [];
  for (let m = 0; m < 40 * 12 && end == null; m++) {
    age = 20 + m / 12;
    const A = Math.floor(age);
    if (m < busyUntil) continue;
    // форма работающего: спад к 20 на 8% и тяга работы
    fit += (20 - fit) * .08; if (K.fit && fit < K.fit) fit += (K.fit - fit) * C.fitPull; if (chronic) fit = Math.min(fit, C.chronic.fit);
    const o = { age: A, fit, chronic, recent: m < recentUntil, frac: 1 };
    const ps = perMonth315(riskYear315(K, 3, o)), pm = perMonth315(riskYear315(K, 2, o)), r = rnd();
    const sev = r < ps ? 3 : r < ps + pm ? 2 : 0;
    let win = null;
    if (sev) {
      res.inj++;
      const near = K.end && A >= K.end[0] + sh - C.window.near;
      const opens = sev >= 3 || (sev === 2 && KIND !== 'heavy' && (chronic || near || hist.some(t => m - t <= C.window.hist)));
      hist.push(m);
      busyUntil = m + (sev === 3 ? 3 : 2);
      if (opens) win = { why: 'inj', sev };
    } else if (K.end && A !== lastAgeAsk && m % 12 === 0) {
      lastAgeAsk = A;
      if (rnd() < ageChance315(K, A, sh)) win = { why: 'age' };
    }
    if (!win) continue;
    res.windows++;
    if (POLICY === 'leave') { end = A; cause = win.why === 'inj' ? 'injury' : 'age'; break; }
    if (win.why === 'inj') {
      const R = retParts315(win.sev, { age: A, fit, chronic, repeat: hist.length > 1 }, K);
      const ok = rnd() < R.p, chr = rnd() < chronicChance315(ok, win.sev, A, K);
      if (chr) chronic = true;
      if (!ok) { end = A; cause = 'injury'; } else recentUntil = m + C.backMonths;
    } else {
      const R = stayParts315(K, { age: A, fit, chronic, shift: sh });
      if (rnd() >= R.p) { end = A; cause = 'age'; }
      busyUntil = m + C.due.age;
    }
  }
  if (chronic) res.chronic++;
  if (end == null) { res.still++; continue; }
  res[cause]++; res.ends.push(end);
}
const e = res.ends.sort((a, b) => a - b), mean = e.reduce((a, b) => a + b, 0) / Math.max(1, e.length);
console.log(`${KIND} · ${POLICY} · ${N} жизней с 20 лет на полной ставке`);
console.log(`конец карьеры: травма ${(res.injury / N * 100).toFixed(1)}% · возраст ${(res.age / N * 100).toFixed(1)}% · до 60 не кончилась ${(res.still / N * 100).toFixed(1)}%`);
console.log(`возраст конца: средний ${mean.toFixed(1)} · медиана ${e[Math.floor(e.length / 2)]} · 10% ${e[Math.floor(e.length * .1)]} · 90% ${e[Math.floor(e.length * .9)]}`);
console.log(`старая травма ${(res.chronic / N * 100).toFixed(1)}% · травм на карьеру ${(res.inj / N).toFixed(2)} · развилок ${(res.windows / N).toFixed(2)}`);
