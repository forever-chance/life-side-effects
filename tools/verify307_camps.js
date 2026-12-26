// Проверки сборки 307 «Лагеря» (camps307-data.js, camps307.js, camps307-win.js). Без сервера:
//   node tools/verify307_camps.js      BASE=1 — index.html без camps307*.js (проверки сборки падают)
//   INF=off — без индекса цен 294
// 0. Подключение, ?v=, offline, кэш, CLAUDE.md, CHANGES-307.txt, тексты владелице, без lookbehind и случайных чисел,
//    классы в director277-data.js, text_audit.
// 1. 25 стран: сезоны, виды, цены; смены на год вперёд у каждой страны; классы записей «Лагерь».
// 2. Окно «Выбрать лагерь» (карточка 273): смены, фильтры, карточка смены; «хочет ли ребёнок»; запись на смену.
// 3. Деньги: строка «Лагерь · Имя» и monthlyBudget в месяц отъезда, списание = цена на карточке; ребёнок на смене с
//    проживанием не ест дома (childBudget150); прогноз на 6 месяцев = факт; дневной лагерь — дорога в неделе 276.
// 4. Просьба ребёнка: смена в тексте; отправить нельзя — «Пообещать на ближайшую смену»; пункт «Ожидают ответа»;
//    сдержали — запись; нарушили — запись, доверие ниже, ребёнок помнит; прежние подписи кнопок и choose(0…2).
// 5. Звонок «заберите меня» — окно, все кнопки; возвращение — «Из лагеря · Имя», друг, навык, «снова» / «не поеду»,
//    просьба снова — та же смена.
// 6. Герой-ребёнок: родители отправляют по деньгам семьи, окно «Лагерь» (поехать / остаться / с другом), платят
//    родители, звонок домой, рассказ-итог.
// 7. Старое сохранение: смена без v307 доигрывается прежним кодом. 8. Случайные числа игры не тратятся; отрисовка не
//    пишет в s. 9. Телефон 360×740: без горизонтальной прокрутки. 10. Короткий прогон: NaN, ошибки.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); /* 388: детерминизм — счётчик Date.now до «Родиться» зависел от нагрузки машины (зерно жизни), и в части прогонов дети за три года ни разу не просились в лагерь */
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="camps307(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ck = (f, label, extra = '') => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } check(ok, label, extra); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 600) }; } };

