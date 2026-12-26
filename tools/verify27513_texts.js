// Проверки сборки 275.13 (fixes27513.js и точечные правки в старых файлах): тексты, экран и стыки по сверке №1.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27513_texts.js
// BASE=1 — без fixes27513.js (тег снимается из index.html; правки в старых файлах без него остаются): видно, какие
// проверки держит именно новый файл (имя партнёра в записи, «Где живёт» умершего, подсказки с ё, кнопка «Открыть»).
// Что проверяется, по пунктам сверки:
//  Стыки 1: причина смерти видит перегрузку 276 — счёт s.time276.strain и записи «Неделя не помещается» /
//           «Перегрузка сказывается на здоровье»;
//  Стыки 2: в подключаемых файлах нет lookbehind ((?<! и (?<=); замены равносильны прежним на образцах (ты → вы, ё на
//           экране, первая фраза сюжета и фильма, слова направлений вуза);
//  Экран и тексты: 1 «Раздел» у «Привычек и поддержки»; 2 «1 год / 34 года» в «Истории», «Персонажах», у питомцев;
//           3 приглашение; 4 «Для гражданства (Сербия)»; 5 обращение на «вы»; 6 без «игровой модели»; 7 «1 позиция»;
//           8 ё: «Партнёр», «Как повезёт», «Монтажёр»; 9 окна «Неделя не сходится» и «Нагрузка и восстановление»: главные
//           кнопки на первом экране 390×844 и 360×740; 10 «Открыть» своё дело на 360×740; 12 названия профессий по-русски,
//           «Оператор кино и телевидения» один; 13 мелочи: умерший без «Где живёт», «Память» один раз, ребёнок 2 лет без
//           «Школа…» и «Дружеских встреч», «в гости» без предлога перед именем, «Партнёр приготовил» с именем;
//  Сохранения: «Персонажи» — «24 года» и «Жизнь завершена»; «Тёща»/«Свёкор» по полу супруга, не по своему.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (ok || extra === '' ? '' : ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600))); };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const files = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => fs.existsSync(path.join(ROOT, f)));

