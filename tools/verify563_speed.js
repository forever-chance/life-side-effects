// Проверки сборки 563 «Скорость клика II» (fixes563.js).
//   node tools/verify563_speed.js           — с индексом цен 294
//   INF=off node tools/verify563_speed.js   — без индекса
//   BASE=1 — index.html без fixes563.js: проверки нового поведения (признак правки и замер) падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, «Что нового», order_check, CHANGES, без Math.random, без верхних let/var.
//  1. s побайтово: харнесс жмёт кнопки и отвечает на окна 8 лет жизни, потом отрисовки и клики — с правкой, с правкой
//     выключенной (window.__fix563Off) и без файла: одинаковый s.
//  2. Запомненная прокрутка панелей = прежнее чтение (после прокрутки, раскрытия блока, перестройки окна браузера);
//     после отрисовки «История» на том же месте.
//  3. Прокрутка окна: читается та же, что у браузера; новое окно — с начала; запись того же значения не идёт в браузер.
//  4. Замер на большой «Истории» (400 записей, прокручена): клик, закрывающий окно, и клик «окно → другое окно» —
//     попеременно с правкой и без (window.__fix563Off), по медиане: с правкой не медленнее и память прокрутки
//     подставляется без чтения.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes563\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 563, gender = 'f', index = INDEX, off = false, width = 1280 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(off => { if (off) window.__fix563Off = 1; const pn = performance.now.bind(performance); window.__realNow = () => pn(); }, off);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender]);
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    try { if (typeof flushSave264 === 'function') flushSave264(); } catch (e) {}
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
    // Большая «История»: копии записей с новыми id (как у долгой жизни), без событий игры.
    window.__fill = n => {
      const base = s.log.slice(0, 20); if (!base.length) return;
      for (let i = 0; i < n; i++) { const e = JSON.parse(JSON.stringify(base[i % base.length])); e.id = 'event-f563-' + i; e.text = (e.text || '') + ' ' + 'Ещё немного текста записи для длинной ленты. '.repeat(3); s.log.push(e); }
    };
  });
  return { pg, ctx, errors };
}
const diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };

