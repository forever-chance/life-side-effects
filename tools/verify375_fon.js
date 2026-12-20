// Проверки сборки 375 «Фон II» (fixes375-data.js, fixes375.js; точечно — fixes350.js).
//   node tools/verify375_fon.js            — с индексом цен 294
//   INF=off node tools/verify375_fon.js    — без индекса
//   BASE=1 — index.html без fixes375*.js и fixes350.js из 374 (48f70e78): проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение (порядок, офлайн-список, кэш, text_audit), без Math.random и lookbehind.
//  1. Под webdriver без window.__fon375On — s побайтово как без файлов 375 (36 месяцев жизни).
//  2. Баг 350: «Как прошло прощание» — близость к умершему (мать, партнёр — да; дальний знакомый — нет).
//  3. Лимит зарисовок — 5 в год.
//  4. «Между делами» и «Вечер с увлечением» — реже и без повторов фраз; «Весточка» — реже, пауза, без повторов.
//  5. «Вернулся / Вернулась» — только самые близкие, реже, без повторов.
//  6. Мелочи близких — треть карточек, карточка — один раз.
//  7. Жизнь родни и чужие свадьбы — только о самых близких; «Помощь в быту» — рутина.
//  8. Помощь в быту: запись о дальнем — одна на ступень; «Помочь сейчас не получается» — без записи.
//  9. Дни рождения — один пункт в месяц (самый близкий), не показанный — без обиды, «Забыли» о родителе — без записи.
// 10. «Перекур с коллегами»: «устойчивый» — без окна; три отказа — мысль вместо окна.
// 11. Варианты одиночных фраз.
// 12. Приглашения друзей и местные события — квота.
// 13. Продолжение 274 снимает s.fon375; отрисовка не пишет; NaN нет; месяцы без ошибок.
// 14. Сцены питомцев — каждая раз за жизнь; «Тихий день рождения» — в круглые даты.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO375 = INDEX0.replace(/<script src="fixes375(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO375 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let OLD350 = null;
try { OLD350 = cp.execSync('git show 48f70e78:fixes350.js', { cwd: ROOT, maxBuffer: 1 << 26 }).toString(); } catch (e) { OLD350 = null; }
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 375, gender = 'f', on = true, index = INDEX, old350 = BASE, flags = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { if (on) window.__fon375On = 1; for (const k of Object.keys(flags)) window[k] = flags[k]; }, [on, flags]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    if (rel === 'fixes350.js' && old350 && OLD350) return r.fulfill({ status: 200, body: OLD350, headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = bond; } return p; };
    window.__adult = (age = 30, job = false) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = job ? generateJob() : null;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__heads = () => s.log.slice(); window.__new = (L0) => s.log.filter(e => !L0.includes(e));
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes375*.js, fixes350.js из 374' : 'код: fixes375*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes375-data.js'), j = order.indexOf('fixes375.js'), f73 = order.indexOf('fixes373.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > f73 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. fixes375-data.js и fixes375.js — после fixes373.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['fixes375.js', 'fixes375-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(14[6-9]|1[5-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.146 или новее)');
      check(BASE || /fixes350\.js\?v=375/.test(INDEX0), '0. fixes350.js — ?v=375');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes375-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'fixes375-data\.js'/.test(D('tools/text_audit.py')), '0. fixes375-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('fixes375.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\bchance\(|\bpick\(|\brnd\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('fixes375-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.fon375/.test(src), '0. продолжение 274 снимает s.fon375');
      check(BASE || /fixes375/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-375.txt')) && /verify375_fon/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-375.txt, release-suite');
    }

    if (want(1)) {
      // Без флага — s побайтово как без файлов 375 (fixes350.js — нынешний, его правка без 350 не действует).
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, old350: false, seed: 3751, country: 'de' });
        const r = await ev(pg, () => { for (let i = 0; i < 36; i++) __month(); render(); return { snap: SNAP(), fon: !!s.fon375 }; });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO375);
      check(!BASE && a.r && b.r && a.r.snap === b.r.snap && a.r.fon === false, '1. без window.__fon375On: 36 месяцев — s побайтово как без файлов 375, состояние не заводится', a.r && b.r && a.r.snap !== b.r.snap ? (await (async () => { const { pg, ctx } = await page(browser, { on: false }); const d = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); return d; })()) : a.r);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3752, flags: { __bg350On: 1 } });
    await ev(pg, () => { __adult(30); __month(); });

    if (want(2)) {
      const r = await ev(pg, () => {
        let called = 0; const keep = B350.told340; B350.told340 = () => { called++; };
        const mom = __person('Мать', 70, 60, 'f'); mom.alive = false;
        const P = __person('Партнер', 80, 31, 'm'); P.married = true; P.alive = false;
        const far = __person('Знакомый', 30); far.alive = false;
        const out = {};
        for (const [k, p] of [['mom', mom], ['P', P], ['far', far]]) { called = 0; told340(st340(), { k: 'funeral', who: p.id, hero: 'no', id: 'f' + k }, null, null, s.clock.ticks); out[k] = called; }
        B350.told340 = keep;
        s.people = s.people.filter(p => ![mom, P, far].includes(p));
        return out;
      });
      check(r && r.mom === 1 && r.P === 1 && r.far === 0, '2. прощание: новость о смерти матери и партнёра пишется (баг 350), о дальнем знакомом — нет', r);
    }

    if (want(3)) {
      const r = await ev(pg, () => {
        const y = year277(); const d = director277(); d.sk = [];
        y.sk = 4; const a = sketchOpen277(); y.sk = 5; const b = sketchOpen277();
        y.sk = 0; return { a, b };
      });
      check(r && r.a === true && r.b === false, '3. зарисовок — не больше 5 в год (было 8)', r);
    }

    if (want(4)) {
      const r = await ev(pg, () => {
        const p = __person('Друг', 70, 30, 'm'); p.name = 'Тест Друг375';
        const texts = [], hob = []; let calls = 0;
        const y0 = s.year, t0 = s.clock.ticks;
        s.hobbies = s.hobbies || {}; s.hobbies.reading = s.hobbies.reading || { sessions: 5, skill: 20 };
        for (let i = 0; i < 400; i++) {
          s.year = y0 + i; s.clock.ticks = t0 + i * 12; __room(); s.fix2739 = {}; calls++;
          const h = s.log[0]; log('Разговор между делами', p.name + ' выходит на связь между делами.', 'Самостоятельно');
          if (s.log[0] !== h && /^Между делами · /.test(s.log[0].title)) texts.push(s.log[0].text);
          __room(); const h2 = s.log[0]; log('Увлечение на свободный вечер', 'Вечер с увлечением.', 'Самостоятельно');
          if (s.log[0] !== h2 && /^Вечер с увлечением/.test(s.log[0].title)) hob.push(s.log[0].text);
        }
        s.year = y0; s.clock.ticks = t0;
        // «Весточка»: человек в архиве, 80 лет помесячно.
        const old = __person('Знакомый', 30, 40, 'f'); old.name = 'Тест Архив375';
        const keepA = archived27527; archived27527 = q => q === old || keepA(q);
        s.nostalgia27527 = { last: -100 }; const nt = [], nx = [];
        for (let t = t0; t < t0 + 960; t++) { __room(); const h = s.log[0]; nostalgia27527(t); if (s.log[0] !== h && /^Весточка · /.test(s.log[0].title)) { nt.push(t); nx.push(s.log[0].text.replace(/впервые за [^:]+:/, '')); } }
        archived27527 = keepA;
        s.people = s.people.filter(x => x !== p && x !== old);
        const gaps = nt.slice(1).map((t, i) => t - nt[i]);
        return { calls, talk: texts.length, talkU: new Set(texts).size, hob: hob.length, hobU: new Set(hob).size, nost: nt.length, nostU: new Set(nx).size, minGap: gaps.length ? Math.min(...gaps) : 99 };
      });
      check(r && r.talk >= 2 && r.talk <= 60 && r.talk === r.talkU, '4. «Между делами» — из своего набора жизни, ни одна фраза дважды (набор кончился — записей нет)', r);
      check(r && r.hob >= 1 && r.hob <= 60 && r.hob === r.hobU, '4. «Вечер с увлечением» — реже (было 50% лет), без повторов', r);
      check(r && r.nost >= 2 && r.nost <= 32 && r.nost === r.nostU && r.minGap >= 30, '4. «Весточка» — шанс .04, пауза от 30 месяцев, без повторов фраз', r);
    }

    if (want(5)) {
      const r = await ev(pg, () => {
        const mom = __person('Мать', 70, 62, 'f'); const fr = __person('Знакомый', 62, 40, 'm');
        const st = st2781(); st.told = {}; st.last = -9999; st.n = {};
        let near = 0, far = 0; const texts = [];
        for (let i = 0; i < 300; i++) {
          s.clock.ticks += 13; __room();
          const h = s.log[0]; w278Return({ p: mom, id: mom.id, k: 'vac', a: s.clock.ticks - 2, b: s.clock.ticks, cc: s.country, city: 'Казань' });
          if (s.log[0] !== h) { near++; texts.push(s.log[0].text.split(' ').slice(0, 7).join(' ')); }
          st.told[mom.id] = -9999; st.n = {};
          const h2 = s.log[0]; w278Return({ p: fr, id: fr.id, k: 'vac', a: s.clock.ticks - 2, b: s.clock.ticks, cc: s.country, city: 'Казань' });
          if (s.log[0] !== h2) far++;
        }
        s.people = s.people.filter(x => x !== mom && x !== fr);
        return { near, far, uniq: new Set(texts).size, gapAll: where2781Cfg.gapAll, chance: where2781Cfg.chance };
      });
      check(r && r.far === 0 && r.near >= 1 && r.near <= 6, '5. «Вернулся / Вернулась» — только о самых близких, реже, фраз из своего набора', r);
      check(r && r.gapAll === 4 && r.chance === .35, '5. числа where2781Cfg после вызова — прежние', r);
    }

    if (want(6)) {
      const r = await ev(pg, () => {
        let out_child = null;
        s.people = s.people.filter(p => p.role !== 'Друг');
        const ps = []; for (let i = 0; i < 6; i++) { const p = __person('Друг', 75, 35); p.agency55 = p.agency55 || {}; p.agency55.interests = []; ps.push(p); }
        s.moments59 = null;
        const ids = new Set(momentCandidates59().filter(r => r.kind === 'news').map(r => r.card[0]));
        const all = new Set(everydayNews59.map(c => c[0]));
        const one = [...ids][0]; st375().mc[one] = 1;
        const again = momentCandidates59().some(r => r.kind === 'news' && r.card[0] === one);
        // Детские мелочи родни-детей: треть карточек и раз за жизнь; свои детства героя — как были.
        const kids = []; for (let i = 0; i < 3; i++) { const k = __person('Брат', 60, 4); k.bio27 = k.bio27 || { parents: [], children: [], history: [] }; kids.push(k); }
        const keepK = kin27; kin27 = p => kids.includes(p) || keepK(p);
        const cr = momentCandidates59().filter(r => r.kind === 'child' && kids.some(k => k.id === r.actor)).map(r => r.card[0]);
        kin27 = keepK; s.people = s.people.filter(p => !kids.includes(p));
        out_child = { n: cr.length, cards: new Set(cr).size, all: childMoments59.filter(c => 4 >= c[3] && 4 <= c[4]).length };
        s.people = s.people.filter(p => !ps.includes(p));
        return { n: ids.size, all: all.size, again, child: out_child };
      });
      check(r && r.n > 0 && r.n <= r.all * .5 && r.again === false, '6. мелочи близких — треть карточек на жизнь, карточка — один раз', r);
      check(r && r.child && r.child.cards <= r.child.all * .7 && r.child.cards >= 1, '6. детские мелочи родни-детей — свой набор жизни', r && r.child);
    }

    if (want(7)) {
      const r = await ev(pg, () => {
        const far = __person('Знакомый', 55); far.name = 'Тест Дальний375';
        const bro = __person('Брат', 30); bro.name = 'Тест Брат375';
        const out = {};
        out.farPet = kinChange277('Тест Дальний375: своя жизнь', 'Питомец Барсик умер от старости.', 'Жизнь близких');
        out.broPet = kinChange277('Тест Брат375: своя жизнь', 'Питомец Барсик умер от старости.', 'Жизнь близких');
        out.help = kinChange277('Тест Брат375: своя жизнь', 'Договорились о помощи: помощник за ваш счёт.', 'Жизнь близких');
        const a = __person('Знакомый', 45, 30, 'm'), b = __person('Знакомый', 20, 30, 'f');
        const L0 = __heads(); marrySoc270(a, b); out.farWed = __new(L0).filter(e => /^Свадьба · /.test(e.title)).length;
        const c = __person('Сестра', 50, 33, 'f'), d = __person('Знакомый', 20, 33, 'm');
        const L1 = __heads(); __room(); marrySoc270(c, d); out.sisWed = __new(L1).filter(e => /^Свадьба · /.test(e.title)).length;
        out.married = !!a.npcMarried54;
        s.people = s.people.filter(p => ![far, bro, a, b, c, d].includes(p));
        return out;
      });
      check(r && r.farPet === false && r.broPet === 'Не стало питомца' && r.help === false, '7. жизнь родни — запись только о самых близких, «Помощь в быту» — рутина', r);
      check(r && r.farWed === 0 && r.sisWed === 1 && r.married, '7. чужая свадьба — запись только о близких, брак заключается всё равно', r);
    }

    if (want(8)) {
      const r = await ev(pg, () => {
        const g = __person('Бабушка', 60, 82, 'f'); const list = cities[s.country]; g.city18 = list.find(c => c !== residenceCity());
        g.aging58 = g.aging58 || {}; const out = [];
        const ask = need => { g.aging58.need = need; const title = g.name + ': нужна помощь в быту'; generations58().requests.push({ id: 'r' + need + Math.random(), person: g.id, status: 'offered', title }); __room(); const h = s.log[0]; log(title, 'Можно выделить время, договориться с родственником или оплатить помощника.', 'Семья', true); out.push(s.log[0] !== h); };
        ask(2); ask(2); ask(5); ask(5); g.city18 = residenceCity(); g.aging58.need = 5; ask(5); ask(8);
        const h = s.log[0]; log('Помочь сейчас не получается', 'Тест: сейчас не готова.', 'Финансы'); const refusal = s.log[0] !== h;
        s.people = s.people.filter(p => p !== g);
        return { out, refusal };
      });
      check(r && r.out.join() === 'true,false,true,false,false,true', '8. «нужна помощь в быту» — одна запись на ступень потребности (далеко и рядом)', r);
      check(r && r.refusal === false, '8. «Помочь сейчас не получается» — без записи', r);
    }

    if (want(9)) {
      const r = await ev(pg, () => {
        const out = {};
        const keepW = window.__wed359On, keepB = window.__bday361On; window.__wed359On = 1; window.__bday361On = 1;
        st359(); st361();
        const P = __person('Партнер', 80, 31, 'm'); P.cohabit = true;
        const keepCP = currentPartner; currentPartner = () => P;
        const m = s.clock.month; P.birthMonth = m;
        const mom = __person('Мать', 70, 60, 'f'); mom.birthMonth = m;
        const items = () => decisionItems24().filter(i => ['w359', 'b361'].includes(i?.ref?.kind)).map(i => i.ref.id);
        out.both = items();
        // Месяц прошёл без ответа: о матери (не показана) — без обиды и записи; о партнёре — как было.
        const sm = mom.inner.strain, sp = P.inner.strain;
        const T = t359(); s.clock.ticks += 1; const L0 = __heads();
        for (const x of pdList359(T, m, s.year)) if (!st359().dt[x.key]) pdMiss359(x, false);
        out.momStrain = mom.inner.strain - sm; out.momDt = st359().dt['pb|' + mom.id + '|' + s.year];
        out.forgot = __new(L0).filter(e => /^Забыли · /.test(e.title)).map(e => e.title);
        // Без партнёра — мать единственная, показана; не ответили — обида может быть, но без «Забыли».
        currentPartner = () => null; s.people = s.people.filter(p => p !== P);
        s.clock.ticks -= 1; st359().dt = {}; out.momOnly = items();
        s.clock.ticks += 1; const L1 = __heads();
        s.wed359.fg = {}; for (const x of pdList359(T, m, s.year)) if (!st359().dt[x.key]) pdMiss359(x, false);
        out.forgot2 = __new(L1).filter(e => /^Забыли · /.test(e.title)).length;
        s.clock.ticks -= 1;
        currentPartner = keepCP; window.__wed359On = keepW; window.__bday361On = keepB;
        s.people = s.people.filter(p => p !== mom);
        return out;
      });
      check(r && r.both && r.both.length === 1 && /^pb\|/.test(r.both[0]) && r.momOnly && r.momOnly.length === 1, '9. дни рождения — в «Ожидают ответа» один пункт в месяц (самый близкий)', r);
      check(r && r.momStrain === 0 && r.momDt === 'q375', '9. не показанный пункт — не «забыт»: без обиды', r);
      check(r && r.forgot2 === 0, '9. «Забыли» о родителе — без записи', r);
    }

    if (want(10)) {
      const r = await ev(pg, () => {
        const out = {};
        const H = habits78(); s.habitBent2772 = { smoke: 'resist', drink: null }; H.smoke.strength = 0;
        s.pending = []; queueOnce({ type: 'habit78', kind: 'smoke', context: 'work' }); out.resist = s.pending.some(q => q.type === 'habit78');
        s.habitBent2772 = { smoke: null, drink: null }; delete s.fon375.hb;
        const shown = [];
        for (let i = 0; i < 6; i++) { s.clock.ticks += 4; s.pending = []; queueOnce({ type: 'habit78', kind: 'smoke', context: 'work' }); shown.push(s.pending.some(q => q.type === 'habit78')); }
        out.shown = shown; s.pending = [];
        s.job = s.job || generateJob(); s.cash = 1e6;
        const L = candidateList2771().filter(c => c.key === 'tempt:375smoke'); out.thought = L.length; out.text = L[0] && L[0].make().text;
        H.smoke.used = s.clock.ticks; s.clock.ticks += 4; queueOnce({ type: 'habit78', kind: 'smoke', context: 'work' }); out.after = s.pending.some(q => q.type === 'habit78');
        s.pending = []; H.smoke.used = -99; H.smoke.strength = 0;
        return out;
      });
      check(r && r.resist === false, '10. «устойчивый» к курению без привычки — окна «Перекур с коллегами» нет', r);
      check(r && r.shown.join() === 'true,true,true,false,false,false' && r.thought === 1 && r.text, '10. три отказа подряд — дальше мысль, а не окно', r);
      check(r && r.after === true, '10. снова закурили — окна возвращаются', r);
    }

    if (want(11)) {
      const r = await ev(pg, () => {
        const out = {};
        const rec = new Set(), off = new Set(), nb = new Set();
        for (let i = 0; i < 40; i++) {
          s.clock.ticks++; __room(); log('Восстановление завершено', 'Обычная нагрузка снова доступна.', 'Здоровье'); rec.add(s.log[0].text);
          __room(); log('Работодатель предлагает новые условия', 'Повышение зарплаты. Можно принять или отклонить в разделе текущей работы. До согласия условия не меняются.', 'Карьера', true); off.add(s.log[0].text);
          __room(); log('Новое знакомство · Тест', 'Соседи. Теперь можно продолжить общение.', 'Общение'); nb.add(s.log[0].text);
        }
        const p = __person('Брат', 60, 35, 'm'); p.name = 'Тест Брат375п';
        const pet = new Set(); for (let i = 0; i < 30; i++) { s.clock.ticks++; const c = lifeNote2722('Питомец Барсик умер от старости.', p.name); pet.add(c.text); }
        s.people = s.people.filter(x => x !== p);
        out.rec = rec.size; out.off = off.size; out.nb = nb.size; out.pet = pet.size; out.offText = [...off][0];
        return out;
      });
      check(r && r.rec >= 4 && r.off >= 4 && r.nb >= 4 && r.pet >= 3 && /^Повышение зарплаты\. /.test(r.offText), '11. одиночные фразы — по нескольку вариантов', r);
    }

    if (want(12)) {
      const r = await ev(pg, () => {
        const out = { soc: 0, loc: 0 }, T = []; const f = __person('Друг', 80, 30);
        s.fon375.inv = [];
        for (let i = 0; i < 60; i++) {
          s.clock.ticks++; s.social49 = null; const q = socialInvite49(f); if (q) { out.soc++; T.push(s.clock.ticks); }
          const was = s.localEvent99?.id; s.localEvent99 = null; localEvent99(); if (s.localEvent99 && s.localEvent99.id !== was) { out.loc++; T.push(s.clock.ticks); }
        }
        out.n = T.length; out.minGap = Math.min(...T.slice(1).map((t, i) => t - T[i]));
        s.people = s.people.filter(x => x !== f);
        return out;
      });
      check(r && r.n === r.soc + r.loc && r.n <= 15 && r.n >= 5 && r.minGap >= 4, '12. приглашения друзей и местные события вместе — не больше одного за 4 месяца', r);
    }

    if (want(14)) {
      const r = await ev(pg, () => {
        const out = {};
        // Сцены питомцев: каждая — раз за жизнь, реже.
        const pet = { id: 'pet375', kind: 'cat', name: 'Мурка', sex38: 'f', months: 30, owner: 'player', episode81: {} };
        s.pets = [pet]; const keepO = ownedPet79; ownedPet79 = id => id === 'pet375' ? pet : keepO(id);
        const titles = []; let n = 0;
        for (let i = 0; i < 600; i++) { s.clock.ticks++; __room(); petFamily79().episodeTick81 = -1; const h = s.log[0]; petHomeEpisodes81(); if (s.log[0] !== h) { n++; titles.push(s.log[0].title); } }
        ownedPet79 = keepO; s.pets = [];
        out.n = n; out.uniq = new Set(titles).size; out.scenes = petScenes277.length;
        // «Тихий день рождения» — только в круглые даты.
        const keepW = window.__wed359On; window.__wed359On = 1;
        const z = st359(); z.bdq = 20; const ages = [];
        const keepR = remembers359; remembers359 = () => [{ id: 'x', name: 'Тест' }];
        for (let a = 31; a <= 60; a++) { __room(); const h = s.log[0]; bday359(a); if (s.log[0] !== h && /^Тихий день рождения/.test(s.log[0].title)) ages.push(a); }
        remembers359 = keepR; window.__wed359On = keepW;
        out.ages = ages; out.gap = wed359Cfg.bday.recGap;
        return out;
      });
      check(r && r.n >= 3 && r.n === r.uniq && r.n <= r.scenes, '14. сцены питомцев — каждая раз за жизнь', r);
      check(r && r.ages.every(a => a % 10 === 0) && r.ages.length >= 1 && r.gap.join() === '3,5', '14. «Тихий день рождения» — записью только в круглые даты', r);
    }

    if (want(13)) {
      const P2 = await page(browser, { country: 'de', seed: 3753, flags: { __bg350On: 1 } });
      const r = await ev(P2.pg, () => {
        __adult(30, true); for (let i = 0; i < 30; i++) __month();
        render(); const A = SNAP(); render(); decisionItems24(); const B = SNAP();
        const keep = B375.transformLife274; B375.transformLife274 = () => 1; const F = { fon375: { v: 1 } }; transformLife274(F, {}); const gone = !('fon375' in F); B375.transformLife274 = keep;
        return { same: A === B, diff: A === B ? [] : __diff(A, B), gone, bad: __bad(), st: !!s.fon375 };
      });
      check(r && r.same, '13. отрисовка ничего не пишет', r && r.diff);
      check(r && r.gone, '13. продолжение 274 снимает s.fon375', r);
      check(r && r.bad && r.bad.length === 0, '13. NaN нет', r && r.bad);
      check(errors.length === 0 && P2.errors.length === 0, '13. ошибок страницы нет', [...errors, ...P2.errors].slice(0, 3));
      await P2.ctx.close();
    }
    await ctx.close();
  } catch (e) { fail++; console.log('FAIL исключение', String(e && e.stack || e).slice(0, 800)); }
  finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
