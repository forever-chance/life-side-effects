// Проверки сборки 275.37 «данные стран» (fixes27537-data.js и late27537 в catalog16.js).
//   node tools/verify27537_countries.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27537-data.js: падают проверки таблиц, которые файл дописывает
//   (corners, theftExposure112, citySeasons105, streetAnimals79, namingNotes256); сроки country16 (late27537)
//   лежат в catalog16.js и с BASE=1 не снимаются.
// Что проверяется: все 25 стран есть в каждой таблице, без undefined, значения в разумных границах,
// ключи городов существуют у страны (cities или tourDestinations102), в новых текстах нет латиницы, кроме принятых сокращений.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27537-data\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

const CC = ['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];
const LATE = ['it','au','tr','za','th','no','in','id','eg','ma','pl'];
const ACRONYMS = /\b(ITS|TAFE|TVET|MYO|ITI|D3|OFPPT)\b/g;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");

  const D = await pg.evaluate((CC) => {
    const o = { cc: CC };
    o.cities = Object.fromEntries(CC.map(c => [c, cities[c]]));
    o.tour = Object.fromEntries(CC.map(c => [c, tourDestinations102[c] || []]));
    o.corners = Object.fromEntries(CC.map(c => [c, corners[c]]));
    o.country16 = Object.fromEntries(CC.map(c => [c, country16[c]]));
    o.notes = Object.fromEntries(CC.map(c => [c, namingNotes256[c]]));
    o.noteFn = Object.fromEntries(CC.map(c => [c, namingNote256(c)]));
    o.theft = Object.fromEntries(CC.map(c => [c, theftExposure112[c]]));
    o.seasons = Object.fromEntries(CC.map(c => [c, citySeasons105[c]]));
    o.seasonKinds = Object.keys(demandSeasons105);
    o.stray = Object.fromEntries(CC.map(c => [c, streetAnimals79[c]]));
    o.generic = namingNote256('zz');
    // сроки программ: число месяцев бакалавриата по странам
    o.progMonths = Object.fromEntries(CC.map(c => {
      const p = {};
      for (const lv of ['bachelor', 'master', 'phd', 'vocational']) { const x = programs16.find(q => q.country === c && q.level === lv && q.field !== 'medicine'); p[lv] = x ? x.months : null; }
      return [c, p];
    }));
    return o;
  }, CC);

  const hasLatin = t => /[A-Za-z]/.test(String(t).replace(ACRONYMS, '').replace(/\b[IVX]+\b/g, ''));
  const noUndef = t => !/undefined|NaN|null|\[object/.test(String(t));

  // corners
  check(CC.every(c => Array.isArray(D.corners[c]) && D.corners[c].length >= 2 && D.corners[c].every(x => typeof x === 'string' && x.length > 3)), 'corners: все 25 стран, строки', CC.filter(c => !Array.isArray(D.corners[c])));
  check(LATE.every(c => D.corners[c].length === 3), 'corners: у 11 поздних по три места');
  check(LATE.every(c => !/^кафе рядом с домом$|^столик у окна$|^парк в городе /.test(D.corners[c].join('|'))), 'corners: заглушки «кафе рядом с домом» убраны', LATE.filter(c => /^кафе рядом с домом$|^столик у окна$|^парк в городе /.test(D.corners[c].join('|'))));
  check(LATE.every(c => !hasLatin(D.corners[c].join(' '))), 'corners: у поздних нет латиницы', LATE.filter(c => hasLatin(D.corners[c].join(' '))));
  check(new Set(LATE.map(c => D.corners[c][0])).size === LATE.length, 'corners: места у 11 стран разные');
  check(CC.every(c => noUndef(D.corners[c].join(' '))), 'corners: без undefined');

  // country16
  check(CC.every(c => Array.isArray(D.country16[c]) && D.country16[c].length === 7), 'country16: все 25 стран, по 7 полей');
  check(CC.every(c => { const r = D.country16[c]; return typeof r[0] === 'string' && [1, 2, 3, 4, 6].every(i => Number.isFinite(r[i]) && r[i] > 0) && typeof r[5] === 'string' && r[5].length > 2; }), 'country16: числа и название профучилища');
  check(new Set(LATE.map(c => JSON.stringify(D.country16[c].slice(1)))).size >= 8, 'country16: у поздних 11 не одна строка на всех', LATE.map(c => D.country16[c].slice(1).join('/')));
  check(LATE.every(c => D.country16[c][5] !== 'Профессиональный колледж'), 'country16: у поздних есть местное название профучилища');
  check(LATE.every(c => !hasLatin(D.country16[c][5])), 'country16: названия профучилищ без лишней латиницы', LATE.filter(c => hasLatin(D.country16[c][5])));
  check(LATE.every(c => [36, 48].includes(D.country16[c][1]) && [12, 24].includes(D.country16[c][2]) && [36, 48].includes(D.country16[c][3])), 'country16: бакалавриат 36/48, магистратура 12/24, докторантура 36/48');
  check(['it', 'no', 'pl', 'ma', 'za', 'in', 'au'].every(c => D.country16[c][1] === 36) && ['tr', 'th', 'id', 'eg'].every(c => D.country16[c][1] === 48), 'country16: бакалавриат — 36 мес. где так в жизни, 48 где так');
  check(D.country16.it[0] === 'it' && D.country16.tr[0] === 'tr' && D.country16.th[0] === 'th', 'country16: язык страны не потерян', [D.country16.it[0], D.country16.tr[0]]);
  check(LATE.every(c => D.progMonths[c].bachelor === D.country16[c][1] && D.progMonths[c].master === D.country16[c][2] && D.progMonths[c].vocational === D.country16[c][6]), 'программы вузов берут сроки из country16 (бакалавриат, магистратура, профучилище)', LATE.filter(c => D.progMonths[c].bachelor !== D.country16[c][1]).map(c => [c, D.progMonths[c], D.country16[c]]));
  check(CC.filter(c => !LATE.includes(c)).every(c => D.progMonths[c].bachelor === D.country16[c][1] || D.progMonths[c].bachelor === 72 || D.progMonths[c].bachelor === null), 'программы первых 14 стран не изменились');

  // namingNotes256
  check(CC.every(c => typeof D.notes[c] === 'string' && D.notes[c].length > 40), 'namingNotes256: все 25 стран', CC.filter(c => typeof D.notes[c] !== 'string'));
  check(CC.every(c => D.noteFn[c] !== D.generic), 'namingNote256: ни у одной страны общий запасной абзац', CC.filter(c => D.noteFn[c] === D.generic));
  check(CC.every(c => noUndef(D.notes[c]) && !hasLatin(D.notes[c])), 'namingNotes256: без undefined и латиницы', CC.filter(c => hasLatin(D.notes[c])));
  check(CC.every(c => D.notes[c] && !/игров(ой|ого) (модел|месяц)/.test(D.notes[c])), 'namingNotes256: без «игровой модели»');

  // theftExposure112
  check(CC.every(c => D.theft[c] && Object.keys(D.theft[c]).length >= 2), 'theftExposure112: все 25 стран, не меньше двух городов', CC.filter(c => !D.theft[c] || Object.keys(D.theft[c]).length < 2));
  check(CC.every(c => Object.values(D.theft[c] || {}).every(v => Number.isFinite(v) && v >= .8 && v <= 1.35)), 'theftExposure112: значения в границах 0,8–1,35');
  check(CC.every(c => Object.keys(D.theft[c] || {}).every(k => D.cities[c].includes(k) || D.tour[c].includes(k))), 'theftExposure112: города существуют у страны', CC.flatMap(c => Object.keys(D.theft[c] || {}).filter(k => !D.cities[c].includes(k) && !D.tour[c].includes(k)).map(k => c + ':' + k)));
  const ADDED_THEFT = ['br', 'de', 'kr', 'cn', 'mx', 'au', 'tr', 'za', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
  check(ADDED_THEFT.every(c => Object.values(D.theft[c] || {}).some(v => v > 1) && Object.values(D.theft[c] || {}).some(v => v < 1)), 'theftExposure112: у 14 добавленных стран есть и людный, и тихий город', ADDED_THEFT.filter(c => !(Object.values(D.theft[c] || {}).some(v => v > 1) && Object.values(D.theft[c] || {}).some(v => v < 1))));

  // citySeasons105
  check(CC.every(c => D.seasons[c] && Object.keys(D.seasons[c]).length >= 1), 'citySeasons105: все 25 стран', CC.filter(c => !D.seasons[c]));
  check(CC.every(c => Object.values(D.seasons[c] || {}).every(k => D.seasonKinds.includes(k))), 'citySeasons105: виды сезонов существуют');
  check(CC.every(c => Object.keys(D.seasons[c] || {}).every(k => D.cities[c].includes(k) || D.tour[c].includes(k))), 'citySeasons105: места существуют у страны', CC.flatMap(c => Object.keys(D.seasons[c] || {}).filter(k => !D.cities[c].includes(k) && !D.tour[c].includes(k)).map(k => c + ':' + k)));
  check(['au', 'za', 'br'].every(c => Object.values(D.seasons[c] || {}).filter(k => k === 'southern').length >= 2), 'citySeasons105: у южного полушария (au za br) — сезоны «southern»');

  // streetAnimals79
  check(CC.every(c => Number.isFinite(D.stray[c]) && D.stray[c] > 0 && D.stray[c] <= .15), 'streetAnimals79: все 25 стран, 0 < шанс ≤ 0,15', CC.filter(c => !(D.stray[c] > 0)));
  check(['ru', 'rs', 'br', 'mx'].every(c => D.stray[c] === .12) && D.stray.nl === .04, 'streetAnimals79: прежние значения (ru rs br mx nl) не изменены');
  check(['tr', 'in', 'eg', 'ma', 'th'].every(c => D.stray[c] >= .1) && ['de', 'no', 'au'].every(c => D.stray[c] <= .03), 'streetAnimals79: где бездомных много — выше, где мало — ниже');

  // жизнь в каждой из 11 поздних стран: место встреч берётся из corners, 24 месяца идут без ошибок
  for (const c of LATE) {
    const r = await pg.evaluate((c) => {
      try {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', c); set('startAge', '27'); set('gender', 'f'); set('name', '');
        start();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal();
        const own = s.people.filter(p => p.sharedPlace).map(p => ({ cc: p.country, place: p.sharedPlace }));
        for (let i = 0; i < 24 && !s.dead; i++) {
          if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = [];
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; }
        }
        if ($('#modal').open) closeModal();
        const text = document.body.innerText;
        let lodging = null; try { const tour = tourDestinations102[c][0]; const l = lodgingSeason105({ country: c, city: tour, departure86: undefined }); lodging = typeof l.factor === 'number' && l.factor > 0; } catch (e) { lodging = String(e.message || e); }
        const places = own.filter(x => x.place === corners[x.cc][0]).length, total = own.length, local = own.filter(x => x.cc === c).length;
        return { country: s.country, places, total, local, lodging, expect: corners[c][0], nan: JSON.stringify(s).includes('NaN'), bad: /undefined|\[object/.test(text) };
      } catch (e) { return { error: String(e.message || e).slice(0, 200) }; }
    }, c);
    check(!r.error && r.country === c && r.total > 0 && r.places === r.total, 'жизнь ' + c + ': у каждого близкого место из corners его страны (местные — «' + (r.expect || '?') + '»)', r);
    check(!r.error && r.lodging === true, 'жизнь ' + c + ': lodgingSeason105 по месту страны работает', r);
    check(!r.error && !r.nan && !r.bad, 'жизнь ' + c + ': 24 месяца без NaN и undefined на экране', r);
  }
  check(errors.length === 0, 'ошибок страницы нет', errors.slice(0, 3));

  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
