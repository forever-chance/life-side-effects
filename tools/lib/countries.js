// 356: реестр стран для инструментов — тот же countries-registry.js, что подключает игра (читается через vm, копии данных нет).
//   const C = require('./lib/countries');   // из tools/
//   C.ALL — 25 кодов в принятом порядке; C.FIRST — первые 14, C.LATE — 11 поздних;
//   C.inGroup(cc, 'south'), C.countriesOf('eu'), C.meta[cc] — свойства (lang, currency, region, nameStyle, script).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const FILE = path.resolve(__dirname, '..', '..', 'countries-registry.js');
function load(src){
  const ctx = vm.createContext({});
  vm.runInContext((src == null ? fs.readFileSync(FILE, 'utf8') : src) + ';this.R=countryRegistry356;this.inGroup=inGroup;this.countriesOf=countriesOf;', ctx, { filename: 'countries-registry.js' });
  return ctx;
}
const ctx = load();
const R = ctx.R;
// массивы из vm-контекста — обычными массивами Node (иначе Array.isArray / deepEqual в инструментах спотыкаются о чужой Array)
const plain = x => JSON.parse(JSON.stringify(x));
const ALL = plain(R.order), FIRST = plain(R.groups.early14), LATE = plain(R.groups.late11);
const groups = plain(R.groups), meta = plain(R.meta);
module.exports = {
  FILE, ALL, FIRST, LATE, groups, meta,
  ALLSET: new Set(ALL),
  inGroup: (cc, g) => ctx.inGroup(cc, g),
  countriesOf: g => plain(ctx.countriesOf(g)),
  load // load(src) — реестр из другого текста (например, из git show), для сравнений
};
