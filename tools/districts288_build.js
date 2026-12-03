// Сборка 288 «Районы, городки и деревни»: данные игры districts288-data.js из справочника docs/plans/districts
// (districts-table.js — районы, cityGeo, школы; small-places-0212.js — городки и деревни вокруг каждого города).
//   node tools/districts288_build.js
// districts288-data.js руками не править — пересобрать этим скриптом. Названия районов правятся в справочнике
// (districts-table.js, 288 по проверке: настоящие районы вместо «Центр» / «Окраина» и описаний); пояснения в скобках
// в игру не идут — сборщик их срезает и у районов, и у городков (название должно остаться единственным в городе).
// Порядок районов и мест внутри города — как в справочнике: id в сохранениях — «Город|номер» и «Город~номер», поэтому
// новые районы и места дописывать в конец списка города, прежние не сдвигать и не удалять.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const T = require(path.join(ROOT, 'docs/plans/districts/districts-table.js'));
const S = require(path.join(ROOT, 'docs/plans/districts/small-places-0212.js'));

const types = {};
for (const [k, t] of Object.entries(T.distTypes)) types[k] = { name: t.name, n: t.n, c: t.c, g: t.g, b: t.b, t: t.t, k: t.k, m: t.m, p: t.p, sch: t.sch };

// Город: [страна, cityGeo, районы]; район: [название, тип, цена к средней по городу, вода/горы, школы, шум, чистота, зелень,
// красота, туристы, криминал, смешанность, уверенность].
const clean = (name, city) => {
  const n = String(name).replace(/\s*\([^)]*\)/g, '').trim();
  if (!n || /^(Центр|Окраина)$/.test(n)) throw new Error('не название района: ' + city + ' · ' + name);
  return n;
};
const unique = (list, city) => { const seen = new Set(); for (const n of list) { if (seen.has(n)) throw new Error('повтор названия: ' + city + ' · ' + n); seen.add(n); } };
const cities = {};
for (const cc of Object.keys(T.gameCities)) for (const city of T.gameCities[cc]) {
  const e = T.cityIndex[city];
  if (!e) throw new Error('нет районов: ' + city);
  const g = T.cityGeo[city];
  const rows = e.rows.map(r => [clean(r.name, city), r.type, r.price, r.water || '', r.schools.join(''),
    r.noise, r.clean, r.green, r.beauty, r.tourists, r.crime, r.mixed, r.conf]);
  unique(rows.map(r => r[0]), city);
  cities[city] = [cc, [g.sea, g.mountains, g.river ? 1 : 0, g.koppen, g.climate, g.jan, g.jul], rows];
}

// Место: [название, 't' городок | 'v' деревня, км до города, жителей, цена к средней по городу, работа, км до вуза,
// км до больницы, км до театра, машина 1–3, школьный автобус 0/1, уверенность].
const places = {};
for (const cc of Object.keys(S)) for (const city of Object.keys(S[cc])) {
  if (!cities[city]) throw new Error('малые места у неизвестного города: ' + city);
  places[city] = S[cc][city].map(row => {
    const a = row.split('|');
    if (a.length !== 13) throw new Error('строка места: ' + row);
    if (a[2] !== city) throw new Error('место не своего города: ' + row);
    return [clean(a[0], city), a[1], +a[3], +a[4], +a[5], a[6], +a[7], +a[8], +a[9], +a[10], +a[11], a[12]];
  });
  unique(places[city].map(r => r[0]), city);
}

const sys = {};
for (const [cc, x] of Object.entries(T.schoolSys)) sys[cc] = x;

const out = [
  "'use strict';",
  '// 288: районы, городки и деревни — собрано tools/districts288_build.js из docs/plans/districts (руками не править).',
  '// Район — пресет типа (districtTypes288) + поправки города и строки, уже посчитанные: [название, тип, цена к средней',
  '// по городу, вода/горы, школы, шум, чистота, зелень, красота, туристы, криминал, смешанность, уверенность].',
  '// «Смешанность» (языки, кухни, диаспоры) и «криминал» — разные поля: в формулах их не связывать.',
  '// Город: [страна, cityGeo [море, горы, река, Кёппен, климат, янв, июль], районы]. Место: [название, t/v, км, жителей,',
  '// цена к средней по городу, работа, км до вуза, км до больницы, км до театра, машина 1–3, школьный автобус, уверенность].',
  '// Школы по районам (буквы o g s p i и schoolSys288) — данные для 288.1, в 288 не используются.',
  'const districtTypes288=' + JSON.stringify(types) + ';',
  'const districtCities288=' + JSON.stringify(cities) + ';',
  'const smallPlaces288=' + JSON.stringify(places) + ';',
  'const schoolKinds288=' + JSON.stringify(T.schoolKinds) + ';',
  'const schoolSys288=' + JSON.stringify(sys) + ';',
  '// Записи районов и мест в таблицу districts (housing.js зовёт сразу после её объявления: сохранение героя открывается',
  '// раньше districts288.js, и districts[area] должен знать район уже при первой отрисовке). Неперечисляемые: старые меню',
  '// перебирают Object.entries(districts) и видят только центр и пригород; rent/price — прежние ставки класса района.',
  'function registerDistricts288(t){',
  " if(!t||!t.center||!t.suburb||t.v288)return t;",
  " const center={hist:1,biz:1,tour:1,wf:1,stud:1,prest:1};",
  " const put=(id,name,cls)=>{if(Object.prototype.hasOwnProperty.call(t,id))return;const r=t[cls];",
  "  Object.defineProperty(t,id,{value:Object.freeze({name,rent:r.rent,price:r.price,v288:1}),enumerable:false,configurable:true,writable:false});};",
  " for(const city of Object.keys(districtCities288)){",
  "  districtCities288[city][2].forEach((r,i)=>put(city+'|'+i,r[0],center[r[1]]?'center':'suburb'));",
  "  (smallPlaces288[city]||[]).forEach((r,i)=>put(city+'~'+i,r[0],'suburb'));",
  " }",
  " Object.defineProperty(t,'v288',{value:1,enumerable:false});",
  " return t;",
  '}',
  ''
].join('\n');
fs.writeFileSync(path.join(ROOT, 'districts288-data.js'), out);
console.log('districts288-data.js:', Object.keys(cities).length, 'городов,',
  Object.values(cities).reduce((n, c) => n + c[2].length, 0), 'районов,',
  Object.values(places).reduce((n, p) => n + p.length, 0), 'мест,', out.length, 'байт');
