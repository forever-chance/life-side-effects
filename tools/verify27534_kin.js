// Проверки сборки 275.34 (fixes27534.js): «Партнёр близкого» называет, чей он партнёр.
//   node tools/verify27534_kin.js          — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27534.js: видно, что ловят проверки.
// Что проверяется:
//  1. Подписи: муж сестры, партнёрша брата (не в браке), партнёр мамы — родня; муж подруги, партнёрша знакомого — не родня
//     (с именем близкого в «Кем приходится», «Люди», выборе гостей); муж родственницы без записи в древе; человек без связи —
//     «Партнёрша близкого»; хранимые роли прежние.
//  2. Карточка человека («Кем приходится»), список «Люди», склонение («Живёте у …»), выбор гостей (подпись, окно на 390 px).
//  3. 12 месяцев без ошибок на странице и NaN.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27534\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const errors = [];

async function page(browser, seed = 2757) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(seed => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ru'); set('startAge', '18'); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
    window.__lab = p => typeof kinLabel2757 === 'function' ? kinLabel2757(p) : (kinLabel274(p) || roleWord2731(p));
    window.__btns = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => {
      const own = [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('') || b.textContent;
      return { label: (b.classList.contains('fix273') ? (b.querySelector('small')?.textContent || '') : own).replace(/\s+/g, ' ').trim(), off: !!b.disabled };
    });
    // Семья: мама, папа, бабушка (мамина мама) и её мама, тётя с мужем, двоюродная сестра с мужем, сестра и её дочь, супруг
    // игрока с родителями, друг. Роли — как в игре (у двоюродной «Родственник», у мужа тёти «Партнёр близкого»).
    window.__family = spouseGender => {
      const mk = (role, age, g, extra = {}) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); Object.assign(p, extra); p.inner = { trust: 60, affection: 60, strain: 5, desire: 50 }; p.privateCash = 20000; p.professionalYears = 5; p.want = Object.keys(personalWants)[0]; s.people.push(p); return p; };
      s.people.length = 0;
      const mother = mk('Мать', 64, 'f'), father = mk('Отец', 66, 'm'), gran = mk('Бабушка', 88, 'f'), ggran = mk('Родственник', 100, 'f'), aunt = mk('Тетя', 60, 'f'),
        auntH = mk('Партнёр близкого', 62, 'm'), cous = mk('Родственник', 35, 'f'), sis = mk('Сестра', 38, 'f'), niece = mk('Племянница', 12, 'f'), cousH = mk('Партнёр близкого', 37, 'm'),
        spouse = mk('Партнер', 38, spouseGender, { married: true, partnerSince: 2020, cohabit: true, sceneFlags: {}, sharedPlace: 'Дома' }),
        mil = mk('Родственник', 68, 'f'), fil = mk('Родственник', 70, 'm'), friend = mk('Друг', 70, 'f', { bond: 70 }), acq = mk('Знакомый', 71, 'm', { bond: 70 });
      familyState27();
      for (const p of s.people) if (!p.bio27 && p !== friend && p !== acq) p.bio27 = { parents: [], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .3, childrenWish: .3, last: s.clock.ticks, born: s.clock.ticks - p.age * 12, health: 90 };
      for (const p of s.people) if (p.bio27) { p.bio27.parents = []; p.bio27.children = []; }
      const link = (c, ps) => { c.bio27.parents = ps.map(x => x.id); for (const x of ps) if (!x.bio27.children.includes(c.id)) x.bio27.children.push(c.id); };
      link(mother, [gran]); link(gran, [ggran]); link(aunt, [gran]); link(cous, [aunt, auntH]); link(sis, [mother, father]); link(niece, [sis]); link(spouse, [mil, fil]);
      s.family27.unions = [{ id: 'u1', a: aunt.id, b: auntH.id, status: 'together', married270: true, since: 0 }, { id: 'u2', a: cous.id, b: cousH.id, status: 'together', married270: true, since: 0 }];
      enrichLife();
      window.__fam = { mother, father, gran, ggran, aunt, auntH, cous, sis, niece, cousH, spouse, mil, fil, friend, acq };
      window.__roles0 = Object.fromEntries(Object.entries(window.__fam).map(([k, p]) => [k, p.role]));
    };
  }, seed);
  return pg;
}

