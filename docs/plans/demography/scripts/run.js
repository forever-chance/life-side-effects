'use strict';
// Прогон стартовых семей через настоящий start(). Один процесс, результаты по странам в ../raw (пропускает готовые).
//   node run.js            — все версии
//   N=200 node run.js main fr,ng
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { loadGame } = require('./harness');
const REPO = process.env.REPO || '/Users/annaruban/life-side-effects';
const VERSIONS = {
  main: { root: REPO, countries: null },
  ng582: { root: REPO + '-nigeria-582', countries: ['ng'] },
  tz581: { root: REPO + '-tanzania-581', countries: ['tz'] },
  np583: { root: REPO + '-nepal-583', countries: ['np'] }
};
const N = Number(process.env.N || 2000);
const OUT = path.join(__dirname, '..', 'raw');
fs.mkdirSync(OUT, { recursive: true });

const PARENT = ['Мать', 'Отец'], SIB = ['Брат', 'Сестра', 'Сиблинг'];
function record(s, G) {
  const par = s.people.filter(p => PARENT.includes(p.role)).map(p => ({
    r: p.role === 'Мать' ? 'm' : 'f', bc: p.birthCountry ?? null, city: p.birthCity ?? null, cit: p.citizenships ?? [], o: p.origins?.[0] ?? null,
    res: p.residenceYears ?? null, perm: p.permanentResident ?? null, live: p.country, age: p.age, job: p.occupation ?? null,
    g: p.givenName166 ?? null, sur: p.surname ?? null, por: p.portrait33?.id ?? null, tone: p.appearance49?.tone ?? null, shape: p.appearance49?.shape ?? null,
    alive: p.alive !== false
  }));
  const sibs = s.people.filter(p => SIB.includes(p.role));
  const c = s.family17?.childhood131;
  return {
    mode: s.identity17?.familyMode ?? null, bg: s.background, house: !c ? 'both' : c.unknown ? 'unknown' : 'one',
    bcity: s.birthCity, hcity: s.housing?.city ?? null, sex: s.gender, name: s.name, sur: s.surname, por: s.portrait33?.id ?? null, tone: s.appearance49?.tone ?? null,
    cit: s.citizenships ?? [], or: s.origins ?? [], nat: s.path16?.native ?? [], lang: s.path16?.languages ?? {},
    par, sib: sibs.length, sibAges: sibs.map(p => p.age), half: sibs.filter(p => p.half274).length,
    gp: s.people.filter(p => ['Бабушка', 'Дедушка'].includes(p.role)).length
  };
}
// Что известно игре о каждой стране: города, языки, таблицы происхождения (из самой игры).
function meta(G, cc) {
  const q = x => { try { return JSON.parse(G.ev('JSON.stringify(' + x + ')') ?? 'null'); } catch (e) { return null; } };
  const k = JSON.stringify(cc);
  return {
    name: q(`countries[${k}].name`), mainCity: q(`countries[${k}].city`), cities: q(`cities[${k}]`), lang: q(`country16[${k}]?.[0]`),
    native357: q(`typeof native357!=='undefined'?native357[${k}]:null`),
    origins17: q(`origins17[${k}]`), donor: q(`migrantOrigins17[${k}]`), demography: q(`demography165[${k}]`),
    rates: q(`familyRates133[${k}]`), npcMigration: q(`socialCountry175[${k}]`),
    namesCount: q(`[countries[${k}].names[0].length,countries[${k}].names[1].length,countries[${k}].surnames.length]`)
  };
}
// Есть ли у происхождения свой пул имён, и из какого пула взято имя родителя.
function namePools(G, origins, ccs) {
  const out = {};
  for (const o of origins) out[o] = JSON.parse(G.ev(`(function(){const o=${JSON.stringify(o)};const a=names271.origins[o],b=extendedFamilyNames167[o],c=familyNameCountries166[o];
    return JSON.stringify({own:!!(a||b),culture:c&&countries[c]?c:null,f:a?.f??(b?b[0].split(' '):null),m:a?.m??(b?b[1].split(' '):null)})})()`));
  return out;
}
// Люди вокруг: настоящий socialPerson115 (знакомства) и person() (все прочие) по городам страны.
function npcSample(G, cc, label) {
  const out = [];
  for (let life = 0; life < 20; life++) {
    G.seed(label + '|' + cc + '|npc|' + life);
    G.newLife(cc);
    for (let i = 0; i < 100; i++) {
      const fn = i < 80 ? `socialPerson115('Знакомый',30,${JSON.stringify(cc)},cities[${JSON.stringify(cc)}][${i % 8}%cities[${JSON.stringify(cc)}].length],'local')` : `person('Друг',30,undefined,${JSON.stringify(cc)})`;
      const p = G.ev(fn);
      out.push({ via: i < 80 ? 'social' : 'person', city: p.city18 ?? null, o: p.origins?.[0] ?? null, bc: p.birthCountry ?? null, cit: p.citizenships ?? [], mig: p.migration129?.generation ?? 0, g: p.givenName166 ?? p.name, sur: p.surname ?? null });
    }
  }
  return out;
}

const [onlyV, onlyC] = process.argv.slice(2);
for (const [label, v] of Object.entries(VERSIONS)) {
  if (onlyV && onlyV !== label) continue;
  if (!fs.existsSync(v.root)) { console.log(label, 'нет папки', v.root); continue; }
  let list = v.countries;
  let G = null;
  const boot = () => loadGame(v.root);
  if (!list) { G = boot(); list = JSON.parse(G.ev('JSON.stringify(countryRegistry356.known)')); }
  if (onlyC) list = onlyC.split(',');
  for (const cc of list) {
    const file = path.join(OUT, `${label}-${cc}.json.gz`);
    if (fs.existsSync(file)) continue;
    G = boot(); // свежий контекст на страну: кеши прошлых жизней не копятся
    const t0 = Date.now(), lives = [], fails = [];
    for (let i = 0; i < N; i++) {
      G.seed(label + '|' + cc + '|' + i);
      try { lives.push(record(G.newLife(cc), G)); } catch (e) { fails.push(String(e.stack || e).slice(0, 300)); if (fails.length > 20) break; }
    }
    const m = meta(G, cc);
    const origins = [...new Set(lives.flatMap(l => l.par.map(p => p.o)).filter(Boolean))];
    let npc = [], npcErr = null;
    try { npc = npcSample(G, cc, label); } catch (e) { npcErr = String(e.stack || e).slice(0, 300); }
    const data = { label, cc, n: lives.length, fails: fails.length, fail1: fails[0] ?? null, errors: G.errors.length, error1: G.errors[0] ?? null, loadErrors: G.loadErrors, meta: m, pools: namePools(G, origins), npcErr, npc, lives };
    fs.writeFileSync(file + '.tmp', zlib.gzipSync(JSON.stringify(data)));
    fs.renameSync(file + '.tmp', file);
    console.log(label, cc, lives.length, 'сбоев', fails.length, 'ошибок', G.errors.length, ((Date.now() - t0) / 1000).toFixed(0) + 'с', fails[0] ?? '', npcErr ?? '');
  }
}
console.log('ГОТОВО');
