// Проверки сборки 295 «Профессии, шаг 2 — допуск» (prof295-data.js, prof295.js; данные — docs/prof295/rules.json).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify295_prof.js
// BASE=1 — без prof295-data.js и prof295.js: видно, какие проверки ловят прежнее.
// Что проверяется:
// • подключение: prof295-data.js сразу перед prof295.js, последними перед bootstrap61.js (после inflation294.js),
//   ?v=295, offline-assets.json, кэш life-offline-295; данные собраны из источника (prof295_build.py --check); без
//   lookbehind; programs16 и professions16 те же, что без 295 (новых id программ нет);
// • словарь: у каждой профессии с обязательным дипломом (кроме мягких ворот 290) в каждой из 25 стран есть путь —
//   специальность, которая её выпускает, или курс; и есть где выучиться («Где учиться» не пуст);
// • ворота (стенд prof290_gates.js): у героев со старым дипломом (и без диплома) во всех 25 странах ничего не
//   закрылось, открылись только смягчения 295 (автомеханик, повар, пекарь с улицы; госслужба — бакалавр любого
//   направления), снимок совпадает с docs/prof290/gates-before.json с теми же оговорками; новые дипломы: «Сварочное
//   производство» — сварщик, но не электромонтажник, автомеханик, техник; «Лечебное дело» — врач; «Сестринское дело»
//   колледжа — медсестра только в России, США, Японии, Германии; курс — сварщик, портной, парикмахер (где курс);
// • путь целиком: карточка программы с выбором специальности («Специальность · …», строка «Специальность»), заявка
//   v295 со специальностью, учёба, диплом «… · Сварочное производство» с v295/spec295; сварщик — только допуск;
//   окно допуска: числа = списание (цена, срок, часы, шанс по стране), бросок: прежнее «< 0,8» = шанс страны;
//   курс: окно, «Неделя не сходится» не мешает при свободной неделе, цена = списание, дело pathCourse295 в любом
//   городе, итог — «Курс пройден», courses295;
// • старые дипломы: общий диплом направления открывает всё, что открывал, допуск — сам (275.6), без экзамена;
//   заявка до 295 даёт общий диплом; учитель, сварщик — без нового допуска;
// • откат: сохранение 295 (заявка, учёба, диплом со специальностью, курс в расписании, экзамен) на файлах без 295 —
//   месяцы идут без ошибок, диплом — общий диплом направления;
// • без NaN, без ошибок в консоли.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.BASE === '1';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
// 346: профессии пачек шага 4 (prof346-data.js) — новые; их открытие в снимке ворот и в конце professions16 — не правка 290/295.
const NEW346 = (() => { const out = new Set(); for (const f of ['prof346-data.js', 'prof368-data.js' /* 368: вторая пачка */, 'prof371-data.js' /* 371: третья */, 'prof440-data.js' /* 440: сервис */, 'prof441-data.js' /* 441: рабочие */, 'prof488-data.js' /* 488: силовые */, 'prof489-data.js' /* 489: транспорт */, 'prof490-data.js' /* 490: право и бизнес */, 'prof491-data.js' /* 491 */, 'prof492-data.js' /* 492 */, 'sport474-data.js' /* 474: спортсмен */]) { try { const t = fs.readFileSync(path.join(ROOT, f), 'utf8'); for (const m of t.matchAll(/^ \['([a-z0-9]+)',/gm)) out.add(m[1]); } catch (e) {} } return out; })();
const hash = x => crypto.createHash('sha1').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 12);

