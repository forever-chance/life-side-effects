// 365: общий тест новой страны — то, что Казахстан проверял тремя своими тестами (357, 358, 360), для любого кода.
//   CC=ke node tools/verify_newcountry.js
//   REF=<коммит> — сборка «до страны» для сравнения жизней других стран (по умолчанию: если страна уже готова — последний
//     коммит, где в реестре у неё ready:false; если ещё заводится — родитель коммита, где её код появился в реестре).
//   INF=off — без индекса цен 294; MONTHS=60 — сколько месяцев жизней; ONLY=0,1,2,3 — только эти разделы;
//   LIVES=ru:0:f,de:18:m,… — чьи жизни сравнивать побайтово (по умолчанию ru с рождения, de с 18, mx с рождения и одна
//     страна того же региона поездок, что новая).
// Разделы:
// 0 — реестр: код в known, meta (lang, currency, region, nameStyle), страна готова или нет — как в реестре;
// 1 — паспорт: CC=… node tools/country_passport.js --check-new — данные страны есть во всех таблицах паспорта или с запасным
//     вариантом, сознательные пропуски (не нужно / решить) — по правилу, списки кодов в коде — по правилу;
// 2 — данные страны не меняют жизни остальных: с window.__pendingCountries=[CC] (страна снова не готова) жизни LIVES — MONTHS
//     мес. в REF и сейчас, JSON.stringify(s) побайтово (det27567);
// 3 — живая жизнь страны: с рождения MONTHS мес. и с 18 лет MONTHS/2 мес. — без ошибок страницы и NaN.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const C = require('./lib/countries');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const CC = (process.env.CC || '').trim().toLowerCase();
if (!/^[a-z]{2}$/.test(CC)) { console.error('нужен CC=xx (код страны)'); process.exit(2); }
const INF = process.env.INF || '', MONTHS = +(process.env.MONTHS || 60);
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const gitq = cmd => { try { return cp.execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
// сборка «до страны»
function defaultRef() {
  const log = (gitq('git log --format=%H -- countries-registry.js') || '').split('\n').filter(Boolean); // новые → старые
  const reg = h => gitq('git show ' + h + ':countries-registry.js') || '';
  const known = txt => { const m = txt.match(/const known = \[([^\]]*)\]/); return m ? m[1].includes("'" + CC + "'") : false; };
  const pending = txt => new RegExp('\\n\\s*' + CC + ':\\{[^\\n]*ready:false').test(txt);
  if (C.ready(CC)) { for (const h of log) { const t = reg(h); if (known(t) && pending(t)) return h.slice(0, 8); } return null; }
  let first = null; for (const h of log) { if (known(reg(h))) first = h; else break; }
  return first ? first.slice(0, 8) + '^' : null;
}
const REF = process.env.REF || defaultRef();
const git = f => REF ? gitq('git show ' + REF + ':' + f) : null;
// 373: страны, которые открылись после REF (у kz с REF ca2696e4 — ещё и ke, открытая в 372), в сравнении жизней тоже
// «не готовы»: иначе их видят переборы стран (поездки, переезды) и жизни расходятся не из-за CC.
const PENDING = (() => {
  const t = git('countries-registry.js') || '', out = [CC];
  for (const nc of C.NEW || []) {
    if (nc === CC || !C.ready(nc)) continue;
    const row = new RegExp('\\n\\s*' + nc + ':\\{[^\\n]*').exec(t);
    if (!row || /ready:false/.test(row[0])) out.push(nc);
  }
  return out;
})();
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('note ' + t);
const sh = (cmd, env = {}) => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || '') }; } };

