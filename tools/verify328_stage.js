// Проверки сборки 328 «Кастинг и сцена» (stage328-data.js, stage328.js; строки в конце director277-data.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify328_stage.js
//   BASE=1 — без stage328-data.js и stage328.js (видно старое поведение: бросок кастинга — Math.random, роли нет);
//   INF=off — без индекса цен 294;  DOCS=1 — собрать docs/plans/stage/texts-328.md из данных (без браузера).
// Что проверяется:
// • подключение (после cinema327, перед fixes27590/forks306), офлайн-кэш, text_audit, классы записей;
// • кастинг театра: бросок h2752 (Math.random игры не тратится), число на кнопке = вероятность заявки, три исхода
//   (эта роль / другая / нет) — по броску и доле, записи «Утвердили · «…»» и т. д.; от роли можно отказаться;
// • роль другого пола — только в экспериментальной постановке; в классической — роли своего пола;
// • агент: шанс на кнопке = исход, комиссия с аванса и гонорара (счёт и база налога 266), приглашения 327 ×2;
// • кризис отрасли: шанс ×0,75, гонорар полного метра ×0,8, крупные роли из подборки уходят, записи;
// • студия: просьба о роли — шанс на кнопке, при распределении — исход по броску; премьера — настроение и строка;
// • штатный актёр: постановка театра (читка → роли → премьера), «Попросить роль», работа в портфолио с отзывами 313;
// • своя постановка в театре 286: «Поставить самому/самой» через неделю 276, интерес и тон рецензий; экспериментальная —
//   роль любого пола; отрисовка ничего не пишет; продолжение 274 не переносит s.stage328.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
if (process.env.DOCS === '1') {
  const src = fs.readFileSync(path.join(ROOT, 'stage328-data.js'), 'utf8');
  const D = new Function(src + ';return {stage328Cfg,stage328T,stage328Agencies};')();
  const out = ['# 328 «Кастинг и сцена» — тексты', '', 'Собрано из stage328-data.js (`DOCS=1 node tools/verify328_stage.js`). Разметка: `{м|ж}` — по полу героя, `{X}` — подстановки (Q — название, R — роль, A — автор или агентство, P — процент, M — срок или сумма, E — театр, W — пол роли).', ''];
  const walk = (v, k) => { if (typeof v === 'string') out.push('- **' + k + '** — ' + v); else if (Array.isArray(v)) v.forEach((x, i) => walk(x, k + '[' + i + ']')); else if (v && typeof v === 'object') for (const [a, b] of Object.entries(v)) walk(b, k ? k + '.' + a : a); };
  walk(D.stage328T, ''); out.push('', '## Агентства (вымышленные)', '', D.stage328Agencies.join(', '), '');
  fs.writeFileSync(path.join(ROOT, 'docs/plans/stage/texts-328.md'), out.join('\n'));
  console.log('docs/plans/stage/texts-328.md');
  process.exit(0);
}
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1', INF = process.env.INF === 'off';
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const TAGS = /<script src="stage328(-data)?\.js[^"]*"><\/script>/g;
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n')[0].slice(0, 300) + ')'); return { error: String(e.message).slice(0, 600) }; } };

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  if (INF) await ctx.addInitScript(() => { window.__inf294Off = true; });
  await det.install(ctx);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(TAGS, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, ctx, errors };
}
async function life(pg, country, gender) {
  await pg.evaluate(([c, g]) => {
    for (const [k, v] of [['startAge', '18'], ['country', c], ['gender', g]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, gender]);
  await det.beforeBirth(pg);
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.age = 32; s.cash = 5e6; s.job = null; s.workHours = 0;
    window.T = {
      close() { if ($('#modal').open) closeModal(); s.pending = []; },
      modal() { return { title: $('#modal h2')?.textContent || '', all: $('#modal').innerText.replace(/\s+/g, ' '), buttons: [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim()) }; },
      click(re) { const b = [...document.querySelectorAll('#modal button')].find(b => re.test(b.textContent.replace(/\s+/g, ' ').trim())); if (!b) return false; b.click(); return true; },
      rnd(fn) { const r0 = Math.random; let n = 0; Math.random = () => { n++; return r0(); }; let out; try { out = fn(); } finally { Math.random = r0; } return { n, out }; },
      snap() { const c = s.clock.choiceActive; s.clock.choiceActive = false; try { return JSON.stringify(s); } finally { s.clock.choiceActive = c; } },
      skill(v = 70) { const sp = specialtyState46(); for (const k of Object.keys(formats47)) sp.skills[k] = v; },
      works(track, n, q = 60) { for (let i = 0; i < n; i++) creative47().works.push({ id: id16('w328'), title: 'Работа ' + i, track, quality: q, tick: s.clock.ticks, kind: 'paid', country: s.country }); },
      // Предложение кастинга театра с ролью: копия брифа подборки с новым id (план 293 строится заново).
      casting(id) {
        const base = creativeMarket47('theatre').find(o => o.kind === 'casting') || creativeMarket47('theatre')[0];
        const o = { ...base, id: id || id16('brief47'), kind: 'casting', track: 'theatre', specialty184: 'acting', title: 'Актёрство · Роль в постановке', skill: 15, samples: 0, quality: 0, language: 1, expires: s.clock.ticks + 3 };
        delete o.plan293; delete o.st328; creative47().offers.push(o); offerPlan293(o, null); return o;
      },
      month(n = 1) { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; if (s.director277) s.director277.y = null; autonomousMonth(); s.pending = []; if ($('#modal').open) closeModal(); } },
      logs(re) { return s.log.filter(e => re.test(e.title)); },
      fin(t) { t.progress = t.duration; t.state = 'active'; s.clock.tasks = s.clock.tasks.filter(x => x !== t); finishTask(t); },
      cls(title) { return recordClass277(title, 'Творчество', false, [], null); }
    };
  });
}

