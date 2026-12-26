// Сборка 541 «Интерфейс и техника»: статические проверки (без браузера).
//   node tools/verify541_tech.js
// Поведение «Стать педагогом» проверяет tools/verify315_injury.js (разделы 6 и 15).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const V = require('./lib/ver454');
let ok = 0, fail = 0;
const check = (c, n) => { if (c) { ok++; console.log('ok   ' + n); } else { fail++; console.log('FAIL ' + n); } };

const index = D('index.html');
check(V.cache(D('offline-worker.js'), 412), 'кэш life-offline-317.412 или новее');
check(+(/const build414=\{name:'(\d+)'/.exec(D('launch414-data.js')) || [0, 0])[1] >= 541, 'build414 — 541 и новее');
check(/\['541','Интерфейс и техника',/.test(D('ui453-data.js')), '«Что нового»: строка 541');
check(V.fileV(index, 'vehicle-art74.js', 541, 412) && V.fileV(index, 'injury315-data.js', 541, 412), '?v правленых файлов');
const art = D('vehicle-art74.js');
check(!/function (carIllustrations74|carGallery74)\b/.test(art), 'экран «Автомобили · иллюстрации» без входа убран');
check(/carArtPool74/.test(art) && /carArtCatalog74/.test(art), 'рисунки машин на месте');
const inj = D('injury315-data.js');
check(/dance:\{[^}]*teach:\['tutor','choreographer'\]/.test(inj) && /ballet:\{[^}]*teach:\['tutor','choreographer'\]/.test(inj), 'танцору «Стать педагогом» — сначала репетитор («Педагог по танцу»)');
check(fs.existsSync(path.join(ROOT, 'CHANGES-541.txt')) && /Интерфейс и техника с 541/.test(D('docs/CLAUDE-full.md')), 'CHANGES-541.txt и CLAUDE.md');
console.log(`Итого: ${ok} ok, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
