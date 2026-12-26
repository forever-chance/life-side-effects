// Проверки сборки 525 «События каталога IV: дом и город» (events525.js — общий движок 525 и 526).
//   node tools/verify525_events.js            — с индексом цен 294
//   INF=off node tools/verify525_events.js    — без индекса
//   BASE=1 — index.html без events525*.js: проверки нового поведения падают.
//   DOCS=1 — без браузера: копия текстов для владелицы docs/plans/events/texts-525.md.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver события включает window.__ev525On.
// Файл — ещё и общий стенд для 526: require('./verify525_events.js').run({...}).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };

function docs(O) {
  const vm = require('vm'), c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, O.data), 'utf8').replace(/^const /mg, 'var '), c);
  const T = c[O.T], C = c[O.cfg], L = [];
  L.push('# Тексты ' + O.num + ' «' + T.title + '»', '', 'Копия для владелицы, собрана из ' + O.data + ' (`DOCS=1 node tools/' + O.self + '`). Разметка: {N} — имя, {м|ж} — по полу человека, [м|ж] — по полу героя.', '');
  for (const [k, D] of Object.entries(T.ev)) {
    const E = C.ev[k];
    L.push('## ' + k + ' «' + D.title + '»' + (E.who ? ' — кто: ' + E.who : ''), '', '- Окно: ' + D.text);
    D.opts.forEach((o, i) => { const r = D.res[i]; L.push('- «' + o + '»: ' + Object.entries(r).map(([a, b]) => a + ' — ' + b).join(' | ')); });
    L.push('');
  }
  fs.writeFileSync(path.join(ROOT, 'docs/plans/events/texts-' + O.num + '.md'), L.join('\n') + '\n');
  console.log('docs/plans/events/texts-' + O.num + '.md — готово');
}

