// Проверки сборки 271.1.1 «Названия и места работы» (employers27111.js, org271-data.js): корень «Рифеншталь» заменён на
// «Вертов» (в данных и в источниках), у врача и хирурга нет ветеринарных мест, у выгульщика собак и грумера нет гостиниц,
// рёканов, супермаркетов, кафе и магазинов, у воспитателя детского сада нет школ и лицеев, у специалиста госслужбы нет
// маркетинга, рекламы и торговли; работодателей на город по-прежнему 8–15. Всё — по всем 25 странам и 180 городам, а также
// по настоящим вакансиям.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27111_places.js
// BASE=1 — прогон без employers27111.js (видно, какие проверки ловят старое поведение).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra ? ' — ' + extra : '')); };

// ---------- 1. Корень «Рифеншталь» → «Вертов»: данные игры и источники ----------
const OLD = 'Рифеншталь', NEW = 'Вертов';
const uEsc = s => [...s].map(c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).join('');
const files = ['org271-data.js', 'docs/names271/org-roots.json', 'docs/names271/roots285/ru.json', 'docs/names271/roots285/owner-ru.txt'];
for (const f of files) {
  const txt = fs.readFileSync(path.join(ROOT, f), 'utf8');
  check(!txt.includes(OLD) && !txt.includes(uEsc(OLD)) && !txt.toLowerCase().includes(uEsc(OLD)), `${f}: нет «${OLD}»`);
}
const ORG = new Function(fs.readFileSync(path.join(ROOT, 'org271-data.js'), 'utf8') + ';return org271Data;')();
const ALL = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
check(ALL.every(cc => ORG.countries[cc] && !ORG.countries[cc].roots.some(r => r[0] === OLD)), 'данные: ни в одной из 25 стран нет корня «' + OLD + '»');
{
  const c = ORG.countries.ru, row = c.roots.find(r => r[0] === NEW);
  check(!!row && (row[5] || []).some(k => c.typeNames[k] === 'Киностудия'), 'Россия: корень «' + NEW + '» привязан к «Киностудия»', row ? String((row[5] || []).map(k => c.typeNames[k])) : 'нет корня');
}
const srcRoot = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/names271/roots285/ru.json'), 'utf8'));
{
  const rows = (srcRoot.roots || []).filter(r => r.root === NEW);
  check(rows.length === 1 && rows[0].types.length === 1 && rows[0].types[0] === 'Киностудия' && rows[0].owner === true, 'источник ru.json: один корень «' + NEW + '» для «Киностудия», от владелицы');
}

async function open(browser) {
  const ctx = await browser.newContext();
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = fs.readFileSync(f);
    if (rel === 'offline-game.js') body = '';
    else if (BASE && rel === 'employers27111.js') body = '';
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, errors, ctx };
}
async function life(pg, cfg) {
  await pg.evaluate(cfg => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of Object.entries({ startAge: '18', name: '', ...cfg })) {
      const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, cfg);
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.age = Math.max(s.age, 25); s.cash = 1e9;
  });
}
const typeOf = name => (/^(.+) «/.exec(name || '') || /^(.+) № \d+$/.exec(name || '') || [])[1] || '';
const HOTEL = /Гостиниц|Отел|Гестхаус|Гостев|Рёкан|Риад|лодж|Мотель|Пансионат|Санатор|Хостел/i;
const FOODSHOP = /Супермаркет|Магазин|Гастроном|Кафе|Ресторан|Бистро|Пекарн|Булочн|Кондитер|Столов|Закусоч|Бар$|Паб|Дайнер|Идзакая|Комбини/i;

