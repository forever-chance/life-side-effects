// Проверки сборки 356 «Реестр стран» (countries-registry.js, tools/lib/countries.js): рефакторинг без изменения поведения.
//   node tools/verify356_registry.js           — с индексом цен 294
//   INF=off node tools/verify356_registry.js   — без индекса
//   BASE=1 — index.html и правленые файлы из REF (по умолчанию 1ba86927^ — сборка до 356; с 357 origin/main уже с реестром): реестра нет, проверки 0–1 падают.
//   ONLY=0,1,2 — только эти разделы; MONTHS=0 (454: по умолчанию — только снимок при рождении; 48 — прежняя архивная сверка месяцев) — сколько месяцев жизней в разделе 2.
// Разделы: 0 — подключение: второй скрипт страницы, offline-assets, кэш, ?v=356, порядок, нет lookbehind, Safari-синтаксис;
// 1 — группы: у каждой заменённой копии в REF (разбор acorn) — тот же набор, что даёт реестр, inGroup === includes на всех
// кодах и мусоре, копий в новом коде нет, data-файлы и таблицы игры совпадают с реестром (lang, currency, region, euro, south);
// 2 — жизни: одинаковое зерно, br (юг, две фамилии, право почвы), kr (восточный порядок имени), no (ЕС/Шенген) — N месяцев
// в REF и в 356 — JSON.stringify(s) побайтово; плюс прямые вызовы заменённых функций по всем 25 странам.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
let acorn; try { acorn = require('acorn'); } catch (e) { acorn = require('/opt/node-tools/node_modules/acorn'); }
let walk; try { walk = require('acorn-walk'); } catch (e) { walk = require('/opt/node-tools/node_modules/acorn-walk'); }
const C = require('./lib/countries');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '1ba86927^' /* 357: сборка до 356 (origin/main уже с реестром) */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const MONTHS = +(process.env.MONTHS || 0) /* 454: по умолчанию — только снимок при рождении (имена, гражданство, регион — то, что трогал реестр); месяцы жизни с REF 1ba86927^ расходятся из-за сотни сборок после 356 (440 — рынок «Сервиса», 395.x, 433 и др.), не из-за реестра. MONTHS=48 — прежняя архивная сверка */;
// Правленые 356 файлы игры и сколько копий групп в каждом заменено (в REF — литералы, в 356 — inGroup / countriesOf).
const CHANGED = { 'social255.js': 1, 'names256.js': 6, 'names271.js': 4, 'names271-freq.js': 3, 'family17.js': 1, 'travel52.js': 2, 'migr332.js': 2,
  'fixes2755.js': 1, 'fixes27522.js': 2, 'meet277.js': 2, 'childhood300.js': 1, 'rights31.js': 1, 'visas86.js': 1, 'health284.js': 1 };
// Набор кодов (по алфавиту) → группы реестра, которые его заменили.
const KEYS = { 'br es mx': ['twoSurnames'], 'cn jp kr': ['cjk'], 'br ca mx us': ['jusSoli', 'americas'], 'au br za': ['south'], 'eg id in th': ['tropic'],
  'de es fr it nl no pl': ['eu', 'schengen'], 'br es mx nl': ['birthSurname'] };
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const rd = f => (BASE && (f === 'index.html' || CHANGED[f] != null || f === 'countries-registry.js')) ? git(f) : (fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null);
const INDEX = rd('index.html'), OLDINDEX = git('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const SET = new Set(C.ALL), KSET = new Set(C.KNOWN || C.ALL); // 357: группы — по всем кодам реестра (и тем, что заводятся)
function arrays(src, file){
  const out = []; let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 'latest', locations: true }); } catch (e) { return { err: e.message }; }
  walk.full(ast, n => {
    if (n.type === 'ArrayExpression' && n.elements.length >= 3 && n.elements.every(e => e && e.type === 'Literal' && KSET.has(e.value)))
      out.push({ file, line: n.loc.start.line, codes: n.elements.map(e => e.value), key: n.elements.map(e => e.value).slice().sort().join(' ') });
  });
  return { out };
}
const calls = src => { const r = {}; for (const m of String(src).matchAll(/\b(inGroup\([^()]*?,\s*'([A-Za-z]+)'\)|countriesOf\('([A-Za-z]+)'\))/g)) { const g = m[2] || m[3]; r[g] = (r[g] || 0) + 1; } return r; };