(async () => {
  const browser = await chromium.launch();
  console.log(BASE ? 'BASE=1: без fixes563.js' : 'с fixes563.js');
  try {
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const at = f => order.indexOf(f);
      check(at('fixes563.js') > at('fixes561.js') && at('fixes563.js') < at('fixes27590-data.js'), '0. fixes563.js — после fixes561.js, перед fixes27590*.js');
      const assets = JSON.parse(D('offline-assets.json'));
      check(assets.includes('fixes563.js') && !/\n$/.test(D('offline-assets.json')), '0. офлайн: файл в списке, без перевода строки в конце');
      check(require('./lib/ver454').cache(D('offline-worker.js'), 440), '0. кэш поднят (317.440+)');
      { const b = D('launch414-data.js').match(/name:'(\d+)'[^}]*cache:'317\.(\d+)'/); check(!!b && (+b[1] >= 563 || (x => { const top = (require('fs').readFileSync(require('path').join(__dirname, '..', 'docs/CLAUDE-full.md'), 'utf8').match(/Текущая сборка — (\d+)[^;]*?выходит после (\d+)/) || []); return top[1] === x && +top[2] >= 563; })(b[1])) /* 562: меньший номер, вышедший после */ && +b[2] >= 440, '0. build414: 563 и новее, кэш 317.440+', b && b[0]); }
      check(/\['563','Скорость клика II'/.test(D('ui453-data.js')), '0. «Что нового» — строка 563');
      check(/fixes563: 56[3-9]/.test(D('tools/order_check.js')) && fs.existsSync(path.join(ROOT, 'CHANGES-563.txt')), '0. LATE.fixes563, CHANGES-563.txt');
      const code = D('fixes563.js');
      const bare = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
      check(!/Math\.random/.test(bare) && !/^(let|var) /m.test(bare), '0. без Math.random и верхних let/var');
      check(/(Текущая сборка|до неё) 563|Текущая сборка — 563/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]), '0. CLAUDE.md: сборка 563 в верхней строке');
      for (const f of ['launch414-data.js', 'ui453-data.js']) check(require('./lib/ver454').fileV(INDEX0, f, 563, 440), '0. ' + f + '?v поднят');
    }

    if (want(1)) {
      const run = async (index, off) => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5631, index, off });
        await pg.evaluate(D('tools/harness.js').replace(/console\.log\(/g, '(()=>{})('));
        const r = await ev(pg, async () => {
          let n = 0; while (s.age < 26 && !s.dead && n++ < 3000) __H.run(1, .3);
          __H.texts = []; __H.actions = [];
          if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
          for (const t of ['story', 'people', 'trajectory', 'world', 'story']) { setTab(t); render(); await __frame(); }
          const el = document.querySelector('[data-panel="center"]'); if (el) el.scrollTop = 300;
          await __frame();
          for (let i = 0; i < 4; i++) { show('Проверка', 'Окно.', [{ label: 'Дальше', fn: () => { render(); show('Проверка 2', 'Окно 2.', [{ label: 'Закрыть', fn: () => {} }]); } }]); await __frame(); choose(0); await __frame(); choose(0); await __frame(); }
          return { snap: SNAP(), age: s.age, issues: __H.issues.slice(0, 5) };
        });
        await ctx.close();
        return { ...r, errors };
      };
      const A = await run(INDEX0, false), B = await run(INDEX0, true), C = await run(INDEXB, false);
      note('возраст ' + A.age + '; ошибки страницы: ' + A.errors.length + '/' + B.errors.length + '/' + C.errors.length);
      check(!!A.snap && A.snap === B.snap, '1. s побайтово: с правкой и с выключенной (window.__fix563Off)', A.snap && B.snap ? diff(A.snap, B.snap) : [A.error, B.error]);
      check(!!A.snap && A.snap === C.snap, '1. s побайтово: с правкой и без файла', A.snap && C.snap ? diff(A.snap, C.snap) : [A.error, C.error]);
      check(!A.errors.length, '1. без ошибок страницы', A.errors);
    }

    if (want(2) || want(3) || want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5632 });
      const has = await pg.evaluate(() => typeof window.__speed563 === 'object');
      check(has, '2. признак правки: window.__speed563');
      if (want(2)) {
        const r = await ev(pg, async () => {
          __fill(400); setTab('story'); render(); await __frame(); await __frame();
          const el = () => document.querySelector('[data-panel="center"]');
          const cmp = () => {
            const st = window.__speed563 || { hit: 0 };
            window.__fix563Off = 1; capturePanels(); const A = JSON.stringify(scrollMemory);
            window.__fix563Off = 0; const h0 = st.hit; capturePanels(); const B = JSON.stringify(scrollMemory);
            return { same: A === B, hit: st.hit - h0, A: A.slice(0, 160), B: B.slice(0, 160) };
          };
          const out = {};
          el().scrollTop = 1500; await __frame(); await __frame();
          out.scroll = cmp();
          const box = el().querySelector('[data-event-id]'); if (box) { const p = document.createElement('p'); p.textContent = 'Вставка для проверки.'; box.parentNode.insertBefore(p, box); }
          out.mut = cmp();
          if (box && box.previousSibling) box.previousSibling.remove();
          await __frame(); await __frame();
          out.mut2 = cmp();
          // прокрутка после двух отрисовок — та же, что без правки (якорь записи держит место)
          const after = async off => { window.__fix563Off = off ? 1 : 0; el().scrollTop = 1500; await __frame(); await __frame(); render(); render(); await __frame(); const v = el().scrollTop; window.__fix563Off = 0; return v; };
          const tOff = await after(true), tOn = await after(false);
          out.top = [tOff, tOn];
          await __frame(); await __frame();
          out.after = cmp();
          // запись scrollTop сразу после отрисовки (без события scroll в этом задании) — запомненное не годится
          render(); el().scrollTop = 0; el().scrollTop = 240;
          out.sync = cmp();
          el().querySelector('[data-event-id]')?.scrollIntoView(); out.into = cmp();
          return out;
        });
        check(r.scroll?.same && r.scroll.hit === 1, '2. после прокрутки — память прокрутки та же, что прежнее чтение, и без чтения', r.scroll);
        check(r.mut?.same && r.mut.hit === 0, '2. после изменения внутри панели — прежнее чтение', r.mut);
        check(r.mut2?.same && r.mut2.hit === 1, '2. в следующем кадре — снова запомнено и то же', r.mut2);
        check(r.top && r.top[0] > 100 && Math.abs(r.top[1] - r.top[0]) < 3, '2. после двух отрисовок «История» там же, где без правки', r.top);
        check(r.after?.same && r.after.hit === 1, '2. после отрисовки — запомнено то же, что прочиталось бы', r.after);
        check(r.sync?.same, '2. запись scrollTop сразу после отрисовки — читается то, что записали', r.sync);
        check(r.into?.same, '2. scrollIntoView внутри панели — читается то, что стало', r.into);
      }
      if (want(3)) {
        const r = await ev(pg, async () => {
          const d = document.getElementById('modal');
          const P = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
          const nat = () => P.get.call(d);
          const opts = [...Array(60)].map((_, i) => ({ label: 'Вариант ' + i, fn: () => {} }));
          show('Длинное окно', 'Текст.', opts); await __frame(); await __frame();
          P.set.call(d, 400); await __frame(); await __frame();
          const out = { read: [d.scrollTop, nat()] };
          show('Другое окно', 'Текст.', opts); await __frame(); await __frame();
          out.next = [d.scrollTop, nat()];
          const st = window.__speed563 || {}; const w0 = st.mwrite, k0 = st.mskip;
          d.scrollTop = nat(); out.skip = [st.mskip - k0, st.mwrite - w0];
          d.scrollTop = 120; out.write = [d.scrollTop, nat()];
          closeModal(); await __frame();
          show('Длинное окно', 'Текст.', opts); await __frame(); await __frame();
          out.back = [d.scrollTop, nat()];
          closeModal();
          return out;
        });
        check(r.read && r.read[0] === r.read[1] && r.read[1] > 300, '3. прокрутка окна читается та же, что у браузера', r.read);
        check(r.next && r.next[0] === 0 && r.next[1] === 0, '3. другое окно — с начала', r.next);
        check(r.skip && r.skip[1] === 1, '3. запись идёт в браузер всегда (и того же значения)', r.skip);
        check(r.write && r.write[0] === r.write[1] && r.write[1] === 120, '3. запись другого — идёт', r.write);
        check(r.back && r.back[0] === r.back[1], '3. то же окно снова — как у браузера (память 275.5)', r.back);
      }
      if (want(4)) {
        const r = await ev(pg, async () => {
          if (!document.querySelector('[data-event-id="event-f563-0"]')) { __fill(400); }
          setTab('story'); render(); await __frame();
          const el = document.querySelector('[data-panel="center"]'); el.scrollTop = 1200; await __frame(); await __frame();
          const md = x => x.sort((p, q) => p - q)[x.length >> 1];
          const st = window.__speed563 || { hit: 0 };
          const run = async (prep, act) => {
            const R = { off: [], on: [] }, h0 = st.hit;
            for (let i = 0; i < 18; i++) {
              const m = i % 2 ? 'on' : 'off'; window.__fix563Off = m === 'off' ? 1 : 0;
              prep(); await __frame(); await __frame();
              const t0 = __realNow(); act(); await __frame(); R[m].push(__realNow() - t0);
            }
            window.__fix563Off = 0;
            return { off: Math.round(md(R.off)), on: Math.round(md(R.on)), hit: st.hit - h0 };
          };
          const out = {};
          out.close = await run(() => show('Замер', 'Окно.', [{ label: 'Вариант', fn: () => {} }]), () => choose(0));
          out.next = await run(() => show('Замер', 'Окно.', [{ label: 'Вариант', fn: () => { render(); show('Замер 2', 'Окно 2.', [{ label: 'Б', fn: () => {} }]); } }]), () => choose(0));
          if ($('#modal').open) closeModal();
          out.log = s.log.length;
          return out;
        });
        note('замер (мс, медиана, до следующего кадра; без правки → с правкой): закрыть окно ' + r.close?.off + ' → ' + r.close?.on + ', окно → окно ' + r.next?.off + ' → ' + r.next?.on + '; записей ' + r.log);
        check(r.close && r.close.hit >= 8 && r.next.hit >= 8, '4. память прокрутки подставлена без чтения', r);
        check(r.close && r.close.on <= r.close.off * 1.05 && r.next.on <= r.next.off * 1.05, '4. с правкой не медленнее', r);
      }
      check(!errors.length, '2–4. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