async function page(browser, { seed = 307, country = 'nl', gender = 'm', viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth();
    Math.random = seeded269(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__calm = rand => () => .1 + .89 * rand();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if (s.director277?.g) s.director277.g.held = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    // Месяц без очистки очереди: какие окна 307 встали.
    window.__month307 = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); const q = [...(s.pending || []), ...((s.director277?.g?.held || []).map(h => h.q))].filter(q => q && /307$/.test(q.type || '')); s.pending = []; if (s.director277?.g) s.director277.g.held = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } return q; };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; p.inner.affection = 60; } return p; };
    window.__set = (p, ids) => { characterData43(p); p.character43.ids = ids.slice(); p.traitsOpen2772 = 1; };
    // Взрослый герой со своим жильём и детьми.
    window.__parentHero = ({ age = 40, kids = [10], cash = 1e6, cc = s.country } = {}) => {
      s.country = cc; s.birthCountry = cc; if (s.housing) { s.housing.country = cc; s.housing.city = cities[cc][0]; }
      s.age = age; s.birthYear = s.year - age; s.cash = cash;
      s.people = s.people.filter(p => !['Ребенок', 'Партнер', 'Мать', 'Отец'].includes(p.role));
      const ks = kids.map((a, i) => { const k = __person('Ребенок', 60, a, i % 2 ? 'f' : 'm'); k.birth49 = { method: 'birth', parents: ['player'] }; return k; });
      try { familyState27(); } catch (e) {}
      for (const k of ks) { k.bio27 ??= {}; k.bio27.parents = ['player']; k.country = s.country; k.city18 = residenceCity(); __set(k, []); childState55(k); }
      try { activateHome(); } catch (e) {}
      s.housing.mode = 'rent'; s.housing.active = true; s.housing.occupant = null;
      delete s.camps307; if (s.family54) s.family54.camps = [];
      if (s.director277) s.director277.y = null;
      return ks.map(k => k.id);
    };
    // Герой-ребёнок у родителей.
    window.__kidHero = ({ age = 10, cc = s.country, pcash = 1e6, bg = 'mid' } = {}) => {
      s.country = cc; s.birthCountry = cc; s.background = bg;
      s.age = age; s.birthYear = s.year - age; s.cash = 0; s.job = null;
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      const M = __person('Мать', 60, 38, 'f'), F = __person('Отец', 60, 40, 'm');
      for (const p of [M, F]) { p.country = cc; p.city18 = cities[cc][0]; __set(p, []); p.privateCash = pcash; p.finance17 = { incomeRatio: 1.4, expenseRatio: .45, obligations: 0, educationPriority: .65 }; }
      try { familyState27(); ensureFamily17(); } catch (e) {}
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: cities[cc][0], active: true, propertyId: null, country: cc });
      delete s.camps307; if (s.director277) s.director277.y = null;
      return { M: M.id, F: F.id };
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].map(b => (b.childNodes[0]?.textContent || '').trim()).filter((x, i, a) => x && a.indexOf(x) === i);
    window.__btns = () => [...document.querySelectorAll('#modal .options button, #modal .main273 button')].filter((b, i, a) => a.findIndex(x => (x.childNodes[0]?.textContent || '').trim() === (b.childNodes[0]?.textContent || '').trim()) === i).map(b => ({ l: (b.childNodes[0]?.textContent || '').trim(), d: b.disabled, h: [...b.querySelectorAll('small')].map(x => x.textContent).join(' | ') }));
    window.__btn = l => [...document.querySelectorAll('#modal button')].find(b => (b.childNodes[0]?.textContent || '').trim() === l);
    window.__click = l => { const b = __btn(l); if (!b || b.disabled) return false; b.click(); return true; };
    window.__clickRe = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((b.childNodes[0]?.textContent || '').trim()) && !b.disabled); if (!b) return false; b.click(); return true; };
    window.__win = () => ({ title: ($('#modal .title273')?.textContent || $('#modal h2')?.textContent || ''), labels: __labels(), btns: __btns(), text: $('#modal').innerText, open: $('#modal').open });
    window.__open = q => { __close(); s.pending = [q]; resolvePending(); return __win(); };
    window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.filter(x => !/\.(nan|NaN)/.test(x)); };
    window.__bad = t => /undefined|null|NaN|\{[A-Za-z]+\}|\[[^\]]*\|[^\]]*\]|<[^>]*\|[^>]*>/.test(t) || window.__empty(t);
    // Пустые подстановки: «— ,», «: ,», «, .», «· » в конце строки, ««»».
    window.__empty = t => /— ,|: ,|, \.|, ,|·\s*$|·\s*\n|«»/m.test(String(t || ''));
    window.__logs = re => (s.log || []).filter(e => re.test(e.title || ''));
    // Смена с проживанием через 2–6 месяцев (свой вид — в нужном интересе).
    window.__stay = (kid, fmt = 'stay', from = 2) => upcoming307(s.country, s.clock.ticks + from, 10).find(sh => sh.fmt === fmt && why307(kid, sh).length === 0);
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без camps307*.js' : 'код: camps307*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const w = order.indexOf('camps307-win.js'), d = order.indexOf('camps307-data.js'), c = order.indexOf('camps307.js'), st = order.indexOf('storage304.js'), b = order.indexOf('bootstrap61.js');
    check(w > order.indexOf('parents303-win.js') && w > order.indexOf('childhood300-win.js') && w < order.indexOf('gate277b.js'), '0. camps307-win.js — после parents303-win.js, до gate277b.js');
    check(d > order.indexOf('parents303.js') && d > order.indexOf('jobs305.js') && c === d + 1 && c < st && st === b - 1 && require('./order_check').tail(order, c, st) /* 275.75: общая проверка порядка */ /* 308: wallets308 — между camps307 и forks306 */, '0. camps307-data.js и camps307.js — после jobs305.js, последними перед storage304.js (между ними — только forks306.js), storage304.js — последним перед bootstrap61.js', order.slice(d - 1, b + 1));
    check(/camps307\.js\?v=307/.test(INDEX_RAW) && /camps307-data\.js\?v=(307|331\.1|3[5-9]\d)/.test(INDEX_RAW) /* 331.1 */ && /camps307-win\.js\?v=307/.test(INDEX_RAW) && /director277-data\.js\?v=(30[7-9]|3[1-9]\d)/.test(INDEX_RAW), '0. ?v=307 у файлов сборки и director277-data.js');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['camps307.js', 'camps307-data.js', 'camps307-win.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: три файла, одна строка, по алфавиту');
    check(/life-offline-(30[7-9]|3[1-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-307 (или новее)');
    const files = ['camps307.js', 'camps307-data.js', 'camps307-win.js'];
    const lb = files.filter(f => fs.existsSync(path.join(ROOT, f)) && /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!lb.length && files.every(f => fs.existsSync(path.join(ROOT, f))), '0. файлы есть, без lookbehind', lb);
    const src = fs.existsSync(path.join(ROOT, 'camps307.js')) ? fs.readFileSync(path.join(ROOT, 'camps307.js'), 'utf8').replace(/function calm307[\s\S]*?\n}\n/, '') : '';
    check(src && !/Math\.random\(|Date\.now|[^a-z]chance\(|[^a-zA-Z.]pick\(|[^a-zA-Z]rnd\(/.test(src), '0. camps307.js не зовёт случайные числа и часы (кроме подмены в calm307)');
    check(/camps307/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')), '0. CLAUDE.md: абзац о 307');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-307.txt')) && /Выбрано по умолчанию/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-307.txt'), 'utf8')), '0. CHANGES-307.txt с «Выбрано по умолчанию»');
    check(fs.existsSync(path.join(ROOT, 'docs/plans/camps/texts-camps.md')), '0. тексты владелице — docs/plans/camps/texts-camps.md');
    const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(/call307:'answer',hero307:'answer',heroCall307:'answer'/.test(dd) && /camp307:'ordinary'/.test(dd) && /g:'Лагерь'/.test(dd) && /Из лагеря\|Обещание выполнено/.test(dd), '0. director277-data.js: классы окон, пункта, записей, ключ по ребёнку');
    check(/'camps307-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit: camps307-data.js в LIVE_DATA');
    check(/verify307_camps/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. release-suite.sh: строка 307');
  }

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'nl', gender: 'f' });
    const have = await ev(pg, () => typeof shiftsAt307 === 'function' && typeof openWin307 === 'function');
    check(have === !BASE, '1. модуль загружен' + (BASE ? ' (BASE: нет)' : ''));
    if (!BASE) {
      // ---------- 1. Страны, смены, классы ----------
      const r1 = await ev(pg, () => {
        const out = { miss: [], empty: [], price: [], abroad: [], season: [], cls: {}, conf: [] };
        const keep = s.country;
        for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) {
          const C = camps307Country[cc];
          if (!C) { out.miss.push(cc); continue; }
          if (!/^[ВСН]$/.test(C.conf)) out.conf.push(cc);
          if (!(C.sm || []).length || !Number.isFinite(C.go) || ![C.d, C.st, C.ab].every(Number.isFinite)) out.season.push(cc);
          s.country = cc;
          const list = upcoming307(cc, s.clock.ticks + 1, 12);
          if (!list.length || !['day', 'stay', 'abroad'].every(f => list.some(x => x.fmt === f))) out.empty.push(cc);
          for (const sh of list) {
            const p = price307(sh);
            if (!(p > 0) || !Number.isFinite(p)) out.price.push(sh.id);
            if (sh.fmt === 'abroad' && (sh.dest === cc || !countries[sh.dest])) out.abroad.push(sh.id);
          }
        }
        s.country = keep;
        out.n = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.length;
        for (const [t, want] of [['Из лагеря · Нина', 'answer'], ['Обещание выполнено · Нина', 'answer'], ['Обещание не сдержали · Нина', 'answer'], ['Домой раньше · Нина', 'answer'], ['Обещание переносится · Нина', 'answer'], ['Обещание снято · Нина', 'answer'], ['Из лагеря', 'answer'], ['Остались дома', 'answer'], ['Всё равно в лагерь', 'answer'], ['На смене · Нина', 'routine'], ['Лагерь запланирован', 'ordinary'], ['Смена отменена · Нина', 'ordinary'], ['В лагере', 'ordinary'], ['Без друга', 'ordinary']]) { const got = recordClass277(t, 'Лагерь', false, [], null); if (got !== want) out.cls[t] = [got, want]; }
        out.keyA = titleKey277('Из лагеря · Нина'); out.keyB = titleKey277('Из лагеря · Пётр'); out.cd = cooldownOf277('Из лагеря · Нина');
        out.pend = [pendingClass277.call307, pendingClass277.hero307, pendingClass277.heroCall307, noticeClass277.camp307];
        return out;
      });
      ck(() => r1.n === require('./lib/countries').ALL.length /* 360: и kz */ && !r1.miss.length && !r1.season.length && !r1.conf.length, '1. 25 стран: сезоны, цены, доля, уверенность', r1);
      ck(() => !r1.empty.length && !r1.price.length && !r1.abroad.length, '1. у каждой страны на год вперёд — дневные, с проживанием и за границей; цены положительные; за границей — другая страна', r1);
      ck(() => !Object.keys(r1.cls).length && r1.keyA !== r1.keyB && r1.cd === 0, '1. классы записей «Лагерь», ключ по ребёнку, без «раз в полгода»', r1);
      ck(() => r1.pend.join() === 'answer,answer,answer,ordinary', '1. классы окон и пункта', r1.pend);

      // ---------- 2. Окно выбора, карточка смены, запись ----------
      const r2 = await ev(pg, () => {
        const [kid] = __parentHero({ kids: [10] });
        const k = living(kid); k.child55.interests = ['kidsSport23', 'kidsArt23', 'kidsBook23', 'kidsBoard23'];
        const out = {};
        __close(); campChildMenu54(kid); out.pick = __win();
        // фильтр
        out.f = __click('Показать · с проживанием'); out.pickStay = __win();
        const main = [...document.querySelectorAll('#modal .main273 button')].map(b => (b.childNodes[0]?.textContent || '').trim());
        out.main = main;
        out.clicked = __click(main[0]); out.card = __win();
        out.bookL = out.card.labels.find(l => /^(Записать|Настоять и записать) · /.test(l));
        const cash0 = s.cash;
        out.booked = __click(out.bookL);
        out.cashSame = s.cash === cash0;
        const cp = s.family54.camps.find(t => t.v307);
        out.cp = cp && { kind: cp.kind, fmt: cp.v307.fmt, fee: cp.fee, dep: cp.departure, status: cp.status, t: s.clock.ticks };
        out.rec = __logs(/^Лагерь запланирован$/).length;
        out.after = __win();
        draft307.fmt = 'all';
        // ребёнок против (плохая прошлая смена) — «Настоять», «Договориться: дневной…»
        const M = mem307(k); M.no = s.clock.ticks + 12; M.last = { name: 'Парус', out: 'bad', kind: 'sea' };
        s.family54.camps = [];
        const sh = __stay(kid);
        __close(); shiftMenu307(kid, sh.id); out.against = __win();
        M.no = null; M.last = null;
        // дорого: нет денег
        s.cash = 0; __close(); shiftMenu307(kid, sh.id); out.poor = __win(); s.cash = 1e6;
        // 6 лет: только дневные
        // после смены — не раньше чем через полгода
        s.family54.camps = [{ id: 'gap', child: kid, kind: 'local', country: s.country, status: 'completed', ended: s.clock.ticks }];
        out.gap = upcoming307(s.country, s.clock.ticks + 1, 5).map(x => why307(kid, x).find(w => w.code === 'gap')?.text).filter(Boolean)[0] || null;
        out.gapLater = upcoming307(s.country, s.clock.ticks + 6, 6).some(x => !why307(kid, x).some(w => w.code === 'gap'));
        s.family54.camps = [];
        k.age = 6; out.six = upcoming307(s.country, s.clock.ticks + 1, 12).filter(x => !why307(kid, x).length).every(x => x.fmt === 'day'); k.age = 10;
        __close();
        return out;
      });
      ck(() => !r2.error && r2.pick.title === 'Выбрать лагерь' && r2.main.length >= 1, '2. «Выбрать лагерь» — карточка, смены главными', r2.error || r2.pick);
      ck(() => r2.pick.labels.some(l => /^[А-Я][а-я]+ \d{4} · «[^»]+» · .+ · .+/.test(l)) && ['Показать · все смены', 'Показать · дневные', 'Показать · с проживанием', 'Показать · за границей'].every(l => r2.pick.labels.includes(l)), '2. подписи смен «Месяц год · «Название» · вид · цена», фильтры', r2.pick.labels);
      ck(() => r2.main.every(l => /с проживанием/.test(l)), '2. фильтр «с проживанием»', r2.main);
      ck(() => /^Смена «/.test(r2.card.title) && /Когда/i.test(r2.card.text) && /Цена/i.test(r2.card.text) && r2.bookL && !/undefined|NaN|\{[A-Z]/.test(r2.card.text), '2. карточка смены: когда, цена, хочет ли, кнопка записи', r2.card);
      ck(() => r2.booked && r2.cashSame && r2.cp && r2.cp.kind === 'domestic' && r2.cp.fmt === 'stay' && r2.cp.status === 'planned' && r2.cp.dep > r2.cp.t && r2.rec === 1, '2. запись на смену: в family54().camps (domestic, planned), деньги — не сейчас, запись «Лагерь запланирован»', r2);
      ck(() => r2.against.labels.some(l => /^Настоять и записать · /.test(l)) && r2.against.labels.includes('Договориться: дневной вместо смены с проживанием') && /против/.test(r2.against.text), '2. ребёнок против: «Настоять», «Договориться: дневной…»', r2.against);
      ck(() => r2.poor.btns.some(b => /^Записать · /.test(b.l) && b.d) && /Не хватает на смену и дорогу: нужно /.test(r2.poor.text), '2. нет денег — серая с суммой', r2.poor);
      ck(() => r2.six, '2. в 6 лет — только дневные смены');
      ck(() => /^Следующая смена — с [а-я]+ \d{4}$/.test(r2.gap || '') && r2.gapLater, '2. после смены следующая — не раньше чем через полгода', [r2.gap, r2.gapLater]);

      // ---------- 3. Деньги ----------
      for (const cc of ['nl', 'ru', 'us']) {
        const { pg: p3, ctx: c3, errors: e3 } = await page(browser, { country: cc, gender: 'm', seed: 3307 });
        const r3 = await ev(p3, () => {
          Math.random = __calm(seeded269(73));
          if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
          const [kid, kid2] = __parentHero({ kids: [10, 8], cash: c().cost * 3 });
          s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.2); s.workHours = 40;
          const k = living(kid);
          __month();
          const sh = __stay(kid, 'stay', 2), out = { fee: price307(sh) };
          book307(kid, sh, {});
          const day = upcoming307(s.country, sh.t, 1).find(x => x.fmt === 'day' && x.t === sh.t && !why307(kid2, x).length);
          if (day) { book307(kid2, day, {}); out.dayFee = price307(day); }
          const cp = s.family54.camps.find(t => t.child === kid), k0 = sh.t - s.clock.ticks;
          out.k0 = k0;
          out.line = at27514(k0, () => lines27514().out.filter(l => /^camp307:/.test(l.id)).map(l => ({ l: l.label, v: l.v })));
          out.kidsAt = at27514(k0, () => childBudget150().count); out.kidsNow = childBudget150().count;
          const F = forecast27514(6).map(f => f.cash), got = [];
          let bud = null, fact = null;
          for (let i = 0; i < Math.max(6, k0 + 1); i++) {
            if (s.clock.ticks + 1 === sh.t) bud = monthlyBudget();
            const c0 = s.cash; __month(); got.push(s.cash);
            if (s.clock.ticks === sh.t) { fact = s.cash - c0; out.kidsFact = childBudget150().count; out.status = cp.status; out.road = schedule23().camp307 || 0; out.week = (week276().lines || []).find(l => l.key === 'childTransport')?.hours || 0; }
          }
          out.bud = bud && { free: bud.free, camps: bud.camps307 }; out.fact = fact; out.F = F; out.got = got;
          out.paid = (s.family17?.ledger || []).filter(e => e.key === 'expense23:' + cp.id).map(e => e.parts.reduce((n, a) => n + a.amount, 0));
          out.back = __logs(/^Из лагеря · /).map(e => e.text);
          out.status2 = cp.status;
          out.nan = __nan();
          return out;
        });
        ck(() => !r3.error && r3.line.some(l => /^Лагерь · /.test(l.l) && Math.abs(l.v - r3.fee) < .5), '3 ' + cc + '. строка «Лагерь · Имя» в месяц отъезда = цене смены', r3.error || r3.line);
        ck(() => r3.paid.length === 1 && Math.abs(r3.paid[0] - r3.fee) < .5, '3 ' + cc + '. списание = цене на карточке', [r3.paid, r3.fee]);
        ck(() => r3.kidsAt === r3.kidsNow - 1 && r3.kidsFact === r3.kidsAt, '3 ' + cc + '. ребёнок на смене с проживанием — не в еде дома (прогноз = месяц)', [r3.kidsNow, r3.kidsAt, r3.kidsFact]);
        ck(() => r3.bud && Math.abs(r3.bud.free - r3.fact) < 1.5 && r3.bud.camps > 0, '3 ' + cc + '. monthlyBudget в месяц отъезда = факт', [r3.bud, r3.fact]);
        ck(() => r3.k0 <= 6 ? r3.F.every((f, i) => Math.abs(f - r3.got[i]) < 2) : true, '3 ' + cc + '. прогноз на 6 месяцев = факт' + (r3.k0 > 6 ? ' (смена позже — не проверяется)' : ''), { F: (r3.F || []).map(Math.round), got: (r3.got || []).map(Math.round) });
        if (r3.dayFee) ck(() => r3.road === 2 && r3.week >= 2, '3 ' + cc + '. дневной лагерь ребёнка до 12 — 2 ч дороги в неделе 276 («Дети · секции и дорога»)', [r3.road, r3.week]);
        ck(() => r3.status2 === 'completed' && r3.back.length >= 1 && !r3.back.some(t => /undefined|NaN|\{[A-Z]|<[^>]*\|/.test(t)), '3 ' + cc + '. смена кончилась — рассказ «Из лагеря · Имя»', r3.back);
        ck(() => !r3.nan.length, '3 ' + cc + '. без NaN', r3.nan);
        check(!e3.length, '3 ' + cc + '. без ошибок страницы', e3.slice(0, 3));
        await c3.close();
      }

      // ---------- 4. Просьба ребёнка и обещание ----------
      const r4 = await ev(pg, () => {
        Math.random = __calm(seeded269(74));
        const [kid] = __parentHero({ kids: [11], cash: 1e6 });
        const k = living(kid), out = {};
        childhood55().requests = []; childState55(k).nextRequest = 9999;
        const q = childOffer55(k, 'camp');
        out.q = q && { v: q.v307, text: q.text, sh: q.shift307 && q.shift307.id };
        { const e = (s.log || []).find(x => x?.ref?.id === q?.id); out.log = !e || e.text === q?.text; }
        // есть деньги — «Разрешить и организовать» с подсказкой, обещания нет
        __close(); childRequestMenu55(q.id); out.rich = __win();
        // денег нет — серая, «Пообещать на ближайшую смену · месяц»
        s.cash = 0; __close(); childRequestMenu55(q.id); out.poor = __win();
        out.idx = (() => { const b = [...document.querySelectorAll('#modal button')].filter(b => /^(Разрешить и организовать|Обсудить и отложить решение|Отказать)$/.test((b.childNodes[0]?.textContent || '').trim())); return b.length; })();
        const pl = out.poor.labels.find(l => /^Пообещать на ближайшую смену · /.test(l));
        out.pl = pl; const tr0 = k.inner.trust;
        out.promised = __click(pl);
        const pr = s.camps307.promises.find(x => x.child === kid);
        out.pr = pr && { status: pr.status, due: pr.due, t: s.clock.ticks };
        out.item = decisionItems24().find(i => i.ref.kind === 'camp307');
        out.item = out.item && { title: out.item.title, note: out.item.note };
        __close(); openDecision24('camp307', pr.id); out.pmenu = __win();
        out.noCampAsk = !childKinds55(k).includes('camp');
        // не записали — срок прошёл: «Обещание не сдержали», доверие ниже, ребёнок помнит
        const tr1 = k.inner.trust;
        while (s.clock.ticks < pr.due + 1) __month();
        out.broken = pr.status; out.mem = { ...k.camps307 }; out.trust = [tr1, k.inner.trust];
        out.brokenRec = __logs(/^Обещание не сдержали · /).map(e => e.text);
        // новая просьба после нарушенного обещания — с упрёком
        childhood55().requests = [];
        const q2 = childOffer55(k, 'camp'); out.q2 = q2?.text;
        // обещание, которое сдержали
        s.cash = 0; __close(); childRequestMenu55(q2.id); __clickRe(/^Пообещать на ближайшую смену · /);
        const pr2 = s.camps307.promises.find(x => x.child === kid && x.status === 'open');
        s.cash = 1e6; __close(); openDecision24('camp307', pr2.id); out.book = __clickRe(/^Записать на смену · /);
        out.pr2 = pr2.status; out.afterBook = __win().title;
        out.itemGone = !decisionItems24().some(i => i.ref.kind === 'camp307' && i.ref.id === pr2.id);
        __close(); openDecision24('camp307', pr2.id); out.bookedMenu = __btns();
        breakPromise307(pr2, 'told'); out.notBroken = pr2.status === 'booked';
        __close();
        // пустые подстановки в пункте, окне обещания и просьбе
        out.empty = [out.item && out.item.note, out.pmenu.text, q.text, out.poor.text].filter(t => __empty(t));
        while (s.clock.ticks < pr2.due + 2) __month();
        out.pr2b = pr2.status; out.keptRec = __logs(/^Обещание выполнено · /).length;
        out.nan = __nan();
        return out;
      });
      ck(() => !r4.error && r4.q?.v === 1 && /^«Можно мне в лагерь\? Есть смена «/.test(r4.q.text) && / Смена — [а-я]+ \d{4}\. Стоимость с дорогой: /.test(r4.q.text) && r4.log && !/undefined|NaN|\{[A-Z]/.test(r4.q.text), '4. просьба о лагере: смена и цена в реплике ребёнка, запись переписана', r4.error || r4.q);
      ck(() => r4.rich.btns.find(b => b.l === 'Разрешить и организовать' && !b.d) && !r4.rich.labels.some(l => /^Пообещать/.test(l)), '4. есть деньги — «Разрешить и организовать», без обещания', r4.rich);
      ck(() => r4.poor.btns.find(b => b.l === 'Разрешить и организовать' && b.d) && r4.pl && r4.idx === 3, '4. денег нет — серая, четвёртым «Пообещать на ближайшую смену · месяц» (прежние три кнопки на месте)', r4.poor.labels);
      ck(() => r4.promised && r4.pr && r4.pr.status === 'open' && r4.pr.due >= r4.pr.t + 2 && r4.item && /^Лагерь обещан · /.test(r4.item.title) && /^смена «/.test(r4.item.note) && /^Обещание · /.test(r4.pmenu.title) && r4.pmenu.labels.some(l => /^Записать на смену · /.test(l)) && r4.noCampAsk, '4. обещание: пункт «Ожидают ответа», окно, лагерь не просят, пока обещание висит', r4);
      ck(() => r4.broken === 'broken' && r4.mem.broken === 1 && r4.trust[1] < r4.trust[0] && r4.brokenRec.length === 1, '4. не сдержали: запись, доверие ниже, ребёнок помнит', [r4.broken, r4.mem, r4.trust, r4.brokenRec]);
      ck(() => /^«В прошлый раз ты обещал/.test(r4.q2 || ''), '4. следующая просьба — с упрёком', r4.q2);
      ck(() => r4.book && r4.pr2 === 'booked' && r4.pr2b === 'kept' && r4.keptRec === 1, '4. сдержали: записали — «Обещание выполнено · Имя»', [r4.book, r4.pr2, r4.pr2b, r4.keptRec]);
      ck(() => r4.afterBook !== '' && !/^Обещание · /.test(r4.afterBook) && r4.itemGone, '4. после «Записать на смену» окно обещания не открывается снова, пункт уходит', [r4.afterBook, r4.itemGone]);
      ck(() => r4.notBroken && r4.bookedMenu.some(b => b.l === 'Сказать, что не получится' && b.d), '4. записанное обещание не нарушить: «Сказать, что не получится» серая', r4.bookedMenu);
      ck(() => !r4.empty.length, '4. без пустых подстановок (пункт, окно, просьба)', r4.empty);
      ck(() => !r4.nan?.length, '4. без NaN', r4.nan);

      // ---------- 4б. Смену по обещанию отменили не вы; переезд в другую страну ----------
      const r4b = await ev(pg, () => {
        Math.random = __calm(seeded269(84));
        const [kid] = __parentHero({ kids: [11], cash: 1e6 });
        const k = living(kid), out = {};
        childhood55().requests = []; childState55(k).nextRequest = 9999;
        const q = childOffer55(k, 'camp'); s.cash = 0; __close(); childRequestMenu55(q.id); __clickRe(/^Пообещать на ближайшую смену · /); __close();
        const pr = s.camps307.promises.find(x => x.child === kid && x.status === 'open');
        s.cash = 1e6; const sh = shiftById307(pr.sid); book307(kid, { ...sh, name: pr.name }, {});
        const cp = s.family54.camps.find(t => t.child === kid && t.v307);
        while (s.clock.ticks < cp.departure - 1) __month();
        const b0 = __logs(/^Обещание не сдержали · /).length, m0 = __logs(/^Обещание (переносится|снято) · /).length;
        __close(); beginChildIllness55(k); s.pending = []; const due0 = pr.due, ill = k.child55.illness?.status;
        __month();
        out.ill = { ill, cp: cp.status, reason: cp.reason, pr: pr.status, due: pr.due, due0, moved: __logs(/^Обещание переносится · /).map(e => e.text).slice(0, 1), broken: __logs(/^Обещание не сдержали · /).length - b0 };
        // переезд в другую страну при открытом обещании
        const cc0 = s.country, cc2 = cc0 === 'de' ? 'fr' : 'de';
        s.country = cc2; s.housing.country = cc2; s.housing.city = cities[cc2][0]; k.country = cc2; k.city18 = cities[cc2][0];
        __month();
        out.move = { pr: pr.status, cc: pr.cc, want: cc2, recs: __logs(/^Обещание (переносится|снято) · /).slice(0, __logs(/^Обещание (переносится|снято) · /).length - m0).map(e => e.text), broken: __logs(/^Обещание не сдержали · /).length - b0 };
        out.item = decisionItems24().filter(i => i.ref.kind === 'camp307').map(i => i.note);
        __close(); openDecision24('camp307', pr.id); out.menu = __win().text;
        out.empty = [...out.ill.moved, ...out.move.recs, ...out.item, out.menu].filter(t => __empty(t) || __bad(t));
        return out;
      });
      ck(() => !r4b.error && r4b.ill.cp === 'cancelled' && r4b.ill.pr === 'open' && r4b.ill.due > r4b.ill.due0 && r4b.ill.moved.length === 1 && r4b.ill.broken === 0, '4б. смену по обещанию отменила болезнь — обещание переходит на следующую смену, не нарушено', r4b.error || r4b.ill);
      ck(() => (r4b.move.pr === 'open' && r4b.move.cc === r4b.move.want || r4b.move.pr === 'dropped') && r4b.move.broken === 0 && r4b.move.recs.length >= 2, '4б. переезд в другую страну — обещание переносится на смену новой страны (или снимается) без штрафа', r4b.move);
      ck(() => !r4b.empty.length, '4б. без пустых подстановок', r4b.empty);

      // ---------- 4в. Прогноз: секция ребёнка не платится в месяц смены (de, 10 лет, «Спорт») ----------
      {
        const { pg: p4, ctx: c4, errors: e4 } = await page(browser, { country: 'de', gender: 'm', seed: 41 });
        const r4c = await ev(p4, () => {
          const ks = __parentHero({ kids: [10] }); s.job = { title: 'Работа', salary: c().wage * 1.2, tenure: 2, professionId: null };
          thought277.auto.base = 0;
          const k = living(ks[0]), a = childState55(k);
          a.clubs.push({ id: id16('child-club'), type: 'kidsSport23', country: k.country, city: k.city18 || residenceCity(), status: 'active', joined: -5, lastPaid: -1, sessions: 0 });
          const sh = upcoming307(s.country, s.clock.ticks + 2, 12).find(x => x.fmt === 'stay' && why307(ks[0], x).length === 0);
          book307(ks[0], sh, {});
          while (s.clock.ticks < sh.t - 1) __month();
          const fc = forecast27514(3).map(r => r.cash), got = [];
          const club = at27514(1, () => lines27514().out.find(l => l.id === 'kidclubs')?.v || 0);
          for (let i = 0; i < 3; i++) { __month(); got.push(s.cash); }
          return { fc, got, club };
        });
        ck(() => !r4c.error && r4c.club === 0 && r4c.fc.every((f, i) => Math.abs(f - r4c.got[i]) < 2), '4в. de: в месяц смены взнос секции не в прогнозе, прогноз = факт', r4c);
        check(!e4.length, '4в. без ошибок страницы', e4.slice(0, 3));
        await c4.close();
      }

      // ---------- 5. Звонок, возвращение, «снова» ----------
      const r5 = await ev(pg, () => {
        Math.random = __calm(seeded269(75));
        const out = { calls: [], backs: [], again: 0, no: 0, friends: 0 };
        // Много смен разным детям: исход разный (зерно), звонок — у плохих смен с проживанием.
        for (let i = 0; i < 14; i++) {
          const [kid] = __parentHero({ kids: [7 + (i % 6)], cash: 1e6 });
          const k = living(kid); if (i % 3 === 0) __set(k, ['trait-45']);
          const sh = __stay(kid, 'stay', 2) || __stay(kid, 'day', 2); if (!sh) continue;
          book307(kid, sh, { forced: i % 2 === 0 });
          const n0 = s.people.length;
          while (s.clock.ticks < sh.t) { const q = __month307(); if (q.length) out.calls.push(...q.map(x => x.type)); }
          const cp = s.family54.camps.find(t => t.child === kid);
          if (cp.v307.out === 'bad' && cp.v307.fmt !== 'day' && !out.callWin) {
            out.callWin = __open({ type: 'call307', personId: kid, campId: cp.id, t: s.clock.ticks });
            out.callTake = __click('Забрать домой'); out.early = cp.status; out.earlyRec = __logs(/^Домой раньше · /).length;
          }
          __month();
          if (cp.status === 'completed') { const e = __logs(/^Из лагеря · /)[0]; if (e) out.backs.push(e.text); }
          if (k.camps307?.again) out.again++; if (k.camps307?.no) out.no++;
          if (s.people.length > n0) out.friends++;
          if (k.camps307?.again && !out.againReq) {
            const want = k.camps307.again.kind, wantName = k.camps307.again.name, wantFmt = k.camps307.again.fmt; childhood55().requests = []; childState55(k).nextRequest = 9999;
            let q = null;
            for (let j = 0; j < 14 && !q; j++) { __month(); q = childhood55().requests.find(x => x.kind === 'camp' && x.v307 && x.status === 'offered'); }
            out.againReq = q && { text: q.text, kind: q.shift307?.kind, want, name: q.shift307?.name, wantName, fmt: q.shift307?.fmt, wantFmt };
          }
        }
        // окна «Уговорить остаться» и «Поговорить с вожатыми»
        const [kid] = __parentHero({ kids: [9], cash: 1e6 });
        const sh = __stay(kid, 'stay', 2); book307(kid, sh, {});
        while (s.clock.ticks < sh.t) __month();
        const cp = s.family54.camps.find(t => t.child === kid);
        const w = __open({ type: 'call307', personId: kid, campId: cp.id, t: s.clock.ticks });
        out.w = w; out.stay = __click('Уговорить остаться'); out.call = cp.v307.call;
        out.stale = __open({ type: 'call307', personId: kid, campId: 'нет', t: s.clock.ticks }).open;
        out.nan = __nan();
        return out;
      });
      ck(() => !r5.error && r5.backs.length >= 8 && r5.backs.every(t => /^«/.test(t) && !/undefined|NaN|\{[A-Z]|<[^>]*\|/.test(t)), '5. рассказ «Из лагеря · Имя» — реплика ребёнка, без пропусков', r5.error || r5.backs);
      ck(() => r5.backs.every(t => (t.match(/Теперь/g) || []).length <= 1 && !/— ,|: ,|, \.|, ,|«»/.test(t)), '5. в рассказе одно «Теперь…», без пустых подстановок', r5.backs.filter(t => (t.match(/Теперь/g) || []).length > 1));
      ck(() => new Set(r5.backs.map(t => t.slice(0, 12))).size >= 3, '5. исходы разные (лучшее / нормально / плохо)', r5.backs.map(t => t.slice(0, 30)));
      ck(() => r5.calls.includes('call307') || !!r5.callWin, '5. посреди плохой смены — звонок «заберите меня»', r5.calls);
      ck(() => r5.callWin && r5.callWin.title === 'Звонок из лагеря' && ['Забрать домой', 'Поговорить с вожатыми', 'Уговорить остаться'].every(l => r5.callWin.labels.includes(l)) && r5.callTake && r5.early === 'completed' && r5.earlyRec === 1, '5. окно звонка: забрать — домой раньше, запись', r5.callWin);
      ck(() => r5.stay && ['calmed', 'sulk'].includes(r5.call) && r5.stale === false, '5. «Уговорить остаться» — исход; устаревшее окно не приходит', [r5.stay, r5.call, r5.stale]);
      ck(() => r5.again >= 1 && r5.no >= 1 && r5.friends >= 1, '5. после смены: просится снова, «больше не поеду», новый друг — человек в игре', [r5.again, r5.no, r5.friends]);
      ck(() => r5.againReq && r5.againReq.kind === r5.againReq.want && r5.againReq.name === r5.againReq.wantName && r5.againReq.fmt === r5.againReq.wantFmt && /^«(Можно я снова|.+ снова едет)/.test(r5.againReq.text), '5. просьба снова — тот же лагерь (название) и формат', r5.againReq);
      ck(() => !r5.nan?.length, '5. без NaN', r5.nan);

      // ---------- 6. Герой-ребёнок ----------
      const r6 = await ev(pg, () => {
        Math.random = __calm(seeded269(76));
        const out = { wins: 0, sent: 0, backs: [], paidBy: [], stayed: 0, forced: 0, calls: 0, opens: [] };
        for (let y = 0; y < 6; y++) {
          const ids = __kidHero({ age: 9 + (y % 5), pcash: 1e6, bg: 'high' });
          camps307Country[s.country].go = 1;
          
          for (let i = 0; i < 14; i++) {
            const q = __month307();
            for (const w of q) {
              if (w.type === 'hero307') {
                out.wins++;
                const v = __open(w); out.opens.push(v);
                const l = y % 3 === 0 ? 'Попроситься остаться дома' : y % 3 === 1 ? v.labels.find(x => /^Поехать, если поедет|^Поехать с другом/.test(x)) : 'Поехать';
                if (!__click(l)) __click('Поехать');
              }
              if (w.type === 'heroCall307') { out.calls++; out.callWin = __open(w); __click(y % 2 ? 'Потерпеть' : 'Попросить забрать'); }
            }
            const pl = s.camps307?.hero?.plans?.[0];
            if (pl && pl.status === 'done') break;
          }
          const pl = s.camps307?.hero?.plans?.[0];
          if (pl && ['done', 'away'].includes(pl.status)) { out.sent++; const e = (s.family17?.ledger || []).find(x => x.key === 'expense23:camp307h:' + pl.id); out.paidBy.push(e ? { ok: e.parts.every(a => a.payer === ids.M || a.payer === ids.F), d: Math.round(e.parts.reduce((n, a) => n + a.amount, 0) - pl.fee) } : null); }
          if (__logs(/^Остались дома$/).length) out.stayed++;
          if (__logs(/^Всё равно в лагерь$/).length) out.forced++;
          const e = __logs(/^(Из лагеря|Домой раньше)$/)[0]; if (e) out.backs.push(e.text);
        }
        // бедная семья — не отправляют
        const ids = __kidHero({ age: 10, pcash: 0, bg: 'low' }); camps307Country[s.country].go = 1;
        for (const P of [living(ids.M), living(ids.F)]) P.finance17.incomeRatio = .05;
        // бедность семьи — ступень 298 «тяжело» (у родителей в тесте family27 сама пополняет деньги, поэтому ступень подменяется)
        const pov0 = pov298; pov298 = () => ({ step: 2 });
        let poorWin = 0; try { for (let i = 0; i < 14; i++) poorWin += __month307().filter(q => q.type === 'hero307').length; } finally { pov298 = pov0; }
        out.poorWin = poorWin;
        out.nan = __nan();
        return out;
      });
      ck(() => !r6.error && r6.wins >= 3 && r6.opens.every(v => !/— ,|: ,|·\s*\n/.test(v.text) && v.title === 'Лагерь' && v.labels.includes('Поехать') && v.labels.includes('Попроситься остаться дома') && /«/.test(v.text) && !/undefined|NaN|\{[A-Z]/.test(v.text)), '6. родители нашли смену — окно «Лагерь»: поехать, остаться, с другом', r6.error || r6.opens.slice(0, 2));
      ck(() => r6.sent >= 2 && r6.paidBy.every(x => x && x.ok && Math.abs(x.d) < 2), '6. смену оплатили родители — проводка из их денег, сумма = цена', r6.paidBy);
      ck(() => r6.stayed + r6.forced >= 1, '6. «Попроситься остаться» — родители уступают или настаивают', [r6.stayed, r6.forced]);
      ck(() => r6.backs.length >= 2 && r6.backs.every(t => !/undefined|NaN|\{[A-Z]|\[[^\]]*\|/.test(t)), '6. рассказ-итог от вашего лица', r6.backs);
      ck(() => r6.poorWin === 0, '6. бедная семья (ступень 298 «тяжело») — без лагеря', r6.poorWin);
      ck(() => !r6.nan?.length, '6. без NaN', r6.nan);

      // ---------- 6б. Герою исполнилось 16 до отъезда; за границей забрать нельзя ----------
      const r6b = await ev(pg, () => {
        const ids = __kidHero({ age: 15, pcash: 1e6, bg: 'high' });
        const sh = upcoming307(s.country, s.clock.ticks + 2, 12).find(x => x.fmt === 'stay');
        const pl = { id: 'h16', sid: sh.id, kind: sh.kind, fmt: 'stay', name: sh.name, dest: s.country, season: sh.season, dep: sh.t, fee: price307(sh), status: 'planned', made: s.clock.ticks, par: ids.M };
        st307().hero.plans = [pl];
        s.age = 16;
        while (s.clock.ticks < pl.dep) __month();
        const out = { st: pl.status };
        const pa = { ...pl, id: 'hab', fmt: 'abroad', dest: 'fr', status: 'away', ends: s.clock.ticks + 1 }; st307().hero.plans.push(pa);
        const w = __open({ type: 'heroCall307', plan: 'hab', t: s.clock.ticks }); out.abroad = w.btns;
        __close();
        return out;
      });
      ck(() => !r6b.error && ['away', 'done'].includes(r6b.st), '6б. решённая смена едет и после 16', r6b);
      ck(() => r6b.abroad && r6b.abroad.some(b => b.l === 'Попросить забрать' && b.d), '6б. за границей «Попросить забрать» — серая', r6b.abroad);

      // ---------- 7. Старое сохранение ----------
      const r7 = await ev(pg, () => {
        Math.random = __calm(seeded269(77));
        const [kid] = __parentHero({ kids: [10], cash: 1e6 });
        const mine0 = __logs(/^Из лагеря · /).length, old0 = __logs(/^Возвращение из лагеря$/).length;
        const R = Math.random; let ok;
        try { ok = B307.bookCamp54(kid, 'domestic', s.country); } finally { Math.random = R; }
        const cp = s.family54.camps.at(-1);
        __month(); const st1 = cp.status; __month();
        return { ok, v: !!cp.v307, st1, st2: cp.status, old: __logs(/^Возвращение из лагеря$/).length - old0, mine: __logs(/^Из лагеря · /).length - mine0 };
      });
      ck(() => r7.ok && !r7.v && r7.st1 === 'away' && r7.st2 === 'completed' && r7.old === 1 && r7.mine === 0, '7. прежняя смена (без v307) доигрывается прежним кодом: «Возвращение из лагеря»', r7);

      // ---------- 8. Случайные числа и отрисовка ----------
      const r8 = await ev(pg, () => {
        const [kid] = __parentHero({ kids: [10], cash: 1e6 });
        const R = Math.random; let n = 0;
        Math.random = () => { n++; return R(); };
        const out = {};
        try {
          upcoming307(s.country, s.clock.ticks + 1, 12).forEach(sh => { fit307(living(kid), sh); why307(kid, sh); price307(sh); });
          campChildMenu54(kid); __close();
          out.pure = n;
        } finally { Math.random = R; }
        // отрисовка не пишет
        const sh = __stay(kid); book307(kid, sh, {});
        __close(); render(); const a = JSON.stringify(s); render(); campChildMenu54(kid); __close(); decisionItems24(); lines27514(); childBudget150(); render(); const b = JSON.stringify(s);
        out.same = a === b;
        // месяц с лагерем тратит столько же случайных чисел, сколько без 307 тратит прежний месяц (смены 307 — h2752)
        return out;
      });
      ck(() => r8.pure === 0, '8. смены, цены, «хочет ли», окно — без случайных чисел', r8);
      ck(() => r8.same, '8. отрисовка и окна не пишут в s', r8);

      // ---------- 9. Телефон ----------
      {
        const { pg: p9, ctx: c9, errors: e9 } = await page(browser, { country: 'ru', gender: 'f', viewport: { width: 360, height: 740 } });
        const r9 = await ev(p9, () => {
          const [kid] = __parentHero({ kids: [12], cash: 1e6 });
          const out = {};
          campChildMenu54(kid); out.w1 = document.documentElement.scrollWidth;
          __clickRe(/ · «/); out.w2 = document.documentElement.scrollWidth; out.card = __win().title;
          return out;
        });
        ck(() => !r9.error && r9.w1 <= 362 && r9.w2 <= 362 && /^Смена «/.test(r9.card), '9. телефон 360: окно выбора и карточка смены без горизонтальной прокрутки', r9);
        check(!e9.length, '9. без ошибок страницы', e9.slice(0, 3));
        await c9.close();
      }

      // ---------- 10. Прогон: родитель с детьми, 3 года ----------
      const r10 = await ev(pg, () => {
        Math.random = __calm(seeded269(710));
        __parentHero({ kids: [7, 9, 12], cash: c().cost * 4 });
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.3); s.workHours = 40;
        for (const k of ownChildren55()) childState55(k).nextRequest = s.clock.ticks + 1;
        const out = { req: 0, booked: 0, back: 0, err: null };
        try {
          for (let i = 0; i < 36; i++) {
            __month();
            for (const q of childhood55().requests.filter(q => q.kind === 'camp' && q.status === 'offered')) { out.req++; respondChild55(q.id, 'support'); }
          }
        } catch (e) { out.err = String(e.stack || e); }
        out.booked = s.family54.camps.filter(t => t.v307).length; out.back = __logs(/^Из лагеря · /).length;
        out.nan = __nan(); out.err307 = window.__err307 || null;
        return out;
      });
      ck(() => !r10.error && !r10.err && !r10.err307 && !r10.nan.length, '10. три года родителя с детьми — без ошибок и NaN', r10);
      ck(() => r10.req >= 1 && r10.booked >= 1, '10. дети просятся в лагерь, смены записываются', r10);
    }
    check(!errors.length, 'без ошибок страницы', errors.slice(0, 5));
    await ctx.close();
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