async function run(O) {
  const { chromium } = require('playwright');
  const det = require('./det27567.js');
  const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const BASE = process.env.BASE === '1';
  const NOFILES = INDEX0.replace(O.strip, '');
  const INDEX = BASE ? NOFILES : INDEX0;
  let pass = 0, fail = 0;
  const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
  const note = t => console.log('     ' + t);
  const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

  async function page(browser, { country = 'ru', seed = 525, age = '18', gender = 'f', inf = process.env.INF || '', flags = O.flags, index = INDEX } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
    await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
    await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true; }, flags);
    await ctx.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'game.local') return r.abort();
      const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
      if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
      const f = path.join(ROOT, rel);
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
    });
    await det.install(ctx);
    const pg = await ctx.newPage(); const errors = [];
    pg.on('pageerror', e => errors.push(String(e.stack || e.message).slice(0, 600)));
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
    await pg.goto('http://game.local/index.html');
    await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
    await pg.evaluate(([seed, country, age, gender]) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', age); set('gender', gender); set('name', '');
      Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
      for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
      window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
      window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
      window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.last = {}; s.director277.rep = {}; } };
      window.__month = () => {
        __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
      };
      window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
      window.__adult = (o = {}) => {
        __grow(o.age || 34);
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
        s.cash = c().cost * 6;
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
        __close();
        s.cash = c().cost * 3; s.pending = []; s.clock.running = false; s.illness = null;
        s.workHours = 40; s.hoursJob = s.job.title;
        const co = company18(); co.months = 24; co.performance = 65; co.manager = 60; co.finance = 70; co.size = 'medium';
        if (s.character43) s.character43.ids = [];
        return s.job;
      };
      window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.__t525 = 1; p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = bond; p.inner.strain = 5; p.inner.affection = bond; p.lastBond = bond; } try { enrichPerson(p); } catch (e) {} return p; };
      window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
      window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
      window.__modal = () => document.querySelector('#modal')?.innerText || '';
      window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
      window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
      window.__reset = () => { s.people = s.people.filter(p => !p.__t525); if (s.social270?.weddings) s.social270.weddings = s.social270.weddings.filter(w => !/^w526-/.test(w.id)); };
      window.__clearCat = () => { const f = catalogState245(); f.events = f.events.filter(q => q.status !== 'offered'); f.cooldowns = {}; };
      window.__esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }, [seed, country, age, gender]);
    return { pg, ctx, errors };
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без ' + O.num : 'код: ' + O.num) + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf(O.js), d = order.indexOf(O.data), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && order.indexOf('fixes487.js') < d && order.indexOf('grey513.js') < d && j < f && ORD.tail(order, j, f), '0. ' + O.data + ' и ' + O.js + ' — после сборок до 519, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes(O.js) && off.includes(O.data) && JSON.stringify(off) === JSON.stringify(off.slice().sort()), '0. offline-assets.json: файлы есть, порядок');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), O.cache), '0. кэш 317.' + O.cache + ' и новее');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, O.js), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(BASE || md.includes(O.mdTitle) && fs.existsSync(path.join(ROOT, 'CHANGES-' + O.num + '.txt')), '0. CLAUDE.md и CHANGES-' + O.num + '.txt');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const runA = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: [], index });
        const r = await ev(pg, () => {
          __adult();
          for (let i = 0; i < 18; i++) { for (const it of decisionItems24().filter(x => x?.ref?.kind === 'catalog245')) { try { openDecision24('catalog245', it.ref.id); const b = document.querySelector('#modal .options button:not([disabled])'); if (b) b.click(); } catch (e) {} __close(); } __month(); }
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), n: catalog245.events.length };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await runA(INDEX0), b = await runA(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && a.r.n === b.r.n, '1. флаг выключен: s и каталог — как без файлов ' + O.num + ' (18 мес.)', a.r.error || b.r.error || { n: [a.r.n, b.r.n] });
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, {});
    await pg.evaluate(O.extra || (() => {}));

    // ---------- 2. События в каталоге и кому они ----------
    {
      const r = await ev(pg, ([IDS, setups, nos]) => {
        const out = { inCat: IDS.filter(id => catalog245.events.some(e => e.id === id)), ok: {}, no: {} }, cc0 = s.country;
        for (const id of IDS) {
          s.country = cc0;
          __reset(); __adult(); __clearCat(); eval('(' + setups[id] + ')')();
          const S = typeof setOf525 === 'function' ? setOf525(id) : null;
          out.ok[id] = !!(S && bind525(S, id, s.clock.ticks));
          if (nos[id]) { __reset(); __adult(); __clearCat(); eval('(' + nos[id] + ')')(); out.no[id] = !!(S && bind525(S, id, s.clock.ticks)); }
        }
        s.country = cc0;
        return out;
      }, [O.ids, O.setups, O.nos]);
      check(!r.error && r.inCat?.length === O.ids.length, '2. ' + O.ids.length + ' событий ' + O.ids[0] + '–' + O.ids[O.ids.length - 1] + ' в каталоге 245', r.inCat || r);
      const miss = r.ok ? O.ids.filter(id => !r.ok[id]) : O.ids;
      check(!r.error && !miss.length, '2. каждому событию находится, кому его предложить', r.error || miss);
      const wrong = r.no ? Object.keys(O.nos).filter(id => r.no[id]) : Object.keys(O.nos);
      check(!r.error && !wrong.length, '2. без условий события (жильё, работа, страна, человек) — не предлагается', r.error || wrong);
    }

    // ---------- 3. Окно, шанс = исход, деньги = кнопке, часы — итог через месяц ----------
    {
      const r = await ev(pg, ([IDS, setups]) => {
        const res = [], bad = [];
        for (const id of IDS) {
          const S = setOf525(id), D = S.T.ev[id], E = S.cfg.ev[id];
          for (let i = 0; i < D.opts.length; i++) {
            __reset(); __adult(); __clearCat(); __room(); eval('(' + setups[id] + ')')();
            s.clock.fatigue = 10; s.mood = 60; s.health = 90;
            const b = bind525(S, id, s.clock.ticks); if (!b) { bad.push(id + ':' + i + ' bind'); continue; }
            b.e525 = S.tag; const n = b.person ? living(b.person) : null;
            b.d525 = fill525(D.text, { N: n?.name }, n?.gender === 'f', s.gender === 'f'); b.t525 = n ? D.title + ' · ' + n.name : D.title;
            const q = catalogOffer245(id, b); if (!q) { bad.push(id + ':' + i + ' offer'); continue; }
            const off = s.log.find(e => e.title === b.t525);
            if (off && /[{}\[\]]/.test(off.text)) bad.push(id + ' offer-rec ' + off.text);
            const snap0 = SNAP(); openDecision24('catalog245', q.id); const pure = SNAP() === snap0;
            if (!pure) { const a = JSON.parse(snap0), b2 = JSON.parse(SNAP()), dd = []; const walk = (x, y, pp) => { if (dd.length > 4 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { dd.push(pp + ': ' + JSON.stringify(x)?.slice(0, 60) + ' → ' + JSON.stringify(y)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], pp + '.' + k); }; walk(a, b2, 's'); bad.push(id + ' open-writes ' + dd.join('; ')); }
            const labels = __labels(), O = E.o[i];
            const btn = __btn(new RegExp('^' + __esc(D.opts[i])));
            if (!btn) { bad.push(id + ':' + i + ' nobutton ' + JSON.stringify(labels)); __close(); continue; }
            const m = O.cost != null ? v525(O.cost) : O.give != null ? v525(O.give) : 0;
            const p = p525(S, q, O), key = '525|' + id + '|' + i + '|' + q.id, ch = p != null ? chance436(key, p) : null;
            const txt = btn.innerText;
            if (m && !txt.replace(/\D/g, '').includes(money(m).replace(/\D/g, ''))) bad.push(id + ':' + i + ' no-money-label ' + txt);
            if (ch && !new RegExp(ch.n + '%').test(txt)) bad.push(id + ':' + i + ' no-pct ' + txt);
            const c0 = s.cash, aff0 = n ? n.inner?.affection : null;
            btn.click();
            if (document.querySelector('#modal')?.open) { const g = __btn(/^(Взять|Всё равно|Освободить)/); if (g) g.click(); }
            const R = D.res[i], fillR = t => fill525(t, { N: n?.name }, n?.gender === 'f', s.gender === 'f');
            let want;
            if (O.h > 0) {
              if (q.status !== 'scheduled') { bad.push(id + ':' + i + ' not-scheduled ' + q.status); __close(); continue; }
              const t0 = s.clock.ticks; s.clock.ticks = q.due; try { catalogResolve245(q); } finally { s.clock.ticks = t0; }
              want = p != null ? fillR(ch.ok ? R.ok : R.no) : fillR(R.done);
            } else want = p != null ? fillR(ch.ok ? R.ok : R.no) : fillR(R.t);
            const rec = s.log[0];
            if (!rec || rec.text !== want || !rec.title.startsWith(D.title)) bad.push(id + ':' + i + ' rec ' + (rec && rec.title + ' | ' + rec.text) + ' ≠ ' + want);
            if (/[{}\[\]|]/.test(rec?.text || '')) bad.push(id + ':' + i + ' markup');
            const gain = (O.fx?.gain ? v525(O.fx.gain) : 0) + ((ch?.ok ? O.ok : O.no)?.gain && p != null ? v525((ch.ok ? O.ok : O.no).gain) : 0);
            const dc = Math.round(s.cash - c0), wantDc = Math.round(gain - m);
            if (dc !== wantDc) bad.push(id + ':' + i + ' cash ' + dc + ' ≠ ' + wantDc);
            if (q.status !== 'resolved') bad.push(id + ':' + i + ' status ' + q.status);
            const fa = (p != null ? (ch.ok ? O.ok : O.no) : O.fx)?.affection;
            if (n && fa && n.inner?.affection === aff0) bad.push(id + ':' + i + ' no-rel');
            if (n && O.give != null && !(n.privateCash > 0)) bad.push(id + ':' + i + ' no-give');
            res.push(id + ':' + i + (ch ? (ch.ok ? '+' : '-') : '') + (m ? '$' : '') + (O.h ? 'h' : ''));
            __close();
          }
        }
        return { res, bad, nan: __bad() };
      }, [O.ids, O.setups]);
      note('3. ' + (r.res || []).join(' '));
      check(!r.error && !(r.bad || []).length, '3. все варианты: окно не пишет в s, на кнопке цена и шанс, исход = бросок, деньги = кнопке, итог часов — через месяц, запись без разметки', r.error || r.bad);
      check(!r.error && !(r.nan || []).length, '3. без NaN', r.nan);
    }

    // ---------- 4. Месяц: частота, одно событие за раз, без Math.random ----------
    {
      const r = await ev(pg, ([IDS, setups, all]) => {
        __reset(); __adult(); __clearCat(); eval('(' + setups[IDS[0]] + ')')();
        if (all) eval('(' + all + ')')();
        const st = catalogState245(), t0 = s.clock.ticks, m0 = s.clock.month, seen = {};
        let n = 0, rand = 0;
        for (let i = 0; i < 240; i++) {
          s.clock.ticks = t0 + i; s.clock.month = (m0 + i) % 12;
          st.events = st.events.filter(q => q.status !== 'offered');
          const R = Math.random; Math.random = () => { rand++; return R(); };
          try { monthEv525(); } finally { Math.random = R; }
          const q = st.events.find(q => q.status === 'offered' && q.e525 && IDS.includes(q.event));
          if (q) { n++; seen[q.event] = (seen[q.event] || 0) + 1; q.status = 'expired'; }
          if (st.events.filter(q => q.status === 'offered').length > 1) return { error: 'два события сразу' };
        }
        s.clock.ticks = t0; s.clock.month = m0; __clearCat();
        return { n, seen, rand };
      }, [O.ids, O.setups, O.all || '']).catch(e => ({ error: String(e) }));
      note('4. за 20 лет: ' + JSON.stringify(r));
      check(!r.error && r.rand === 0, '4. месяц событий не тратит Math.random', r);
      check(!r.error && r.n >= O.rate[0] && r.n <= O.rate[1], '4. частота: ' + O.rate[0] + '–' + O.rate[1] + ' событий за 20 лет', r);
    }

    // ---------- 5. Ошибок страницы нет ----------
    check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } finally { await browser.close(); }
  console.log('\nИтого: ' + pass + ' ok, ' + fail + ' FAIL');
  return fail;
}