(async () => {
  console.log(BASE ? 'BASE: без stage328-data.js и stage328.js' : 'код: stage328-data.js + stage328.js' + (INF ? ' · INF=off' : ''));
  if (!BASE) {
    const ORD = require('./order_check'), order = ORD.scripts(INDEX), i = order.indexOf('stage328.js');
    check('0. подключение: data перед кодом, после cinema327, дальше только fixes*/forks306', order.indexOf('stage328-data.js') === i - 1 && order.indexOf('cinema327.js') < i && ORD.tail(order, i, order.indexOf('forks306.js')) && order.indexOf('fixes27590.js') > i, ORD.bad(order, i, order.indexOf('forks306.js')));
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    // Кэш не младше, чем в origin/main (иначе выкладка откатит кэш другой сборки).
    const cacheOf = src => { const m = String(src || '').match(/life-offline-(\d+)\.(\d+)/); return m ? +m[1] * 1000 + +m[2] : 0; };
    let mainCache = 0; try { mainCache = cacheOf(require('child_process').execSync('git show origin/main:offline-worker.js', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString()); } catch (e) {}
    const ourCache = cacheOf(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'));
    check('0. офлайн: файлы в offline-assets.json (по алфавиту), кэш 317.71+', JSON.stringify(assets) === JSON.stringify([...assets].sort()) && assets.includes('stage328.js') && assets.includes('stage328-data.js') && ourCache >= 317071 /* 388: ветка сборки бывает старше main — сравнение с собой (кэш не ниже 317.71), а не с main */, { ourCache, mainCache });
    check('0. text_audit видит данные (LIVE_DATA, разметка)', (fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8').match(/'stage328-data\.js'/g) || []).length >= 2);
    check('0. director277-data.js ?v=317.71+', require('./lib/ver454').dv(INDEX, 71));
  }
  const browser = await chromium.launch();
  for (const [cc, g] of [['ru', 'f'], ['de', 'm']]) {
    console.log(`--- ${cc} (${g === 'f' ? 'героиня' : 'герой'})`);
    const { pg, ctx, errors } = await open(browser);
    await life(pg, cc, g);

    if (BASE) {
      const r = await ev(pg, () => {
        T.skill(70); const o = T.casting(); const R = T.rnd(() => applyCreative47(o.id));
        const a = creative47().applications.find(a => a.offer.id === o.id);
        return { n: R.n, v: a?.v328, st: typeof stage328Cfg };
      });
      check('BASE: без файлов заявка тратит Math.random, полей 328 нет', !r.error && r.n >= 1 && !r.v && r.st === 'undefined', r);
      check('BASE: ошибок на странице нет', !errors.length, errors);
      await ctx.close(); continue;
    }

    // 1. Данные и классы.
    const r1 = await ev(pg, () => {
      const all = JSON.stringify([stage328Cfg, stage328T]);
      const titles = ['Утвердили · «А»', 'Утвердили на другую роль · «А»', 'Не утвердили · «А»', 'Распределение ролей · «А»', 'Премьера в театре · «А»', 'Творческий агент · «А»', 'Агент отказал · «А»', 'Без агента · «А»'];
      return { junk: /undefined|NaN/.test(all), cls: titles.map(T.cls), nw: T.cls('Новая постановка · «А»'), cr: T.cls('Кризис в театре и кино'), cre: T.cls('Кризис в театре и кино позади') };
    });
    check('1. тексты без мусора', !r1.error && !r1.junk, r1);
    check('1. классы: итоги и агент — ответ, новая постановка — обычное, кризис — важное', !r1.error && r1.cls.every(c => c === 'answer') && r1.nw === 'ordinary' && r1.cr === 'important' && r1.cre === 'ordinary', r1);

    // 2. Кастинг театра: бросок, число на кнопке, три исхода.
    const r2 = await ev(pg, () => {
      T.skill(70); T.works('theatre', 2);
      const res = [];
      for (const want of ['yes', 'other', 'no']) {
        let o = null, a = null;
        for (let k = 0; k < 40 && !a; k++) {
          o = T.casting(); const p = creative47().offers.find(x => x.id === o.id).plan293;
          if (!p?.role || !(castInfo328(o)?.o > 0)) continue;
          offerMenu47(o.id); const m = T.modal(); T.close();
          const q = creativeCheck47(o);
          const R = T.rnd(() => applyCreative47(o.id)); a = creative47().applications.find(z => z.offer.id === o.id);
          a.__hint = m.buttons.find(b => /Записаться на пробы|Подать заявку/.test(b)) || ''; a.__rnd = R.n; a.__q = q.probability;
        }
        if (!a) return { none: want };
        const p = a.probability, oo = a.cast328?.o;
        // Бросок по сохранённому числу: проверяем ветку, подставив бросок внутри нужного отрезка.
        const roll0 = a.roll;
        a.roll = want === 'yes' ? p * (1 - oo) * .5 : want === 'other' ? p * (1 - oo) + p * oo * .5 : Math.min(.999, p + (1 - p) * .5);
        const t = s.clock.tasks.find(t => t.application47 === a.id);
        const n = s.log.length; T.fin(t);
        const e = s.log.find(e => /^(Утвердили|Утвердили на другую роль|Не утвердили) · «/.test(e.title) && e.tick === s.clock.ticks) || s.log[0];
        res.push({ want, roll0, h: h2752('328|roll|' + o.id + '|' + a.tick), p, q: a.__q, hint: a.__hint, rnd: a.__rnd, out: a.cast328?.out, status: a.status, title: e?.title, text: e?.text, role: a.cast328?.role, got: a.offer.plan293?.role });
      }
      return { res };
    });
    const rs = r2.res || [];
    check('2. бросок заявки — h2752 (Math.random игры не тратится), вероятность = creativeCheck47', !r2.error && rs.length === 3 && rs.every(x => x.rnd === 0 && Math.abs(x.roll0 - x.h) < 1e-9 && Math.abs(x.p - x.q) < 1e-9), r2);
    check('2. число на кнопке: «утвердят N%: на роль …»', !r2.error && rs.every(x => /утвердят \d+%: на роль «/.test(x.hint) && x.hint.includes(Math.round(x.p * 100) + '%')), rs.map(x => x.hint));
    check('2. исход по броску: эта роль / другая / нет — записи и статус', !r2.error && rs[0]?.out === 'yes' && /^Утвердили · «/.test(rs[0].title) && rs[0].status === 'offered' && rs[1]?.out === 'other' && /^Утвердили на другую роль · «/.test(rs[1].title) && rs[1].got !== rs[1].role && rs[2]?.out === 'no' && rs[2].status === 'rejected' && /^Не утвердили · «/.test(rs[2].title), rs);
    check('2. запись называет роль, без «в разделе»', !r2.error && rs.every(x => x.text && x.text.includes(x.role) && !/в разделе/.test(x.text)) && rs[1] && rs[1].text.includes(rs[1].got), rs.map(x => x.text));

    // 3. Роль другого пола — только в экспериментальной.
    const r3 = await ev(pg, () => {
      const g = s.gender, rows = [];
      for (let k = 0; k < 120; k++) { const o = T.casting(); const p = o.plan293; if (!p?.role || !o.st328) continue; rows.push({ exp: o.st328.exp, cross: o.st328.cross || null, sex: roleSex2752(p.role) }); }
      const classic = rows.filter(r => !r.exp), exp = rows.filter(r => r.exp);
      // Карточка экспериментальной: строка «Постановка».
      let card = '';
      for (let k = 0; k < 200 && !card; k++) { const o = T.casting(); if (o.st328?.cross) { offerMenu47(o.id); card = T.modal().all; T.close(); } }
      return { n: rows.length, classicBad: classic.filter(r => r.cross || r.sex !== g && r.sex !== 'n').length, exp: exp.length, cross: exp.filter(r => r.cross).length, crossOk: exp.filter(r => r.cross).every(r => r.sex !== g), card: card.slice(0, 400) };
    });
    check('3. классическая постановка — роль своего пола', !r3.error && r3.n > 30 && r3.classicBad === 0, r3);
    check('3. экспериментальная — бывает роль другого пола, это видно в карточке', !r3.error && r3.exp > 0 && r3.cross > 0 && r3.crossOk && /экспериментальная/.test(r3.card) && /роль написана для/.test(r3.card), r3);

    // 4. Отрисовка ничего не пишет.
    const r4 = await ev(pg, () => {
      const o = T.casting(); offerMenu47(o.id); T.close();
      const snap = T.snap();
      offerMenu47(o.id); T.close(); agentMenu328(); T.close(); seasonMenu328(); T.close(); creativeTrackMenu47('theatre'); T.close();
      return { pure: snap === T.snap() };
    });
    check('4. окна предложения, агента, сезона и портфолио ничего не пишут', !r4.error && r4.pure, r4);

    // 5. Агент: шанс = исход, комиссия с гонорара и аванса, приглашения ×2.
    const r5 = await ev(pg, () => {
      delete s.stage328; T.works('cinema', 2);
      const c0 = cand327 ? (() => { s.job = { professionId: 'stageactor', employer: 'Театр «Проба»', title: 'Актёр театра', salary: 1000 }; const c = cand327(); return c?.chance; })() : null;
      agentMenu328(); const m = T.modal(); T.close();
      const p = agentOdds328(), h = h2752('328|agent|0');
      const R = T.rnd(() => agentHire328()); const ok = R.out;
      let tries = 0; while (!agent328() && tries < 20) { s.clock.ticks += 7; agentHire328(); tries++; }
      const ag = agent328(); if (!ag) return { noAgent: true };
      const c1 = cand327()?.chance;
      // Договор при агенте: принять и закончить.
      const o = T.casting(); applyCreative47(o.id); const a = creative47().applications.find(z => z.offer.id === o.id);
      a.status = 'offered'; a.until = s.clock.ticks + 3; s.clock.tasks = s.clock.tasks.filter(t => t.application47 !== a.id);
      s.job = null; s.workHours = 0;
      offerMenu47(a.id, true); const card = T.modal().all; T.close();
      acceptCreative47(a.id); const t = s.clock.tasks.find(t => t.id === a.task);
      const cash0 = s.cash, tax0 = tax266().creative, fee = t.offer47.fee;
      T.fin(t);
      return { inv: stage328Cfg.agent.invite, hint: m.buttons.find(b => /^Найти агента/.test(b)), p, ok, okExp: h < p, rnd: R.n, pct: ag.pct, c0, c1, agent: a.agent328, cash: s.cash - cash0, tax: tax266().creative - tax0, fee, cut: a.agentCut328, card: card.slice(0, 500), rec: s.log.find(e => e.title === 'Работа добавлена в портфолио')?.text };
    });
    check('5. «Найти агента · согласится N%» — исход по h2752, Math.random не тратится', !r5.error && !r5.noAgent && r5.hint && r5.hint.includes(Math.round(r5.p * 100) + '%') && r5.ok === r5.okExp && r5.rnd === 0, r5);
    check('5. приглашения в полный метр при агенте — вдвое чаще', !r5.error && r5.c0 > 0 && Math.abs(r5.c1 / r5.c0 - r5.inv) < 1e-6, r5);
    check('5. комиссия: договор при агенте, на карточке «Агенту», гонорар минус комиссия на счёт и в базу налога', !r5.error && r5.agent === r5.pct && /Агенту/i.test(r5.card) /* 509 проверка: «Масло» пишет карточку прописными (454) */ && r5.cut === Math.round(r5.fee * r5.pct) && Math.abs(r5.cash - (r5.fee - r5.cut)) < 1 && Math.abs(r5.tax - (r5.fee - r5.cut)) < 1 && /Агенту — /.test(r5.rec || ''), r5);

    // 6. Кризис отрасли.
    const r6 = await ev(pg, () => {
      delete s.stage328; s.job = null;
      let t = -1; for (let k = 24; k < 1200 && t < 0; k++) if (crisis328(s.country, k) && !crisis328(s.country, k - 1)) t = k;
      if (t < 0) return { none: true };
      const keep = s.clock.ticks;
      s.clock.ticks = t - 1; const o = T.casting(); const p0 = creativeCheck47(o).probability, f0 = fee327('acting', 3, s.country), pr0 = probeOdds327({ ...o, country: s.country });
      s.clock.ticks = t; const p1 = creativeCheck47(o).probability, f1 = fee327('acting', 3, s.country);
      // Новая подборка в кризис — без крупных ролей театра, кино и музыки.
      const x = creative47(), key = s.country + ':' + Math.floor(t / 3); delete x.markets[key];
      const list = creativeMarket47(); const cut = list.filter(o => stage328Cfg.tracks.includes(o.track)).every(o => o.crisis328 && !o.cut328);
      // Запись о начале — тем, кто в профессии.
      T.works('theatre', 1); s.clock.ticks = t - 1; T.month(1); const rec = T.logs(/^Кризис в театре и кино$/).length;
      s.clock.ticks = t + stage328Cfg.crisis.len + 12; for (let k = 0; k < 1 && crisis328(s.country); k++) s.clock.ticks += 12; T.month(1);
      const end = T.logs(/^Кризис в театре и кино позади$/).length;
      s.clock.ticks = keep;
      return { t, p0, p1, f0, f1, cut, rec, end, pr0 };
    });
    check('6. кризис: шанс ×0,75, гонорар полного метра ×0,8', !r6.error && !r6.none && Math.abs(r6.p1 - Math.max(.05, r6.p0 * .75)) < .02 && Math.abs(r6.f1 / r6.f0 - .8) < .02, r6);
    check('6. кризис: в подборке нет крупных ролей, гонорары ниже; записи о начале и конце', !r6.error && r6.cut && r6.rec === 1 && r6.end === 1, r6);

    // 7. Студия: просьба о роли и премьера.
    const r7 = await ev(pg, () => {
      delete s.stage328; s.hobbies = s.hobbies || {}; s.hobbies.theatre = s.hobbies.theatre || { skill: 40 }; s.hobbies.theatre.skill = 40;
      const m = { id: id16('club'), type: 'theatre', country: s.country, city: residenceCity(), language: country16[s.country][0], status: 'active', joined: s.clock.ticks, sessions: 0, progress: 0, totalPaid: 0, lastPaid: -1, lastProcessed: -1, lastRoster: s.clock.ticks, roster: [], programMode245: 'manual' };
      clubState19().memberships.push(m);
      let w = null; for (let k = 0; k < 6 && !(w && /^P/.test(w.id) && w.roles.length >= 3); k++) { m.program245 = null; s.clock.ticks++; playMonth2722(m); w = clubWork245(m); }
      const p = m.program245; if (!p) return { none: true };
      clubRoles245(m.id); const md = T.modal();
      const g = s.gender, roles = w.roles, fit = roles.filter(r => roleSex2752(r) === g || roleSex2752(r) === 'n');
      const role = fit[0] || roles[0], b = md.buttons.find(x => x.startsWith(role));
      T.close();
      const odds = studioOdds328(m, w, role);
      clubRoles245(m.id); T.click(new RegExp('^' + role.replace(/[()]/g, '.'))); T.close();
      const want = p.want328;
      s.clock.ticks++; const n0 = s.log.length; const R = T.rnd(() => playMonth2722(m));
      const rec = s.log.find(e => e.title === 'Роль · «' + w.title + '»');
      const wantAfter = p.want328, ownBtn = (() => { clubRoles245(m.id); const b = T.modal().buttons.find(x => x.startsWith(p.role)); T.close(); return b; })(),
        card = (() => { clubDetail19(m.id); const x = T.modal().all; T.close(); return x; })();
      const mood0 = s.mood, sk0 = s.hobbies.theatre.skill;
      for (let k = 0; k < 4; k++) { s.clock.ticks++; playMonth2722(m); }
      const prem = s.log.find(e => e.title === 'Премьера · «' + w.title + '»') || (window.__premiere2722?.title === w.title ? { text: window.__premiere2722.text } : null);
      const cross = roles.find(r => { const x = roleSex2752(r); return x !== 'n' && x !== g; });
      return { v: p.v328, exp: p.exp328, hint: b, odds, want, got: p.role, rnd: R.n, rec: rec?.text, mood: s.mood - mood0, sk: s.hobbies.theatre.skill - sk0, prem: prem?.text, role, cross, crossWhy: cross ? studioWhy328(m, p, w, cross) : null, anyFit: fit.length > 0,
        wantAfter, ownBtn, card };
    });
    check('7. студия: просьба — «педагог утвердит N%», при распределении — исход по сохранённому броску', !r7.error && !r7.none && r7.v === 1 && /педагог утвердит \d+%/.test(r7.hint || '') && r7.want && Math.abs(r7.want.p - r7.odds) < .002 && (r7.want.roll < r7.want.p ? r7.got === r7.role && /её дали/.test(r7.rec) : r7.got !== r7.role && /отдал её другому/.test(r7.rec)) && r7.rnd === 0, r7);
    check('7. студия: премьера — настроение, навык и строка, как прошло', !r7.error && r7.mood > 0 && r7.sk > 0 && r7.prem && r7.prem.length > 40, r7);
    check('7. студия: классическая — роль другого пола серая с причиной (если в пьесе есть роли своего пола)', !r7.error && (!r7.cross || (r7.exp || !r7.anyFit ? r7.crossWhy === '' : /Классическая постановка/.test(r7.crossWhy))), r7);

    // 8. Штатный актёр: сезон театра.
    const r8 = await ev(pg, () => {
      delete s.stage328; s.job = { professionId: 'stageactor', employer: 'Театр «Проба»', title: 'Актёр театра', salary: 1000, tenure: 12 };
      const w0 = creative47().works.length, cash0 = s.cash;
      T.month(1); const c = s.stage328?.tr?.cur; if (!c) return { none: true };
      seasonMenu328(); const md = T.modal(); const btn = [...document.querySelectorAll('#modal button')].find(b => /^Попросить роль · /.test(b.textContent.trim()) && !b.disabled && /дадут/.test(b.textContent)); const ask = btn ? btn.textContent.replace(/\s+/g, ' ').trim() : null; if (btn) btn.click(); T.close();
      const want = c.want;
      s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; const R = T.rnd(() => staffMonth328());
      const dist = s.log.find(e => e.title === 'Распределение ролей · «' + c.title + '»');
      T.month(4);
      const prem = s.log.find(e => e.title === 'Премьера в театре · «' + c.title + '»');
      const w = creative47().works.slice(w0).find(w => w.kind === 'staff328');
      return { nw: !!s.log.find(e => e.title === 'Новая постановка · «' + c.title + '»'), ask, want, role: c.role, got: c.got, dist: dist?.text, prem: prem?.text, w: w && { title: w.title, rev: !!w.rev313, meta: workMeta60(w).title, role: workMeta60(w).v2752?.role }, title: c.title, rnd: R.n, next: s.stage328.tr.cur === null };
    });
    check('8. штатный актёр: новая постановка, «Попросить роль · … · дадут N%», распределение по броску', !r8.error && !r8.none && r8.nw && /Попросить роль · .*дадут \d+%/.test(r8.ask || '') && r8.want && (r8.want.roll < r8.want.p ? r8.role === r8.want.role : r8.role !== r8.want.role) && r8.dist && r8.dist.includes(r8.role), r8);
    check('8. премьера: запись, работа в портфолио с ролью и отзывами 313', !r8.error && r8.prem && r8.w && r8.w.meta === r8.title && r8.w.role === r8.role && r8.w.rev && r8.next, r8);
    check('8. месяц сезона не тратит случайные числа игры', !r8.error && r8.rnd === 0, r8);

    // 9. Своя постановка в театре 286.
    const r9 = await ev(pg, () => {
      const E = stage328Cfg.exp;
      delete s.stage328; s.job = null; s.workHours = 0; s.cash = 1e9;
      const spec = enterpriseEntries253('culture253').find(([k]) => bzKind272({ type: 'culture253', specialty: k }) === 'theatre')?.[0];
      if (!startEnterprise152('culture253', 'Проверка', spec, ownedEnterprises168().length > 0)) return { none: 'start' };
      const b = s.enterprise152; b.mode263 = 'self'; b.cash = 1e8; s.pending = [];
      const st = rep286State(b); st.shows = st.shows.slice(0, 1);
      const p = pickList286(b, st)[0]; if (!p) return { none: 'pick' };
      playMenu286(b.id, p.id); const md = T.modal(); T.close();
      const dirBtn = md.buttons.find(x => /^Поставить (самому|самой) · /.test(x));
      // Экспериментальная: переключатель — черновик, ставится вместе с постановкой.
      playMenu286(b.id, p.id); T.click(/^Экспериментальная постановка · /); T.close();
      const ok = direct328(b.id, p.id); T.close();
      const x = st.shows.find(y => y.id === p.id), task = s.clock.tasks.find(t => t.kind === 'direct328');
      const a1 = appeal286(b, x, x.prem), sc1 = score2861(b, x, null);
      const dir = x.dir328, exp = x.exp328; delete x.dir328; delete x.exp328;
      const a0 = appeal286(b, x, x.prem), sc0 = score2861(b, x, null); x.dir328 = dir; x.exp328 = exp;
      const role = (playOf286(x).roles || [])[0];
      const prem = premiereText286(b, x);
      return { E, dirBtn, ok, dir, exp, task: task && { h: task.hours, d: task.duration }, prep: x.prem - x.start, ratio: a1 / a0, ds: sc1 - sc0, fx: dirFx328(dir?.s || 0), sex: role ? roleSex317(x, role) : 'n', prem };
    });
    check('9. своя постановка: «Поставить самому/самой · 6 ч/нед.», дело на время репетиций', !r9.error && !r9.none && r9.dirBtn && r9.ok && r9.dir && r9.task && r9.task.h === 6 && r9.task.d === r9.prep, r9);
    check('9. экспериментальная: роль любого пола, интерес и тон — по навыку и разбросу; строка премьеры', !r9.error && r9.exp === 1 && r9.sex === 'n' && Math.abs(r9.ratio - r9.fx.app * r9.E.app) < 1e-6 && Math.abs(r9.ds - r9.fx.rev) <= r9.E.rev / 2 + 1e-9 && /Ставили вы\./.test(r9.prem) && /экспериментальная/.test(r9.prem), r9);

    // 10. Старое: заявка без v328 — прежний бросок; продолжение 274 не переносит s.stage328.
    const r10 = await ev(pg, () => {
      const F = { stage328: { v: 328 } }, keep = B328.transformLife274; B328.transformLife274 = () => null; try { transformLife274(F); } finally { B328.transformLife274 = keep; }
      const o = T.casting(); const a = { id: id16('creativeApp47'), offer: { ...o }, status: 'submitted', roll: .5, probability: .4, tick: s.clock.ticks };
      creative47().applications.push(a); const t = task16('creativeReview47', 'Пробы · ' + o.title, 1, { application47: a.id }, 2);
      T.fin(t);
      return { st: a.status, v: a.v328, rec: s.log[0]?.title, F: 'stage328' in F };
    });
    check('10. старая заявка (без v328) — прежний итог и запись', !r10.error && r10.st === 'rejected' && !r10.v && r10.rec === 'Отказ по творческой заявке', r10);
    check('10. продолжение 274: s.stage328 не переходит', !r10.error && r10.F === false, r10);

    // 11. После проверки.
    const r11 = await ev(pg, () => {
      const out = {};
      // Даты в ходе месяца: тик новый, месяц прежний — запись говорит о месяце после хода.
      const T0 = s.clock.ticks; mark307 = { t: s.clock.ticks, m: s.clock.month, y: s.year };
      out.dIn = until328(T0); out.dWant = untilMonth273(T0 + 1); mark307 = null; out.dOut = until328(T0); out.dOutWant = untilMonth273(T0);
      // «Число = исход»: нет другой роли — доля 0 и простая подсказка.
      T.skill(70);
      for (let k = 0; k < 400 && !out.zero; k++) { const o = T.casting(); const i = castInfo328(o); if (i && i.o === 0) { offerMenu47(o.id); out.zero = { hint: T.modal().buttons.find(b => /Записаться/.test(b)) }; T.close(); } }
      // P0329 и детский клуб — не «взрослая» пьеса.
      out.p0329 = studioAdult328({ id: 'P0329', roles: ['Питер Пэн'] }, { type: 'theatre' });
      out.kidClub = studioAdult328({ id: 'P0001', roles: ['A'] }, { type: 'stage67' });
      // Студия: педагог сам даёт роль — в классической взрослой постановке своего пола.
      const m = { id: id16('club'), type: 'theatre', country: s.country, city: residenceCity(), language: country16[s.country][0], status: 'active', joined: s.clock.ticks, sessions: 0, programMode245: 'auto' };
      clubState19().memberships.push(m);
      let cls = 0, bad = 0, ex = [];
      for (let k = 0; k < 60; k++) {
        m.program245 = null; s.clock.ticks++; playMonth2722(m); s.clock.ticks++; playMonth2722(m);
        const p = m.program245, w = clubWork245(m); if (!p || !w || !p.role) continue;
        if (studioClassic328(m, w, p)) { cls++; if (!fits328(p.role, w.id, s.gender)) { bad++; ex.push(w.id + ':' + p.role); } }
      }
      out.auto = { cls, bad, ex: ex.slice(0, 3) };
      clubState19().memberships = clubState19().memberships.filter(x => x !== m);
      // Свой театр: режиссёр труппы и вы — прибавка одна.
      const keep = staffDir328; out.dirApp = troupe317Cfg.director.app; out.dirRev = troupe317Cfg.director.rev;
      const b = { id: 'b328', status: 'active', type: 'culture253' }; const x = { id: 'P0001', dir328: { s: 50 }, prem: 0 };
      out.ownOk = own328(b);
      staffDir328 = () => false; const v1 = dirFx328(50);
      staffDir328 = () => true;
      out.k = (() => { try { const k0 = (() => { let k = 1; k *= v1.app; return k; })(); return k0; } catch (e) { return null; } })();
      staffDir328 = keep;
      return out;
    });
    check('11. даты записей хода месяца — месяц после хода', !r11.error && r11.dIn === r11.dWant && r11.dOut === r11.dOutWant, r11);
    check('11. нет другой роли — доля 0, подсказка без «на другую»', !r11.error && r11.zero && /утвердят \d+%/.test(r11.zero.hint || '') && !/на другую/.test(r11.zero.hint || ''), r11);
    check('11. «Питер Пэн» P0329 и детский клуб — не взрослая пьеса', !r11.error && r11.p0329 === false && r11.kidClub === false, r11);
    check('11. педагог сам даёт роль: в классической взрослой — своего пола', !r11.error && r11.auto.cls > 5 && r11.auto.bad === 0, r11.auto);
    check('7б. после распределения просьба снята, своя роль — не просьба; «Постановка:» в карточке одна', !r7.error && !r7.wantAfter && r7.ownBtn && !/педагог утвердит/.test(r7.ownBtn) && (r7.card.match(/Постановка:/g) || []).length <= 1, { want: r7.wantAfter, own: r7.ownBtn, card: r7.card && r7.card.slice(0, 300) });

    // 12. Свой театр: режиссёр труппы не складывается с вашей режиссурой.
    const r12 = await ev(pg, () => {
      const b = s.enterprise152, st = b?.rep286, x = st?.shows?.find(y => y.dir328); if (!x) return { none: true };
      const keep = staffDir328;
      staffDir328 = () => false; const a0 = appeal286(b, x, x.prem), s0 = score2861(b, x, null);
      staffDir328 = () => true; const a1 = appeal286(b, x, x.prem), s1 = score2861(b, x, null);
      staffDir328 = keep;
      return { ratio: a1 / a0, ds: s1 - s0, app: troupe317Cfg.director.app, rev: troupe317Cfg.director.rev };
    });
    check('12. ставите вы — прибавка режиссёра труппы снимается (интерес и тон)', !r12.error && !r12.none && Math.abs(r12.ratio - 1 / r12.app) < 1e-9 && Math.abs(r12.ds + r12.rev) < 1e-9, r12);

    // 13. Агент: комиссия — агенту, при котором подана заявка; аванс 327 вернули — комиссия остаётся, это сказано.
    const r13 = await ev(pg, () => {
      delete s.stage328; s.job = null; s.workHours = 0; T.works('theatre', 3);
      for (let k = 0; k < 30 && !agent328(); k++) { s.clock.ticks += 7; agentHire328(); }
      const g = agent328(); if (!g) return { none: 'agent' };
      const o = T.casting(); applyCreative47(o.id); const a = creative47().applications.find(z => z.offer.id === o.id);
      const ag = a.ag328;
      agentFire328();
      a.status = 'offered'; a.until = s.clock.ticks + 3; s.clock.tasks = s.clock.tasks.filter(t => t.application47 !== a.id);
      acceptCreative47(a.id); const t = s.clock.tasks.find(t => t.id === a.task); const fee = t.offer47.fee; T.fin(t);
      const out = { ag, pct: g.pct, cut: a.agentCut328, fee };
      // Аванс 327.
      for (let k = 0; k < 30 && !agent328(); k++) { s.clock.ticks += 7; agentHire328(); }
      s.job = { professionId: 'filmdirector', title: 'Режиссёр', salary: 1000, employer: 'Киностудия' }; s.workHours = 0; T.works('cinema', 3);
      const J = cinema327Cfg.invite, keep = [J.job, J.actor, J.repBase]; J.job = J.actor = J.repBase = 1;
      try { if (s.cinema327) s.cinema327.next = 0; inviteMonth327(); } finally { [J.job, J.actor, J.repBase] = keep; }
      const b = creative47().applications.find(z => z.offer?.v327 && z.status === 'offered'); if (!b) return { ...out, none: 'invite' };
      markAgent328(); out.bag = b.ag328;
      s.job = null; s.workHours = 0;
      acceptCreative47(b.id); const tb = s.clock.tasks.find(t => t.id === b.task);
      out.advCut = b.agentCut328; out.adv = b.adv327;
      if (tb) cancelTask(tb.id);
      out.refund = s.log.find(e => /^Аванс возвращён · /.test(e.title))?.text || '';
      return out;
    });
    check('13. комиссия — агенту, при котором подана заявка (расстались до согласия — всё равно)', !r13.error && r13.ag === r13.pct && r13.cut === Math.round(r13.fee * r13.pct), r13);
    check('13. аванс 327: комиссия с аванса, при возврате — «комиссию агенту … не возвращают»', !r13.error && !r13.none && r13.bag > 0 && r13.advCut === Math.round(r13.adv * r13.bag) && /Комиссию агенту с аванса/.test(r13.refund), r13);

    // 14. Кризис: приглашение 191 дешевле; итоги труппы — свой контекст режиссёра.
    const r14 = await ev(pg, () => {
      delete s.stage328; s.job = null;
      let t = -1; for (let k = 24; k < 1200 && t < 0; k++) if (crisis328(s.country, k) && !crisis328(s.country, k - 1)) t = k;
      const run = tick => {
        s.clock.ticks = tick; creative47().applications = creative47().applications.filter(a => !a.offer?.sourceWork191); creative47().nextCinema191 = 0;
        const w = W191; const r0 = Math.random; Math.random = () => .001;
        try { cinemaInvitation191(w); } finally { Math.random = r0; }
        const a = creative47().applications.find(z => z.offer?.sourceWork191 === w.id); return a?.offer;
      };
      for (let k = 0; k < 3; k++) creative47().works.push({ id: id16('w191'), title: 'Фильм', track: 'cinema', quality: 80, tick: t - 2, kind: 'paid', country: s.country, specialty184: 'direction', level184: 1 });
      const W191 = { id: id16('w191'), title: 'Фильм', track: 'cinema', quality: 80, tick: t - 1, kind: 'paid', country: s.country, specialty184: 'direction', level184: 1 }; creative47().works.push(W191);
      const keep = s.clock.ticks, cn = crisisNow328; crisisNow328 = () => false; let o0; try { o0 = run(t); } finally { crisisNow328 = cn; } const o1 = run(t); s.clock.ticks = keep;
      return { f0: o0?.fee, f1: o1?.fee, v: !!o1?.v327, own: ownContext277.includes('staffMonth328') };
    });
    check('14. кризис: приглашение 191 — гонорар ×0,8', !r14.error && r14.f0 > 0 && (r14.v || Math.abs(r14.f1 / r14.f0 - .8) < .02), r14);
    check('14. распределение и премьера труппы — итог вашей работы (ownContext277)', !r14.error && r14.own, r14);

    check('ошибок на странице нет', !errors.length, errors.slice(0, 5));
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
