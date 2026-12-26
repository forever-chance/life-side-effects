// Проверки сборки 510 «Блог и подкаст» (media510-data.js, media510.js).
//   node tools/verify510_media.js · INF=off — без индекса · BASE=1 — без файлов 510: проверки нового поведения падают.
//  0. Подключение, кэш, build414, order_check, text_audit, без Math.random и верхних let/var.
//  1. Под webdriver без window.__media510On — s побайтово как без файлов (24 мес.).
//  2. Начало: темы, часы недели; аудитория растёт; вехи; усталость копится, пауза её снимает; overNow2811.
//  3. Реклама и донаты: строка «Финансов», прогноз = факт 6 мес. (строка и остаток).
//  4. Известность 443 — часть media510; окно и отрисовка не пишут в s.
//  5. По проверке: предел аудитории — своя удача канала.
//  6. По решению ведущего: 6 ч в долгую больше 3 ч, 10 ч больше 6 ч, но с выгоранием и паузами.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const { page: page0 } = require('./lib/creative509');
const CACHE = '317.380', FLAG = '__media510On', FILES = ['media510-data.js', 'media510.js'];
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="media510(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const page = (b, o = {}) => page0(b, Object.assign({ seed: 510, FLAG, INDEX, INDEXB }, o));

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без media510*' : 'код: media510*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('media510-data.js'), j = order.indexOf('media510.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('album509.js') && ORD.tail(order, j, f), '0. media510*.js — после album509, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || FILES.every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), CACHE) && V.dv(INDEX0, CACHE), '0. кэш не меньше ' + CACHE);
      check(BASE || /\['510','Блог и подкаст'/.test(D('ui453-data.js')), '0. строка «Что нового» 510');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'media510-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'media510-data\.js'/.test(ta), '0. text_audit: media510-data.js');
      const code = BASE ? '' : D('media510.js');
      check(BASE || !/Math\.random\s*\(/.test(code.replace(/\/\/.*$/gm, '')) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
      check(BASE || /media510/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-510.txt')), '0. CLAUDE.md и CHANGES-510.txt');
    }
    if (want(1)) {
      const run = async base => {
        const X = await page(browser, { on: false, base });
        const r = await ev(X.pg, () => { __adult(); s.cash = c().cost * 5; for (let i = 0; i < 24; i++) __month(); return SNAP(); });
        await X.ctx.close(); return r;
      };
      const a = await run(true), b = await run(false);
      check(typeof a === 'string' && a === b, '1. без флага s побайтово как без файлов (24 мес.)', [String(a).length, String(b).length]);
    }
    if (want(2) || want(3) || want(4) || want(5) || want(6)) {
      const X = await page(browser, {}); const pg = X.pg;
      await ev(pg, () => { __adult(); s.cash = c().cost * 6; });
      if (want(2)) {
        const r = await ev(pg, () => {
          const out = {};
          out.topics = topics510().map(t => t.tk);
          const item = actionCatalog24().find(x => x.id === 'media510'); out.item = !!item && item.reason === '';
          out.ok = start510('podcast', 'h:music', 6); if ($('#modal').open) closeModal();
          out.week = week276().lines.some(l => l.key === 'media510' && l.hours === 6);
          const aud = [];
          for (let i = 0; i < 18; i++) { __month(); aud.push(s.media510.cur.aud); }
          out.aud = aud; out.burn = s.media510.cur.burn; out.q = s.media510.cur.q;
          setH510(10); if ($('#modal').open) closeModal();
          for (let i = 0; i < 14; i++) __month();
          out.burn2 = s.media510.cur.burn; out.over = overNow2811();
          out.recs = s.log.slice(0, 80).map(e => e.title).filter(t => /подписчиков|Выпуски|Выгорели/.test(t));
          pause510(true); if ($('#modal').open) closeModal();
          const b0 = s.media510.cur.burn; __month(); __month();
          out.burnP = [b0, s.media510.cur.burn]; out.weekP = week276().lines.some(l => l.key === 'media510');
          pause510(false); if ($('#modal').open) closeModal();
          return out;
        });
        check(r.topics.includes('h:music') && r.topics.includes('life') && r.item, '2. темы: увлечение и «о жизни»; пункт «Найти действие»', r);
        check(r.ok && r.week, '2. подкаст начат: строка недели 276', r);
        check(r.aud[17] > r.aud[2] && r.aud[17] > 300, '2. аудитория растёт', r.aud);
        check(r.burn2 >= 8 && r.over && r.recs.some(t => /Выгорели/.test(t)), '2. при 10 ч усталость доходит до выгорания, overNow2811', r);
        check(r.burnP[1] < r.burnP[0] && !r.weekP, '2. пауза: усталость сходит, часов в неделе нет', r);
      }
      if (want(3)) {
        const f = await ev(pg, () => {
          const m = s.media510.cur; m.aud = Math.max(m.aud, 5000); m.burn = 2; m.ads = true; m.don = true; m.st = 'on';
          __adult(); s.cash = c().cost * 6; s.pending = [];
          s.birthMonth = (s.clock.month + 4) % 12;
          const calm = () => { const r = Math.random; Math.random = () => .1 + .89 * r(); return () => { Math.random = r; }; };
          const line = at27514(1, () => lines27514()).inc.find(x => x.id === 'media510');
          const F = forecast27514(6), fl = [];
          for (let k = 1; k <= 6; k++) fl.push(at27514(k, () => incAt510(s.clock.ticks)));
          const fact = [], cash = [], u = calm();
          try { for (let k = 0; k < 6; k++) { const t0 = s.media510.tot || 0; __month(); fact.push((s.media510.tot || 0) - t0); cash.push(Math.round(s.cash)); } } finally { u(); }
          return { line: line ? Math.round(line.v) : 0, fl: fl.map(Math.round), fact: fact.map(Math.round), Fcash: F.map(r => Math.round(r.cash)), cash };
        });
        check(f.line > 0 && f.fl[0] === f.line && f.fl.every((v, i) => Math.abs(v - f.fact[i]) <= 1), '3. «реклама и донаты»: строка «Финансов», прогноз = факт 6 мес.', f);
        check(f.Fcash.every((v, i) => Math.abs(v - f.cash[i]) <= 2), '3. прогноз = факт 6 мес.: остаток на счёте', f);
      }
      if (want(4)) {
        const r = await ev(pg, () => {
          const F = fame443(); const a = SNAP(); mediaMenu510(); closeModal(); render(); const b = SNAP();
          return { part: F.parts?.media510 || 0, same: a === b, d: a === b ? [] : __diff(a, b) };
        });
        check(r.part > 0, '4. известность 443: часть media510', r);
        check(r.same, '4. окно и отрисовка не пишут в s', r.d);
      }
      if (want(5)) {
        // 510 по проверке: предел аудитории — своя удача канала, а не один на всех (прежде за 6–7 лет по 3 ч — 100 тыс. у любого).
        const r = await ev(pg, () => {
          const G = cfg510.grow, caps = [];
          for (let i = 0; i < 300; i++) caps.push(G.cap * Math.pow(.6, G.qpow) * luck510({ id: 'mdx' + i }));
          caps.sort((a, b) => a - b);
          return { med: Math.round(caps[150]), big: caps.filter(x => x >= 100000).length / caps.length, small: caps.filter(x => x < 5000).length / caps.length };
        });
        check(r.med < 20000 && r.big < .15 && r.small > .3, '5. предел аудитории — своя удача канала: медиана скромная, 100 тыс. — у немногих', r);
      }
      if (want(6)) {
        // 510 по решению ведущего: больше часов — больше аудитории в долгую, но ценой усталости. Настоящий step510, 10 лет,
        // 150 каналов, умение 30; игрок уходит на паузу при «выгорели» и возвращается, когда усталость сошла до 4.
        const r = await ev(pg, () => {
          const run = (h, pause, id) => {
            const base = s.clock.ticks + 2000, c = { id, k: 'podcast', tk: 'life', h, aud: 0, q: cfg510.q.start, burn: 0, st: 'on', t0: base, t: base };
            let mx = 0, pz = 0;
            for (let t = 1; t <= 120; t++) {
              if (pause && c.st === 'on' && c.burn >= cfg510.burn.bad) c.st = 'pause';
              else if (c.st === 'pause' && c.burn <= 4) c.st = 'on';
              if (c.st === 'pause') pz++;
              step510(c, base + t, 30); mx = Math.max(mx, c.burn);
            }
            return { aud: c.aud, mx, pz };
          };
          const med = h => { const A = []; let mx = 0, pz = 0; for (let i = 0; i < 150; i++) { const x = run(h, true, 'mdh' + i); A.push(x.aud); mx = Math.max(mx, x.mx); pz += x.pz; } A.sort((a, b) => a - b); return { med: A[75], mx, pz: Math.round(pz / 150) }; };
          const m3 = med(3), m6 = med(6), m10 = med(10), np = run(10, false, 'mdh0');
          return { m3, m6, m10, r63: m6.med / m3.med, r106: m10.med / m6.med, np: np.mx };
        });
        check(r.r63 >= 1.3 && r.r63 <= 1.65 && r.m3.mx < 3 && r.m6.mx < 6, '6. 6 ч — аудитория больше, чем 3 ч (в 1,3–1,6 раза), без выгорания', r);
        check(r.r106 > 1.05 && r.m10.mx >= 8 && r.m10.pz >= 12 && r.np >= 10, '6. 10 ч — больше, чем 6 ч, но с выгоранием и паузами; без паузы — до предела', r);
      }
      check(!X.errors.length, '2–6. без ошибок страницы', X.errors);
      await X.ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
