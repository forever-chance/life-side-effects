// Проверка теста сборки 585: портим каталог домов по одному месту и смотрим, что verify585_houses.js (раздел 1) падает —
// и именно на той проверке, которая за это отвечает. Файлы игры не меняются: порченый каталог — во временной папке (CAT=).
//   node tools/verify585_mutations.js
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'v585-')), CATALOG = fs.readFileSync(path.join(ROOT, 'house-catalog41.js'), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra ? ' — ' + String(extra).slice(0, 600) : '')); };
const SRC = /исходные данные: 140/, FORMULA = /точно по формуле/, ODD = /не выбивается/, INPUT = /исходные данные формул/, FAR = /от 0,05 до 15/, SHAPE = /id не повторяются/;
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
];
const verify = (env, script = 'verify585_houses.js') => { const r = cp.spawnSync(process.execPath, [path.join(__dirname, script)], { cwd: ROOT, env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 1 << 26 }); return { code: r.status, out: r.stdout + r.stderr, bad: r.stdout.split('\n').filter(l => l.startsWith('FAIL')) }; };
try {
  const file = path.join(TMP, 'house-catalog41.js'), run = code => { fs.writeFileSync(file, CATALOG + '\n' + code + '\n'); return verify({ CAT: file, ONLY: '1' }); };
  const clean = run('');
  check(clean.code === 0 && !clean.bad.length, 'без порчи раздел 1 проходит', clean.out.slice(-600));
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
  const eq = verify({ BASE: '1', ONLY: '3', CC: 'it' });
  check(eq.code === 1 && eq.bad.some(l => /каталог различаются/.test(l)), 'раздел 3: одинаковые каталоги — ошибка', eq.out.slice(-600));
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }
console.log(`\n${pass} ok, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