async function setup(browser) {
  const pg = await page(browser, 27534);
  await pg.evaluate(() => {
    const mk = (role, age, g, extra = {}) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); Object.assign(p, extra); p.inner = { trust: 60, affection: 60, strain: 5, desire: 50 }; p.privateCash = 20000; p.professionalYears = 5; p.want = Object.keys(personalWants)[0]; p.country = s.country; s.people.push(p); return p; };
    s.people.length = 0;
    const mother = mk('Мать', 62, 'f', { bond: 80 }), father = mk('Отец', 64, 'm', { bond: 80 }),
      sis = mk('Сестра', 36, 'f', { bond: 70 }), sisH = mk('Партнёр близкого', 38, 'm', { bond: 60 }),
      bro = mk('Брат', 30, 'm', { bond: 70 }), broG = mk('Партнёр близкого', 28, 'f', { bond: 55 }),
      momP = mk('Партнёр близкого', 63, 'm', { bond: 50 }),
      friendF = mk('Друг', 33, 'f', { bond: 75 }), friendH = mk('Партнёр близкого', 35, 'm', { bond: 60 }),
      acq = mk('Знакомый', 40, 'm', { bond: 50 }), acqW = mk('Партнёр близкого', 39, 'f', { bond: 45 }),
      lone = mk('Партнёр близкого', 41, 'f', { bond: 40 }),
      dist = mk('Родственник', 50, 'f', { bond: 50 }), distH = mk('Партнёр близкого', 52, 'm', { bond: 40 });
    familyState27();
    for (const p of [mother, father, sis, bro, momP, sisH, broG, dist, distH]) if (!p.bio27) p.bio27 = { parents: [], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .3, childrenWish: .3, last: s.clock.ticks, born: s.clock.ticks - p.age * 12, health: 90 };
    for (const p of s.people) if (p.bio27) { p.bio27.parents = []; p.bio27.children = []; }
    const link = (c, ps) => { c.bio27.parents = ps.map(x => x.id); for (const x of ps) if (!x.bio27.children.includes(c.id)) x.bio27.children.push(c.id); };
    link(sis, [mother, father]); link(bro, [mother, father]);
    s.family27.unions = [];
    // Пары NPC — как в игре (autonomy55 / continue2742): agency55.partner в обе стороны, брак — npcMarried54 у обоих.
    const pair = (a, b, married) => { adultState55(a).partner = b.id; adultState55(b).partner = a.id; a.unavailable18 = b.unavailable18 = true; if (married) a.npcMarried54 = b.npcMarried54 = true; };
    pair(sis, sisH, true); pair(bro, broG, false); pair(mother, momP, false); pair(friendF, friendH, true); pair(acq, acqW, false); pair(dist, distH, true);
    window.__p = { mother, father, sis, sisH, bro, broG, momP, friendF, friendH, acq, acqW, lone, dist, distH };
    window.__roles0 = Object.fromEntries(Object.entries(window.__p).map(([k, p]) => [k, p.role]));
    if ($('#modal').open) closeModal();
  });
  return pg;
}