async function openGame(browser, { no295 = false, seed = 2950 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const state = { no295 };
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (state.no295 && rel === 'index.html') body = String(body).replace(/<script src="prof295(-data)?\.js[^"]*"><\/script>/g, '');
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&typeof prog16==='function'");
  await pg.evaluate(helpers);
  return { pg, ctx, errors, state };
}
async function born(pg, cc = 'ru', seed = 2950, age = '18') {
  await pg.evaluate(([cc, age]) => { if (typeof intro === 'function' && !document.getElementById('country')) intro(); for (const [k, v] of [['startAge', age], ['country', cc]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [cc, age]);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
  });
}
async function reload(o) { await o.pg.reload(); await o.pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&typeof prog16==='function'"); await o.pg.evaluate(helpers); }

function helpers() {
  window.__close = () => { if ($('#modal').open) closeModal(); };
  window.__month = (n = 1) => {
    for (let i = 0; i < n && !s.dead; i++) {
      let guard = 0;
      while ((s.pending.length || s.clock.yearDue || $('#modal').open) && guard++ < 40) {
        if ($('#modal').open) { closeModal(); continue; }
        if (s.pending.length) { const q = s.pending[0]; try { resolvePending(); } catch (e) {} if ($('#modal').open) closeModal(); if (s.pending[0] === q) s.pending.shift(); continue; }
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
      }
      if (!s.dead) advanceMonth();
    }
    __close();
  };
  window.__langs = () => { const x = path16(); for (const k of Object.keys(lang16)) x.languages[k] = 6; };
  window.__adult = () => { s.age = Math.max(s.age, 24); s.skill = 80; s.cash = Math.max(s.cash, 5e7); __langs(); };
  window.__nan = () => { const bad = []; const walk = (o, p, d) => { if (d > 6 || !o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk({ cash: s.cash, mood: s.mood, health: s.health, clock: s.clock, path: s.path16 }, 's', 0); return bad; };
  window.__vac = (id, cc = s.country) => ({ id: 'v295-' + id + '-' + cc, profession: id, title: profession16(id)?.title || id, country: cc, city: cities[cc][0], area: 'center', format: 'near', language: country16[cc][0], allowedCountries: [cc], salary: 1, expires: s.clock.ticks + 6 });
  window.__why = (id, cc = s.country) => jobEligibility16(__vac(id, cc)).why;
  window.__free = () => { for (const t of s.clock.tasks) if (!['completed', 'cancelled'].includes(t.state) && t.hours > 0 && !/^path/.test(t.kind)) t.state = 'cancelled'; s.job = null; };
  window.__city = c => { delete s.housing.listing41; delete s.housing.display59; Object.assign(s.housing, { city: c, mode: 'rent', occupant: null, propertyId: null, active: true }); };
  window.__modal = () => ($('#modal').textContent || '').replace(/\s+/g, ' ');
  window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test(b.textContent.replace(/\s+/g, ' ').trim())); if (!b) return false; b.click(); return true; };
}

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 0. Подключение и данные ----------
    {
      const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('prof295-data.js'), j = order.indexOf('prof295.js'), boot = order.indexOf('bootstrap61.js');
      check(d >= 0 && j === d + 1 && require('./order_check').tail(order, j, boot) /* 275.75: общая проверка порядка */ /* 275.60: за ними — только точечные 2756x+ */ && order.indexOf('inflation294.js') < d && order.indexOf('prof290.js') < d, 'index.html: prof295-data.js и prof295.js последними перед bootstrap61.js (после inflation294.js и prof290.js)', order.slice(Math.max(0, d - 3), j + 2));
      check(/prof295-data\.js\?v=(295|34[6-9]|3[5-9]\d|[45]\d\d(\.\d+)?)"/ /* 441: и 4xx; 597: и 585.6 */.test(INDEX) && /prof295\.js\?v=(295|275\.63)"/.test(INDEX), 'index.html: ?v=295'); /* 275.63: prof295.js поправлен точечно */
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(['prof295-data.js', 'prof295.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), 'offline-assets.json: оба файла, одна строка, по алфавиту');
      check(/'life-offline-(29[5-9]|[3-9]\d\d)[.\da-z]*'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), 'офлайн: кэш 295 или новее');
      let built = '';
      try { built = execSync('python3 ' + JSON.stringify(path.join(ROOT, 'tools/prof295_build.py')) + ' --check', { encoding: 'utf8' }); } catch (e) { built = String(e.stdout || e.message); }
      check(/^совпадает/m.test(built), 'prof295-data.js собран из docs/prof295/rules.json (prof295_build.py --check)', built.trim());
      for (const f of ['prof295.js', 'prof295-data.js']) check(!/\(\?<[=!]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f + ': без lookbehind (Safari до 16.4)');
    }

    const o = await openGame(browser, { no295: BASE });
    const B = await openGame(browser, { no295: true });
    // ---------- 1. Те же программы и профессии; словарь путей ----------
    {
      const info = pg => pg.evaluate(() => { const was = window.__inf294Off; window.__inf294Off = true; try { return { p: programs16.map(p => JSON.stringify(p)), f: professions16.map(p => JSON.stringify(p)) }; } finally { window.__inf294Off = was; } });
      const now = await info(o.pg), was = await info(B.pg);
      check(hash(now.p) === hash(was.p) && now.p.length === was.p.length, 'programs16 тот же, что без 295 (' + was.p.length + ' программ): новых id программ нет', [now.p.length, was.p.length]);
      check(hash(now.f) === hash(was.f), 'professions16 тот же, что без 295');
      await born(o.pg, 'ru');
      const dict = await o.pg.evaluate(() => {
        if (typeof entry295 !== 'function') return null;
        const miss = [], noSchool = [], soft = [];
        for (const p of professions16.filter(p => p.required)) for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) {
          const E = entry295(p.id, cc);
          if (!E) { if (!soft.includes(p.id)) soft.push(p.id); continue; }
          if (E.dip === null || E.any) continue;
          if (!needSpecs295(p, E).length && !(E.course && courseSpec295(p))) miss.push(p.id + '/' + cc);
          if (!E.course && !trainingPrograms68(p.id, cc).some(q => progOpens295(prog16(q.id), p.id, E))) noSchool.push(p.id + '/' + cc);
        }
        const entries = {}; for (const p of professions16.filter(p => p.required)) { const e = entry295(p.id, 'ru'); entries[p.id] = e ? (e.dip || 'street') + (e.course ? '+курс' : '') + (e.lic ? '+допуск' : '') : 'прежнее'; }
        return { miss, noSchool, soft, entries };
      });
      check(dict && !dict.miss.length, 'у каждой профессии с обязательным дипломом в каждой стране есть специальность или курс', dict && dict.miss.slice(0, 8));
      check(dict && !dict.noSchool.length, '«Где учиться» в каждой стране находит программу нужной специальности', dict && dict.noSchool.slice(0, 8));
      check(dict && JSON.stringify(dict.soft.filter(id => !NEW346.has(id) /* 368: директор — путь «опыт», прежние ворота */).sort()) === JSON.stringify(['lecturer', 'literarytranslator', 'museumeducator', 'researchassistant', 'researcher']), 'по прежним правилам (мягкие ворота 290 и литературный переводчик): только они', dict && dict.soft);
      if (dict) note('Россия: ' + Object.entries(dict.entries).map(([k, v]) => k + ' ' + v).join(', '));
    }

    // ---------- 2. Ворота: старые дипломы и новые ----------
    if (!BASE) {
      const G = require('./prof290_gates.js');
      const snap = await G.snapshot(o.pg, true, true);
      const before = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/prof290/gates-before.json'), 'utf8'));
      const oldHeroes = { ...snap, heroes: Object.fromEntries(Object.entries(snap.heroes).filter(([k]) => !/^(v295|course):/.test(k))) };
      const homeLic = await o.pg.evaluate(() => !!prof295Data.homeDiplomaLicense295);
      // при homeDiplomaLicense295 старый диплом колледжа своей страны даёт медсестре допуск сам (колледж — путь в ru us jp de)
      const d = G.diff(before, oldHeroes), loosen = new Set(['mechanic16', 'cook16', 'baker', 'civil', ...(homeLic ? ['nurse'] : [])]);
      const closed = Object.entries(d).filter(([, v]) => v.closed.length).map(([k, v]) => k + ': ' + v.closed.slice(0, 4).join(' '));
      const other = Object.entries(d).flatMap(([k, v]) => v.opened.filter(x => !loosen.has(x.split('/')[0]) && !NEW346.has(x.split('/')[0]) && !require('./lib/countries').isNew(x.split('/')[1]) /* 360: kz нет в снимке gates-before (страна с 358/360); 365: любые новые страны */).map(x => k + ':' + x));
      check(!closed.length, 'старые дипломы и без диплома: по сравнению с docs/prof290/gates-before.json ни одна профессия не закрылась ни в одной стране', closed.slice(0, 4));
      check(!other.length, 'открылись только смягчения 295: автомеханик, повар, пекарь с улицы (где так по стране), госслужба — бакалавр любого направления' + (homeLic ? ', медсестра колледжа своей страны (ru us jp de)' : ''), other.slice(0, 6));
      if (homeLic) check(other.length === 0 && Object.entries(d).some(([, v]) => v.opened.some(x => /^nurse\/(ru|us|jp|de)$/.test(x))) && Object.entries(d).every(([, v]) => v.opened.filter(x => /^nurse\//.test(x)).every(x => /^nurse\/(ru|us|jp|de)$/.test(x))), 'медсестра со старым дипломом колледжа — только в России, США, Японии, Германии');
      // диплом 295 без специальности (общая программа без выбора) = общий диплом направления: ничего не закрылось
      const gen = Object.entries(snap.heroes).filter(([k]) => k.startsWith('v295gen:'));
      const genDiff = G.diff({ ...before, heroes: Object.fromEntries(gen.map(([k]) => [k, before.heroes[k.slice(8)]]).filter(([, h]) => h)) }, { ...snap, heroes: Object.fromEntries(gen) });
      const genClosed = Object.entries(genDiff).filter(([, v]) => v.closed.length).map(([k, v]) => k + ': ' + v.closed.slice(0, 4).join(' '));
      check(gen.length >= 40 && !genClosed.length, 'диплом 295 без специальности (общая программа без выбора) открывает всё, что общий диплом направления до 295 (' + gen.length + ' героев)', genClosed.slice(0, 4));
      const ALLN = require('./lib/countries').ALL.length; /* 360: готовых стран 26 (с kz) */
      const open = (hero, id) => { const h = snap.heroes[hero]; return h ? (h.all.includes(id) ? ALLN : (h.some[id] || []).length) : -1; };
      const someOf = (hero, id) => (snap.heroes[hero]?.some[id] || []).slice().sort().join(',');
      check(open('trade|vocational', 'welder') === ALLN && open('trade|vocational', 'electrician16') === ALLN && open('trade|vocational', 'technician') === ALLN, 'старый диплом колледжа «Ремёсла» — сварщик, электромонтажник, техник везде (как было)');
      check(open('v295:welding|vocational', 'welder') === ALLN && open('v295:welding|vocational', 'electrician16') === 0 && open('v295:welding|vocational', 'technician') === 0 && someOf('v295:welding|vocational', 'tailor') === 'ph' /* 399: на Филиппинах портной — с улицы (учеником в ателье, 397) */, 'новый диплом «Сварочное производство» — сварщик, но не электромонтажник, техник, портной',
        [open('v295:welding|vocational', 'welder'), open('v295:welding|vocational', 'electrician16'), open('v295:welding|vocational', 'technician')]);
      check(open('v295:genmed|bachelor', 'doctor') === ALLN && open('v295:genmed|bachelor', 'nurse') === 0, 'новый диплом «Лечебное дело» — врач (без допуска в стенде), не медсестра');
      check(someOf('v295:nursing|vocational', 'nurse') === 'ar,de,jp,ke,kz,mn,ng,ru,us' /* 360: и Казахстан — колледж + сертификат; 372: и Кения (KRCHN — диплом колледжа); 376: и Аргентина (enfermero profesional — техникум); 582: и Нигерия (школа медсестёр 3 года, экзамен NMCN); 599: и Монголия (медицинский колледж, 573) */, 'колледж «Сестринское дело» — медсестра только в России, США, Японии, Германии, Казахстане, Кении', someOf('v295:nursing|vocational', 'nurse'));
      const lib = await o.pg.evaluate(() => ['us', 'uk', 'ca', 'au', 'ph' /* 399: на Филиппинах — бакалавриат и экзамен PRC */, 'pe' /* 579: в Перу — бакалавриат */, 'ng' /* 582: в Нигерии — бакалавриат (BLIS) */, 'ru'].map(cc => cc + ':' + entry295('librarian', cc).dip + ':' + ['bachelor', 'master'].map(l => reachable295('librarian', cc, l) ? 1 : 0).join('')));
      const libOk = lib.every(t => { const [cc, dip, r] = t.split(':'); return cc === 'ru' ? dip === 'vocational' : dip === 'master' ? r[1] === '1' : dip === 'bachelor' ? r[0] === '1' && r[1] === '0' : r === '00'; });
      check(libOk && open('media|vocational', 'librarian') === ALLN && open('v295:library|vocational', 'librarian') === ALLN - lib.filter(t => t.split(':')[1] !== 'vocational').length, 'библиотекарь в США, Британии, Канаде, Австралии: ступень выше колледжа — только если в стране есть такая программа «Библиотечное дело» (иначе ступенью ниже); старый диплом — везде', [lib, open('v295:library|vocational', 'librarian')]);
      /* 295, решение владелицы 03.12: магистратура библиотечного дела и архивоведения в us uk ca au есть (match.json byUni) —
         требование ступени там настоящее: магистратура; бакалавриат и колледж «Библиотечное дело» там его не открывают */
      const lib4 = await o.pg.evaluate(() => {
        const out = {};
        for (const cc of ['us', 'uk', 'ca', 'au']) {
          const cities = {}, ids = new Set();
          for (const pid of ['librarian', 'archivist']) for (const q of trainingPrograms68(pid, cc)) if (q.level === 'master' && progOpens295(prog16(q.id), pid, { dip: 'master' })) { (cities[pid] ??= new Set()).add(universities16.find(u => u.id === q.university)?.city || q.university); ids.add(q.university); }
          const bach = programs16.filter(q => q.country === cc && q.level === 'bachelor' && generic295(q) && specChoices295(q).includes('library')).length;
          out[cc] = { lib: entry295('librarian', cc).dip, arc: entry295('archivist', cc).dip, libCities: [...(cities.librarian || [])].length, arcCities: [...(cities.archivist || [])].length, unis: ids.size, bach, ru: entry295('librarian', 'ru').dip };
        }
        return out;
      });
      note('магистратура «Библиотечное дело» / «Архивоведение»: ' + Object.entries(lib4).map(([cc, v]) => cc + ' — заведений ' + v.unis + ', городов ' + v.libCities + ' / ' + v.arcCities + ', бакалавриатов с выбором ' + v.bach).join('; '));
      check(Object.values(lib4).every(v => v.lib === 'master' && v.arc === 'master' && v.libCities >= 2 && v.arcCities >= 2 && v.ru === 'vocational'), 'библиотекарь и архивист в США, Британии, Канаде, Австралии — магистратура, «Где учиться» находит её в 2+ городах страны; в России — колледж', lib4);
      check(['us', 'uk', 'ca', 'au'].every(cc => (snap.heroes['v295:library|master']?.all.includes('librarian') || (snap.heroes['v295:library|master']?.some.librarian || []).includes(cc)) && !(snap.heroes['v295:library|bachelor']?.some.librarian || []).includes(cc) && !snap.heroes['v295:library|bachelor']?.all.includes('librarian'))
        && ['us', 'uk', 'ca', 'au'].every(cc => (snap.heroes['v295:archives|master']?.all.includes('archivist') || (snap.heroes['v295:archives|master']?.some.archivist || []).includes(cc)) && !(snap.heroes['v295:archives|vocational']?.some.archivist || []).includes(cc)),
        'новый диплом: магистратура «Библиотечное дело» / «Архивоведение» — библиотекарь / архивист и в us uk ca au, бакалавриат и колледж там — нет', [snap.heroes['v295:library|bachelor']?.some.librarian, snap.heroes['v295:archives|vocational']?.some.archivist]);
      check(open('course:welder', 'welder') === ALLN && open('course:tailor', 'tailor') === ALLN - 1 && open('course:hair', 'hair') === 27 /* 360: и kz; 372: и ke; 376: и ar; 387: и ae; 399: и ph; 579: и pe; 582: и ng; 597: и nz; 599: и mn */ && open('none', 'welder') === 0, 'курс: сварщик везде, портной кроме Германии, парикмахер — где курс (20 стран); без курса — нет',
        [open('course:welder', 'welder'), open('course:tailor', 'tailor'), open('course:hair', 'hair')]);
      check(open('computing|bachelor', 'civil') === 26 /* 372: и ke (kz — с экзаменом); 376: и ar; 387: и ae; 579: и pe; 582: и ng; 597: и nz; 599: и mn (экзамен на госслужбу — допуском 295, 573) */ && open('none', 'civil') === 0, 'госслужба: бакалавр любого направления — в 20 странах сразу, в 7 — ещё экзамен', open('computing|bachelor', 'civil'));
      const vk = Object.keys(snap.heroes).filter(k => k.startsWith('v295:')).length;
      note('стенд: героев со старым дипломом ' + Object.keys(oldHeroes.heroes).length + ', с новым ' + vk + ', с курсом ' + Object.keys(snap.heroes).filter(k => k.startsWith('course:')).length + '; открылось у старых: ' + Object.values(d).reduce((n, v) => n + v.opened.length, 0));
    }

    // ---------- 3. Путь целиком: карточка → заявка → диплом → допуск ----------
    {
      await born(o.pg, 'ru', 2951);
      const r = await o.pg.evaluate(() => {
        const out = {}; __adult(); s.age = 19; __free();
        const x = path16(), city = residenceCity();
        // общая программа ремёсел колледжа со специальностями
        const p = programs16.find(q => q.country === 'ru' && q.field === 'trade' && q.level === 'vocational' && typeof specChoices295 === 'function' && specChoices295(q).includes('welding') && specChoices295(q).length > 1) ||
          programs16.find(q => q.country === 'ru' && q.field === 'trade' && q.level === 'vocational' && !q.occupation68);
        out.prog = p && p.id; out.choices = typeof specChoices295 === 'function' ? specChoices295(p) : [];
        programDetails16(p.id);
        out.optWeld = /Специальность · Сварочное производство/.test(__modal());
        out.rowSpec = /Специальность/.test(__modal());
        out.clicked = __click(/^Специальность · Сварочное производство/);
        out.draft = typeof draft295 !== 'undefined' ? draft295[p.id] : null;
        __close();
        // переезд в город программы и заявка
        __city(p.city);
        apply16(p.id);
        const a = x.applications.find(q => q.program === p.id);
        out.app = a && { v: a.v295, spec: a.spec295, status: a.status };
        if (a) { a.status = 'accepted'; a.accepted = s.clock.ticks; }
        const t = s.clock.tasks.find(t => t.kind === 'pathAdmission' && t.application === (a && a.id)); if (t) t.state = 'cancelled';
        if (a) a.status = 'accepted';
        out.name = programName26(p);
        studyStart16(a.id, 'self');
        out.study = !!x.study;
        if (x.study) x.study.progress = p.months - 0.5;
        for (let i = 0; i < 3 && x.study; i++) __month(1);
        const d = x.diplomas.find(q => q.program46 === p.id);
        out.dip = d && { v: d.v295, spec: d.spec295, title: d.title };
        out.whyWelder = __why('welder'); out.whyElec = __why('electrician16'); out.whyTech = __why('technician');
        out.log = s.log.slice(0, 12).map(e => e.title + ' · ' + e.text).filter(t => /Диплом получен/.test(t)).slice(0, 1);
        return out;
      });
      if (!BASE) {
        check(r.choices.includes('welding') && r.choices.length > 1, 'общая программа ремёсел колледжа: выбор специальности (' + r.choices.join(', ') + ')', r);
        check(r.optWeld && r.rowSpec && r.clicked && r.draft === 'welding', 'карточка программы: «Специальность · Сварочное производство» и строка «Специальность»; выбор запоминается в черновике', r);
      }
      check(r.app && r.app.v === 1 && r.app.spec === 'welding', 'заявка: v295 и специальность «Сварочное производство» при прежнем id программы', r.app);
      check(r.study && r.dip && r.dip.v === 1 && r.dip.spec === 'welding' && /Сварочное производство/.test(r.dip.title), 'учёба → диплом 295 «… · Сварочное производство»', r.dip);
      check(r.whyWelder.length === 1 && r.whyWelder[0] === 'После диплома — аттестация сварщика', 'со своим дипломом сварщик — только допуск: «После диплома — аттестация сварщика»', r.whyWelder);
      check(r.whyElec.some(w => /Электромонтаж/.test(w)) && r.whyTech.some(w => /Обязателен диплом/.test(w)), 'электромонтажник и техник — нужен диплом своей специальности', [r.whyElec, r.whyTech]);
      // окно допуска: числа = списание
      const L = await o.pg.evaluate(() => {
        const out = {}; const q = licenseQuote2756('welder', 'ru'); if (!q) return null;
        out.q = { fee: q.fee, months: q.months, hours: q.hours, chance: q.chance, how: q.how };
        licenseMenu2756('welder', 'ru');
        out.modal = __modal(); __close();
        const cash = s.cash, n = s.clock.tasks.length;
        Math.random = () => 0.5;
        license16('welder', 'ru');
        const t = s.clock.tasks.slice(n).find(t => t.kind === 'pathLicense');
        out.paid = cash - s.cash; out.t = t && { months: t.duration, hours: t.hours, roll: t.roll, roll295: t.roll295, ch: t.chance295 };
        // бросок: прежнее «< 0,8» = «roll295 < шанс»
        out.map = [0.1, 0.5, 0.84, 0.86, 0.99].map(r => (r * .8 / q.chance < .8) === (r < q.chance));
        if (t) { t.progress = t.duration; }
        __month(2);
        out.has = path16().licenses.includes('welder:ru');
        out.why = __why('welder');
        return out;
      });
      check(L && L.q.how === 'аттестация сварщика' && Math.abs(L.paid - L.q.fee) < 0.01 && L.t && L.t.months === L.q.months && L.t.hours === L.q.hours && L.t.ch === L.q.chance, 'допуск сварщика: окно и списание — одни числа (цена, срок, часы, шанс)', L && [L.q, L.paid, L.t]);
      check(L && /аттестация сварщика/.test(L.modal) && /Подать документы на допуск/.test(L.modal), 'окно «Профессиональный допуск»: как получить и кнопка', L && L.modal.slice(0, 300));
      check(L && L.map.every(Boolean), 'бросок экзамена: прежнее «roll < 0,8» значит «прошёл с шансом страны» (откат завершит так же)');
      check(L && L.has && !L.why.length, 'аттестация сдана: сварщик открыт', L && [L.has, L.why]);
    }

    // ---------- 4. Курс ----------
    {
      await born(o.pg, 'nl', 2952);
      const r = await o.pg.evaluate(() => {
        const out = {}; __adult(); __free();
        out.why0 = __why('welder');
        trainingMenu68('welder', 'nl'); out.train = __modal(); __close();
        const tl = trainingPrograms68('nurse', 'ru'); out.trainDup = tl.length - new Set(tl.map(q => q.university)).size; out.trainLv = tl.length ? tl[0].level : null;
        const q = typeof courseQuote295 === 'function' ? courseQuote295('welder', 'nl') : null;
        if (!q) return out;
        out.q = { fee: q.fee, months: q.months, hours: q.hours, name: q.name };
        courseMenu295('welder', 'nl');
        out.modal = __modal();
        const cash = s.cash, n = s.clock.tasks.length;
        out.clicked = __click(/^Записаться на курс/);
        __close();
        const t = s.clock.tasks.slice(n).find(t => t.kind === 'pathCourse295');
        out.paid = cash - s.cash; out.t = t && { months: t.duration, hours: t.hours, p: t.profession };
        // курс идёт в любом городе: переезд в другой город его не останавливает
        const other = cities.nl.find(c => c !== residenceCity()); if (other) __city(other);
        for (let i = 0; i < q.months + 3 && !(path16().courses295 || []).includes('welder'); i++) __month(1);
        out.done = (path16().courses295 || []).includes('welder');
        out.log = s.log.slice(0, 30).filter(e => e.title === 'Курс пройден').map(e => e.text);
        out.why1 = __why('welder');
        out.nan = __nan();
        return out;
      });
      /* 275.63: одинаковое название — «Нужен курс или диплом колледжа «…»» */ check(r.why0 && ['Нужен курс «Сварочное производство» или диплом колледжа «Сварочное производство»', 'Нужен курс или диплом колледжа «Сварочное производство»'].includes(r.why0[0]), 'без диплома: «Нужен курс «Сварочное производство» или диплом колледжа «Сварочное производство»»', r.why0);
      check(/Курс · Сварочное производство/.test(r.train || '') && r.trainDup === 0 && r.trainLv === 'vocational', '«Где учиться»: курс первой строкой, одна программа на заведение, медсестра в России — колледж', [r.train && r.train.slice(0, 200), r.trainDup, r.trainLv]);
      check(r.q && /Сварочное производство/.test(r.modal) && r.clicked && Math.abs(r.paid - r.q.fee) < 0.01 && r.t && r.t.months === r.q.months && r.t.hours === r.q.hours, 'окно курса: числа = списание, дело в расписании', r);
      check(r.done && r.log.length === 1 && /Сварщик/.test(r.log[0]), 'курс пройден в другом городе: «Курс пройден», профессия открыта', [r.done, r.log]);
      check(r.why1 && r.why1.length === 1 && r.why1[0] === 'После курса — аттестация сварщика', 'после курса сварщику — «После курса — аттестация сварщика»', r.why1);
      check(r.nan && !r.nan.length, 'без NaN', r.nan);
    }

    // ---------- 5. Допуск по стране; старые дипломы ----------
    {
      await born(o.pg, 'jp', 2953);
      const r = await o.pg.evaluate(() => {
        const out = {}; __adult(); __free();
        const x = path16();
        x.diplomas = [{ id: 'd-law', field: 'law', level: 'master', v295: 1, spec295: 'law', country: 'jp', title: 'Магистратура · Юриспруденция', university: 'Проверка', year: s.year, grade: 80, quality: 80, employment: 80 }];
        x.licenses = [];
        const D = typeof prof295Data !== 'undefined' ? prof295Data : {}, H = D.homeDiplomaLicense295;
        // homeDiplomaLicense295 = true: диплом своей страны даёт допуск сам (275.6)
        D.homeDiplomaLicense295 = true;
        out.whyLawOn = __why('lawyer'); out.licOn = x.licenses.slice();
        const qa = licenseQuote2756('lawyer', 'jp'); out.qOn = qa && { has: qa.has, own: !!qa.own };
        licenseMenu2756('lawyer', 'jp'); out.menuOn = __modal(); __close();
        out.whyElecOn = (x.diplomas = [{ id: 'd-w0', field: 'trade', level: 'vocational', v295: 1, spec295: 'welding', country: 'jp', title: 'Проф. · Сварочное производство', university: 'Проверка', year: s.year }], x.licenses = [], __why('electrician16'));
        out.licElecOn = x.licenses.slice();
        out.whyWeldOn = __why('welder');
        // = false: после диплома — экзамен по стране, причина называет его
        x.diplomas = [{ id: 'd-law', field: 'law', level: 'master', v295: 1, spec295: 'law', country: 'jp', title: 'Магистратура · Юриспруденция', university: 'Проверка', year: s.year, grade: 80, quality: 80, employment: 80 }];
        x.licenses = []; D.homeDiplomaLicense295 = false;
        const q = licenseQuote2756('lawyer', 'jp'); out.jp = q && { ch: q.chance, retry: q.retry, how: q.how, has: q.has };
        const m = licenseQuote2756('lawyer', 'mx'); out.mx = m && { ch: m.chance, months: m.months };
        out.whyLaw = __why('lawyer'); out.licOff = x.licenses.slice();
        { const v = __vac('lawyer', 'jp'), n = jobNeed273(out.whyLaw[0], v, profession16('lawyer')); out.needOff = n && { text: n.text, fix: n.fix && n.fix.label }; }
        // диплом другой страны — прежняя строка 275.6 при любом значении
        x.diplomas[0].country = 'us'; out.whyForeign = __why('lawyer');
        D.homeDiplomaLicense295 = true; out.whyForeignOn = __why('lawyer');
        x.diplomas[0].country = 'jp'; x.licenses = [];
        // Мексика: регистрация без экзамена, текст без «Отказывают редко»
        x.diplomas = [{ id: 'd-mx', field: 'law', level: 'master', v295: 1, spec295: 'law', country: 'us', title: 'Магистратура · Юриспруденция', university: 'Проверка', year: s.year }];
        licenseMenu2756('lawyer', 'mx'); out.mxText = __modal(); __close();
        out.mxDoc = typeof licData295 === 'function' ? licData295('doctor', 'mx').how : '';
        D.homeDiplomaLicense295 = H;
        x.diplomas = [{ id: 'd-law', field: 'law', level: 'master', v295: 1, spec295: 'law', country: 'jp', title: 'Магистратура · Юриспруденция', university: 'Проверка', year: s.year, grade: 80, quality: 80, employment: 80 }];
        x.licenses = [];
        // старый диплом той же ступени: допуск сам (275.6), экзамена нет
        x.diplomas = [{ id: 'd-old', field: 'law', level: 'master', country: 'jp', title: 'Магистратура · Право', university: 'Проверка', year: s.year, grade: 80, quality: 80, employment: 80 }];
        x.licenses = [];
        out.oldWhy = __why('lawyer');
        out.oldQ = licenseQuote2756('lawyer', 'jp'); out.oldQ = out.oldQ && { v295: !!out.oldQ.v295, ch: out.oldQ.chance };
        // старый общий диплом ремёсел: сварщик без аттестации, учитель — без нового допуска
        x.diplomas = [{ id: 'd-tr', field: 'trade', level: 'vocational', country: 'jp', title: 'Проф. · Ремёсла', university: 'Проверка', year: s.year }, { id: 'd-ed', field: 'education', level: 'bachelor', country: 'jp', title: 'Бак. · Педагогика', university: 'Проверка', year: s.year }];
        x.licenses = [];
        out.oldWeld = __why('welder'); out.oldTeach = __why('teacher'); out.oldMech = __why('mechanic16');
        // новый диплом без нужной специальности — понятная причина и кнопка «Где учиться»
        x.diplomas = [{ id: 'd-w', field: 'trade', level: 'vocational', v295: 1, spec295: 'welding', country: 'jp', title: 'Проф. · Сварочное производство', university: 'Проверка', year: s.year }];
        const v = __vac('electrician16', 'jp'); jobDetails16 && (window.__vacTmp = v);
        const w = __why('electrician16', 'jp')[0]; const n = jobNeed273(w, v, profession16('electrician16'));
        out.need = n && { text: n.text, fix: n.fix && n.fix.label };
        return out;
      });
      check(r.jp && r.jp.ch === 0.4 && r.jp.retry === 12 && r.mx && r.mx.ch === 1, 'адвокат: в Японии экзамен сдают около 40%, попытка раз в год; в Мексике — регистрация без экзамена', [r.jp, r.mx]);
      check(r.whyLawOn && !r.whyLawOn.length && r.licOn.includes('lawyer:jp') && r.qOn && r.qOn.has && r.qOn.own && /допуск он даёт сам/.test(r.menuOn), 'homeDiplomaLicense295 = true: новый диплом своей страны даёт допуск сам, как в 275.6 (окно: «допуск он даёт сам»)', [r.whyLawOn, r.licOn, r.qOn, (r.menuOn || '').slice(0, 160)]);
      check(r.whyElecOn && r.whyElecOn.some(w => /Электромонтаж/.test(w)) && !r.licElecOn.includes('electrician16:jp') && r.whyWeldOn.length === 1 && r.whyWeldOn[0] === 'После диплома — аттестация сварщика', '= true: диплом не той специальности допуска не даёт; новый допуск (сварщик) — экзамен и при true', [r.whyElecOn, r.licElecOn, r.whyWeldOn]);
      check(r.whyLaw && r.whyLaw.length === 1 && r.whyLaw[0] === 'После диплома — экзамен на статус адвоката' && !r.licOff.length && r.jp && !r.jp.has, 'homeDiplomaLicense295 = false: после своего диплома — «После диплома — экзамен на статус адвоката», сам допуск не даётся', [r.whyLaw, r.licOff]);
      check(r.needOff && r.needOff.fix === 'Подать на допуск', '= false: в вакансии кнопка «Подать на допуск»', r.needOff);
      check(r.whyForeign && r.whyForeign[0] === 'Нужен профессиональный допуск в стране вакансии' && r.whyForeignOn[0] === 'Нужен профессиональный допуск в стране вакансии', 'диплом другой страны — прежняя строка 275.6 при любом значении', [r.whyForeign, r.whyForeignOn]);
      check(r.mxText && /регистрация диплома без экзамена/.test(r.mxText) && !/Отказывают редко/.test(r.mxText) && /язык — испанский/.test(r.mxText) && !/шанс 100/.test(r.mxText) && !/обязательной службы/.test(r.mxDoc), 'Мексика: регистрация без экзамена — без «Отказывают редко» и шанса, язык — отдельно; врач — без «года службы» при сроке 2 мес.', [(r.mxText || '').slice(0, 400), r.mxDoc]);
      check(r.oldWhy && !r.oldWhy.length && r.oldQ && !r.oldQ.v295, 'старый диплом: допуск в стране диплома сам, как в 275.6', [r.oldWhy, r.oldQ]);
      check(r.oldWeld && !r.oldWeld.length && !r.oldTeach.length && !r.oldMech.length, 'старый общий диплом: сварщик без аттестации, учитель, автомеханик — как было', [r.oldWeld, r.oldTeach, r.oldMech]);
      check(r.need && /Электромонтаж/.test(r.need.text) && r.need.fix === 'Где учиться', 'новый диплом не той специальности: «Обязателен диплом: … · Электромонтаж», кнопка «Где учиться»', r.need);
    }

    // ---------- 5b. 295 сверка экзаменов (03.12): врач в Нидерландах — регистрация, госслужба Китая — шанс ≤ 0,05, адвокат в Британии — цена выше прежней ----------
    if (!BASE) {
      await born(o.pg, 'nl', 29531);
      const r = await o.pg.evaluate(() => {
        const out = {}; __adult(); __free();
        const x = path16(), L = licData295, C = prof295Data.license.countries;
        out.nlDoc = L('doctor', 'nl'); out.nlNurse = L('nurse', 'nl'); out.ukDoc = L('doctor', 'uk'); out.auDoc = L('doctor', 'au'); out.zaDoc = L('doctor', 'za'); out.ukNurse = L('nurse', 'uk');
        out.cn = L('civil', 'cn'); out.kr = L('civil', 'kr'); out.inn = L('civil', 'in'); out.fr = L('civil', 'fr');
        out.ukLaw = L('lawyer', 'uk'); out.def = prof295Data.license.profs.lawyer; out.usDoc = L('doctor', 'us'); out.jpDoc = L('doctor', 'jp');
        out.frDoc = L('doctor', 'fr'); out.esDoc = L('doctor', 'es'); out.brLaw = L('lawyer', 'br'); out.idLaw = L('lawyer', 'id');
        // не подтверждено (Н): значения прежние
        out.keep = { cnDoc: L('doctor', 'cn').chance, trCivil: L('civil', 'tr').chance, noDoc: L('doctor', 'no'), welderKr: L('welder', 'kr'), cnLaw: L('lawyer', 'cn').chance, auNurse: C.nurse && C.nurse.au || null, auLaw: C.lawyer && C.lawyer.au || null, nlLaw: C.lawyer && C.lawyer.nl || null };
        // в каждой изменённой записи — уверенность и источник
        out.noSrc = []; const touched = new Set();
        for (const [pid, by] of Object.entries(C)) for (const [cc, row] of Object.entries(by)) if (row.src) { touched.add(pid + ':' + cc); if (!/^[ВСН]$/.test(row.conf)) out.noSrc.push(pid + ':' + cc); }
        out.touched = touched.size;
        // окно допуска врача в Нидерландах: регистрация, шанса нет, цена = списание
        x.diplomas = [{ id: 'd-doc', field: 'medicine', level: 'master', v295: 1, spec295: 'genmed', country: 'nl', title: 'Магистратура · Лечебное дело', university: 'Проверка', year: s.year, grade: 80, quality: 80, employment: 80 }];
        x.licenses = []; x.retry = {};
        const q = licQuote295('doctor', 'nl'); out.q = q && { how: q.how, chance: q.chance, fee: q.fee, months: q.months, ready: q.ready, cost: c().cost };
        licenseMenu2756('doctor', 'nl'); out.menu = __modal(); __close();
        return out;
      });
      const n = r.nlDoc || {};
      check(n.how === 'регистрация в реестре BIG' && n.chance === 1 && n.fee <= 0.01 && n.conf === 'С' && r.nlNurse && r.nlNurse.how === 'регистрация в реестре BIG' && r.nlNurse.chance === 1 && r.ukDoc.chance === 1 && /GMC/.test(r.ukDoc.how) && r.auDoc.chance === 1 && /AHPRA/.test(r.auDoc.how) && r.zaDoc.chance === 1 && /HPCSA/.test(r.zaDoc.how) && /NMC/.test(r.ukNurse.how),
        '295 сверка: врач в Нидерландах, Великобритании, Австралии, ЮАР и медсестра в Нидерландах, Великобритании — регистрация в реестре, не экзамен, шанс 1, дёшево', [r.nlDoc, r.ukDoc, r.auDoc, r.zaDoc, r.nlNurse, r.ukNurse]);
      check(r.q && /BIG/.test(r.q.how) && r.q.chance === 1 && Math.abs(r.q.fee - r.q.cost * 0.005) < 0.01 && /регистрация в реестре BIG/.test(r.menu) && /отказа не будет/.test(r.menu) && !/С первого раза/.test(r.menu) && !/Отказывают редко/.test(r.menu) && !/новая попытка/i.test(r.menu) && !/экзамен/i.test(r.menu.replace(/язык — [^.]*/, '')),
        '295 сверка: окно допуска врача в Нидерландах — «регистрация в реестре BIG», «Если документы в порядке, отказа не будет.», без «С первого раза» и пересдачи', [r.q, (r.menu || '').slice(0, 420)]);
      check(r.cn.chance <= 0.05 && r.cn.months === 12 && r.kr.chance <= 0.05 && r.kr.months === 12 && r.inn.chance <= 0.05 && r.inn.months === 12 && r.fr.fee <= 0.0005 && r.cn.conf === 'В' && r.fr.conf === 'В',
        '295 сверка: госслужба в Китае, Корее, Индии — шанс не выше 0,05 и подготовка год; во Франции запись почти бесплатна', [r.cn, r.kr, r.inn, r.fr]);
      check(r.ukLaw.fee > r.def.fee * 5 && r.ukLaw.fee >= 0.24 && r.ukLaw.chance === 0.45 && r.ukLaw.months === 6 && r.usDoc.fee > 0.08 && r.jpDoc.fee > 0.04 && r.jpDoc.retry === 12 && r.brLaw.fee < r.def.fee && r.brLaw.retry === 4 && r.idLaw.chance === 0.9,
        '295 сверка: адвокат в Великобритании (SQE) — цена выше прежней в разы, шанс 0,45; врач в США и Японии дороже, адвокат в Бразилии (OAB) дешевле, пересдача 4 мес.', [r.ukLaw, r.def, r.usDoc, r.jpDoc, r.brLaw]);
      check(/EDN/.test(r.frDoc.how) && r.frDoc.retry === 12 && r.esDoc.chance === 0.6 && /MIR/.test(r.esDoc.how) && r.esDoc.retry === 12,
        '295 сверка: врач во Франции и Испании — рейтинговый экзамен и конкурс на место, раз в год', [r.frDoc, r.esDoc]);
      check(r.keep.cnDoc === 0.6 && r.keep.trCivil === 0.3 && r.keep.noDoc.chance === 0.85 && r.keep.welderKr.chance === 0.85 && r.keep.cnLaw === 0.6 && !r.keep.auNurse && !r.keep.auLaw && !r.keep.nlLaw,
        '295 сверка: пары с уверенностью Н не менялись (врач в Китае, госслужба в Турции, врач в Норвегии, сварщик в Корее, адвокат в Китае)', r.keep);
      check(!r.noSrc.length && r.touched >= 29, '295 сверка: в каждой изменённой записи — уверенность и источник (src), записей ≥ 29', [r.noSrc, r.touched]);
    }
    // ---------- 6. Заявка до 295 → общий диплом; откат сохранения 295 на файлы без 295 ----------
    if (!BASE) {
      const S = await openGame(browser, { no295: false, seed: 2954 });
      await born(S.pg, 'ru', 2954);
      const made = await S.pg.evaluate(() => {
        __adult(); s.age = 20; __free();
        const x = path16(), out = {};
        const p = programs16.find(q => q.country === 'ru' && q.field === 'trade' && q.level === 'vocational' && specChoices295(q).includes('welding'));
        __city(p.city);
        // заявка «до 295»: без v295
        x.applications.push({ id: 'app-old295', program: p.id, status: 'accepted', probability: .9, roll: 0, submitted: s.clock.ticks - 3, scholarship: null });
        studyStart16('app-old295', 'self'); if (x.study) x.study.progress = p.months - .5;
        __month(2);
        const d = x.diplomas.find(q => q.program46 === p.id); out.oldDip = d && { v: !!d.v295, title: d.title };
        out.oldWhy = [__why('welder'), __why('electrician16')];
        // сохранение 295: заявка и учёба со специальностью, диплом 295, курс и экзамен в расписании
        x.diplomas = [{ id: 'd-v', field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', program46: null, country: 'de', title: 'Бакалавриат · Лечебное дело', university: 'Проверка', year: s.year, grade: 80, quality: 80, employment: 80 }];
        const q2 = programs16.find(q => q.country === 'ru' && q.field === 'trade' && q.level === 'vocational' && specChoices295(q).includes('welding') && q.id !== p.id) || p;
        draft295[q2.id] = 'welding'; __city(q2.city);
        apply16(q2.id); const a = x.applications.find(q => q.program === q2.id && q.v295);
        if (a) { a.status = 'accepted'; for (const t of s.clock.tasks) if (t.kind === 'pathAdmission') t.state = 'cancelled'; studyStart16(a.id, 'self'); }
        startCourse295('welder', 'ru');
        license16('doctor', 'ru');
        out.state = { study: !!x.study && x.study.program, app: a && a.spec295, course: s.clock.tasks.some(t => t.kind === 'pathCourse295'), exam: s.clock.tasks.some(t => t.kind === 'pathLicense' && t.chance295) };
        s.pending = []; __close(); save(); if (typeof flushSave264 === 'function') flushSave264();
        return out;
      });
      check(made.oldDip && !made.oldDip.v && made.oldWhy[0].length === 0 && made.oldWhy[1].length === 0, 'заявка до 295 доучивается и даёт общий диплом: сварщик и электромонтажник открыты', made);
      check(made.state.study && made.state.app === 'welding' && made.state.course && made.state.exam, 'сохранение 295: учёба со специальностью, курс и экзамен в расписании', made.state);
      S.state.no295 = true; await reload(S);
      const back = await S.pg.evaluate(() => {
        const x = path16(), out = {};
        out.study = x.study && x.study.program && !!prog16(x.study.program);
        out.doctor = __why('doctor');
        __month(6);
        out.alive = !s.dead; out.nan = __nan();
        out.tasks = s.clock.tasks.filter(t => ['pathCourse295', 'pathLicense'].includes(t.kind)).map(t => t.kind + ':' + t.state);
        return out;
      });
      check(back.study && back.alive && !back.nan.length && !S.errors.length, 'откат на файлы без 295: учёба по прежнему id программы, полгода без ошибок и NaN', [back, S.errors.slice(0, 3)]);
      check(back.doctor && !back.doctor.some(w => /Обязателен диплом/.test(w)), 'откат: диплом 295 — общий диплом направления', back.doctor);
      S.state.no295 = false; await reload(S);
      const again = await S.pg.evaluate(() => ({ nan: __nan(), app: (path16().applications || []).filter(a => a.v295).length }));
      check(!again.nan.length && !S.errors.length, 'и снова на 295 — без ошибок', [again, S.errors.slice(0, 3)]);
      await S.ctx.close();
    }

    // ---------- 8. После проверки 295: «Где учиться», общая программа, закреплённая учёба, подписи «Назад», вакансия ----------
    if (!BASE) {
      await born(o.pg, 'nl', 2956);
      const r = await o.pg.evaluate(() => {
        const out = {}; __adult(); s.age = 19; __free();
        const x = path16(), esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // 1. одна программа в списках двух профессий с разными специальностями: выбор — по клику, а не по первому показу
        let hit = null;
        for (const cc of ['nl', 'rs', 'ru', 'de']) for (const [a, b] of [['nurse', 'careworker'], ['kindergarten', 'teacher'], ['welder', 'electrician16']]) {
          if (hit) break;
          const ea = entry295(a, cc), eb = entry295(b, cc); if (!ea || !eb || !ea.dip || !eb.dip) continue;
          const la = trainingPrograms68(a, cc), lb = trainingPrograms68(b, cc);
          for (const q of lb) { const z = la.find(w => w.id === q.id); if (z && z.spec295For && q.spec295For && z.spec295For !== q.spec295For) { hit = { cc, a, b, id: q.id, sa: z.spec295For, sb: q.spec295For }; break; } }
        }
        out.hit = hit;
        if (hit) {
          for (const k of Object.keys(draft295)) delete draft295[k];
          const uni = uni16(prog16(hit.id)).name.split(' · ')[0];
          trainingMenu68(hit.a, hit.cc); out.listA = __modal(); out.draftShown = draft295[hit.id] || null;
          out.clickA = __click(new RegExp(esc(uni))); out.draftA = draft295[hit.id]; out.cardA = __modal(); __close();
          trainingMenu68(hit.b, hit.cc); out.listB = __modal(); out.draftB0 = draft295[hit.id];
          out.clickB = __click(new RegExp(esc(uni))); out.draftB = draft295[hit.id]; out.cardB = __modal(); __close();
          s.country = hit.cc; s.citizenship = hit.cc; s.citizenships = [hit.cc]; __city(prog16(hit.id).city);
          apply16(hit.id); const ap = x.applications.find(q => q.program === hit.id); out.appSpec = ap && ap.spec295;
          out.nameA = specName295(hit.sa); out.nameB = specName295(hit.sb);
          x.applications = x.applications.filter(q => q.program !== hit.id);
          s.country = 'nl'; s.citizenship = 'nl'; s.citizenships = ['nl'];
        }
        // 3. общая программа без специальностей: обычная заявка (общий диплом направления), строка «общая программа»
        const g = programs16.find(q => q.country === 'nl' && q.field === 'trade' && q.level === 'vocational' && generic295(q) && !specChoices295(q).length && !q.retired2791);
        out.gen = g && g.id;
        if (g) {
          programDetails16(g.id); out.genCard = __modal(); out.genOpts = [...document.querySelectorAll('#modal button')].some(b => /^Специальность · /.test(b.textContent.trim())); __close();
          __city(g.city); apply16(g.id); const ap = x.applications.find(q => q.program === g.id); out.genApp = ap && { v: ap.v295 || 0, spec: ap.spec295 || null };
          x.applications = x.applications.filter(q => q.program !== g.id);
          const keep = x.diplomas;
          x.diplomas = [{ id: 'd-g', field: 'trade', level: 'vocational', v295: 1, spec295: null, program46: g.id, country: 'nl', title: 'Проф. · Ремёсла', university: 'Проверка', year: s.year }];
          out.genWhy = Object.fromEntries(['welder', 'electrician16', 'technician', 'tailor', 'mechanic16'].map(id => [id, __why(id)]));
          x.diplomas = keep;
        }
        // 5. заявка до 295 (без v295) и заявка 295 на общей программе с выбором: специальность закреплена, выбора нет
        const c = programs16.find(q => q.country === 'nl' && generic295(q) && specChoices295(q).length > 1 && !q.retired2791);
        out.choice = c && c.id;
        if (c) {
          x.applications.push({ id: 'app-old-c', program: c.id, status: 'submitted', probability: .5, roll: 0, submitted: s.clock.ticks, scholarship: null });
          programDetails16(c.id); out.oldCard = __modal(); out.oldOpts = [...document.querySelectorAll('#modal button')].some(b => /^Специальность · /.test(b.textContent.trim())); __close();
          out.oldName = programName26(c);
          const dd = programDetailData20(c); out.oldDetail = JSON.stringify((dd.sections || []).find(q => q.title === 'Специальность') || null);
          const sp = specChoices295(c).find(id => id !== baseSpec290[c.field]) || specChoices295(c)[1];
          x.applications = x.applications.filter(q => q.id !== 'app-old-c');
          x.applications.push({ id: 'app-new-c', program: c.id, status: 'offered', v295: 1, spec295: sp, probability: .5, roll: 0, submitted: s.clock.ticks, scholarship: null });
          programDetails16(c.id); out.newCard = __modal(); out.newOpts = [...document.querySelectorAll('#modal button')].some(b => /^Специальность · /.test(b.textContent.trim())); __close();
          out.newSpec = specName295(sp);
          x.applications = x.applications.filter(q => q.id !== 'app-new-c');
        }
        // 7. подпись «Назад» в окне курса — по тому, откуда открыто
        const back = re => { const b = [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim()); return b.find(t => re.test(t)) || null; };
        courseMenu295('welder', 'nl'); out.b0 = back(/^(Закрыть|Назад)/); __close();
        trainingMenu68('welder', 'nl'); __click(/^Курс · /); out.b1 = back(/^(Закрыть|Назад)/); __close();
        const vw = __vac('welder', 'nl'); x.vacancies.push(vw);
        const n1 = jobNeed273(__why('welder')[0], vw, profession16('welder')); if (n1 && n1.fix) n1.fix.fn(); out.b2 = back(/^(Закрыть|Назад)/); __close();
        // 10. вакансия: одна кнопка к «Где учиться»; «Оформить профессиональный допуск» без диплома — серая с причиной
        const vd = __vac('doctor', 'nl'); x.vacancies.push(vd);
        const det = jobDetailData20(vd); out.acts = (det.actions || []).map(a => a.label);
        jobDetails16(vd.id);
        const lb = [...document.querySelectorAll('#modal button')].find(b => /Оформить профессиональный допуск/.test(b.textContent));
        out.licBtn = lb && { off: lb.disabled || lb.getAttribute('aria-disabled') === 'true', text: lb.textContent.replace(/\s+/g, ' ').trim() };
        __close();
        // 10. подача на допуск — через «Неделя не сходится» (госслужба 6 мес. по 6 ч)
        x.diplomas = [{ id: 'd-c', field: 'law', level: 'bachelor', v295: 1, spec295: 'law', country: 'jp', title: 'Бакалавриат · Юриспруденция', university: 'Проверка', year: s.year }];
        s.country = 'jp'; s.citizenship = 'jp'; s.citizenships = ['jp']; __city(cities.jp[0]);
        const g0 = gate276; let seen = null;
        gate276 = item => { seen = item; return false; };
        const n = s.clock.tasks.length, cash = s.cash;
        try { license16('civil', 'jp'); } finally { gate276 = g0; }
        out.gate = seen && { label: seen.label, hours: seen.hours, added: s.clock.tasks.length - n, paid: cash - s.cash };
        if (seen) { seen.go(); out.afterGo = s.clock.tasks.slice(n).map(t => t.kind + ':' + t.hours + ':' + t.duration); }
        return out;
      });
      check(r.hit && r.draftShown === null && r.clickA && r.draftA === r.hit.sa && r.cardA.includes(r.nameA) && r.listB.includes(r.nameB) && r.clickB && r.draftB === r.hit.sb && r.cardB.includes(r.nameB) && r.appSpec === r.hit.sb,
        '«Где учиться»: строка подписана специальностью своей профессии, выбор — по клику: после «' + (r.hit ? r.hit.a + '» в «' + r.hit.b + '» (' + r.hit.cc + ')' : '') + ' заявка уходит со специальностью второй', { hit: r.hit, draftShown: r.draftShown, clickA: r.clickA, draftA: r.draftA, cardA: r.cardA && r.cardA.includes(r.nameA), listB: r.listB && r.listB.includes(r.nameB), clickB: r.clickB, draftB: r.draftB, cardB: r.cardB && r.cardB.includes(r.nameB), appSpec: r.appSpec });
      check(r.gen && /общая программа — диплом направления/.test(r.genCard) && !r.genOpts && r.genApp && !r.genApp.v, 'общая программа без специальностей: «Специальность — общая программа — диплом направления», заявка без v295', [r.gen, (r.genCard || '').slice(0, 300), r.genApp]);
      check(r.genWhy && Object.values(r.genWhy).every(w => !w.length), 'диплом 295 без специальности открывает то же, что общий диплом: сварщик, электромонтажник, техник, портной, автомеханик', r.genWhy);
      check(r.choice && !r.oldOpts && /общий диплом направления/.test(r.oldCard) && /общий диплом направления/.test(r.oldDetail) && !r.newOpts && r.newCard.includes(r.newSpec), 'заявка до 295: «общий диплом направления», без выбора; заявка 295 — своя специальность, без выбора', [r.oldOpts, r.newOpts, r.oldDetail]);
      check(r.b0 === 'Закрыть' && r.b1 === 'Назад к списку' && r.b2 === 'Назад к вакансии', 'окно «Курс»: «Закрыть» / «Назад к списку» из «Где учиться» / «Назад к вакансии»', [r.b0, r.b1, r.b2]);
      check(r.acts && !(r.acts.includes('Подобрать обязательное образование') && r.acts.includes('Где учиться на эту профессию')) && r.acts.includes('Где учиться на эту профессию'), 'вакансия: одна кнопка к «Где учиться»', r.acts);
      check(r.licBtn && r.licBtn.off, '«Оформить профессиональный допуск» без диплома — серая', r.licBtn);
      check(r.gate && r.gate.hours === 6 && r.gate.added === 0 && r.gate.paid === 0 && r.afterGo && r.afterGo.length === 1 && /^pathLicense:6:6$/.test(r.afterGo[0]), 'допуск на госслужбу (6 мес. по 6 ч) — через «Неделя не сходится»: до согласия ничего не списано', [r.gate, r.afterGo]);
    }
    // ---------- 9. Телефон 360×740: подпись «Специальность» не наезжает на значение ----------
    if (!BASE) {
      const P = await openGame(browser, { seed: 2957 });
      await P.pg.setViewportSize({ width: 360, height: 740 });
      await born(P.pg, 'ru', 2957);
      const m = await P.pg.evaluate(() => {
        __adult(); s.age = 19;
        const p = programs16.find(q => q.country === 'ru' && q.field === 'trade' && q.level === 'vocational' && specChoices295(q).length > 2);
        programDetails16(p.id);
        const rows = [...document.querySelectorAll('#modal .row273')].filter(r => /Специаль/.test(r.textContent));
        return rows.map(r => { const dt = r.querySelector('dt'), dd = r.querySelector('dd'), a = dt.getBoundingClientRect(), b = dd.getBoundingClientRect(); return { over: dt.scrollWidth > dt.clientWidth + 1, overlap: getComputedStyle(r).display === 'grid' && a.right > b.left + 1, dt: dt.textContent, w: [Math.round(a.width), dt.scrollWidth] }; });
      });
      if (process.env.SHOTS) await P.pg.screenshot({ path: path.join(process.env.SHOTS, 'verify295-card360.png') });
      check(m.length >= 1 && m.every(x => !x.over && !x.overlap), 'телефон 360×740: «Специальность» в карточке программы помещается в колонку подписи', m);
      check(!P.errors.length, 'телефон: без ошибок', P.errors.slice(0, 3));
      await P.ctx.close();
    }

    // ---------- 7. Длинный ход: год жизни, ошибки ----------
    {
      await born(o.pg, 'de', 2955);
      const r = await o.pg.evaluate(() => { __adult(); __month(12); return { nan: __nan(), dead: s.dead }; });
      check(!r.nan.length, 'год жизни без NaN', r.nan);
    }
    check(!o.errors.length, 'без ошибок в консоли', o.errors.slice(0, 5));
  } finally { await browser.close(); }
  console.log((fail ? 'FAIL' : 'ok') + ' — проверок ' + (pass + fail) + ', не прошло ' + fail);
  process.exitCode = fail ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
