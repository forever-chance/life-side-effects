// Проверка эталонов 585 без игры и браузера.
'use strict';
const assert = require('node:assert/strict');
const expected = require('./lib/expectedHomes585');
const old = () => null;
const modern = file => file === 'CHANGES-585.txt' ? '585' : null;
const row = {purchase: 102477, rent: 534};
const corrected = {purchase: 13280942, rent: 69131};
function snap(parent, birth, cash = 100) {
  return JSON.stringify({cash, people: [{home59:{listing:parent}}, {home59:{listing:row}}],
    dossier87:{birth:{home:{listing:birth}}}});
}
const ref = [snap(row, row)];
const result = expected(ref, 5818, old);
assert.deepEqual(result, [snap(corrected, corrected)]);
assert.deepEqual(ref, [snap(row, row)]);
assert.deepEqual(expected(ref, 5818, modern), ref);
assert.deepEqual(expected(ref, 9999, old), ref);
assert.deepEqual(expected(ref, 5698, old), ref);
assert.notDeepEqual(result, [snap(corrected, corrected, 99)]);
for (const key of ['purchase', 'rent']) {
  const wrong = {...corrected, [key]:corrected[key] + 1};
  assert.notDeepEqual(result, [snap(wrong, corrected)]);
  assert.notDeepEqual(result, [snap(corrected, wrong)]);
  const stale = {...row, [key]:row[key] + 1};
  assert.deepEqual(expected([snap(stale, row)], 5818, old), [snap(stale, corrected)]);
}
console.log('OK: эталон 585, защита от изменения соседних полей и ошибок цены и аренды');
