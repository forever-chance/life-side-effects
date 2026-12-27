// Проверка теста сборки 585: портим каталог домов по одному месту и смотрим, что verify585_houses.js (раздел 1) падает —
// и именно на той проверке, которая за это отвечает. Файлы игры не меняются: порченый каталог — во временной папке (CAT=).
//   node tools/verify585_mutations.js
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'v585-')), CATALOG = fs.readFileSync(path.join(ROOT, 'house-catalog41.js'), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra ? ' — ' + String(extra).slice(0, 600) : '')); };
const SRC = /исходные данные: 140/, FORMULA = /точно по формуле/, ODD = /не выбивается/, INPUT = /исходные данные формул/, FAR = /от 0,05 до 15/, SHAPE = /id не повторяются/, KEPT = /что были до 585, — в реестре/, RULE = /есть правило проверки/, FULL = /строки полные/, LEVEL = /в валюте страны \(к economy97/;
const one = (cc, body, kind = 'flat') => `{const r=houseCatalog41.find(x=>x.country==='${cc}'&&x.kind==='${kind}');${body}}`;
const all = (cc, body) => `for(const r of houseCatalog41)if(r.country==='${cc}'){${body}}`;
const mul = (k, m) => `r.${k}=r.${k}.map(x=>x*${m});`;
const CASES = [
  // Примеры из ревью 585.
  ['Россия: одна квартира ×10', one('ru', mul('purchase', 10)), [SRC, FORMULA, ODD]],
  ['Германия: одна квартира ×0,05', one('de', mul('purchase', .05)), [SRC, FORMULA, ODD]],
  ['ЮАР: аренда одной строки ×20', one('za', mul('rent', 20)), [FORMULA, ODD]],
  ['ЮАР: нижняя граница покупки ×0,05', one('za', 'r.purchase=[r.purchase[0]*.05,r.purchase[1]];'), [FORMULA, ODD]],
  ['Кения: вся аренда / 17', all('ke', mul('rent', 1 / 17)), [FORMULA]],
  ['ОАЭ: покупка и аренда в евро', all('ae', mul('purchase', 1 / 4.345) + mul('rent', 1 / 4.345)), [FORMULA]],
  ['Перу: покупка и аренда в евро', all('pe', mul('purchase', 1 / 4.59) + mul('rent', 1 / 4.59)), [FORMULA]],
  ['Новая Зеландия: аренда в евро', all('nz', mul('rent', 1 / 1.67)), [FORMULA]],
  ['Новая Зеландия: всё в евро', all('nz', mul('purchase', 1 / 1.67) + mul('rent', 1 / 1.67) + mul('roomRent', 1 / 1.67)), [FORMULA]],
  ['Россия: две строки из каждых пяти ×10', `houseCatalog41.filter(x=>x.country==='ru').forEach((r,i)=>{if(i%5<2){${mul('purchase', 10)}${mul('rent', 10)}}})`, [SRC, FORMULA, ODD]],
  ['ЮАР: комнаты ×50', all('za', mul('roomRent', 50)), [FORMULA]],
  ['ЮАР: всё в евро', all('za', mul('purchase', 1 / 18.0625) + mul('rent', 1 / 18.0625) + mul('roomRent', 1 / 18.0625)), [FORMULA]],
  // И сверх того.
  ['Индонезия: одна комната ×3', one('id', mul('roomRent', 3)), [FORMULA, ODD]],
  ['Вся страна первых 14 (Япония) ×1,1', all('jp', mul('purchase', 1.1) + mul('rent', 1.1) + mul('roomRent', 1.1)), [SRC, FORMULA]],
  ['Нигерия: всё в евро', all('ng', mul('purchase', 1 / 480) + mul('rent', 1 / 480) + mul('roomRent', 1 / 480)), [FORMULA, FAR]],
  ['Польша: покупка на 1 злотый больше', one('pl', 'r.purchase=[r.purchase[0]+1,r.purchase[1]];'), [FORMULA]],
  ['Расходы ЮАР изменены', 'expansion95.za.profile.cost*=2;', [INPUT]],
  ['Класс картинки изменён', `homeArt95[0].tier=homeArt95[0].tier==='low'?'high':'low';`, [INPUT]],
  ['Строка пропала', `houseCatalog41.splice(houseCatalog41.findIndex(r=>r.country==='jm'),1);`, [FORMULA]],
  ['Строка повторяется', `houseCatalog41.push({...houseCatalog41.find(r=>r.country==='mn')});`, [SHAPE]],
  ['Границы перепутаны', one('fr', 'r.purchase=[r.purchase[1],r.purchase[0]];'), [SHAPE, SRC]],
  ['Не число', one('kz', 'r.rent=[NaN,r.rent[1]];'), [SHAPE, FORMULA]],
  // Состав стран и полнота строк.
  ['Прежняя страна выпала из реестра', `countryRegistry356.known.splice(countryRegistry356.known.indexOf('jm'),1);`, [KEPT]],
  ['Прежняя страна выпала из каталога', `{const l=houseCatalog41.filter(r=>r.country!=='pl');houseCatalog41.length=0;houseCatalog41.push(...l);}`, [KEPT, FORMULA]],
  ['Новая страна без правила', `countryRegistry356.known.push('xx');houseCatalog41.push(...houseCatalog41.filter(r=>r.country==='za').map(r=>({...r,id:r.id.replace('-za-','-xx-'),country:'xx'})));`, [RULE, FORMULA]],
  ['Новая страна без правила и без домов', `countryRegistry356.known.push('xx');`, [RULE]],
  ['Картинки нет на диске', one('it', `r.image='assets/houses/it_99.webp';`), [FULL]],
  ['Нет районов', one('mx', 'r.areas=[];'), [FULL]],
];
// Страны, заведённые после 585: порча проверяется, когда страна есть в игре; пока нет — так и сказано в выводе.
const LATER = {
  sg: [
    ['Сингапур: цены Китая без множителя', all('sg', mul('purchase', 1 / .264) + mul('rent', 1 / .269) + mul('roomRent', 1 / .269)), [FORMULA]],
    ['Сингапур: аренда с множителем покупки', all('sg', mul('rent', .264 / .269)), [FORMULA]],
  ],
  tz: [
    ['Танзания: множитель к расходам ЮАР в евро (курс дважды)', all('tz', mul('purchase', 18.0625) + mul('rent', 18.0625) + mul('roomRent', 18.0625)), [LEVEL, FORMULA]],
    ['Танзания: всё в евро', all('tz', mul('purchase', 1 / 2720) + mul('rent', 1 / 2720) + mul('roomRent', 1 / 2720)), [LEVEL, FORMULA, FAR]],
  ],
  np: [
    ['Непал: расходы в евро (cost / fx)', all('np', mul('purchase', 1 / 134.6) + mul('rent', 1 / 134.6) + mul('roomRent', 1 / 134.6)), [LEVEL, FORMULA, FAR]],
  ],
};
for (const cc of Object.keys(LATER)) LATER[cc].push(
  [cc + ': пропала строка', `houseCatalog41.splice(houseCatalog41.findIndex(r=>r.country==='${cc}'),1);`, [FORMULA, FULL]],
  [cc + ': пропали все дома', `{const l=houseCatalog41.filter(r=>r.country!=='${cc}');houseCatalog41.length=0;houseCatalog41.push(...l);}`, [FORMULA, FULL]],
  [cc + ': одна аренда ×20', one(cc, mul('rent', 20)), [FORMULA, ODD]]);
const verify = (env, script = 'verify585_houses.js') => { const r = cp.spawnSync(process.execPath, [path.join(__dirname, script)], { cwd: ROOT, env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 1 << 26 }); return { code: r.status, out: r.stdout + r.stderr, bad: r.stdout.split('\n').filter(l => l.startsWith('FAIL')) }; };
try {
  const file = path.join(TMP, 'house-catalog41.js'), run = code => { fs.writeFileSync(file, CATALOG + '\n' + code + '\n'); return verify({ CAT: file, ONLY: '1' }); };
  const clean = run('');
  check(clean.code === 0 && !clean.bad.length, 'без порчи раздел 1 проходит', clean.out.slice(-600));
  const { known } = require('./lib/vmgame585').data(CATALOG), wait = Object.keys(LATER).filter(cc => !known.includes(cc));
  if (wait.length) console.log('     не проверено — страны ещё нет в игре: ' + wait.join(', '));
  for (const cc of Object.keys(LATER)) if (known.includes(cc)) CASES.push(...LATER[cc]);
  for (const [name, code, want] of CASES) {
    const r = run(code), miss = want.filter(re => !r.bad.some(l => re.test(l)));
    check(r.code === 1 && !miss.length, name + ' — поймано (' + r.bad.length + ' пров.)', 'не сработали: ' + miss.join(' ') + ' | ' + r.bad.join(' ').slice(0, 300) + (r.code === 1 ? '' : r.out.slice(-200)));
  }
  // Загрузчик vmgame585.js: опечатка и пустой текст — ошибка, а не обычная игра.
  const { load } = require('./lib/vmgame585');
  const thrown = over => { try { load(over); return ''; } catch (e) { return e.message; } };
  check(/house-catalog14\.js.*нет среди/.test(thrown({ 'house-catalog14.js': CATALOG })), 'загрузчик: неверное имя файла — ошибка с именем');
  check(/пустой текст/.test(thrown({ 'house-catalog41.js': '' })) && /пустой текст/.test(thrown({ 'house-catalog41.js': null })), 'загрузчик: пустой текст — ошибка');
  // Раздел 3 на одинаковых каталогах (BASE=1: прежний против прежнего) обязан упасть, а не «совпасть».
  const deep = (code, cc = 'it') => { fs.writeFileSync(file, CATALOG + '\n' + code + '\n'); return verify({ CAT: file, ONLY: '3', CC: cc }); };
  const eq = verify({ BASE: '1', ONLY: '3', CC: 'it' });
  check(eq.code === 1 && eq.bad.some(l => /каталог различаются/.test(l)), 'раздел 3: одинаковые каталоги — ошибка', eq.out.slice(-600));
  const cut = deep(`{const l=houseCatalog41.filter(r=>r.country!=='pl');houseCatalog41.length=0;houseCatalog41.push(...l);}`);
  check(cut.code === 1 && cut.bad.some(l => /что были до 585/.test(l) && /пропали: pl/.test(l)), 'раздел 3: прежняя страна не сравнивается — ошибка, даже если её нет в CC', cut.out.slice(-600));
  const ghost = verify({ ONLY: '3', CC: 'it,xx' });
  check(ghost.code === 1 && ghost.bad.some(l => /есть дома в каталоге/.test(l)), 'раздел 3: неизвестная страна в CC — ошибка, а не пропуск', ghost.out.slice(-600));
  // Ошибка, которую игра поймала и написала в console.error: при загрузке и в ходе жизни.
  const LOG = /ничего не написала в console\.error/, only = r => r.code === 1 && r.bad.length === 1 && LOG.test(r.bad[0]);
  const early = deep(`if(typeof document!=='undefined')console.error(new Error('порча 585'));`);
  check(only(early) && /порча 585/.test(early.bad[0]), 'раздел 3: console.error при загрузке — ошибка', early.out.slice(-600));
  const late = deep(`for(const r of houseCatalog41)if(r.country==='it'){const v=r.name;Object.defineProperty(r,'name',{enumerable:true,get(){if(typeof document!=='undefined')console.error(new Error('порча 585'));return v;}});}`);
  check(only(late) && /it \((новый|сделки)\)/.test(late.bad[0]), 'раздел 3: console.error в ходе жизни — ошибка', late.out.slice(-600));
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }
console.log(`\n${pass} ok, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