(async () => {
  console.log((BASE ? 'BASE: index.html и правленые файлы из ' + REF : 'код: 356') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    check(order[0] === 'storage304-boot.js' && order[1] === 'countries-registry.js', '0. countries-registry.js — второй скрипт страницы, сразу после storage304-boot.js', order.slice(0, 3));
    check(require('./lib/ver454').fv(INDEX || '', 'countries-registry.js', 356) /* 571 по проверке: «не меньше своего номера» (454) — регулярка кончалась на 399 */, '0. countries-registry.js?v=356 или новее');
    check(Object.keys(CHANGED).every(f => new RegExp(f.replace(/\./g, '\\.') + '\\?v=(35[6-9]|3[6-9]\\d|[4-9]\\d\\d)(\\.\\d+)?"').test(INDEX || '')), '0. ?v=356 у правленых файлов (или новее, 374: и точечные NNN.N)', Object.keys(CHANGED).filter(f => !new RegExp(f.replace(/\./g, '\\.') + '\\?v=(35[6-9]|3[6-9]\\d|[4-9]\\d\\d)(\\.\\d+)?"').test(INDEX || '')));
    const oa = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), A = JSON.parse(oa);
    check(!BASE && A.includes('countries-registry.js') && !/\n$/.test(oa) && JSON.stringify(A) === JSON.stringify([...A].sort()) && !/, /.test(oa), '0. offline-assets.json: реестр есть, одна строка, по алфавиту');
    check(!BASE && /life-offline-317\.(12\d|1[3-9]\d|[2-9]\d\d)'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-317.120 или новее');
    const files = ['countries-registry.js', ...Object.keys(CHANGED), 'tools/lib/countries.js'];
    const look = files.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. нет lookbehind (Safari до 16.4)', look);
    let es = ''; try { acorn.parse(rd('countries-registry.js') || '', { ecmaVersion: 2015 }); } catch (e) { es = e.message; }
    check(!BASE && !es, '0. countries-registry.js — без синтаксиса новее ES2015 (?., ??)', es);
    check(order.every((f, i) => i === 0 || f !== 'storage304-boot.js'), '0. storage304-boot.js по-прежнему первый');
    const claude = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');
    check(!BASE && /countries-registry\.js/.test(claude) && /inGroup/.test(claude), '0. CLAUDE.md: правило «группы стран — через реестр»');
  }
  // ---------- 1. Группы ----------
  if (on(1)) {
    // Реестр: 25 кодов в принятом порядке, 14 + 11, группы — подмножества, порядок групп — порядок реестра.
    check(C.ALL.slice(0, 25).join(' ') === 'nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl' && C.ALL.slice(25).every(cc => C.KNOWN.indexOf(cc) >= 25) /* 360: и kz в конце; 365: новые страны — после 25 исходных, в порядке реестра */, '1. реестр: 25 кодов в принятом порядке (новые — после них)');
    check(C.FIRST.join(' ') === C.ALL.slice(0, 14).join(' ') && C.LATE.join(' ') === C.ALL.slice(14, 25).join(' '), '1. early14 / late11');
    check(Object.values(C.groups).every(g => g.every(cc => KSET.has(cc)) && g.join() === (C.KNOWN || C.ALL).filter(cc => g.includes(cc)).join()), '1. группы — коды реестра в порядке реестра');
    let thr = 0; try { C.inGroup('nl', 'нетакой'); } catch (e) { thr++; } try { C.countriesOf('нетакой'); } catch (e) { thr++; }
    check(thr === 2, '1. неизвестная группа — ошибка, а не молчаливое «нет»');
    const cpy = C.countriesOf('eu'); cpy.push('xx');
    check(!C.inGroup('xx', 'eu') && C.countriesOf('eu').length === 7, '1. countriesOf отдаёт копию: реестр не меняется');
    // Каждая копия группы в REF (разбор acorn) ↔ реестр; в новом коде копий нет.
    let totalOld = 0, bad = [], left = [], miss = [], unknown = [];
    for (const [f, n] of Object.entries(CHANGED)) {
      const old = git(f), now = rd(f);
      const o = arrays(old || '', f), w = arrays(now || '', f);
      if (o.err || w.err) { bad.push(f + ': разбор — ' + (o.err || w.err)); continue; }
      const oldHits = o.out.filter(a => KEYS[a.key]), nowHits = w.out.filter(a => KEYS[a.key]);
      totalOld += oldHits.length;
      if (oldHits.length !== n) miss.push(f + ': в REF копий ' + oldHits.length + ', ждали ' + n);
      if (!BASE && nowHits.length) left.push(...nowHits.map(a => a.file + ':' + a.line + ' [' + a.codes + ']'));
      for (const a of oldHits) for (const g of KEYS[a.key]) {
        if (!C.groups[g]) { unknown.push(g); continue; }
        if (C.groups[g].filter(cc => C.ORIG25.includes(cc)).sort().join(' ') !== a.key /* 374: новые страны (ar) входят в группы сверх прежних копий */) bad.push(f + ':' + a.line + ' [' + a.codes + '] ≠ ' + g + ' [' + C.groups[g] + ']');
        // inGroup === прежний includes на всех кодах, пустых значениях и мусоре
        for (const cc of [...C.ORIG25 /* 376: ar открыта и входит в группы сверх прежних копий */, undefined, null, '', 'xx', 'EU', 0]) if (C.inGroup(cc, g) !== a.codes.includes(cc)) bad.push(g + ': ' + cc);
      }
      // в новом файле — столько же вызовов реестра (по группам из KEYS), сколько было копий
      if (!BASE) { const k = calls(now); const cnt = Object.entries(k).filter(([g]) => Object.values(KEYS).flat().includes(g)).reduce((a, [, v]) => a + v, 0); if (cnt !== n) bad.push(f + ': вызовов реестра ' + cnt + ', копий было ' + n); }
    }
    check(!miss.length && totalOld === 28, '1. в REF найдены все 28 копий групп в 14 файлах', miss);
    check(!bad.length && !unknown.length, '1. каждая заменённая копия — ровно тот набор, что даёт реестр; inGroup === includes', bad.concat(unknown).slice(0, 20));
    check(!BASE && !left.length, '1. в правленых файлах литералов этих групп не осталось', left);
    // Литералы, оставленные сознательно (CHANGES-356): портреты creation36, языки fixes257, data-файлы — те же наборы, что в реестре.
    const dataLists = [['traits2772-data.js', 'south'], ['childhood298-data.js', 'south'], ['biz330-data.js', 'south'], ['practice343-data.js', 'south'], ['inflation294-data.js', 'euro']];
    const dbad = [];
    for (const [f, g] of dataLists) { const a = arrays(fs.readFileSync(path.join(ROOT, f), 'utf8'), f).out.filter(x => x.codes.length === C.groups[g].length && x.codes.some(cc => C.groups[g].includes(cc))) /* 372: другой список той же длины (inflation294: ru tr eg pl kz ke) — не группа */; if (!a.length || a.some(x => x.key !== C.groups[g].slice().sort().join(' '))) dbad.push(f + ' ' + g + ': ' + JSON.stringify(a.map(x => x.codes))); }
    check(!BASE && !dbad.length, '1. data-файлы (юг: 2772, 298, 330, 343; евро: 294) совпадают с реестром', dbad);
    // Вне правленых файлов больше нет копий этих групп (кроме creation36 — портреты, и data-файлов).
    const html = rd('index.html') || '', all = ORD.scripts(html).filter(f => !/^vendor\//.test(f) && !/data\d*\.js$|-data\.js$/.test(f) && f !== 'countries-registry.js');
    const stray = [];
    for (const f of all) { if (f === 'creation36.js') continue; const t = rd(f); if (!t) continue; const a = arrays(t, f); for (const x of (a.out || [])) if (KEYS[x.key]) stray.push(f + ':' + x.line + ' [' + x.codes + ']'); }
    check(!BASE && !stray.length, '1. в коде игры не осталось копий групп вне реестра (кроме портретов creation36)', stray);
  }
  // ---------- 2. Браузер: таблицы игры, функции, жизни ----------
  if (on(2) || on(1)) {
    const browser = await chromium.launch();
    const files = {};
    async function page({ old = false, seed = 356, country = 'br', age = '0', gender = 'f' } = {}) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__pending360 = ['kz']; window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ke', 'ar', 'ae', 'ph']; /* 360: побайтово — kz снова не готова; 372: и ke (открыта позже) */ }, INF);
      await ctx.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.hostname !== 'game.local') return r.abort();
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
        const useOld = old || BASE;
        if (rel === 'index.html') return r.fulfill({ status: 200, body: useOld ? OLDINDEX : INDEX, headers: { 'content-type': 'text/html' } });
        // 357: прежняя игра — целиком из REF (иначе после 357 старый реестр встретил бы новые файлы)
        if (useOld && /\.js$/.test(rel)) { const k = 'old:' + rel; if (!(k in files)) files[k] = git(rel); if (files[k] != null || BASE && (CHANGED[rel] != null || rel === 'countries-registry.js')) return r.fulfill({ status: files[k] ? 200 : 404, body: files[k] || '', headers: { 'content-type': 'text/javascript' } }); }
        const f = path.join(ROOT, rel);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
      });
      await det.install(ctx, { seed });
      const pg = await ctx.newPage(); const errors = [];
      pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      await pg.evaluate(([seed, country, age, gender]) => {
        /* 369: сравнение с REF — правила 346/368 (подмена профессий людей мира: npcFits/npcKeep) и 369 (свадьбы людей мира по закону страны, роли в тексте) меняют мир нарочно; здесь проверяется только своё — подмена выключена в обеих сборках, правила 369 — прежние */ if (typeof prof346Cfg !== 'undefined' && prof346Cfg.npc) prof346Cfg.npc.share = 0; if (typeof prof368Cfg !== 'undefined' && prof368Cfg.npc) prof368Cfg.npc.share = 0; if (typeof prof371Cfg !== 'undefined' && prof371Cfg.npc) prof371Cfg.npc.share = 0; if (typeof prof440Cfg !== 'undefined' && prof440Cfg.npc) prof440Cfg.npc.share = 0; /* 440 */ if (typeof prof441Cfg !== 'undefined' && prof441Cfg.npc) prof441Cfg.npc.share = 0; if (typeof prof488Cfg !== 'undefined' && prof488Cfg.npc) prof488Cfg.npc.share = 0; /* 488 */ if (typeof prof489Cfg !== 'undefined' && prof489Cfg.npc) prof489Cfg.npc.share = 0; /* 489 */ if (typeof prof490Cfg !== 'undefined' && prof490Cfg.npc) prof490Cfg.npc.share = 0; /* 490 */ if (typeof prof492Cfg !== 'undefined' && prof492Cfg.npc) prof492Cfg.npc.share = 0; /* 492 */ if (typeof prof491Cfg !== 'undefined' && prof491Cfg.npc) prof491Cfg.npc.share = 0; /* 491 */ /* 441 */ /* 371 */ if (typeof B369 !== 'undefined') { weddingEligible132 = B369.weddingEligible132; planWeddingSoc270 = B369.planWeddingSoc270; marrySoc270 = B369.marrySoc270; if (B369.roleWord2731) roleWord2731 = B369.roleWord2731; }
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', country); set('startAge', age); set('gender', gender); set('name', '');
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
        window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'portrait33' || k === 'appearance49' || k === 'visual49' /* 400: назначение портретов (новые портреты 395.x меняют выбор по хешу, ход жизни — нет) */) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : typeof v === 'string' ? v.replace(/ё/g, 'е').replace(/Ё/g, 'Е') /* 454: правки «е → ё» в текстах (433 и позже) — не ход жизни */ : v));
      }, [seed, country, age, gender]);
      return { pg, ctx, errors };
    }
    try {
      if (on(1)) {
        // Таблицы игры, которые реестр повторяет справочно (lang, currency, region) — те же значения.
        const { pg, ctx, errors } = await page({ country: 'nl', age: '25' });
        const t = await pg.evaluate(() => ({ cc: countriesOf(), m: countryRegistry356.meta,
          lang: Object.fromEntries(countriesOf().map(cc => [cc, country16[cc][0]])), cur: Object.fromEntries(countriesOf().map(cc => [cc, countries[cc].currency])),
          reg: Object.fromEntries(countriesOf().map(cc => [cc, travelRegions52[cc]])), euro: inflation294Scenario.euro, fm: freeMovement95, eta: ukEuropeanEta106 }))
          .catch(e => ({ error: String(e.message) }));
        check(!t.error && t.cc.every(cc => t.m[cc].lang === t.lang[cc] && t.m[cc].currency === t.cur[cc] && t.m[cc].region === t.reg[cc]), '1. meta реестра: lang = country16, currency = countries, region = travelRegions52 (25 стран)', t.error || t.cc && t.cc.filter(cc => t.m[cc].lang !== t.lang[cc] || t.m[cc].currency !== t.cur[cc] || t.m[cc].region !== t.reg[cc]));
        check(!t.error && t.euro.slice().sort().join() === C.groups.euro.slice().sort().join() && t.fm.slice().sort().join() === C.groups.eu.slice().sort().join() && t.eta.slice().sort().join() === C.groups.eu.slice().sort().join(), '1. euro = inflation294Scenario.euro; freeMovement95 и ukEuropeanEta106 — группа eu', t);
        check(!errors.length, '1. страница без ошибок', errors.slice(0, 3));
        await ctx.close();
      }
      if (on(2)) {
        // Прямые вызовы заменённых функций по всем 25 странам: REF и 356 дают одно и то же.
        const probe = () => {
          const ALL = ['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];
          const out = {}, keep = { c: s.country, cs: s.citizenships && s.citizenships.slice(), cz: s.citizenship, m: s.clock.month, tf: window.tourFare103 };
          const tr = f => { try { const v = f(); return typeof v === 'object' ? JSON.stringify(v) : String(v); } catch (e) { return 'E:' + String(e.message).slice(0, 40); } };
          window.tourFare103 = () => null;
          for (const cc of ALL) {
            const r = {};
            r.full = tr(() => fullName256('Анна', ['Иванова', 'Петрова'], cc));
            r.parse = tr(() => parseParts256('Сильва Перейра', cc, 'f'));
            r.claims = tr(() => birthCitizenshipClaims166(cc, [], 2000, 0));
            s.country = cc; s.citizenships = [cc]; s.citizenship = cc;
            const ms = []; for (let m = 0; m < 12; m++) { s.clock.month = m; ms.push(tr(() => winterNow300() ? 1 : 0), tr(() => summer277m() ? 1 : 0), tr(() => season27522()), tr(() => warm2755() ? 1 : 0), tr(() => seasonLine277m('p356'))); } r.season = ms.join('|');
            r.right = ALL.map(d => tr(() => citizenRight31(d) ? 1 : 0)).join('');
            r.fare = ALL.map(d => tr(() => travelFare86(d))).join(',');
            r.uk = tr(() => visaRule86(cc, 'uk', 'public', { year: 2025, month: 1 })) + tr(() => visaRule86(cc, 'uk', 'public', { year: 2025, month: 4 }));
            s.country = 'ru'; r.ru = tr(() => travelFare86(cc));
            out[cc] = r;
          }
          s.country = keep.c; s.citizenships = keep.cs; s.citizenship = keep.cz; s.clock.month = keep.m; window.tourFare103 = keep.tf;
          return out;
        };
        const fnProbe = async old => { const { pg, ctx, errors } = await page({ old, country: 'nl', age: '25' }); const r = await pg.evaluate(probe).catch(e => ({ error: String(e.message) })); await ctx.close(); return { r, errors }; };
        const A = await fnProbe(true), B = await fnProbe(false);
        check(!A.r.error && !B.r.error && JSON.stringify(A.r) === JSON.stringify(B.r), '2. прямые вызовы по 25 странам (имена 256, право почвы 17, сезоны 300/277m/27522/2755, свобода передвижения 31, дорога 86, ETA 86) — как в REF', [A.r.error, B.r.error, JSON.stringify(A.r).slice(0, 300), JSON.stringify(B.r).slice(0, 300)]);
        // Жизни: одинаковое зерно — побайтово одинаковое s.
        for (const [country, age, gender, seed] of [['br', '0', 'f', 3561], ['kr', '0', 'm', 3562], ['no', '18', 'f', 3563], ['mx', '18', 'm', 3564]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            await ctx.close(); return { snaps, errors };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let j = 0; while (j < x.length && x[j] === y[j]) j++; where = 'снимок ' + i + ', символ ' + j + ': …' + x.slice(Math.max(0, j - 120), j + 80) + ' ⇄ ' + y.slice(Math.max(0, j - 120), j + 80); }
          check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '2. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 356 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков, ' + Math.round((a.snaps.at(-1) || '').length / 1024) + ' КБ)', where || a.snaps[0].slice(0, 200));
          check(!a.errors.length && !b.errors.length, '2. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