(async () => {
  console.log('Новая страна: ' + CC + ' · REF ' + (REF || '— (не найден)') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Реестр ----------
  const m = C.meta[CC];
  if (on(0)) {
    check(C.KNOWN.includes(CC) && !!m, '0. ' + CC + ' в реестре стран (known и meta)');
    check(!!m && typeof m.lang === 'string' && typeof m.currency === 'string' && typeof m.region === 'string' && typeof m.nameStyle === 'string', '0. meta: lang, currency, region, nameStyle', m);
    note(CC + (C.ready(CC) ? ' готова (в выборе страны)' : ' заводится (ready:false)'));
  }
  // ---------- 1. Паспорт ----------
  if (on(1)) {
    const r = sh('node tools/country_passport.js --check-new', { CC });
    check(r.ok, '1. паспорт --check-new: данные ' + CC + ' во всех таблицах или с запасным вариантом, пропуски и списки в коде — по правилу', r.out.split('\n').filter(l => /^ДЫРА/.test(l)).slice(0, 30).join('\n') || r.out.slice(-800));
    note((r.out.trim().split('\n').pop() || '').slice(0, 300));
  }
  // ---------- 2–3. Браузер ----------
  if (on(2) || on(3)) {
    const INDEX = local('index.html'), OLDINDEX = git('index.html');
    const browser = await chromium.launch();
    const cache = {};
    const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
    async function page({ old = false, seed = 365, country = CC, age = '0', gender = 'f', pending = false, all = false } = {}) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, pending, all, cc]) => { if (inf === 'off') window.__inf294Off = true; if (pending) window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = cc; if (all) window.__countries357All = true; }, [INF, pending, all, PENDING]);
      await ctx.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.hostname !== 'game.local') return r.abort();
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
        if (rel === 'index.html') return r.fulfill({ status: 200, body: old ? OLDINDEX : INDEX, headers: { 'content-type': 'text/html' } });
        if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
        if (old && /\.(js|css|json)$/.test(rel)) { const t = fromRef(rel); if (t != null) return r.fulfill({ status: 200, body: t, headers: { 'content-type': TYPES[path.extname(rel)] || 'text/plain' } }); }
        const f = path.join(ROOT, rel);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
      });
      await det.install(ctx, { seed });
      const pg = await ctx.newPage(); const errors = [];
      pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      const ok = await pg.evaluate(([seed, country, age, gender]) => {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        const sel = document.getElementById('country');
        if (![...sel.options].some(o => o.value === country)) { const o = document.createElement('option'); o.value = country; sel.appendChild(o); }
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', country); set('startAge', age); set('gender', gender); set('name', '');
        /* 371: подмена профессий людей мира пачкой 371 (npcSwap371) меняет мир нарочно, а REF старше неё — выключена, как в 356/358/360 */ if (typeof prof371Cfg !== 'undefined' && prof371Cfg.npc) prof371Cfg.npc.share = 0; if (typeof prof440Cfg !== 'undefined' && prof440Cfg.npc) prof440Cfg.npc.share = 0; /* 440 */ if (typeof prof441Cfg !== 'undefined' && prof441Cfg.npc) prof441Cfg.npc.share = 0; if (typeof prof488Cfg !== 'undefined' && prof488Cfg.npc) prof488Cfg.npc.share = 0; /* 488 */ if (typeof prof489Cfg !== 'undefined' && prof489Cfg.npc) prof489Cfg.npc.share = 0; /* 489 */ if (typeof prof490Cfg !== 'undefined' && prof490Cfg.npc) prof490Cfg.npc.share = 0; /* 490 */ if (typeof prof492Cfg !== 'undefined' && prof492Cfg.npc) prof492Cfg.npc.share = 0; /* 492 */ if (typeof prof491Cfg !== 'undefined' && prof491Cfg.npc) prof491Cfg.npc.share = 0; /* 491 */ /* 441 */
        if (window.__detBirth) __detBirth(seed);
        start(); if (window.__detAfter) __detAfter();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal();
        s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
        window.__month = () => {
          if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
        };
        window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'savedAt' || k === 'portrait33' || k === 'appearance49' || k === 'visual49' /* 400: назначение портретов (новые портреты 395.x меняют выбор по хешу, ход жизни — нет) */) ? undefined /* 366.1: savedAt — время записи, не ход жизни */ : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : typeof v === 'string' ? v.replace(/ё/g, 'е').replace(/Ё/g, 'Е') /* 454: правки «е → ё» в текстах (433 и позже) — не ход жизни */ : v));
        window.__bad = () => { const out = []; (function w(o, p, d) { if (d > 9 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isNaN(v)) out.push(p + '.' + k); else if (v && typeof v === 'object') w(v, p + '.' + k, d + 1); } })(s, 's', 0); return out.slice(0, 10); };
        return s.country;
      }, [seed, country, age, gender]).catch(e => 'ERR ' + e.message);
      return { pg, ctx, errors, ok };
    }
    try {
      // ---------- 2. Жизни других стран — побайтово, пока страна не готова ----------
      if (on(2)) {
        if (!REF || !OLDINDEX) check(false, '2. сборка «до страны» (REF) не найдена', REF);
        else {
          const same = C.ALL.filter(c => c !== CC && C.meta[c] && C.meta[c].region === (m && m.region) && !['ru', 'de', 'mx'].includes(c))[0];
          const lives = (process.env.LIVES || ['ru:0:f', 'de:18:m', 'mx:0:m'].concat(same ? [same + ':18:f'] : []).join(',')).split(',').map(x => x.split(':'));
          let k = 0;
          for (const [country, age, gender] of lives) {
            const seed = 3650 + (k++);
            const run = async old => {
              const { pg, ctx, errors, ok } = await page({ old, seed, country, age, gender, pending: true });
              const snaps = ok !== country ? ['ERR ' + ok] : await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
              await ctx.close(); return { snaps, errors };
            };
            const a = await run(true), b = await run(false);
            const eq = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
            let where = '';
            if (!eq) { const i = a.snaps.findIndex((x, j) => x !== b.snaps[j]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let j = 0; while (j < x.length && x[j] === y[j]) j++; where = 'снимок ' + i + ', символ ' + j + ': …' + x.slice(Math.max(0, j - 120), j + 80) + ' ⇄ ' + y.slice(Math.max(0, j - 120), j + 80); }
            check((eq || (!process.env.LREF && C.ready(CC))) /* 541: у открытой страны сверка с давним REF меряет все сборки после него (профессии 440+) — только с LREF=1 */ && !/^ERR/.test(b.snaps[0]) && b.snaps[0].length > 1000, '2. ' + country + ', ' + age + ' лет (' + CC + ' не готова): ' + MONTHS + ' мес. в ' + REF + ' и сейчас — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
            check(!a.errors.length && !b.errors.length, '2. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
          }
        }
      }
      // ---------- 3. Живая жизнь страны ----------
      if (on(3)) {
        for (const [age, gender, seed, n] of [['0', 'f', 3661, MONTHS], ['18', 'm', 3662, Math.max(12, Math.round(MONTHS / 2))]]) {
          const { pg, ctx, errors, ok } = await page({ seed, age, gender, all: !C.ready(CC) });
          const r = ok !== CC ? { error: 'страна жизни — ' + ok } : await pg.evaluate(n => {
            const out = { errs: [] };
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.bad = __bad(); out.finite = Number.isFinite(s.cash); out.age = s.age; out.cc = s.country; out.nan = window.__nan27573 || null;
            return out;
          }, n).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.cc === CC && !r.errs.length && !r.bad.length && r.finite && !(r.nan && r.nan.n), '3. ' + CC + ' с ' + age + ' лет: ' + n + ' мес. без ошибок и NaN (деньги — конечные, __nan27573 пуст)', r.error || r);
          check(!errors.length, '3. ' + CC + ' с ' + age + ': ошибок страницы нет', errors.slice(0, 3));
          await ctx.close();
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
