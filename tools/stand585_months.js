// Стенд сборки 585: долгая жизнь с прежним и новым каталогом домов (вся игра в node, tools/lib/vmgame585.js).
//   OUT=папка node tools/stand585_months.js                 — все страны реестра по 36 месяцев
//   OUT=папка MONTHS=36 CC=za,id node tools/stand585_months.js — эти страны
// Итог каждой страны — сразу файлом OUT/cc.json; повторный запуск считает только недостающие (после обрыва — с того же
// места). SUM=1 — только сводка по готовым файлам. Отличаться вправе лишь хранимые цены показанного жилья (shown).
// Сравниваются все страны прежнего каталога; заведённых позже в нём нет — они живут только с новым («новая страна» в сводке).
// Сообщения игры в console.error — ошибка.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..'), REF = process.env.REF || 'bae2cc73', MONTHS = +(process.env.MONTHS || 36);
const OUT = process.env.OUT; if (!OUT) { console.error('Нужна папка OUT=…'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const { load, split } = require('./lib/vmgame585');
const SHOWN = /(home59\.listing|display59\.listing|property\.listing41)\.(purchase|rent)$/;
const known = () => { const vm = require('vm'), c = {}; c.window = c; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(ROOT, 'countries-registry.js'), 'utf8') + ';this.k=countryRegistry356.known', c); return [...c.k]; };
const list = process.env.CC ? process.env.CC.split(',') : known(), file = cc => path.join(OUT, cc + '.json');
function diff(a, b, at, o) {
  if (Object.is(a, b)) return o;
  if (a && b && typeof a === 'object' && typeof b === 'object') for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], at + '.' + k, o);
  else if (SHOWN.test(at)) o.shown++;
  else { o.other++; if (o.first.length < 6) o.first.push(at + ': ' + String(a).slice(0, 40) + ' → ' + String(b).slice(0, 40)); }
  return o;
}
if (process.env.SUM !== '1') {
  const old = cp.execSync('git show ' + REF + ':house-catalog41.js', { cwd: process.env.GIT_ROOT || ROOT, maxBuffer: 1 << 28 }).toString(), now = fs.readFileSync(path.join(ROOT, 'house-catalog41.js'), 'utf8');
  if (old === now) { console.error('Каталоги одинаковы — сравнивать нечего'); process.exit(2); }
  const { common, fresh, gone, old: before } = split(old, now), lost = [...gone, ...list.filter(cc => !common.includes(cc) && !fresh.includes(cc))];
  if (lost.length) { console.error('Нет домов в каталоге: ' + lost.join(', ')); process.exit(2); }
  for (const cc of list) {
    if (fs.existsSync(file(cc))) continue;
    const t = Date.now(), live = text => {
      const g = load({ 'house-catalog41.js': text }); g.run('var calls585=0;{const b=stableHome59;stableHome59=function(...a){calls585++;return b.apply(this,a);}}'); g.born(cc, 777, 'mid');
      const rows = g.run(`JSON.stringify(houseCatalog41.filter(r=>r.country==='${cc}').map(r=>[r.purchase,r.rent,r.roomRent]))`), t0 = g.run('s.clock.ticks');
      g.run(`for(let i=0;i<${MONTHS}*2&&s.clock.ticks-${t0}<${MONTHS}&&!s.dead;i++){s.pending=[];if($('#modal').open)closeModal();advanceMonth();}`);
      return { rows, s: JSON.parse(g.run('JSON.stringify(s)')), months: g.run('s.clock.ticks') - t0, calls: g.run('calls585'), homes59: g.run(`JSON.stringify(s.people.filter(p=>p.home59).map(p=>[p.home59.tenure,!!p.home59.listing.residenceOnly59]))`), errors: [...g.errors, ...g.logged.map(t => 'console.error: ' + t.slice(0, 300))] };
    };
    const isNew = fresh.includes(cc), b = live(now), a = isNew ? b : live(before), d = diff(a.s, b.s, 's', { shown: 0, other: 0, first: [] });
    fs.writeFileSync(file(cc) + '.tmp', JSON.stringify({ cc, fresh: isNew, months: b.months, dead: !!b.s.dead, calls: b.calls, homes59: b.homes59, catalogChanged: a.rows !== b.rows, ...d, cash: b.s.cash, people: b.s.people.length, homes: (b.s.estates58?.assets || []).filter(x => x.type === 'property').length, errors: isNew ? b.errors : [...a.errors, ...b.errors], sec: Math.round((Date.now() - t) / 1000) }));
    fs.renameSync(file(cc) + '.tmp', file(cc));
  }
}
const done = list.filter(cc => fs.existsSync(file(cc))).map(cc => JSON.parse(fs.readFileSync(file(cc), 'utf8')));
const bad = r => r.other > 0 || r.errors.length > 0 || r.months < MONTHS && !r.dead || r.calls < 1;
for (const r of done) console.log((bad(r) ? 'FAIL ' : 'ok   ') + r.cc + ': ' + r.months + ' мес., ' + (r.fresh ? 'новая страна, сравнивать не с чем' : 'каталог ' + (r.catalogChanged ? 'другой' : 'тот же')) + ', обращений к каталогу ' + r.calls + ', хранимых цен иначе ' + r.shown + ', прочих отличий ' + r.other + (r.first.length ? ' — ' + r.first.join('; ') : '') + (r.errors.length ? ' — ошибок ' + r.errors.length + ': ' + r.errors.slice(0, 3).join(' | ') : ''));
console.log('\nготово ' + done.length + ' из ' + list.length);
process.exit(done.length < list.length || done.some(bad) ? 1 : 0);
