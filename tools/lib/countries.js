// 356: реестр стран для инструментов — тот же countries-registry.js, что подключает игра (читается через vm, копии данных нет).
//   const C = require('./lib/countries');   // из tools/
//   C.ALL — готовые страны (25) в принятом порядке; C.FIRST — первые 14, C.LATE — 11 поздних;
//   357: C.KNOWN — все коды реестра (и те, что заводятся: kz), C.PENDING — заводятся (ready:false), C.ready(cc);
//   365: C.ORIG25 — 25 исходных (до 357), C.NEW — новые (kz…), C.isNew(cc).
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
const KNOWN = plain(R.known), PENDING = plain(R.groups.pending); // 357
// 365: 25 исходных стран (первые 14 и 11 поздних — до 357) и новые (kz, ke…: всё, что реестр знает сверх них). Тесты, которые
// сравнивают данные «как у исходных», берут ORIG25 и пропускают NEW, а не литерал 'kz' — новая страна их не ломает.
const ORIG25 = FIRST.concat(LATE), NEW = KNOWN.filter(cc => ORIG25.indexOf(cc) < 0);
const groups = plain(R.groups), meta = plain(R.meta);
module.exports = {
  FILE, ALL, FIRST, LATE, groups, meta, KNOWN, PENDING, ORIG25, NEW,
  isNew: cc => NEW.indexOf(cc) >= 0, // 365
  ALLSET: new Set(ALL),
  ready: cc => ALL.indexOf(cc) >= 0, // 357: готова для жизни
  inGroup: (cc, g) => ctx.inGroup(cc, g),
  countriesOf: g => plain(ctx.countriesOf(g)),
  load // load(src) — реестр из другого текста (например, из git show), для сравнений
};
