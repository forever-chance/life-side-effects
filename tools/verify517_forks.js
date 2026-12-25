// Проверки сборки 517 «Развилки: что было бы на самом деле» (forks517-data.js, forks517.js).
// node tools/verify517_forks.js; BASE=1 — index.html без файлов 517 (падает); INF=off — без индекса 294; DUMP=1 — все тексты.
// Проверяется: у каждого вида развилки — история другого хода жизни героя (город, профессия, сумма или срок), без перечня
// «Могли выбрать: …; …», без NaN/undefined и разметки; длина; у пары — «как бы жилось» по чертам, детям и взглядам
// (сильное расхождение названо, совпадение — «ужились»); без флага под webdriver — прежний текст; отрисовка не пишет в s
// и не тратит Math.random; «А если бы…» 476 и altStory517 берут ту же историю; прежние verify309/439/476 — отдельно.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', DUMP = process.env.DUMP === '1';
const strip = html => html.replace(/<script src="forks517(-data)?\.js[^"]*"><\/script>/g, '');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra ? ' — ' + extra : '')); };

(async () => {
  console.log((BASE ? 'BASE: без forks517' : 'код: forks517') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // 0. Подключение и офлайн.
  {
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('forks517-data.js'), f = order.indexOf('forks517.js'), q = order.indexOf('fixes27590-data.js'), z = order.indexOf('finale309.js');
    check(d > z && f === d + 1 && f < q && require('./order_check').tail(order, f, q), 'forks517-data.js, forks517.js — после файлов сборок, перед fixes27590*.js', JSON.stringify(order.slice(d - 1, d + 3)));
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
    check(off.includes('forks517.js') && off.includes('forks517-data.js') && !raw.includes('\n') && JSON.stringify(off) === JSON.stringify([...off].sort()), 'офлайн: оба файла, одна строка, порядок sort()');
    check(require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 364), 'кэш офлайн-версии поднят до 317.364');
    const src = fs.readFileSync(path.join(ROOT, 'forks517.js'), 'utf8').replace(/\/\/.*$/gm, '');
    check(!/\(\?<[=!]/.test(src) && !/Math\.random/.test(src) && !/^(let|var) /m.test(src), 'без lookbehind, Math.random и верхних let/var');
    const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(/LIVE_DATA = \{[^}]*'forks517-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'forks517-data\.js'/.test(ta), 'тексты 517 — в LIVE_DATA и MARKUP_FILES text_audit.py');
  }

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__forks517On = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? strip(INDEX) : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed: 517 });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");

  const R = await pg.evaluate(() => {
    const out = { cases: {}, fit: {}, err: [] };
    if (window.__detBirth) __detBirth(517);
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ru'); set('startAge', '18'); set('name', ''); set('familyHousehold131', 'both');
    start();
    try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal(); s.pending = []; s.gender = 'f';
    if (window.__detAfter) __detAfter();
    const grow = age => { const d = age - s.age; s.age = age; s.year += d; s.birthYear = s.year - age; s.clock.ticks += d * 12; for (const p of s.people) p.age += d; };
    grow(80);
    const T = s.clock.ticks, at = a => T - (80 - a) * 12, city = residenceCity(), other = cities.ru.find(x => x !== city);
    const P = (role, age, gender, o = {}) => { const p = person(role, age, gender, 'ru'); p.role = role; p.birthYear = s.year - age; p.city18 = o.city || city; s.people.push(p); try { enrichPerson(p); } catch (e) {} Object.assign(p, o); return p; };
    const fork = (kind, o) => { const F = s.forks306 || (s.forks306 = { v: 1, list: [], seq: 0, snap: null }); const r = { i: ++F.seq, k: kind + '|' + F.seq, t: o.t, a: s.age - Math.round((s.clock.ticks - o.t) / 12), y: s.year - Math.round((s.clock.ticks - o.t) / 12), kind, by: 'player', w: 3, ctx: { cc: 'ru', city }, ...o }; F.list.push(r); return r; };
    s.character43 = s.character43 || { ids: [] }; s.character43.ids = ['trait-11'];
    s.prefs2772 = { pets: 'all', home: { area: 'any', kind: 'any', city: 'any' }, kids: 2, climate: 'any' };
    s.view383 = { v: 383, f: 1, ax: { work: 0, trad: 0, world: 0, save: 0, faith: 0, trust: 0 } };
    const quiet = { quit2811: { smoke: 1, drink: 1 } };
    const prefs = n => ({ prefs2772: { pets: 'all', home: { area: 'any', kind: 'any', city: 'any' }, kids: n, climate: 'any' } });
    // Оси людей — заданы тестом (взгляды 383 по зерну иначе случайны).
    const axOf = new Map(); const pa0 = window.personAxes383;
    window.personAxes383 = p => axOf.has(p?.id) ? { ax: axOf.get(p.id) } : pa0(p);
    const same = { work: 0, trad: 0, world: 0, save: 0, faith: 0, trust: 0 }, far = { work: 1, trad: -1, world: 1, save: -1, faith: 1, trust: -1 };
    // Люди.
    const mama = P('Мать', 100, 'f', { alive: true, city18: other });
    const jealous = P('Бывший партнер', 82, 'm', { ...quiet, ...prefs(2), character43: { ids: ['trait-15'] } }); axOf.set(jealous.id, same);
    const loyal = P('Знакомый', 81, 'm', { ...quiet, ...prefs(2), character43: { ids: ['trait-16', 'trait-20'] } }); axOf.set(loyal.id, same);
    const kidsy = P('Знакомый', 83, 'm', { ...quiet, ...prefs(4), character43: { ids: [] } }); axOf.set(kidsy.id, same);
    const views = P('Знакомый', 80, 'm', { ...quiet, ...prefs(2), character43: { ids: [] } }); axOf.set(views.id, far);
    const exW = P('Бывший партнер', 84, 'm', { ...quiet, ...prefs(2), partnerSince: s.year - 50, character43: { ids: [] } }); axOf.set(exW.id, same);
    const P2 = P('Партнер', 79, 'm', { married: true, cohabit: true, partnerSince: s.year - 40, ...quiet, ...prefs(2) }); axOf.set(P2.id, same);
    P2.noKids27561 = { ok: 'hurt', tick: at(45) };
    const k1 = P('Ребенок', 45, 'f'); k1.bio27 = { parents: ['player', P2.id], born: at(35) };
    // Программы ru с выпускниками.
    const progs = (typeof programs16 !== 'undefined' ? programs16 : []).filter(p => p.country === 'ru' && !p.retired2791);
    const withG = progs.filter(p => { try { const sp = specialty290(p); return sp && graduates290(sp).length; } catch (e) { return false; } });
    const pA = withG.find(p => p.city === city) || withG[0], pB = withG.find(p => p.city !== pA.city && specialty290(p) !== specialty290(pA)) || withG[1];
    const F = {};
    F.job = fork('job', { t: at(24), pick: { t: 'Учитель', e: 'Школа № 57', sal: 600000, cc: 'ru', city, p: 'teacher' }, alt: [{ t: 'Бухгалтер', e: 'ООО «Север»', sal: 700000, cc: 'ru', city: other, p: 'accountant' }] });
    F.nojob = fork('nojob', { t: at(30), pick: { stay: 1, t: 'Учитель', p: 'teacher', sal: 650000 }, alt: [{ t: 'Бухгалтер', e: 'ООО «Юг»', sal: 800000, cc: 'ru', city, p: 'accountant' }] });
    F.nopromo = fork('nopromo', { t: at(33), pick: { stay: 1, t: 'Учитель', sal: 650000 }, alt: [{ t: 'Старший учитель', sal: 760000 }] });
    F.quit = fork('quit', { t: at(40), pick: { quit: 1 }, alt: [{ stay: 1, t: 'Учитель', e: 'Школа № 57', p: 'teacher', sal: 700000 }] });
    fork('job', { t: at(41), pick: { t: 'Бухгалтер', e: 'ООО «Север»', sal: 800000, cc: 'ru', city, p: 'accountant' }, alt: [] });
    F.moveCity = fork('moveCity', { t: at(35), pick: { cc: 'ru', city: city }, alt: [{ stay: 1, cc: 'ru', city: other }], ctx: { cc: 'ru', city: other } });
    F.move = fork('move', { t: at(50), pick: { cc: 'de', city: 'Берлин' }, alt: [{ stay: 1, cc: 'ru', city }] });
    F.stay = fork('stay', { t: at(52), pick: { stay: 1, cc: 'ru' }, alt: [{ cc: 'ru', city: other, together: 1 }], who: [mama.id] });
    F.stayFam = fork('stay', { t: at(53), pick: { stay: 1, cc: 'ru' }, alt: [{ cc: 'ru', follow: 1 }], who: [mama.id] });
    F.study = fork('study', { t: at(18), pick: { pr: pA.id, cc: 'ru', city: pA.city }, alt: [{ pr: pB.id, cc: 'ru', city: pB.city, mo: pB.months }] });
    F.study1 = fork('study', { t: at(19), pick: { pr: pA.id, cc: 'ru', city: pA.city } });
    F.nostudy = fork('nostudy', { t: at(26), pick: { stay: 1 }, alt: [{ pr: pB.id, cc: 'ru', city: pB.city, mo: pB.months }] });
    F.studyx = fork('studyx', { t: at(21), pick: { stop: 1 }, alt: [{ pr: pB.id, cc: 'ru', city: pB.city, mo: pB.months, prog: 12 }] });
    F.split = fork('split', { t: at(26), who: [jealous.id], pick: { apart: 1 }, alt: [{ stay: 1 }] });
    F.divorce = fork('divorce', { t: at(60), who: [exW.id], pick: { wed: 0, apart: 1 }, alt: [{ wed: 1 }] });
    F.iniPair = fork('ini', { t: at(27), who: [loyal.id], pick: { no: 'pair' }, alt: [{ yes: 'pair' }] });
    F.iniKids = fork('ini', { t: at(28), who: [kidsy.id], pick: { no: 'cohabit' }, alt: [{ yes: 'cohabit' }] });
    F.iniViews = fork('ini', { t: at(29), who: [views.id], pick: { no: 'marry' }, alt: [{ yes: 'marry' }] });
    F.ask316 = fork('ask316', { t: at(31), who: [loyal.id], pick: { ask: 'pair', ans: 'friends' }, alt: [{ ans: 'yes', pr: 42 }] });
    fork('pair', { t: at(38), who: [P2.id], pick: { with: 1 }, alt: [{ alone: 1 }] });
    F.nokids = fork('nokids', { t: at(47), who: [P2.id], pick: { more: 0 }, alt: [{ more: 1 }], ctx: { cc: 'ru', city, kids: 1 } });
    F.parent = fork('parent', { t: at(34), who: [P2.id], pick: { via: 'ivf', cost: 300000, pr: .35 } });
    fork('kid', { t: at(35), who: [k1.id, P2.id], pick: { adopt: 0 }, by: 'life', w: 5 });
    s.enterprise152 = { id: 'bz1', title: '«Пекарня у дома»', status: 'active', opened159: at(55), cash: 0 };
    F.bz = fork('bz', { t: at(55), pick: { t: '«Пекарня у дома»' }, alt: [{ none: 1 }], ctx: { cc: 'ru', city, prof: 'accountant', job: 'Бухгалтер' } });
    F.leave = fork('leave', { t: at(20), who: [mama.id], pick: { home: 'rent', city }, alt: [{ home: 'parents' }], ctx: { cc: 'ru', city, home: 'parents' } });
    F.back = fork('back', { t: at(22), who: [mama.id], pick: { home: 'parents', city }, alt: [{ home: 'rent' }] });
    F.leave2 = fork('leave', { t: at(23), who: [mama.id], pick: { home: 'rent', city }, alt: [{ home: 'parents' }] });
    F.ill281 = fork('ill281', { t: at(70), pick: { how: 'insurance', id: 'colon', pr: .3, n: 1 }, alt: [{ how: 'clinic', pr: .55 }, { how: 'pal', pr: 0 }] });
    s.dead = true; s.deathCause2758 = 'старость';
    const L = life309(s, s);
    finaleH309 = s;
    try { L.career = career309(L); } catch (e) {}
    const bad = t => /undefined|NaN|null|\{[A-Z0-9]+\}|\[[^\]]*\|[^\]]*\]|<[^<>]*\|[^<>]*>|Infinity|\[object/.test(t);
    for (const [name, r] of Object.entries(F)) {
      let v = null, b = null;
      try { window.__forks517On = false; b = forkView309(L, r); window.__forks517On = true; v = forkView309(L, r); } catch (e) { out.err.push(name + ': ' + e.message); }
      window.__forks517On = true;
      out.cases[name] = { v: v && { pick: v.pick, alt: v.alt, what: v.what, story: v.story517, label: v.label, fit: v.fit517, fitR: v.fitR517 }, b: b && { pick: b.pick, alt: b.alt, what: b.what } };
      out.cases[name].bad = !!v && bad([v.pick, v.what, ...(v.alt || [])].join(' '));
    }
    // altStory517 и «А если бы…» 476 — та же история.
    out.alt = typeof altStory517 === 'function' ? altStory517(F.job, s) : null;
    try { out.f476 = typeof forkView476 === 'function' ? forkView476(F.job)?.what || null : null; } catch (e) { out.f476 = 'err ' + e.message; }
    out.city = city; out.other = other; out.avgM = (countries[s.country]?.wage || 0) / 12;
    // Финал целиком: отрисовка не пишет в s и не тратит случайные числа.
    window.personAxes383 = pa0;
    try { setTab('story'); render(); } catch (e) {}
    try { finaleMemo309 = null; } catch (e) {}
    const j0 = JSON.stringify(s); let n = 0; const Rm = Math.random; Math.random = function () { n++; return Rm.apply(this, arguments); };
    try { out.fd = finaleData309(s); render(); render(); } catch (e) { out.err.push('fd: ' + e.message); } finally { Math.random = Rm; }
    out.same = JSON.stringify(s) === j0; out.rnd = n;
    out.fdBad = out.fd ? out.fd.forks.some(f => bad(f.what) || /Могли выбрать/.test(f.alt.join(' '))) : true;
    // Без флага под webdriver — прежний текст целиком.
    window.__forks517On = false; try { finaleMemo309 = null; } catch (e) {} let fd0 = null; try { fd0 = finaleData309(s); } catch (e) {} window.__forks517On = true;
    out.fdOff = fd0 ? fd0.forks.every(f => !f.story517) : false;
    return out;
  });

  const C = R.cases;
  check(!R.err.length && !errors.length, 'без ошибок', [...R.err, ...errors].slice(0, 3).join(' | '));
  const kinds = ['job', 'nojob', 'nopromo', 'quit', 'moveCity', 'move', 'stay', 'study', 'study1', 'nostudy', 'studyx', 'split', 'divorce', 'iniPair', 'iniKids', 'iniViews', 'ask316', 'nokids', 'parent', 'bz', 'leave', 'back', 'ill281'];
  const fact = new RegExp('\\d|' + [R.city, R.other, 'Берлин', 'Германи', 'учител', 'бухгалтер', 'свадьб', 'вместе', 'аренд', 'шанс', 'ребён', 'дет'].join('|'), 'i');
  for (const k of kinds) {
    const c = C[k] && C[k].v;
    check(!!c && !!c.story && c.story === c.what, k + ': есть история', c ? c.what : 'нет');
    if (!c) continue;
    check(fact.test(c.what), k + ': в истории город, профессия, сумма или срок', c.what);
    check(!/Могли выбрать: .*;/.test([c.what, ...c.alt].join(' ')) && c.alt.length <= 1, k + ': без перечня «Могли выбрать», отвергнутое — не больше одной строки', JSON.stringify(c.alt));
    check(!C[k].bad, k + ': без NaN, undefined и разметки');
    check(c.what.length <= 380, k + ': длина не больше 380', String(c.what.length));
  }
  // Суммы: без чисел больше 10 млн; «по деньгам 20xx года» — только с суммой не больше пяти средних месячных зарплат.
  const nums = t => (t.match(/\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+/g) || []).map(x => +x.replace(/[ \u00a0\u202f]/g, ''));
  const big = kinds.filter(k => C[k] && C[k].v && nums([C[k].v.what, ...C[k].v.alt].join(' ')).some(n => n > 1e7));
  check(!big.length, 'в историях нет чисел больше 10 млн', big.map(k => k + ': ' + C[k].v.what).join(' | '));
  const money = t => (t.match(/(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)[ \u00a0]?₽/g) || []).map(x => +x.replace(/[^\d]/g, ''));
  const defl = kinds.filter(k => C[k] && C[k].v && /по деньгам \d{4} года/.test(C[k].v.what) && money(C[k].v.what).some(n => n > 5 * R.avgM));
  check(!defl.length, '«по деньгам 20xx года» — без сумм больше пяти средних зарплат', defl.map(k => k + ': ' + C[k].v.what).join(' | '));
  const gram = kinds.filter(k => C[k] && C[k].v && /(остались|уехали|уезжали): |Рядом были бы:/.test(C[k].v.what));
  check(!gram.length, 'грамматика: без «остались: Москва», «Рядом были бы:»', gram.map(k => C[k].v.what).join(' | '));
  check(/начинали бы с [\d \u00a0]+₽ в месяц — у вас было [\d \u00a0]+₽/.test(C.job.v?.what || '') && /на 78% больше, чем по вашей работе «Учитель»/.test(C.job.v?.what || ''), 'работа: старт в деньгах года развилки и сравнение с вашей работой', C.job.v?.what);
  check(/ваших годовых зарплат|ваша годовая зарплата/.test(C.nopromo.v?.what || ''), 'повышение: разница за годы — в ваших годовых зарплатах', C.nopromo.v?.what);
  const long = kinds.filter(k => C[k] && C[k].v && C[k].v.what.length > 320);
  check(long.length <= 3, 'длиннее 320 — только там, где нужна судьба человека или «как бы жилось» (не больше трёх)', long.map(k => k + ':' + C[k].v.what.length).join(', '));
  const hyp = ['job', 'nojob', 'nopromo', 'quit', 'moveCity', 'move', 'stay', 'study', 'nostudy', 'studyx', 'split', 'divorce', 'iniPair', 'iniKids', 'iniViews', 'ask316', 'leave', 'back'];
  check(hyp.every(k => C[k] && C[k].v && /^Если бы/.test(C[k].v.what)), '«что было бы» — с «Если бы…»', hyp.filter(k => !(C[k] && C[k].v && /^Если бы/.test(C[k].v.what))).join(','));
  check(/скорее всего|вероятно|по всей видимости/.test(C.job.v?.what || '') && /к \d{4} году/.test(C.job.v?.what || ''), 'работа: «скорее всего», год и сумма в месяц', C.job.v?.what);
  check(/Город был бы другой/.test(C.job.v?.what || ''), 'работа в другом городе: «Город был бы другой»', C.job.v?.what);
  check(/вышли на работу «Бухгалтер»/.test(C.quit.v?.what || ''), 'ушли с работы: что было на самом деле — следующая работа', C.quit.v?.what);
  check(/Рядом была бы мама — /.test(C.stay.v?.what || '') && /Рядом была бы мама — /.test(C.moveCity.v?.what || '') && /Рядом были бы мама — .*, папа — /.test(C.move.v?.what || ''), 'переезд: кто из близких был бы рядом', (C.moveCity.v?.what || '') + ' | ' + (C.stay.v?.what || ''));
  check(/[Рр]ядом.* была бы мама — /.test(C.stayFam.v?.what || ''), 'семья уехала, вы остались: кто был бы рядом', C.stayFam.v?.what);
  check(/по профессии «/.test(C.study.v?.what || '') && !/обычно работают по профессии: .*,/.test(C.study.v?.what || ''), 'учёба: одна профессия, а не перечень', C.study.v?.what);
  check(/свадьб/.test(C.iniPair.v?.what || '') && /к \d+ (годам|году)/.test(C.iniPair.v?.what || ''), 'отказ в паре: когда съехались бы и свадьба по норме страны', C.iniPair.v?.what);
  check(/около 42%/.test(C.ask316.v?.what || ''), 'вам отказали: шанс «да» из развилки', C.ask316.v?.what);
  check(C.split.v?.fit === 'bad' && /ревн/.test(C.split.v?.what || ''), 'пара с ревнивым: в тексте — ревность', C.split.v?.what);
  check(C.iniKids.v?.fit === 'bad' && /четверых детях/.test(C.iniKids.v?.what || ''), 'пара с расхождением в детях: «настаивал бы на четверых детях»', C.iniKids.v?.what);
  check(C.iniViews.v?.fit === 'bad' && /по-разному смотрите/.test(C.iniViews.v?.what || ''), 'пара с расхождением во взглядах: названа ось', C.iniViews.v?.what);
  check(C.iniPair.v?.fit === 'good' && /ужились/.test(C.iniPair.v?.what || ''), 'пара с совпадением: «ужились»', C.iniPair.v?.what);
  check(C.study1.v?.label === 'Что вышло' && C.nokids.v?.label === 'Что вышло', 'развилки без отвергнутого — «Что вышло»', C.study1.v?.label + ' ' + C.nokids.v?.label);
  check(R.alt === C.job.v?.what, 'altStory517(r, H) — та же история', R.alt);
  check(R.f476 === C.job.v?.what, '«А если бы…» 476 — та же история', R.f476);
  check(R.same && R.rnd === 0, 'финал: отрисовка не пишет в s и не тратит Math.random', JSON.stringify({ same: R.same, rnd: R.rnd }));
  check(R.fd && R.fd.forks.length >= 2 && !R.fdBad, 'финал: развилки с историями, без NaN и перечней', R.fd && R.fd.forks.map(f => f.kind).join(','));
  check(R.fdOff, 'без флага под webdriver — прежние тексты (story517 нет)');
  if (DUMP || process.env.SHOW) for (const k of kinds) { const c = C[k]; console.log('\n[' + k + ']\nбыло: ' + (c.b ? [c.b.pick, c.b.alt.join(' '), c.b.what].filter(Boolean).join(' | ') : '— (не показывалась)') + '\nстало: ' + (c.v ? [c.v.pick, c.v.alt.join(' '), c.v.what].filter(Boolean).join(' | ') : '—')); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
