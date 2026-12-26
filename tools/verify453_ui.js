// Проверки сборки 453 «Интерфейс» (ui453-data.js, ui453.js, ui453.css).
//   node tools/verify453_ui.js           — без сервера, игра раздаётся с диска (с индексом цен 294)
//   INF=off node tools/verify453_ui.js   — без индекса цен и вклада
//   BASE=1 — index.html без ui453*: проверки того, что делает сборка, падают.
//   SHOTS=папка — снимки на 390 и 1440 px (главный экран, размер текста, «Знакомства», «Что нового»).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const order = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '';
const RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const CUR453 = (fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8').match(/name:'([^']+)'/) || [])[1] || '453';
const INDEX = BASE ? RAW.replace(/<script src="ui453[^"]*"><\/script>/g, '').replace(/<link rel="stylesheet" href="ui453\.css[^"]*">/g, '') : RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };
const settle = pg => pg.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 60))));
const shot = async (pg, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, name + '.png') }); } };

async function page(browser, { seed = 45300, country = 'no', age = '18', gender = 'f', viewport = { width: 1440, height: 900 }, flags = { __ui453On: true }, ls = {}, born = true } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, flags, ls]) => { if (inf === 'off') window.__inf294Off = true; try { if (!ls.__fresh) localStorage.setItem('life393-theme', 'night'); delete ls.__fresh; for (const k in ls) localStorage.setItem(k, ls[k]); } catch (e) {} for (const k in flags) window[k] = flags[k]; }, [process.env.INF || '', flags, ls]);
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
  if (!born) return { pg, ctx, errors };
  await det.beforeBirth(pg);
  await pg.evaluate(([seed, country, age, gender]) => {
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__grow = (to) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; s.cash = c().cost * 20; s.illness = null; };
    window.__person = (role, age, gender, extra = {}) => { const p = person(role, age, gender); p.city18 = residenceCity(); p.country = s.country; Object.assign(p, extra); s.people.push(p); enrichPerson(p); return p; };
    window.__pure = fn => { const SJ = () => JSON.stringify(Object.assign({}, s, { savedAt: 0 })), before = SJ(), R = Math.random; let calls = 0; Math.random = () => { calls++; return R(); }; let out; try { out = fn(); } finally { Math.random = R; } return { out, calls, same: before === SJ() }; };
    window.__opts = () => [...document.querySelectorAll('#modal .options>button')].map(b => ({ t: (b.childNodes[0]?.textContent || '').trim(), h: b.querySelector('small')?.textContent || '', dis: b.disabled }));
    window.__title = () => document.querySelector('#modal')?.open ? document.querySelector('#modal h2')?.textContent || '' : '';
    window.__click = re => { const b = [...document.querySelectorAll('#modal .options>button')].find(x => new RegExp(re).test(x.textContent)); if (!b) return false; b.click(); return true; };
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  // ---------- 0. Подключение ----------
  {
    const list = order.scripts(INDEX);
    check(list.includes('ui453-data.js') && list.indexOf('ui453.js') === list.indexOf('ui453-data.js') + 1, '0. ui453-data.js и ui453.js подключены');
    check(list.indexOf('ui453-data.js') >= 0 && order.tail(list, 'ui453.js', 'fixes27590.js'), '0. после файлов сборок, перед fixes27590*.js');
    check(/fixes426\.css[^"]*">.*ui453\.css\?v=453/.test(INDEX), '0. ui453.css после fixes426.css');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(!BASE && ['ui453-data.js', 'ui453.js', 'ui453.css'].every(f => assets.includes(f)) && JSON.stringify(assets) === JSON.stringify([...assets].sort()), '0. новые файлы в offline-assets.json, порядок прежний');
    const worker = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8');
    check(!BASE && /life-offline-317\.(31[2-9]|3[2-9]\d|[4-9]\d\d)/.test(worker), '0. кэш 317.312 или новее');
    const l414 = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    const m = l414.match(/build414=\{name:'(\d+)'[^}]*cache:'([\d.]+)'\}/);
    check(!BASE && m && +m[1] >= 453 && worker.includes("'life-offline-" + m[2] + "'"), '0. build414 — 453 или новее, кэш как в offline-worker.js', m);
    check(!BASE && /'ui453-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. ui453-data.js в LIVE_DATA text_audit');
    check(!BASE && /ui453:\s*453/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.ui453 в order_check.js');
    // Нет верхних let/var (проба 351 возвращает только известные переменные страницы).
    const src = fs.readFileSync(path.join(ROOT, 'ui453.js'), 'utf8');
    check(/^\s*'use strict';\s*\/\/[\s\S]*?\n\(function\(\)\{/.test(src) && !/^(let|var) /m.test(src), '0. ui453.js — всё внутри (function(){…}), верхних let/var нет');
  }
  const browser = await chromium.launch();
  const errs = [];

  // ---------- 1. «Знакомства» ----------
  {
    const P = await page(browser, {});
    const r = await ev(P.pg, () => {
      __grow(27); s.orientation = 'hetero';
      const ok1 = __person('Друг', 29, 'm', { orientation: 'hetero' }), ok2 = __person('Знакомый', 31, 'm', { orientation: 'bi' });
      const sis = __person('Родственник', 30, 'm', { orientation: 'hetero' });
      const her = __person('Знакомый', 28, 'f', { orientation: 'hetero' });
      const far = __person('Знакомый', 30, 'm', { orientation: 'hetero', city18: 'Берген' });
      const kid = __person('Знакомый', 16, 'm', { orientation: 'hetero' });
      const out = { ids: {} };
      out.ids = { ok1: ok1.id, ok2: ok2.id, sis: sis.id, her: her.id, far: far.id, kid: kid.id };
      try {
        const want = s.people.filter(p => p.alive && p.id !== 'player' && p.role !== 'Бывший партнер' && romanceEligible18(p) && !relative2757(p) && want87(p) > 0 && !busy278(p)).map(p => p.id).sort();
        const x = __pure(() => dateCands453().map(c => c.p.id).sort());
        out.got = x.out; out.want = want; out.pure = x.same && x.calls === 0;
        out.has = [ok1.id, ok2.id].every(id => x.out.includes(id)) && ![sis.id, her.id, far.id, kid.id].some(id => x.out.includes(id));
        const c = dateCands453();
        out.sorted = c.every((v, i) => !i || (c[i - 1].sp ?? -1) >= (v.sp ?? -1));
        out.spark = c.every(v => v.sp === spark316(v.p, { invited: true }).p);
        // «Личная жизнь» → строка в конце
        romanceMenu(); const ro = __opts(); out.row = ro.length && ro[ro.length - 1].t === T453.date.row;
        __click('^' + T453.date.row);
        out.title = __title(); const o = __opts();
        out.opts = o;
        out.btns = c.slice(0, cfg453.dateMax).every((v, i) => o[i] && o[i].t === T453.date.btn.replace('{N}', v.p.name) && o[i].h.includes('симпатия ' + pct436(v.sp)) && o[i].dis === !!meetingWhy53(v.p, 'dateWalk').length);
        // Нельзя — серая с причиной
        ok2.romance18 = ok2.romance18 || {}; const why0 = meetingWhy53(ok2, 'dateWalk');
        closeModal();
        // занятость: в расписании свидание с ok1
        const e = o.findIndex(v => !v.dis);
        out.anyEnabled = e >= 0;
        if (e >= 0) { datingMenu453(); __click('^Позвать на свидание · '); out.next = __title(); closeModal(); }
        // «Найти действие»
        const a = actionCatalog24().find(v => v.id === 'date453'); out.action = !!a && a.reason === '';
        s.age = 16; const a2 = actionCatalog24().find(v => v.id === 'date453'); out.young = !!a2 && !!a2.reason && dateCands453().length === 0; s.age = 27;
      } catch (e) { out.err = String(e.stack || e); }
      return out;
    });
    check(r.has && JSON.stringify(r.got) === JSON.stringify(r.want), '1. «Знакомства» — свободные, подходящие, рядом; без родни, взрослых только', r);
    check(r.pure, '1. список не пишет s и не тратит Math.random', r);
    check(r.sorted && r.spark, '1. по симпатии, число — spark316 «если позовёте вы»', r);
    check(r.row, '1. «Личная жизнь» — строка «Знакомства» в конце', r);
    check(r.title === 'Знакомства' && r.btns, '1. окно: «Позвать на свидание · Имя», «симпатия N%», серые — с причиной meetingWhy53', r);
    check(r.anyEnabled && r.next === 'Свидания', '1. кнопка ведёт в прежнее окно «Свидания»', r);
    check(r.action && r.young, '1. «Найти действие» — «Знакомства», до 18 лет — с причиной', r.err || r);
    await settle(P.pg);
    if (SHOTS) { await ev(P.pg, () => datingMenu453()); await settle(P.pg); await shot(P.pg, '1440-dating'); await ev(P.pg, () => __close()); }
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 2. Строка города ----------
  {
    const P = await page(browser, {});
    const r = await ev(P.pg, () => {
      const out = {};
      try {
        render();
        const el = document.querySelector('section.clock-bar>.city453');
        out.dom = !!el; out.text = el?.textContent || '';
        const city = residenceCity(), m = T453.city.months[s.clock.month];
        out.city = out.text.startsWith(city + ' · ' + m);
        out.weather = /°/.test(out.text) || Object.values(T453.city.clim).some(w => out.text.includes(w));
        const x = __pure(() => cityLine453()); out.pure = x.same && x.calls === 0 && x.out === out.text;
        const y = __pure(() => render()); out.renderPure = y.same && y.calls === 0;
        // праздник месяца: Норвегия — без своего, смотрим ru
        s.country = 'ru'; s.clock.month = localCalendar99.ru[0] - 1; render();
        out.fest = document.querySelector('.city453')?.textContent || '';
        out.hasFest = out.fest.includes('в городе: ' + localCalendar99.ru[1]);
        // новость месяца
        const now = nowYM333(); const ns = news333('ru').filter(e => e.ay * 12 + e.am === now);
        out.newsCase = ns.length;
        // перебор месяцев и стран — без NaN и undefined
        const bad = [];
        for (const cc of countriesOf()) { s.country = cc; for (let mm = 0; mm < 12; mm++) { s.clock.month = mm; const t = cityLine453(); if (!t || /NaN|undefined|null/.test(t)) bad.push(cc + mm + ':' + t); } }
        out.bad = bad.slice(0, 5);
      } catch (e) { out.err = String(e.stack || e); }
      return out;
    });
    check(r.dom && r.city && r.weather, '2. строка «Город · месяц · погода» у часов', r);
    check(r.pure && r.renderPure, '2. строка и отрисовка не пишут s и не тратят Math.random', r);
    check(r.hasFest, '2. праздник или событие месяца в городе', r);
    check(!r.bad?.length && !r.err, '2. все страны и месяцы — без NaN и undefined', r);
    errs.push(...P.errors); await P.ctx.close();
    // под webdriver без флага — строки нет
    const Q = await page(browser, { flags: {} });
    const q = await ev(Q.pg, () => { render(); return !document.querySelector('.city453'); });
    check(q === true, '2. под webdriver без __ui453On строки нет (шапка прежняя)', q);
    errs.push(...Q.errors); await Q.ctx.close();
  }

  // ---------- 3. Настройки: размер текста ----------
  for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const P = await page(browser, { viewport: vp });
    const r = await ev(P.pg, () => {
      const out = {};
      try {
        render(); /* 562: заготовки состояний (finance36/39, housing42, tuition44, atlasHomes89…) заводит первая отрисовка — до снимка */
        settings277(); const o = __opts();
        out.rows = o.map(v => v.t);
        out.hasRows = o.some(v => v.t === 'Размер текста · обычный') && o.some(v => v.t === 'Кнопка паузы внизу · показывать') && o[o.length - 1].t === 'Закрыть';
        const SJ2 = () => JSON.stringify(Object.assign({}, s, { savedAt: 0 })), before = SJ2();
        __click('^Размер текста'); return new Promise(res => setTimeout(() => { __click('^крупнее'); setTimeout(() => {
          out.cls = document.documentElement.classList.contains('fs453-1'); out.ls = window.localStorage.getItem('life453-font');
          out.same = before === SJ2(); if (!out.same) { const a = JSON.parse(before), b = s; out.diff = Object.keys(b).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(k => k + ':' + JSON.stringify(a[k])?.slice(0, 150) + ' → ' + JSON.stringify(b[k])?.slice(0, 150)); }
          res(out);
        }, 30); }, 30));
      } catch (e) { out.err = String(e.stack || e); return out; }
    });
    check(r.hasRows, '3. «Настройки» — «Размер текста», «Кнопка паузы внизу» перед «Закрыть» (' + vp.width + ')', r);
    check(r.cls && r.ls === '1' && r.same, '3. «крупнее» — класс fs453-1, выбор в localStorage, s не тронут', r);
    for (const lv of [1, 2]) {
      const z = await ev(P.pg, lv => {
        window.localStorage.setItem('life453-font', String(lv)); __close(); render();
        const pn = [...document.querySelectorAll('#app .game-panel')].filter(e => e.getClientRects().length);
        const zoom = pn.map(e => getComputedStyle(e).zoom);
        const de = document.documentElement;
        const o = { zoom, sw: de.scrollWidth, iw: innerWidth, sh: de.scrollHeight, ih: innerHeight, overflow: pn.map(e => e.scrollWidth - e.clientWidth) };
        settings277();
        const m = document.querySelector('#modal').getBoundingClientRect();
        o.modal = { l: Math.round(m.left), r: Math.round(m.right), t: Math.round(m.top), b: Math.round(m.bottom) };
        return o;
      }, lv);
      const want = lv === 1 ? '1.1' : '1.2';
      check(z.zoom?.length && z.zoom.every(v => v === want), `3. уровень ${lv}: панели крупнее (zoom ${want}) (${vp.width})`, z);
      check(z.sw <= z.iw && z.sh <= z.ih + 1 && z.overflow.every(v => v <= 2), `3. уровень ${lv}: страница не шире и не выше экрана, панели без прокрутки вбок (${vp.width})`, z);
      check(z.modal.l >= 0 && z.modal.r <= vp.width && z.modal.t >= 0 && z.modal.b <= vp.height, `3. уровень ${lv}: окно в пределах экрана (${vp.width})`, z);
      if (SHOTS) { await settle(P.pg); await shot(P.pg, vp.width + '-font' + lv + '-modal'); await ev(P.pg, () => __close()); await settle(P.pg); await shot(P.pg, vp.width + '-font' + lv); if (vp.width === 390) { await ev(P.pg, () => panelSelect('left')); await settle(P.pg); await shot(P.pg, '390-font' + lv + '-hero'); await ev(P.pg, () => panelSelect('center')); } }
    }
    await ev(P.pg, () => { window.localStorage.removeItem('life453-font'); __close(); render(); });
    if (SHOTS) { await settle(P.pg); await shot(P.pg, vp.width + '-main'); }
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 4. Кнопка паузы внизу (453.2: только телефон) ----------
  {
    const W = await page(browser, {});
    const w = await ev(W.pg, () => new Promise(res => { render(); setTimeout(() => { const b = document.querySelector('.fab39317'); res(!b || getComputedStyle(b).display === 'none'); }, 1200); }));
    check(w === true, '4. на широком экране плавающей паузы нет (453.2)', w);
    errs.push(...W.errors); await W.ctx.close();
    const P = await page(browser, { viewport: { width: 390, height: 844 }, ls: { 'life403-learn': '{"v":1}' } });
    const r = await ev(P.pg, () => new Promise(res => {
      render();
      setTimeout(() => {
        const b = document.querySelector('.fab39317'), out = {};
        out.on = !!b && getComputedStyle(b).display !== 'none';
        out.toggles = false;
        if (b) { const was = s.clock.running; b.click(); out.toggles = s.clock.running !== was; if (s.clock.running) toggleClock(); }
        window.localStorage.setItem('life453-fab', 'off'); render();
        out.off = !b || getComputedStyle(b).display === 'none';
        window.localStorage.removeItem('life453-fab'); render();
        out.back = !!b && getComputedStyle(b).display !== 'none';
        panelSelect && 0;
        res(out);
      }, 1200);
    }));
    check(r.on && r.toggles, '4. на телефоне кнопка паузы внизу видна и ставит паузу', r);
    check(r.off && r.back, '4. «прятать» в «Настройках» — нет, «показывать» — снова есть', r);
    errs.push(...P.errors); await P.ctx.close();
    const Q = await page(browser, { flags: {} });
    const q = await ev(Q.pg, () => new Promise(res => { render(); setTimeout(() => { const b = document.querySelector('.fab39317'); res(!b || getComputedStyle(b).display === 'none'); }, 1200); }));
    check(q === true, '4. под webdriver без __ui453On — как было (на широком экране нет)', q);
    errs.push(...Q.errors); await Q.ctx.close();
  }

  // ---------- 5. «Что нового» ----------
  {
    const P = await page(browser, { ls: { 'life403-learn': '{"v":1}' } });
    const r = await ev(P.pg, () => {
      const out = {};
      try {
        render();
        out.plate = !!document.querySelector('body>.plate453:not([hidden])');
        out.plateText = document.querySelector('.plate453')?.textContent || '';
        helpMenu180(); const o = __opts(); out.help = o.some(v => v.t === 'Что нового');
        __close();
        newsMenu453();
        out.title = __title(); out.items = [...document.querySelectorAll('#modal .list453 li')].map(l => l.textContent);
        out.first = out.items[0]?.startsWith(build414.name + ' · ' + build414.title);
        out.seen = window.localStorage.getItem('life453-seen');
        __close(); render();
        out.gone = !document.querySelector('body>.plate453');
        out.len = whatsNew453.length; out.from438 = whatsNew453.some(v => v[0] === '438');
      } catch (e) { out.err = String(e.stack || e); }
      return out;
    });
    check(r.plate && r.plateText.includes('сборке ' + CUR453), '5. после обновления — плашка «Игра обновилась — что нового в сборке 453»', r);
    check(r.help, '5. «Помощь» — «Что нового»', r);
    check(r.title === 'Что нового' && r.first && r.items.length === r.len && r.from438, '5. окно — строки сборок с 438, первая — нынешняя', r);
    check(r.seen === CUR453 && r.gone, '5. прочитано — плашка больше не показывается', r);
    if (SHOTS) { await ev(P.pg, () => newsMenu453()); await settle(P.pg); await shot(P.pg, '1440-news'); }
    errs.push(...P.errors); await P.ctx.close();
    const Q = await page(browser, { viewport: { width: 390, height: 844 }, ls: { 'life403-learn': '{"v":1}' } });
    const q = await ev(Q.pg, () => { render(); const b = document.querySelector('.plate453 .x453'); const was = !!b; b && b.click(); return { was, seen: window.localStorage.getItem('life453-seen'), gone: !document.querySelector('body>.plate453'), running: s.clock.running }; });
    await settle(Q.pg); await shot(Q.pg, '390-after-plate');
    check(q.was && q.seen === CUR453 && q.gone && q.running === false, '5. «×» — плашка уходит, время не трогает', q);
    errs.push(...Q.errors); await Q.ctx.close();
    const N = await page(browser, { ls: { __fresh: '1' } });
    const n = await ev(N.pg, () => { render(); return { plate: !!document.querySelector('.plate453'), seen: window.localStorage.getItem('life453-seen') }; });
    check(!n.plate && n.seen === CUR453, '5. новичку плашки нет (запомнено как прочитанное)', n);
    errs.push(...N.errors); await N.ctx.close();
    if (SHOTS) {
      const S = await page(browser, { viewport: { width: 390, height: 844 }, ls: { 'life403-learn': '{"v":1}' } });
      await ev(S.pg, () => render()); await settle(S.pg); await shot(S.pg, '390-plate');
      await ev(S.pg, () => { __grow(25); s.orientation = 'hetero'; for (let i = 0; i < 4; i++) __person('Знакомый', 24 + i, 'm', { orientation: 'hetero' }); datingMenu453(); }); await settle(S.pg); await shot(S.pg, '390-dating');
      await S.ctx.close();
    }
  }

  await browser.close();
  check(!errs.length, 'без ошибок страницы', errs.slice(0, 5));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