// ---------- без страницы: исходники ----------
{
  const lb = files.filter(f => /\(\?<[!=]/.test(read(f)));
  check(lb.length === 0, 'Стыки 2: в подключаемых файлах (' + files.length + ') нет lookbehind', lb);
  check(files.includes('fixes27513.js') && INDEX.indexOf('fixes27513.js') < INDEX.indexOf('windows273.js') && INDEX.indexOf('fixes2759.js') < INDEX.indexOf('fixes27513.js'), 'fixes27513.js подключён после fixes2759.js и перед windows273.js');
  const game = files.filter(f => !/-data\.js$|^expansion95\.js$/.test(f)).map(f => [f, read(f).replace(/^\s*\/\/.*$/gm, '')]) /* 562: строки-комментарии (fixes415.js описывает, что убрал «игровую модель») — не тексты игры */;
  const modelRe = /игров[а-яё]* модел|модел[а-яё]* игры/gi, okModel = new Set(['notices270.js', 'study2733.js', 'windows273.js']);
  modelRe.lastIndex = 0;
  const model = game.filter(([f, t]) => !okModel.has(f) && (t.match(modelRe) || []).length > 0).map(([f]) => f);
  check(model.length === 0 && !/игровой модели/.test(read('expansion95.js')), '6: «игровая модель» нет в текстах игры (остались только таблицы замен notices270/study2733/windows273)', model);
  const ty = ['enterprise152.js', 'onboarding180.js', 'pet-names182.js', 'school196.js', 'conferences197.js'].filter(f => /(?:^|[^А-Яа-яЁё])(Выбери|Проверь|Открой|Сравни|Введи)(?![А-Яа-яЁё])/.test(read(f).replace(/«[^»]*»/g, '')));
  check(ty.length === 0, '5: в окнах дела, школы, питомцев, конференций, подсказках — «вы», не «ты»-императивы', ty);
  check(!/гражданства в '\+registration/.test(read('life-milestones166.js')) && /Для гражданства \('\+registration/.test(read('life-milestones166.js')), '4: «Для гражданства (Сербия)», не «гражданства в Сербия»');
  const lets = ['game.js', 'clock.js', 'events.js', 'chapter.js', 'education.js', 'outcomes.js', 'family-school.js', 'saves17.js', 'saves.js'].filter(f => /\$\{[^}]*(\.age|life\.age|s\.age)\} лет/.test(read(f)));
  check(lets.length === 0, '2: «${возраст} лет» нигде не пишется без years()', lets);
}
// равносильность замен lookbehind — на образцах (старые выражения собраны здесь строкой, чтобы не попасть в проверку выше)
{
  const mk = s => new RegExp(s, 'g'), LB = '(?<' + '![А-Яа-яЁё])', LA = '(?<' + '=\\.)', LA2 = '(?<' + '=[.!?…])';
  const W = 'ты|тебя|тебе|ты|твой|твоя|твоё';
  const oR = new RegExp(LB + '(' + W + ')(?![А-Яа-яЁё])', 'gi'), nR = new RegExp('(^|[^А-Яа-яЁё])(' + W + ')(?![А-Яа-яЁё])', 'gi');
  const oV = mk(LB + '([А-Яа-яЁё]+?)(ешься|ёшься|ишься|ешь|ёшь|ишь)(?![А-Яа-яЁё])'), nV = mk('(^|[^А-Яа-яЁё])([А-Яа-яЁё]+?)(ешься|ёшься|ишься|ешь|ёшь|ишь)(?![А-Яа-яЁё])');
  const d = { ты: 'вы', тебя: 'вас', тебе: 'вам', твой: 'ваш', твоя: 'ваша', твоё: 'ваше' };
  const samples = ['Ты знаешь, что ты хочешь? Ты ты. «Ты» твой! тебе-ты лишь Тебя. читаешь,идёшь, мышь, ешь', 'Позвонишь тебе. Ты, ты и ты', 'хочешь', 'ты', 'Тебе нужно, твоя очередь.'];
  let bad = 0;
  for (const x of samples) {
    const a = x.replace(oV, (w, st, en) => ['лишь', 'тишь', 'мышь'].includes(w.toLowerCase()) ? w : st + '<' + en + '>').replace(oR, w => d[w.toLowerCase()]);
    const b = x.replace(nV, (m, pre, st, en) => ['лишь', 'тишь', 'мышь'].includes((st + en).toLowerCase()) ? m : pre + st + '<' + en + '>').replace(nR, (m, pre, w) => pre + d[w.toLowerCase()]);
    if (a !== b) bad++;
  }
  const first = ['Он ушёл. Она осталась. Конец', 'А?  «Да». Нет', 'Тест… 5 раз', 'нет точки', '', 'a.b. C', 'x.\n\ty', 'Привет!Мир. Пока', '...  A'];
  const oS = t => String(t || '').split(new RegExp(LA2 + '\\s+(?=[«А-ЯЁA-Z0-9—])'))[0], nS = t => String(t || '').match(/^[\s\S]*?[.!?…](?=\s+[«А-ЯЁA-Z0-9—])/)?.[0] ?? String(t || '');
  const oF = t => String(t).split(new RegExp(LA + '\\s'))[0], nF = t => (s4 => s4.match(/^[\s\S]*?\.(?=\s)/)?.[0] ?? s4)(String(t));
  for (const x of first) if (oS(x) !== nS(x) || oF(x) !== nF(x)) bad++;
  const tw = [/(?<![а-яё])граф(ик|ическ)/, /(?:^|[^а-яё])граф(ик|ическ)/];
  for (const x of ['графика', 'автограф графа', 'литография', 'компьютерная графика', 'монтаж', 'опера', 'оперативный']) if (tw[0].test(x) !== tw[1].test(x)) bad++;
  check(bad === 0, 'Стыки 2: замены без lookbehind дают тот же результат, что прежние, на образцах', bad);
}

