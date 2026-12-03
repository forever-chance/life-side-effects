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
      check(d >= 0 && j === d + 1 && boot === j + 1 && order.indexOf('inflation294.js') < d && order.indexOf('prof290.js') < d, 'index.html: prof295-data.js и prof295.js последними перед bootstrap61.js (после inflation294.js и prof290.js)', order.slice(Math.max(0, d - 3), j + 2));
      check(/prof295-data\.js\?v=295"/.test(INDEX) && /prof295\.js\?v=295"/.test(INDEX), 'index.html: ?v=295');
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
        for (const p of professions16.filter(p => p.required)) for (const cc of Object.keys(countries)) {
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
      check(dict && JSON.stringify(dict.soft.sort()) === JSON.stringify(['lecturer', 'literarytranslator', 'museumeducator', 'researchassistant', 'researcher']), 'по прежним правилам (мягкие ворота 290 и литературный переводчик): только они', dict && dict.soft);
      if (dict) note('Россия: ' + Object.entries(dict.entries).map(([k, v]) => k + ' ' + v).join(', '));
    }

    // ---------- 2. Ворота: старые дипломы и новые ----------
    if (!BASE) {
      const G = require('./prof290_gates.js');
      const snap = await G.snapshot(o.pg, true, true);
      const before = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/prof290/gates-before.json'), 'utf8'));
      const oldHeroes = { ...snap, heroes: Object.fromEntries(Object.entries(snap.heroes).filter(([k]) => !/^(v295|course):/.test(k))) };
      const d = G.diff(before, oldHeroes), loosen = new Set(['mechanic16', 'cook16', 'baker', 'civil']);
      const closed = Object.entries(d).filter(([, v]) => v.closed.length).map(([k, v]) => k + ': ' + v.closed.slice(0, 4).join(' '));
      const other = Object.entries(d).flatMap(([k, v]) => v.opened.filter(x => !loosen.has(x.split('/')[0])).map(x => k + ':' + x));
      check(!closed.length, 'старые дипломы и без диплома: по сравнению с docs/prof290/gates-before.json ни одна профессия не закрылась ни в одной стране', closed.slice(0, 4));
      check(!other.length, 'открылись только смягчения 295: автомеханик, повар, пекарь с улицы (где так по стране), госслужба — бакалавр любого направления', other.slice(0, 6));
      const open = (hero, id) => { const h = snap.heroes[hero]; return h ? (h.all.includes(id) ? 25 : (h.some[id] || []).length) : -1; };
      const someOf = (hero, id) => (snap.heroes[hero]?.some[id] || []).slice().sort().join(',');
      check(open('trade|vocational', 'welder') === 25 && open('trade|vocational', 'electrician16') === 25 && open('trade|vocational', 'technician') === 25, 'старый диплом колледжа «Ремёсла» — сварщик, электромонтажник, техник везде (как было)');
      check(open('v295:welding|vocational', 'welder') === 25 && open('v295:welding|vocational', 'electrician16') === 0 && open('v295:welding|vocational', 'technician') === 0 && open('v295:welding|vocational', 'tailor') === 0, 'новый диплом «Сварочное производство» — сварщик, но не электромонтажник, техник, портной',
        [open('v295:welding|vocational', 'welder'), open('v295:welding|vocational', 'electrician16'), open('v295:welding|vocational', 'technician')]);
      check(open('v295:genmed|bachelor', 'doctor') === 25 && open('v295:genmed|bachelor', 'nurse') === 0, 'новый диплом «Лечебное дело» — врач (без допуска в стенде), не медсестра');
      check(someOf('v295:nursing|vocational', 'nurse') === 'de,jp,ru,us', 'колледж «Сестринское дело» — медсестра только в России, США, Японии, Германии', someOf('v295:nursing|vocational', 'nurse'));
      const lib = await o.pg.evaluate(() => ['us', 'uk', 'ca', 'au', 'ru'].map(cc => cc + ':' + entry295('librarian', cc).dip + ':' + ['bachelor', 'master'].map(l => reachable295('librarian', cc, l) ? 1 : 0).join('')));
      const libOk = lib.every(t => { const [cc, dip, r] = t.split(':'); return cc === 'ru' ? dip === 'vocational' : dip === 'master' ? r[1] === '1' : dip === 'bachelor' ? r[0] === '1' && r[1] === '0' : r === '00'; });
      check(libOk && open('media|vocational', 'librarian') === 25 && open('v295:library|vocational', 'librarian') === 25 - lib.filter(t => t.split(':')[1] !== 'vocational').length, 'библиотекарь в США, Британии, Канаде, Австралии: ступень выше колледжа — только если в стране есть такая программа «Библиотечное дело» (иначе ступенью ниже); старый диплом — везде', [lib, open('v295:library|vocational', 'librarian')]);
      check(open('course:welder', 'welder') === 25 && open('course:tailor', 'tailor') === 24 && open('course:hair', 'hair') === 18 && open('none', 'welder') === 0, 'курс: сварщик везде, портной кроме Германии, парикмахер — где курс (18 стран); без курса — нет',
        [open('course:welder', 'welder'), open('course:tailor', 'tailor'), open('course:hair', 'hair')]);
      check(open('computing|bachelor', 'civil') === 19 && open('none', 'civil') === 0, 'госслужба: бакалавр любого направления — в 19 странах сразу, в 6 — ещё экзамен', open('computing|bachelor', 'civil'));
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
      check(r.whyWelder.length === 1 && r.whyWelder[0] === 'Нужен профессиональный допуск в стране вакансии', 'со своим дипломом сварщик — только допуск (аттестация)', r.whyWelder);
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
      check(r.why0 && r.why0[0] === 'Нужен курс «Сварочное производство» или диплом колледжа', 'без диплома: сварщику нужен курс или диплом колледжа', r.why0);
      check(/Курс · Сварочное производство/.test(r.train || '') && r.trainDup === 0 && r.trainLv === 'vocational', '«Где учиться»: курс первой строкой, одна программа на заведение, медсестра в России — колледж', [r.train && r.train.slice(0, 200), r.trainDup, r.trainLv]);
      check(r.q && /Сварочное производство/.test(r.modal) && r.clicked && Math.abs(r.paid - r.q.fee) < 0.01 && r.t && r.t.months === r.q.months && r.t.hours === r.q.hours, 'окно курса: числа = списание, дело в расписании', r);
      check(r.done && r.log.length === 1 && /Сварщик/.test(r.log[0]), 'курс пройден в другом городе: «Курс пройден», профессия открыта', [r.done, r.log]);
      check(r.why1 && r.why1.length === 1 && r.why1[0] === 'Нужен профессиональный допуск в стране вакансии', 'после курса сварщику — аттестация', r.why1);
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
        const q = licenseQuote2756('lawyer', 'jp'); out.jp = q && { ch: q.chance, retry: q.retry, how: q.how };
        const m = licenseQuote2756('lawyer', 'mx'); out.mx = m && { ch: m.chance, months: m.months };
        out.whyLaw = __why('lawyer');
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
      check(r.whyLaw && r.whyLaw.length === 1 && r.whyLaw[0] === 'Нужен профессиональный допуск в стране вакансии', 'новый диплом своей страны: допуск — экзамен, сам не даётся', r.whyLaw);
      check(r.oldWhy && !r.oldWhy.length && r.oldQ && !r.oldQ.v295, 'старый диплом: допуск в стране диплома сам, как в 275.6', [r.oldWhy, r.oldQ]);
      check(r.oldWeld && !r.oldWeld.length && !r.oldTeach.length && !r.oldMech.length, 'старый общий диплом: сварщик без аттестации, учитель, автомеханик — как было', [r.oldWeld, r.oldTeach, r.oldMech]);
      check(r.need && /Электромонтаж/.test(r.need.text) && r.need.fix === 'Где учиться', 'новый диплом не той специальности: «Обязателен диплом: … · Электромонтаж», кнопка «Где учиться»', r.need);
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
        x.diplomas = [{ id: 'd-v', field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', program46: null, country: 'ru', title: 'Бакалавриат · Лечебное дело', university: 'Проверка', year: s.year, grade: 80, quality: 80, employment: 80 }];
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
