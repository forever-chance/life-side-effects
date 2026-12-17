// Проверки сборки 275.15 «Решения 30.11» (fixes27515.js): клички, школьные языки ЮАР, возраст книг, дубли книг, налог.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27515_decisions.js
// BASE=1 — без fixes27515.js (тег снимается из index.html): видно, какие проверки держит именно новый файл.
// Что проверяется:
//  1. «Негро» и «Негрита» нет ни в пулах имён и кличек (names271-data.js, names271-freq-data.js, pet-names182.js), ни в
//     источниках docs/names271 (кроме корней названий мест — org-roots.json и roots285: «Барро Негро»).
//  2. ЮАР: африкаанс и зулу в lang16, клубы по языкам и «Языки»; школа ЮАР во всех городах учит только их (не французский и
//     не немецкий), Дурбан и Йоханнесбург — зулу первым, остальные — африкаанс; ребёнок к 12 знает местный язык; уже
//     выученные французский и немецкий в сохранении остаются; школы других стран не изменились.
//  3. Возраст книг: B0843 и B0903 — с 12; восемь взрослых книг — с 16; больше в каталоге ничего не поменялось (сверка с
//     файлом данных); в клубе в 14 лет их нет, в 16 — есть, «Голодные игры» в 12 — есть, в 11 — нет.
//  4. Дубли: B1221 и B1038 нет в каталоге; в сохранении с ними книга клуба и прошлые программы переписаны на основные
//     (B1240, B0483); «Тысяча и одна ночь» есть и в Египте, и в Марокко.
//  5. Налог: авторская выплата за книгу попадает в tax266().creative и в налог за год; книга своего издательства (house272) —
//     нет; гонорар за доклад не попадает.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (ok || extra === '' ? '' : ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700))); };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// ---------- 1. клички: файлы ----------
{
  const bad = [];
  const pools = ['names271-data.js', 'names271-freq-data.js', 'pet-names182.js', 'names256-data.js', 'names271.js'];
  for (const f of pools) if (fs.existsSync(path.join(ROOT, f)) && /Негро|Негрит/.test(read(f))) bad.push(f);
  const dir = path.join(ROOT, 'docs/names271');
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json') || f === 'org-roots.json') continue;
    if (/Негро|Негрит/.test(read('docs/names271/' + f))) bad.push('docs/names271/' + f);
  }
  check(bad.length === 0, '1: «Негро» и «Негрита» нет в пулах имён, кличек и источниках docs/names271', bad);
  const roots = fs.readdirSync(path.join(dir, 'roots285')).filter(f => /Негрит/.test(read('docs/names271/roots285/' + f)));
  check(roots.length === 0, '1: «Негрита» нет и в корнях названий', roots);
}

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(() => { let a = 27515 >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(INDEX.replace(/<script src="fixes27515\.js[^"]*"><\/script>/, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, ctx, errors };
}
async function life(pg, country = 'ru', age = 30) {
  await pg.evaluate(([c, a]) => { try { localStorage.clear(); } catch (e) {} for (const [k, v] of [['startAge', String(a)], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
  });
}

(async () => {
  const browser = await chromium.launch();
  const orig = (() => { const t = read('catalog245-data.js'); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); })();

  // ---------- 2. ЮАР ----------
  {
    const { pg, errors } = await open(browser);
    await life(pg, 'za', 30);
    const r = await pg.evaluate(() => {
      const out = {};
      out.lang = [lang16.af, lang16.zu];
      out.clubs = ['speaking53_af', 'reading53_af', 'speaking53_zu', 'reading53_zu'].map(k => !!clubsCatalog19[k] && clubsCatalog19[k].language53 === k.split('_')[1] && /Африкаанс|Зулу/.test(clubsCatalog19[k].name));
      out.view = languagesView16();
      const cities = ['Кейптаун', 'Йоханнесбург', 'Претория', 'Дурбан', 'Гкеберха', 'Блумфонтейн', 'Стелленбос'];
      out.programs = {};
      const langs = new Set();
      for (const city of cities) for (const type of ['public', 'private']) for (let i = 0; i < 40; i++) {
        const p = schoolProgram73('za', type, 'id' + i, city); langs.add(p.primary); if (p.second) langs.add(p.second);
        (out.programs[city] ??= new Set()).add(p.primary);
        if (p.second && p.second === p.primary) out.same = [city, type, i];
      }
      out.langs = [...langs].sort();
      out.programs = Object.fromEntries(Object.entries(out.programs).map(([k, v]) => [k, [...v]]));
      out.second = { public: [], private: [] };
      for (const type of ['public', 'private']) { let n = 0; for (let i = 0; i < 200; i++) if (schoolProgram73('za', type, 'q' + i, 'Кейптаун').second) n++; out.second[type] = n; }
      // ребёнок растёт в школе: шаг школы месяц за месяцем с 6 до 12
      const mapCt = {}, prog = schoolProgram73('za', 'public', 'kid', 'Дурбан');
      for (let m = 72; m < 12 * 12; m++) schoolStep73(mapCt, prog, m / 12, 70, 1);
      out.child = { ...mapCt };
      out.childProg = { primary: prog.primary, second: prog.second };
      // сохранённая школа: уже выученные французский и немецкий не исчезают, новые месяцы прибавляют местный язык
      const x = path16(); x.languages.fr = 2.4; x.languages.de = 1.1;
      s.age = 12; s.school = s.school || { type: 'public', grades: 70, country: 'za' }; s.schoolLanguages73 = { languages: { fr: 2.4, de: 1.1 }, last: s.clock.ticks - 1, initialized: true, history: [] };
      x.study = null; s.study = null; s.studyTrack = null;
      const before = JSON.stringify({ fr: path16().languages.fr, de: path16().languages.de });
      for (let i = 0; i < 24; i++) { s.clock.ticks++; schoolLanguageMonth73(); }
      const lm = schoolLanguageMap73(null);
      out.save = { before, fr: lm.fr, de: lm.de, af: lm.af || 0, zu: lm.zu || 0 };
      // школы других стран не изменились
      out.others = ['uk', 'fr', 'de', 'us', 'it', 'ma', 'pl'].map(c => { const p = schoolProgram73(c, 'public', 'x', 'Лондон'); return c + ':' + p.primary + ':' + p.start; });
      // курс африкаанс и зулу — как у любого языка
      s.cash = 1e6; languageTask16('af', 'course'); languageTask16('zu', 'practice');
      out.tasks = s.clock.tasks.filter(t => t.kind === 'pathLanguage').map(t => t.language).sort();
      return out;
    });
    console.log('     ЮАР: ' + JSON.stringify({ programs: r.programs, second: r.second, child: r.child, save: r.save }));
    if (!BASE) {
      check(r.lang[0] === 'Африкаанс' && r.lang[1] === 'Зулу', '2: в lang16 африкаанс и зулу', r.lang);
      check(r.clubs.every(Boolean), '2: клубы по языкам — разговорные и читательские для африкаанс и зулу', r.clubs);
      check(/Африкаанс/.test(r.view) && /Зулу/.test(r.view), '2: в «Языках» карточки африкаанс и зулу');
      check(r.langs.join() === 'af,zu' && !r.same, '2: школа ЮАР (7 городов, государственная и частная) учит только африкаанс и зулу — не французский и не немецкий', r.langs);
      check(r.programs['Дурбан'].join() === 'zu' && r.programs['Йоханнесбург'].join() === 'zu' && ['Кейптаун', 'Претория', 'Гкеберха', 'Блумфонтейн', 'Стелленбос'].every(c => r.programs[c].join() === 'af'), '2: Дурбан и Йоханнесбург — зулу первым, остальные — африкаанс', r.programs);
      check(r.second.public > 70 && r.second.public < 170 && r.second.private === 200, '2: второй местный язык — у части государственных школ (около 60 %) и у всех частных', r.second);
      check(r.child.zu >= 1 && r.child.en >= 3, '2: ребёнок к 12 годам знает местный язык школы (зулу в Дурбане) не ниже A2 и язык обучения не ниже B1', r.child);
      check(r.save.fr === 2.4 && r.save.de === 1.1 && r.save.af > 0, '2: сохранённая школа: французский и немецкий не стёрты, африкаанс прибавляется', r.save);
      check(r.others.join() === 'uk:fr:7,fr:en:6,de:en:8,us:es:12,it:en:6,ma:fr:7,pl:en:7', '2: школы других стран не изменились', r.others);
      check(r.tasks.join() === 'af,zu', '2: курс африкаанс и практика зулу запускаются как у любого языка', r.tasks);
    } else {
      check(r.langs.includes('fr') && !r.lang[0], '2 (BASE): без файла школа ЮАР — французский и немецкий, языков нет', r.langs);
    }
    check(errors.length === 0, '2: ошибок страницы нет', errors);
    await pg.context().close();
  }

  // ---------- 3, 4. книги ----------
  {
    const { pg, errors } = await open(browser);
    await life(pg, 'ru', 30);
    const ADULT = ['B0065', 'B0097', 'B0128', 'B0133', 'B0150', 'B0435', 'B0683', 'B0730'];
    const r = await pg.evaluate(() => {
      const out = {};
      const ids = ['B0843', 'B0903', 'B1221', 'B1038', 'B1240', 'B0483', 'B0097'];
      out.books = Object.fromEntries(ids.map(i => { const b = catalog245.books.find(b => b.id === i); return [i, b ? [b.minAge, b.children] : null]; }));
      out.all = catalog245.books.map(b => [b.id, b.minAge, b.children]);
      const mk = (age, country) => { s.age = age; s.country = country; return { type: 'readingClub', language: 'ru', country, kind: 'book' }; };
      const pool = (age, country) => {
        const m = { id: 'cl', type: 'literature', country, hobby: 'literature', program245: null };
        s.age = age;
        window.clubKind245 && 0;
        return clubPool245(m).map(w => w.id);
      };
      out.kindProbe = typeof clubKind245 === 'function' ? clubKind245({ type: 'book245' }) : null;
      return out;
    });
    const bk = r.books;
    if (!BASE) {
      check(bk.B0843 && bk.B0843[0] === 12 && bk.B0843[1] === true && bk.B0903 && bk.B0903[0] === 12 && bk.B0903[1] === true, '3: «Голодные игры» (B0843) и «Крабат» (B0903) — с 12 лет, детские', [bk.B0843, bk.B0903]);
      check(bk.B0097[0] === 16, '3: «Нана» — с 16', bk.B0097);
      const was = new Map(orig.books.map(b => [b.id, b])), now = new Map(r.all.filter(([id]) => +id.slice(1) <= 1262 /* 355: B1263+ дописаны fixes355.js */).map(([id, a, c]) => [id, [a, c]]));
      const changed = [...now].filter(([id, [a]]) => was.get(id).minAge !== a).map(([id, [a]]) => id + ':' + was.get(id).minAge + '→' + a).sort();
      check(changed.join() === ['B0843:6→12', 'B0903:6→12', ...ADULT.map(i => i + ':14→16')].sort().join(), '3: из 487 книг меняются ровно десять: две до 12, восемь до 16', changed);
      const gone = orig.books.filter(b => !now.has(b.id)).map(b => b.id).sort();
      check(gone.join() === 'B1038,B1056,B1161,B1219,B1221' && now.size === 482, '4: из каталога исчезли B1038 и B1221 (275.15) и B1056, B1161, B1219 (275.91) — 482 книги', [gone, r.all.length]);
      check(bk.B1221 === null && bk.B1038 === null && bk.B1240 && bk.B0483, '4: основные произведения на месте — B1240 и B0483');
    } else {
      check(bk.B0843[0] === 6 && bk.B1221 !== null, '3 (BASE): без файла B0843 с 6, дубль B1221 в каталоге', bk);
    }
    // пулы клуба и сохранения — на отдельной жизни с клубом
    const club = await pg.evaluate(() => {
      const out = {};
      const club = { id: 'club-t', type: 'reading245', name: 'Клуб', hobby: 'literature', status: 'active', country: s.country, city: residenceCity(), members: [] };
      // найти настоящий тип книжного клуба каталога 245
      const kinds = Object.keys(clubsCatalog19).filter(k => { try { return clubKind245({ type: k }) === 'book'; } catch (e) { return false; } });
      out.kinds = kinds;
      const type = kinds[0];
      const m = { id: 'club-t', type, country: s.country, city: residenceCity(), status: 'active', program245: null, programHistory245: [] };
      s.clubs19 ??= { memberships: [] }; s.clubs19.memberships = [m];
      const pool = age => { s.age = age; return clubPool245(m).map(w => w.id); };
      const poolC = (age, country) => { m.country = country; return pool(age); };
      out.us11 = poolC(11, 'us'); out.us12 = poolC(12, 'us'); out.de11 = poolC(11, 'de'); out.de12 = poolC(12, 'de');
      const cn = { B0065: 'br', B0097: 'fr', B0128: 'us', B0133: 'us', B0150: 'kr', B0435: 'jp', B0683: 'id', B0730: 'ma' };
      out.adult14 = {}; out.adult16 = {};
      for (const [id, c] of Object.entries(cn)) { out.adult14[id] = poolC(14, c).includes(id); out.adult16[id] = poolC(16, c).includes(id); }
      m.country = s.country;
      // дубль в сохранении
      m.program245 = { work: 'B1221', progress: 1, started: 1, role: null };
      m.programHistory245 = [{ work: 'B1038', progress: 2 }, { work: 'B0001', progress: 2 }, { work: 'B1221', progress: 2 }];
      out.workBefore = clubWork245(m)?.id || null;
      s.age = 30;
      autonomousMonth && ensureUX();
      out.after = { work: m.program245.work, hist: m.programHistory245.map(p => p.work), title: clubWork245(m)?.title };
      // страны: Египет и Марокко
      const poolIn = country => { m.country = country; s.age = 30; return clubPool245(m).map(w => w.id); };
      out.eg = poolIn('eg'); out.ma = poolIn('ma'); out.cn = poolIn('cn');
      return out;
    });
    console.log('     клуб: типы ' + JSON.stringify(club.kinds));
    if (!BASE) {
      check(club.kinds.length > 0, '3: найден книжный клуб каталога 245', club.kinds);
      check(!club.us11.includes('B0843') && club.us12.includes('B0843') && !club.de11.includes('B0903') && club.de12.includes('B0903'), '3: «Голодные игры» (США) и «Крабат» (Германия) в клубе — с 12, не в 11', [club.us11.includes('B0843'), club.us12.includes('B0843'), club.de11.includes('B0903'), club.de12.includes('B0903')]);
      check(ADULT.every(i => !club.adult14[i] && club.adult16[i]), '3: восемь взрослых книг (в своих странах) — не в клубе в 14, есть в 16', [club.adult14, club.adult16]);
      check(club.workBefore === 'B1240' && club.after.work === 'B1240' && club.after.hist.join() === 'B0483,B0001,B1240' && /Тысяча/.test(club.after.title), '4: книга клуба и прошлые программы B1221/B1038 → B1240/B0483 (читается и до переписывания)', club);
      check(club.eg.includes('B1240') && club.ma.includes('B1240') && club.cn.includes('B0483') && !club.eg.includes('B1221'), '4: «Тысяча и одна ночь» читают в Египте и Марокко, «Путешествие на Запад» — в Китае', [club.eg.includes('B1240'), club.ma.includes('B1240'), club.cn.includes('B0483')]);
    }
    check(errors.length === 0, '3–4: ошибок страницы нет', errors);
    await pg.context().close();
  }

  // ---------- 5. налог ----------
  {
    const { pg, errors } = await open(browser);
    await life(pg, 'ru', 30);
    const r = await pg.evaluate(() => {
      const out = {};
      const x = creative27();
      const base = { status: 'published', released: s.clock.ticks - 1, contract: { months: 24, total: 24000, country: s.country }, paidMonths: 0, payments: [], income: 0, spent: 0, history: [], quality: 60, scale: 10, progress: 10, genre: 'Роман', hours: 4, started: 0 };
      x.projects = [{ ...base, id: 'bk1', title: 'Своя книга' }, { ...base, id: 'bk2', title: 'Книга издательства', house272: 'zz', payments: [] }];
      x.last = s.clock.ticks - 1;
      const bzOrig = bzById272; bzById272 = id => id === 'zz' ? { id: 'zz' } : bzOrig(id);
      const cash0 = s.cash, t0 = tax266().creative;
      s.clock.ticks++; x.last = s.clock.ticks - 1; // новый месяц
      creativeMonth27();
      const gain = s.cash - cash0, own = x.projects[0].income, house = x.projects[1].income;
      out.pay = { gain, own, house, taxDelta: tax266().creative - t0 };
      // второй месяц копится
      s.clock.ticks++; x.last = s.clock.ticks - 1; creativeMonth27();
      out.two = { own: x.projects[0].income, taxDelta: tax266().creative - t0 };
      // тот же месяц повторно — выплаты нет, налог не растёт
      const d = tax266().creative; creativeMonth27(); out.same = tax266().creative - d;
      // налог за год включает выплаты
      const cash = s.cash; s.cash = 1e7; const before = s.cash;
      const line0 = tax266().creative;
      rollYear();
      const ent = s.log.find(e => /Налог \d+% с дохода/.test(e.text || '')); out.year = { spent: before - s.cash, base: line0, rate: taxRate266(), taxAfter: tax266().creative, line: ent ? (ent.text.match(/Налог[^.]*?: [^.]*\./) || [ent.text])[0] : null, due: Math.round(line0 * taxRate266()), dueText: money(Math.round(line0 * taxRate266())) };
      // доклад: гонорар не облагается
      tax266().creative = 0;
      const e = { title: 'Доклад', field: 'media', country: s.country, city: residenceCity() };
      const t = { id: 'task-t', kind: 'conference197', progress: 3, duration: 3, state: 'active', event197: e, accepted197: true, fee197: 5000, label: 'Доклад' };
      s.clock.tasks.push(t);
      const c1 = s.cash;
      try { finishTask(t); } catch (err) { out.err = String(err); }
      out.talk = { cash: s.cash - c1, creative: tax266().creative, state: t.state };
      return out;
    });
    console.log('     налог: ' + JSON.stringify({ pay: r.pay, year: r.year, talk: r.talk }));
    if (!BASE) {
      check(r.pay.own > 0 && Math.abs(r.pay.taxDelta - r.pay.own) < 1e-6 && r.pay.house === 0, '5: авторская выплата за книгу (месяц 1) целиком в tax266().creative; книга издательства — ничего', r.pay);
      check(Math.abs(r.two.taxDelta - r.two.own) < 1e-6, '5: за два месяца налоговая база = выплатам автору', r.two);
      check(r.same === 0, '5: повторный вызов в тот же месяц налог не увеличивает', r.same);
      check(r.year.base > 0 && r.year.taxAfter === 0 && !!r.year.line && /гонорары/.test(r.year.line) && r.year.line.includes(r.year.dueText), '5: налог за год с базы роялти по ставке страны записан («гонорары»: ' + r.year.dueText + '), база обнулена', r.year);
    } else {
      check(r.pay.own > 0 && r.pay.taxDelta === 0, '5 (BASE): без файла роялти в налог не попадают', r.pay);
    }
    check(r.talk.cash === 5000 && r.talk.creative === 0, '5: гонорар за доклад (5000) получен и в налог не попал', r.talk);
    check(!r.err, '5: доклад без ошибок', r.err);
    check(errors.length === 0, '5: ошибок страницы нет', errors);
    await pg.context().close();
  }

  await browser.close();
  console.log(`\n${pass}/${pass + fail}` + (BASE ? ' (BASE=1: без fixes27515.js)' : ''));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