(async () => {
  const browser = await chromium.launch();
  try {
    const pg = await setup(browser);
    const L = await pg.evaluate(() => {
      const P = __p, o = {};
      for (const k of ['sisH', 'broG', 'momP', 'friendH', 'acqW', 'lone', 'distH']) o[k] = { l: kinLabel2757(P[k]), w: typeof kinLabelWho27534 === 'function' ? kinLabelWho27534(P[k]) : kinLabel2757(P[k]), role: P[k].role, name: P[k].name };
      o.names = { friendF: P.friendF.name, acq: P.acq.name, dist: P.dist.name };
      return o;
    });
    console.log('     подписи:', JSON.stringify(Object.fromEntries(Object.entries(L).filter(([k]) => k !== 'names').map(([k, v]) => [k, v.w]))));
    check(L.sisH.l === 'Зять' && L.sisH.w === 'Зять', 'муж сестры (в браке, родня по древу) — «Зять» (подпись дерева 274), без имени', L.sisH);
    check(L.broG.l === 'Партнёрша брата' && L.broG.w === 'Партнёрша брата', 'девушка брата (не в браке) — «Партнёрша брата»', L.broG);
    check(L.momP.l === 'Отчим' || L.momP.l === 'Партнёр мамы', 'партнёр мамы (не в браке) — родня по древу', L.momP);
    check(L.friendH.l === 'Муж подруги' && L.friendH.w === 'Муж подруги (' + L.names.friendF + ')', 'муж подруги — «Муж подруги (Имя подруги)» с именем', L.friendH);
    check(L.acqW.l === 'Партнёрша знакомого' && L.acqW.w === 'Партнёрша знакомого (' + L.names.acq + ')', 'партнёрша знакомого — с именем', L.acqW);
    check(L.lone.l === 'Партнёрша близкого' && L.lone.w === 'Партнёрша близкого', 'без связи — «Партнёрша близкого», без ошибки', L.lone);
    check(L.distH.l === 'Муж родственницы' && L.distH.w === 'Муж родственницы (' + L.names.dist + ')', 'муж родственницы без записи в древе — с именем', L.distH);
    check(['sisH', 'broG', 'momP', 'friendH', 'acqW', 'lone', 'distH'].every(k => L[k].role === 'Партнёр близкого'), 'хранимая роль у всех — «Партнёр близкого»', Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v.role])));
    const same = await pg.evaluate(() => Object.entries(__roles0).every(([k, r]) => __p[k].role === r));
    check(same, 'p.role не меняется');

    // Карточка человека и список «Люди».
    const card = await pg.evaluate(() => {
      const o = {};
      personDetail(__p.friendH.id);
      o.card = document.querySelector('#modal').textContent.replace(/\s+/g, ' ');
      closeModal();
      o.list = ['friendH', 'sisH', 'lone'].map(k => (npcCard(__p[k]).match(/<div class="eyebrow">([^<]*)<\/div>/) || [])[1]);
      o.gen = roleGenitive268(__p.friendH);
      o.genSis = roleGenitive268(__p.sisH);
      o.genLone = roleGenitive268(__p.lone);
      return o;
    });
    check(/Муж подруги \(/.test(card.card), 'карточка: «Муж подруги (Имя)»', card.card.slice(0, 500));
    check(/^Муж подруги \(/.test(card.list[0] || '') && /^Зять · /.test(card.list[1]) && /^Партнёрша близкого · /.test(card.list[2]), 'список «Люди»: подписи над именем', card.list);
    check(card.gen === 'мужа подруги' && card.genSis === 'зятя', 'склонение: «мужа подруги», «зятя»', [card.gen, card.genSis, card.genLone]);

    // Выбор гостей.
    const g = await pg.evaluate(() => {
      const spec = { pool: [__p.friendF, __p.friendH, __p.sisH, __p.broG, __p.acqW, __p.lone, __p.momP], isOn: () => false, toggle() {}, label: p => 'Пригласить · ' + p.name, disabled: () => false, reopen() {}, othersTitle: 'Другие', othersText: () => '' };
      const r = guestPicker27517(spec);
      return { opts: (r.opts || []).map(o => ({ label: o.label, hint: o.hint || o.sub || o.small || '' })), keys: Object.keys(r.opts?.[0] || {}) };
    });
    const hintFor = n => { const o = g.opts.find(o => o.label === 'Пригласить · ' + n); return o && o.hint; };
    console.log('     гости:', JSON.stringify(g.opts.map(o => o.label + ' — ' + o.hint)).slice(0, 1000), g.keys);
    check(g.opts.length >= 6, 'выбор гостей собрался', g.opts.length);
    check((hintFor(L.friendH.name) || '').startsWith('муж подруги (' + L.names.friendF + ')'), 'гости: «муж подруги (Имя)»', hintFor(L.friendH.name));
    check((hintFor(L.sisH.name) || '').startsWith('зять'), 'гости: «зять»', hintFor(L.sisH.name));

    // Окно гостей на экране 390 px: подпись помещается, окно не шире экрана.
    const ui = await pg.evaluate(() => {
      const P = __p;
      s.people = [P.friendF, P.friendH, P.sis, P.sisH, P.bro, P.broG];
      creative47().works.push({ id: 'w-x', title: 'Тест', track: 'theatre', quality: 70, tick: s.clock.ticks, kind: 'paid', country: s.country });
      const q = notice61('public', 'Премьера спектакля «Тест»', 'Работа готова.', { sourceTask: 'w-x', track: 'theatre', country: s.country, city: residenceCity(), guests: [] }, s.clock.ticks + 6);
      publicEventMenu61(q.id);
      const m = document.querySelector('#modal');
      const btns = [...m.querySelectorAll('.options button')];
      const target = btns.find(b => b.textContent.includes(P.friendH.name));
      const r = target?.getBoundingClientRect();
      return { found: !!target, text: target?.textContent.replace(/\s+/g, ' ').trim(), right: r && Math.round(r.right), vw: innerWidth, sw: m.scrollWidth, cw: m.clientWidth, h: r && Math.round(r.height) };
    });
    check(ui.found && /муж подруги \(/i.test(ui.text || ''), 'окно премьеры: у мужа подруги подпись «муж подруги (Имя)»', ui);
    check(ui.found && ui.right <= ui.vw && ui.sw <= ui.cw + 1, 'на 390 px карточка гостя не шире экрана', ui);

    await pg.evaluate(() => { s.pending = []; if ($('#modal').open) closeModal(); __months(12); });
    const nan = await pg.evaluate(() => { const bad = []; JSON.stringify(s, (k, v) => { if (typeof v === 'number' && !isFinite(v)) bad.push(k); return v; }); return bad.slice(0, 5); });
    check(nan.length === 0, '12 месяцев: нет NaN', nan);
    await pg.context().close();
  } finally {
    check(errors.length === 0, 'ошибок на странице нет', errors.slice(0, 3).join(' | '));
    await browser.close();
  }
  console.log(`\n${pass}/${pass + fail}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