(async () => {
  console.log(BASE ? 'BASE: без employers27111.js' : 'код: employers27111.js');
  const browser = await chromium.launch();

  // ---------- 2. Все города 25 стран: профессии на своих местах ----------
  {
    const { pg, errors, ctx } = await open(browser);
    await life(pg, { country: 'ru', gender: 'f' });
    const r = await pg.evaluate(() => {
      const out = { cities: 0, rows: [], names: [], sizes: [], ruRoots: orgCountry271('ru').roots.filter(r => r.typeSet && r.typeSet.has('Киностудия')).map(r => r.root) };
      for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) for (const city of cities[cc]) {
        out.cities++;
        const roster = orgRoster271(cc, city);
        out.sizes.push(roster.all.length);
        for (const e of roster.all) out.names.push(e.name);
        for (const id of ['doctor', 'surgeon', 'dogwalker38', 'groomer38', 'kindergarten', 'civil', 'teacher', 'hotel']) {
          const name = employerFor271(cc, city, id);
          const e = roster.all.find(x => x.name === name);
          out.rows.push({ cc, city, id, name, type: e?.type || '', fit: e ? [...e.fit] : [] });
        }
      }
      return out;
    });
    const rows = id => r.rows.filter(x => x.id === id);
    const show = list => list.slice(0, 3).map(x => `${x.cc}·${x.city}: ${x.name}`).join(' | ');
    check(r.cities >= 150, 'города: ' + r.cities + ' (25 стран)');
    check(!r.names.some(n => n.includes(OLD)), 'названия работодателей всех городов: нет «' + OLD + '»');
    check(r.ruRoots.includes(NEW) && !r.ruRoots.includes(OLD), 'корни «Киностудии» в России: есть «' + NEW + '», нет «' + OLD + '»', r.ruRoots.join(', '));
    check(r.sizes.every(n => n >= 8 && n <= 17) && Math.max(...r.sizes) === 17, 'работодателей на город 8–17 (потолок 17)', Math.min(...r.sizes) + '..' + Math.max(...r.sizes));
    for (const id of ['doctor', 'surgeon']) {
      const bad = rows(id).filter(x => /Ветеринар|Зоо|Груминг/i.test(x.type) || x.fit.includes('pets'));
      check(rows(id).length === r.cities && !bad.length, `${id}: нет ветеринарных мест (${r.cities} городов)`, show(bad));
    }
    for (const id of ['dogwalker38', 'groomer38']) {
      const bad = rows(id).filter(x => HOTEL.test(x.type) || (FOODSHOP.test(x.type) && !x.fit.includes('pets')) || x.fit.some(t => ['travel-hotel', 'food', 'cafe-bar', 'trade-shop'].includes(t)) && !x.fit.includes('pets'));
      check(rows(id).length === r.cities && !bad.length, `${id}: нет гостиниц, рёканов, супермаркетов, кафе и магазинов (${r.cities} городов)`, show(bad));
    }
    {
      const bad = rows('kindergarten').filter(x => !/сад|Ясли|Монтессори|Детск/i.test(x.type) || /Школ|Лицей|Гимнази|Колледж/i.test(x.type.replace(/Монтессори-школа/i, '')));
      check(!bad.length, 'воспитатель детского сада: только детский сад, ясли, Монтессори (нет школ и лицеев)', show(bad));
      check(rows('teacher').every(x => !/сад|Ясли|Детск/i.test(x.type)), 'школьный учитель: не в детском саду');
    }
    {
      const bad = rows('civil').filter(x => /Маркетинг|Реклам|Торгов/i.test(x.type));
      check(!bad.length, 'специалист госслужбы: нет маркетинга, рекламы, торговли', show(bad));
    }
    check(errors.length === 0, 'города: без ошибок страницы', errors.slice(0, 2).join(' | '));
    await ctx.close();
  }

  // ---------- 3. Настоящие вакансии (25 стран × первый город) ----------
  {
    const { pg, errors, ctx } = await open(browser);
    await life(pg, { country: 'ru', gender: 'f' });
    const r = await pg.evaluate(() => {
      const out = [];
      for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) {
        const city = cities[cc][0];
        const x = path16(), keep = { country: s.country, housing: JSON.parse(JSON.stringify(s.housing)), view: { ...x.view } };
        s.country = cc; Object.assign(s.housing, { country: cc, city, mode: 'rent', occupant: null, active: true }); delete s.housing.listing41;
        try {
          for (const field of ['medicine', 'service', 'education', 'business']) {
            x.view = { ...x.view, country: cc, field, format: 'near' }; x.marketKey = null; makeVacancies16();
            for (const v of x.vacancies.filter(v => v.city === city)) out.push({ cc, city, profession: v.profession, employer: v.employer });
          }
        } finally { s.country = keep.country; s.housing = keep.housing; x.view = keep.view; x.marketKey = null; }
      }
      return out;
    });
    const of = ids => r.filter(v => ids.includes(v.profession));
    const show = list => list.slice(0, 3).map(v => `${v.cc}: ${v.profession} @ ${v.employer}`).join(' | ');
    check(r.length > 400 && of(['doctor']).length >= 20 && of(['dogwalker38']).length >= 20 && of(['kindergarten']).length >= 20, 'вакансии: ' + r.length + ' (врач ' + of(['doctor']).length + ', выгульщик ' + of(['dogwalker38']).length + ', воспитатель ' + of(['kindergarten']).length + ')');
    check(!of(['doctor', 'surgeon']).some(v => /Ветеринар/i.test(v.employer)), 'вакансии: врач и хирург — не в ветеринарной клинике', show(of(['doctor', 'surgeon']).filter(v => /Ветеринар/i.test(v.employer))));
    check(!of(['dogwalker38', 'groomer38']).some(v => HOTEL.test(typeOf(v.employer)) || /^(Супермаркет|Магазин|Кафе|Ресторан)/.test(v.employer)), 'вакансии: выгульщик и грумер — не в гостинице, супермаркете, кафе', show(of(['dogwalker38', 'groomer38']).filter(v => HOTEL.test(typeOf(v.employer)) || /^(Супермаркет|Магазин|Кафе|Ресторан)/.test(v.employer))));
    check(!of(['kindergarten']).some(v => /Школ|Лицей|Гимнази/i.test(typeOf(v.employer).replace(/Монтессори-школа/i, ''))), 'вакансии: воспитатель — не в школе и не в лицее', show(of(['kindergarten']).filter(v => /Школ|Лицей|Гимнази/i.test(typeOf(v.employer)))));
    check(!of(['civil']).some(v => /Маркетинг|Реклам|Торгов/i.test(v.employer)), 'вакансии: специалист госслужбы — не в маркетинге', show(of(['civil']).filter(v => /Маркетинг|Реклам|Торгов/i.test(v.employer))));
    check(!r.some(v => v.employer && v.employer.includes(OLD)) && r.every(v => v.employer), 'вакансии: у всех работодатель, без «' + OLD + '»');
    check(errors.length === 0, 'вакансии: без ошибок страницы', errors.slice(0, 2).join(' | '));
    await ctx.close();
  }

  await browser.close();
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