async function open(browser, viewport) {
  const ctx = await browser.newContext(viewport ? { viewport } : {});
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(() => { let a = 27513 >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(INDEX.replace(/<script src="fixes27513\.js[^"]*"><\/script>/, ''));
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
const HELP = `(() => {
 window.T = {
  job: (hours = 40, area = s.housing.area, prof = 'accountant', format) => { const p = professions16.find(p => p.id === prof) || professions16[0];
   s.job = { title: p.title, employer: 'Контур', professionId: p.id, salary: c().wage, tenure: 2, format: format || (area === s.housing.area ? 'near' : 'far'), language: country16[s.country][0], allowedCountries: [s.country], workplace: { country: s.country, city: residenceCity(), area }, hours28: hours, fullHours28: 40, fraction28: hours / 40 };
   s.workHours = hours; s.hoursJob = s.job.title; return s.job; },
  study: (level = 'bachelor') => { const x = path16(), p = programs16.find(p => p.country === s.country && p.city === residenceCity() && p.level === level) || programs16.find(p => p.country === s.country && p.level === level), aid = 'app-t' + Math.random().toString(36).slice(2);
   x.applications.push({ id: aid, program: p.id, status: 'enrolled' }); x.study = { id: 'study-' + aid, application: aid, program: p.id, progress: 0, payer: 'self', status: 'active', research: 0, grades: 60, badTerms: 0 }; return x.study; },
  kid: (age, parents = ['player']) => { const k = person('Ребенок', age); k.bond = 75; k.birth49 = { method: 'birth', parents }; k.city18 = residenceCity(); s.people.push(k); enrichPerson(k); return k; },
  partner: (gender) => { const p = person('Партнер', s.age + 1, gender); p.cohabit = true; p.partnerSince = s.year - 3; p.city18 = residenceCity(); p.country = s.country; s.people.push(p); enrichPerson(p); return p; },
 };
})()`;

(async () => {
  const browser = await chromium.launch();
  // ---------- 1. причина смерти, «Раздел», годы, приглашение, «Партнёр», ё, профессии ----------
  {
    const { pg, ctx, errors } = await open(browser, { width: 390, height: 844 });
    await life(pg, 'ru', 30);
    await pg.evaluate(HELP);
    const drag = await pg.evaluate(() => {
      const out = {}, keys = () => deathDrags2758(0).map(d => d.key);
      s.health = 60; s.healthTrend258 = 60; s.age = 50; s.illness = null; s.lastIllnessTick = -1000; s.clock.fatigue = 10;
      for (const e of s.log) e.age = Math.min(e.age, 10);
      out.calm = keys();
      s.time276 = s.time276 || {}; s.time276.strain = 8; out.strain = keys();
      s.time276.strain = 0; out.cleared = keys();
      for (const t of ['Неделя не помещается', 'Перегрузка сказывается на здоровье', 'Расписание не помещается в неделю']) {
        s.log = s.log.filter(e => e.tag !== 'T27513');
        s.log.unshift({ title: t, text: 'x', age: 49, year: s.year - 1, tag: 'T27513' });
        s.clock.fatigue = 75; out[t] = keys();
        s.clock.fatigue = 10; out[t + ' · прошлое'] = keys();
      }
      return out;
    });
    check(!drag.calm.includes('overwork') && !drag.calm.includes('overworkPast'), 'Стыки 1: без перегрузки причины «переутомление» нет', drag.calm);
    check(drag.strain.includes('overwork'), 'Стыки 1: счёт перегрузки 276 (s.time276.strain) — причина «переутомление»', drag.strain);
    check(!drag.cleared.includes('overwork'), 'Стыки 1: счёт 0 — причины нет', drag.cleared);
    for (const t of ['Неделя не помещается', 'Перегрузка сказывается на здоровье', 'Расписание не помещается в неделю']) {
      check(drag[t].includes('overwork'), 'Стыки 1: запись «' + t + '» при усталости сейчас — «переутомление»', drag[t]);
      check(drag[t + ' · прошлое'].includes('overworkPast') && !drag[t + ' · прошлое'].includes('overwork'), 'Стыки 1: та же запись, а усталости нет — только «в прошлом» (без внезапного инфаркта)', drag[t + ' · прошлое']);
    }

    const ex = await pg.evaluate(() => {
      const out = {};
      out.actions = actionCatalog24().filter(a => !a.group).map(a => a.id);
      out.habitGroup = actionCatalog24().find(a => a.id === 'habits78')?.group;
      s.log = []; log('Проверка А', 'x', 'Быт', true); s.log[0].age = 1; log('Проверка Б', 'x', 'Быт', true); s.log[0].age = 21; log('Проверка В', 'x', 'Быт', true); s.log[0].age = 34;
      const html = story();
      out.years = ['1 год', '21 год', '34 года'].map(t => html.includes(' / ' + t + '<'));
      out.bad = /\/ (1|21|34) лет/.test(html);
      out.yo = [yoText269('Без партнера'), yoText269('Партнер'), yoText269('Бывший партнер'), yoText269('Монтажер и Звукорежиссер'), yoText269('с партнером'), yoText269('Ребенок, Учеба.')];
      return out;
    }).catch(e => ({ err: String(e) }));
    check((ex.actions || ['err']).length === 0 && ex.habitGroup === 'Здоровье', '1: у каждого пункта «Найти действие» есть раздел; «Привычки и поддержка» — «Здоровье»', ex);
    check((ex.years || []).every(Boolean) && !ex.bad, '2: «История»: «1 год», «21 год», «34 года», не «лет»', ex.years);
    check(JSON.stringify(ex.yo) === JSON.stringify(['Без партнёра', 'Партнёр', 'Бывший партнёр', 'Монтажёр и Звукорежиссёр', 'с партнёром', 'Ребёнок, Учёба.']), '8: ё на экране — «Партнёр», «Монтажёр», «Звукорежиссёр» (display269)', ex.yo);

    const misc = await pg.evaluate(() => {
      const out = {};
      out.you = youText270('Ты знаешь, что думаешь. Твой выбор: «Ты» остаётся.');
      out.latin = out.titles0 = professions16.map(p => p.title).filter(t => /[A-Za-z]{4,}/.test(t) && !/^(QA|UX|DevOps)/.test(t)) /* 562: DevOps-инженер (492) — принятое название профессии, как QA и UX */;
      out.titles = professions16.map(p => p.title);
      out.dup = out.titles.filter((t, i) => out.titles.indexOf(t) !== i);
      out.camera = out.titles.filter(t => t === 'Оператор кино и телевидения').length;
      return out;
    });
    check(misc.you === 'Вы знаете, что думаете. Ваш выбор: «Ты» остаётся.', 'Стыки 2: youText270 без lookbehind работает как раньше', misc.you);
    check(misc.latin.length === 0, '12: названия профессий без английских слов', misc.latin);
    check(misc.camera === 1 && misc.dup.length === 0, '12: «Оператор кино и телевидения» один; повторов названий профессий нет', { camera: misc.camera, dup: misc.dup });
    check(!misc.titles.some(t => /Product|Gameplay/.test(t)) && misc.titles.includes('Продуктовый маркетолог') && misc.titles.includes('Программист игровой механики'), '12: «Product Marketing Manager» и «Gameplay-программист» названы по-русски');

    // 7: «1 позиция», «2 позиции», «5 позиций»
    const pos = await pg.evaluate(() => { const f = n => (m => m + ' ' + (m % 10 === 1 && m % 100 !== 11 ? 'позиция' : m % 10 >= 2 && m % 10 <= 4 && (m % 100 < 12 || m % 100 > 14) ? 'позиции' : 'позиций'))(n); return [1, 2, 5, 11, 21].map(f); });
    check(/n%10===1&&n%100!==11\?'позиция'/.test(fs.readFileSync(path.join(ROOT, 'development22.js'), 'utf8')) && pos[0] === '1 позиция', '7: «1 позиция», не «1 позиций» (development22.js)', pos);

    // 3: приглашение — без «приглашает Город · Страна»
    const inv = await pg.evaluate(() => {
      s.age = 30; s.log = [];
      const h = person('Друг', 30, 'f'); h.bond = 70; h.city18 = residenceCity(); h.country = s.country; h.alive = true; s.people.push(h); enrichPerson(h);
      window.__bypass277 = true; // 277a: о приглашении записи нет — здесь проверяется только сам текст
      let q; try { q = offerOccasion54(h, 'birthday', false); } finally { window.__bypass277 = false; }
      return { ok: !!q, text: s.log[0]?.text || '', city: residenceCity() };
    });
    check(inv.ok && /приглашает: /.test(inv.text) && !/приглашает [А-ЯЁ]/.test(inv.text), '3: приглашение — «приглашает: город · страна», не «приглашает Город»', inv.text);

    // 13: «в гости» без предлога перед именем; «Партнёр приготовил» с именем
    const src = fs.readFileSync(path.join(ROOT, 'children55.js'), 'utf8');
    check(!/в гости к '\+/.test(src) && /Можно сходить в гости\? Друг — /.test(src), '13: «в гости» — без предлога перед именем («Друг — Имя»)');
    const pr = await pg.evaluate(() => {
      s.people = s.people.filter(p => p.role !== 'Партнер' && p.role !== 'Партнёр');
      const p = T.partner('f'); s.log = [];
      log('Неожиданный знак внимания', 'Партнёр приготовил небольшой сюрприз. Как отреагировать на этот знак внимания?', 'События');
      return { name: p.name, text: s.log[0]?.text || '' };
    });
    check(pr.text.startsWith(pr.name + ' приготовила небольшой сюрприз'), '13: «Партнёр приготовил…» в «Истории» — с именем и родом партнёра', pr.text);
    check(BASE || !errors.length, 'страница: без ошибок', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 2. питомцы и «Персонажи»: «лет» и «Жизнь завершена» ----------
  {
    const { pg, ctx, errors } = await open(browser, { width: 390, height: 844 });
    await life(pg, 'ru', 18);
    await pg.evaluate(HELP);
    const r = await pg.evaluate(async () => {
      s.age = 24; s.name = 'Лев'; s.surname = 'Тестов';
      s.dead = true; s.ending = 'x'; save(); if (typeof flushSave264 === 'function') flushSave264();
      openLives();
      const modal = document.querySelector('#modal').innerText;
      return modal;
    });
    check(/24 года/i.test(r) && !/24 лет/i.test(r) && /Жизнь завершена/i.test(r) /* 562: регистр «Масла» и строка «· жизнь завершена» */, 'Сохранения 2: «Персонажи» — «24 года» и «Жизнь завершена»', r.slice(0, 300).replace(/\n/g, ' | '));
    await ctx.close();
  }

  // ---------- 3. родство «Тёща» / «Свёкор» по полу супруга ----------
  {
    const out = {};
    for (const [mine, theirs] of [['f', 'm'], ['m', 'f'], ['f', 'f'], ['m', 'm']]) {
      const { pg, ctx } = await open(browser, { width: 390, height: 844 });
      await life(pg, 'ru', 30);
      await pg.evaluate(HELP);
      const r = await pg.evaluate(([mine, theirs]) => {
        s.gender = mine; s.people = s.people.filter(p => !/Партнер|Партнёр/.test(p.role));
        const p = T.partner(theirs); p.married = true; p.gender = theirs;
        const mother = person('Родственник', 60, 'f'); mother.role = 'Родственник'; s.people.push(mother); enrichPerson(mother);
        const father = person('Родственник', 62, 'm'); father.role = 'Родственник'; s.people.push(father); enrichPerson(father);
        familyState27();
        p.bio27 = p.bio27 || {}; p.bio27.parents = [mother.id, father.id];
        mother.bio27 = mother.bio27 || {}; mother.bio27.children = [p.id]; father.bio27 = father.bio27 || {}; father.bio27.children = [p.id];
        const g = kinGraph274(s);
        return [kinRelation274(g, 'player', mother.id)?.label, kinRelation274(g, 'player', father.id)?.label];
      }, [mine, theirs]);
      out[mine + theirs] = r;
      await ctx.close();
    }
    check(JSON.stringify(out.fm) === JSON.stringify(['Свекровь', 'Свёкор']), 'Сохранения 3: вы — женщина, муж: «Свекровь», «Свёкор»', out.fm);
    check(JSON.stringify(out.mf) === JSON.stringify(['Тёща', 'Тесть']), 'Сохранения 3: вы — мужчина, жена: «Тёща», «Тесть»', out.mf);
    check(JSON.stringify(out.ff) === JSON.stringify(['Тёща', 'Тесть']), 'Сохранения 3: две женщины — мать жены «Тёща», а не «Свекровь»', out.ff);
    check(JSON.stringify(out.mm) === JSON.stringify(['Свекровь', 'Свёкор']), 'Сохранения 3: двое мужчин — мать мужа «Свекровь»', out.mm);
  }

  // ---------- 4. умерший и ребёнок ----------
  {
    const { pg, ctx, errors } = await open(browser, { width: 390, height: 844 });
    await life(pg, 'ru', 30);
    await pg.evaluate(HELP);
    const r = await pg.evaluate(() => {
      const out = {};
      const dead = person('Родственник', 70, 'f'); dead.role = 'Мать'; dead.alive = false; dead.died274 = { year: s.year - 1, age: 70 }; dead.deathNote = 'Умерший близкий'; s.people.push(dead); enrichPerson(dead); familyState27();
      dead.memories = ['2001: ходили в зоопарк', '2007: первый матч секции'];
      personDetail(dead.id);
      const open = () => document.querySelector('#modal details.more273 summary')?.click();
      out.deadCard = document.querySelector('#modal').innerText;
      open();
      out.deadMore = document.querySelector('#modal').innerText;
      closeModal();
      for (const age of [2, 4, 8]) {
        const k = T.kid(age); personDetail(k.id);
        out['kid' + age] = [...document.querySelectorAll('#modal button')].map(b => b.innerText.trim().replace(/\s+/g, ' '));
        closeModal();
      }
      return out;
    });
    const memo = (r.deadCard.match(/Память/gi) || []).length + (r.deadMore.match(/Память/gi) || []).length;
    check(!/Где живёт/.test(r.deadCard + r.deadMore) || BASE, '13: у умершего в карточке нет «Где живёт»', r.deadMore.slice(0, 400));
    check(/2001/.test(r.deadMore) && /2007/.test(r.deadMore), 'Память: воспоминания в карточке — со своими годами, не с годом смерти', r.deadMore.slice(-400));
    check((r.deadCard.match(/Память/gi) || []).length === 1, '13: «Память» в карточке один раз (над именем), не дважды', r.deadCard.replace(/\n/g, ' | ').slice(0, 300));
    const school = k => r[k].filter(t => /^Школа/.test(t)).length, friends = k => r[k].filter(t => /^Дружеские встречи/.test(t)).length;
    check(school('kid2') === 0 && school('kid4') === 0 && friends('kid2') === 0, '13: у ребёнка 2 и 4 лет нет «Школа…», у 2 лет нет «Дружеских встреч»', { k2: r.kid2, k4: r.kid4 });
    check(school('kid8') === 1 && friends('kid8') === 1, '13: у ребёнка 8 лет «Школа, успеваемость и кружки» и «Дружеские встречи и занятия» на месте', r.kid8);
    check(BASE || !errors.length, 'страница: без ошибок', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 5. окна на телефоне ----------
  for (const [W, H] of [[390, 844], [360, 740]]) {
    const { pg, ctx, errors } = await open(browser, { width: W, height: H });
    await life(pg, 'ru', 34);
    await pg.evaluate(HELP);
    await pg.evaluate(() => { s.cash = 3e5; s.skill = 60; s.clock.fatigue = 45; T.job(48, s.housing.area === 'center' ? 'suburb' : 'center', 'accountant', 'far'); T.study('bachelor'); T.partner(); T.kid(4); T.kid(9); enrichLife(); render(); });
    const pos = () => pg.evaluate(() => { const m = document.querySelector('#modal'), mr = m.getBoundingClientRect(); const bs = [...m.querySelectorAll('button')].filter(b => b.offsetParent); return { open: m.open, ch: m.clientHeight, sh: m.scrollHeight, btn: bs.map(b => { const r = b.getBoundingClientRect(); return { t: b.innerText.trim().split('\n')[0].slice(0, 40), top: Math.round(r.top - mr.top), bottom: Math.round(r.bottom - mr.top) }; }) }; });
    await pg.evaluate(() => gate276({ label: 'Клуб «Шахматы»', hours: 6, area: 'club', go: () => {}, back: () => {} }));
    await pg.waitForTimeout(400);
    let p = await pos();
    const take = p.btn.find(b => /^Взять всё равно/i.test(b.t)), no = p.btn.find(b => /^Отказаться$/i.test(b.t)) /* 562: «Масло» — прописные */;
    check(take && no && take.bottom <= p.ch && no.bottom <= p.ch, W + '×' + H + ': «Неделя не сходится» — «Взять всё равно» и «Отказаться» на первом экране (' + (take ? take.top : '-') + ' и ' + (no ? no.top : '-') + ' из ' + p.ch + ')', p);
    const txt = await pg.evaluate(() => document.querySelector('#modal').textContent);
    check(/Ваши обязательства/.test(txt) && /Не хватит/.test(txt), W + '×' + H + ': обязательства и «Не хватит» остаются в окне (в «Подробнее»)');
    const lighten = await pg.evaluate(() => [...document.querySelectorAll('#modal button')].filter(b => /^(Работа: |Попросить |Учёба: )/i.test(b.innerText.trim())).length) /* 562: регистр «Масла» */;
    check(lighten >= 2, W + '×' + H + ': кнопки «облегчить неделю» на месте (' + lighten + ')');
    await pg.evaluate(() => closeModal());
    await pg.evaluate(() => loadMenu29());
    await pg.waitForTimeout(400);
    p = await pos();
    const first = p.btn.find(b => b.t !== '×'), rest = p.btn.find(b => /^Запланировать отдых/i.test(b.t));
    check(first && first.bottom <= p.ch && !/Нагрузка/i.test(first.t), W + '×' + H + ': «Нагрузка и восстановление» — первая кнопка («' + (first ? first.t : '-') + '», ' + (first ? first.top : '-') + ' из ' + p.ch + ') на первом экране, таблица недели под кнопками', p);
    const order = await pg.evaluate(() => { const m = document.querySelector('#modal'), d = m.querySelector('.detail20'), o = m.querySelector('.options'); return !!d && !!o && !!(o.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING); });
    check(order && /Обязательства/.test(await pg.evaluate(() => document.querySelector('#modal').innerText)), W + '×' + H + ': «Нагрузка»: все строки недели на месте, под кнопками', rest);
    await pg.evaluate(() => closeModal());
    // 10: «Открыть» своё дело
    await pg.evaluate(() => { s.cash = 5e7; const lang = country16[s.country][0]; path16().languages[lang] = 5; s.age = 34; enterpriseMenu152(); });
    await pg.evaluate(() => document.querySelectorAll('#modal .options button')[0].click()); await pg.waitForTimeout(150);
    await pg.evaluate(() => document.querySelectorAll('#modal .options button')[0].click()); await pg.waitForTimeout(500);
    p = await pos();
    const op = p.btn.find(b => /^Открыть$/i.test(b.t)) /* 562: регистр «Масла» */;
    check(op && op.bottom <= p.ch - 4, W + '×' + H + ': «Открыть» своё дело целиком на экране (' + (op ? op.bottom : '-') + ' из ' + p.ch + ')', p);
    check(BASE || !errors.length, W + '×' + H + ': без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass}/${pass + fail}` + (BASE ? ' (BASE=1: без fixes27513.js)' : ''));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