const O525 = {
  num: '525', self: 'verify525_events.js', data: 'events525-data.js', js: 'events525.js', T: 'T525', cfg: 'cfg525', cache: 387,
  flags: ['ev525'], mdTitle: 'События каталога IV: дом и город с 525',
  strip: /<script src="events52[56](-data)?\.js[^"]*"><\/script>/g,
  ids: ['E0134', 'E0135', 'E0136', 'E0137', 'E0138', 'E0139', 'E0140', 'E0141', 'E0142', 'E0143', 'E0144'],
  setups: {
    E0134: "()=>{s.housing.mode='own';}", E0135: '()=>{}', E0136: '()=>{}', E0137: '()=>{}', E0138: '()=>{}', E0139: '()=>{}',
    E0140: "()=>{s.housing.mode='own';}", E0141: '()=>{}', E0142: '()=>{}', E0143: '()=>{}', E0144: '()=>{}'
  },
  nos: {
    E0134: "()=>{s.housing.mode='rent';}", E0137: "()=>{s.country='mx';}", E0139: '()=>{s.job=null;}', E0142: '()=>{s.health=30;}', E0136: '()=>{__grow(15);}'
  },
  rate: [8, 40]
};
module.exports = { run, docs };
if (require.main === module) {
  if (process.env.DOCS === '1') { docs(O525); process.exit(0); }
  run(O525).then(f => process.exit(f ? 1 : 0));
}
