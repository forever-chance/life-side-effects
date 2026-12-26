// Проверки точечной сборки 275.94 «Таблицы стран: правки по сверке» (только данные; docs/plans/research/tables-check.md).
// node tools/verify27594_tables.js — с индексом; INF=off — без индекса; BASE=1 — шесть data-файлов из REF (по умолчанию origin/main) — должно упасть.
// 0. Значения таблиц: graduate322 (tr 12, es 24 без права работать, kr 24), alim27581 (no k[2] .25, in c C), service321 (ma — хирург, не в None; au — текст
//    про мораторий; все 25 стран покрыты), romance316 wed (de, no, eg, ma), where278Holidays school (kr, br, rs), комментарий forced27582 no, ?v=27594, кэш.
// 1. Старое сохранение: заявка на визу выпускника, поданная до правки (g.months = 12 у Кореи), даёт то же разрешение на 12 месяцев, а выданное разрешение
//    не пересчитывается; новая подача (months322) — по новому сроку; Испания без права работать (terms322) — страница не падает.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'origin/main';
const DATA = ['grad322-data.js', 'prof321-data.js', 'fixes27581-data.js', 'fixes27582-data.js', 'romance316-data.js', 'where278-data.js'];
const rd = f => BASE && DATA.includes(f) ? cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, maxBuffer: 1 << 26 }).toString('utf8') : fs.readFileSync(path.join(ROOT, f), 'utf8');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1200) }));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function load() {
  const vm = require('vm'), c = vm.createContext({});
  vm.runInContext(rd('grad322-data.js') + ';this.G=graduate322;this.GN=graduate322None;', c);
  vm.runInContext(rd('prof321-data.js') + ';this.S=service321;this.N=service321None;', c);
  vm.runInContext(rd('fixes27581-data.js') + ';this.A=alim27581;', c);
  vm.runInContext(rd('romance316-data.js') + ';this.R=romance316Country;', c);
  vm.runInContext(rd('where278-data.js') + ';this.W=where278Holidays;', c);
  return c;
}

async function page(browser, { country = 'kr', seed = 27594, inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : (DATA.includes(rel) ? rd(rel) : fs.readFileSync(f)), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([country]) => {
    try { localStorage.clear(); } catch (e) {}
    const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
    set('country', country); set('startAge', '18'); set('gender', 'f'); set('background', 'mid');
  }, [country]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: data-файлы из ' + REF : 'код: 275.94') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const c = load();
  // ---------- 0. Значения таблиц ----------
  const CC = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
  check(Object.values(c.G.tr.m).every(v => v === 12) && /год/.test(c.G.tr.src), '0. виза выпускника, Турция: 12 мес. по всем ступеням (6 — окно подачи)', c.G.tr);
  check(['bachelor', 'master', 'phd'].every(l => c.G.es.m[l] === 24) && c.G.es.work === 'none' && c.G.es.hours === 0, '0. виза выпускника, Испания: 24 мес., искать можно, работать — нет', c.G.es);
  check(['bachelor', 'master', 'phd'].every(l => c.G.kr.m[l] === 24), '0. виза выпускника, Корея: 24 мес.', c.G.kr.m);
  check(CC.every(cc => !!c.G[cc] !== !!c.GN[cc]) && Object.keys(c.G).length + Object.keys(c.GN).length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */, '0. виза выпускника: все 25 стран по-прежнему покрыты');
  check(c.A.no.k[2] === .25 && eq(c.A.no.k.slice(0, 2), [.11, .2]) && c.A.in.c === 'C' && eq(c.A.in.k, [.2, .25, .25]), '0. алименты: Норвегия k[2] .25 (потолок 25%), Индия — уверенность C, числа прежние');
  check(c.S.ma && c.S.ma.profs.surgeon && c.S.ma.profs.surgeon[0] >= 36 && c.S.ma.profs.surgeon[0] <= 48 && c.S.ma.profs.surgeon[3] === 'Н' && !c.S.ma.profs.doctor && !c.N.ma, '0. служба: Марокко — у хирурга (3–4 года, уверенность Н), не в «нет»', c.S.ma);
  check(c.N.au && /мораторий/.test(c.N.au[1]) && !/^нет: сельская/.test(c.N.au[1]) && !c.S.au, '0. служба: Австралия — строка про десятилетний мораторий, службы на ставку нет', c.N.au);
  check(CC.every(cc => !!c.S[cc] !== !!c.N[cc]) && Object.keys(c.S).length + Object.keys(c.N).length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */, '0. служба: все 25 стран по-прежнему покрыты');
  check(eq(c.R.de.wed, [35, 32.8]) && eq(c.R.no.wed, [37, 35]) && eq(c.R.eg.wed, [30.5, 25]) && eq(c.R.ma.wed, [32.4, 24.6]), '0. возраст первого брака: de, no, eg, ma', { de: c.R.de.wed, no: c.R.no.wed, eg: c.R.eg.wed, ma: c.R.ma.wed });
  check(eq(c.W.kr.school, [11, 0, 1, 6, 7]) && eq(c.W.br.school, [11, 0, 1, 6]) && eq(c.W.rs.school, [0, 5, 6, 7]) && eq(c.W.kr.peak, [7]) && eq(c.W.br.peak, [0, 1]) && eq(c.W.rs.peak, [6, 7]), '0. школьные каникулы: kr, br, rs; сезон отпусков прежний', { kr: c.W.kr, br: c.W.br, rs: c.W.rs });
  check(CC.every(cc => Array.isArray(c.R[cc].wed) && c.R[cc].wed[0] > 20 && c.R[cc].wed[1] > 18 && c.W[cc] && c.W[cc].school.every(m => m >= 0 && m <= 11) && c.W[cc].school.length === new Set(c.W[cc].school).size), '0. таблицы 316 и 278 — 25 стран, месяцы 0–11 без повторов');
  const f82 = rd('fixes27582-data.js');
  check(/no:\{d:2\/3,c:'B'\}[^\n]*15 G[^\n]*arveloven/.test(f82) && /tr:\{d:\.5,sp:1,pa:\.25,c:'A'\}/.test(f82), '0. forced27582: комментарий Норвегии — 15 G на ребёнка; tr.sp не тронут (sp:1)');
  check(DATA.every(f => new RegExp(f.replace('.', '\\.') + '\\?v=(27594|27595|27596|3\\d\\d)"').test(INDEX)), '0. index.html: ?v=27594 (или новее — 349 и дальше) у шести правленых data-файлов');
  check(/life-offline-317\.(9[3-9]|1\d\d|[2-9]\d\d)'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш офлайн-версии — life-offline-317.93 или новее');
  check(fs.existsSync(path.join(ROOT, 'CHANGES-27594.txt')) && /275\.94/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')), '0. CHANGES-27594.txt и абзац CLAUDE.md');

  // ---------- 1. Старое сохранение: срок визы выпускника держится ----------
  const browser = await chromium.launch();
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'kr' });
    const r = await ev(pg, () => {
      const out = {}, x = path16();
      const prog = programs16.find(p => p.country === 'kr' && p.level === 'bachelor' && !p.retired2791) ;
      out.new = { kr: months322('kr', prog), tr: months322('tr', { level: 'bachelor', months: 48 }), es: months322('es', { level: 'master', months: 24 }) };
      out.esTerms = terms322('es', { level: 'master', months: 24, field: 'business' });
      // сохранение до 275.94: учёба закончена, заявка на визу подана при сроке 12
      s.country = 'kr'; x.residence = x.location = 'kr';
      const a = { id: id16('app'), program: prog.id, status: 'completed', expires: s.clock.ticks - 1 };
      x.applications.push(a);
      x.permits.push({ country: 'kr', basis: 'study', source: a.id, work: false, study: true, workHours: 20, expires: s.clock.ticks + 8 });
      const q = { id: id16('permit'), kind: 'graduate322', country: 'kr', source: a.id, status: 'submitted', started68: s.clock.ticks - 2, due: s.clock.ticks, probability: 1, roll: 0,
        g: { months: 12, hours: 20, field: null, bridge: 0, lv: 'bachelor', name: 'D-10', fee: 0, by: null } };
      x.permitApplications.push(q);
      const t0 = s.clock.ticks;
      decide322();
      const p = x.permits.find(p => p.basis === 'graduate322');
      out.perm = p && { exp: p.expires - t0, hours: p.workHours };
      out.status = q.status;
      // выданное разрешение с прежним сроком не пересчитывается ни при чтении, ни при смене месяца
      const e0 = p && p.expires;
      try { case322(); } catch (e) { out.err = String(e.message); }
      out.same = p && p.expires === e0;
      return out;
    });
    if (r.error) check(false, '1. сценарий', r.error);
    else {
      check(r.new.kr === 24 && r.new.tr === 12 && r.new.es === 24, '1. новая подача: Корея 24, Турция 12, Испания 24', r.new);
      check(r.esTerms === null || r.esTerms && !(r.esTerms.hours > 0), '1. Испания: права работать по визе нет (terms322)', r.esTerms);
      check(r.status === 'approved' && r.perm && r.perm.exp === 13 && r.perm.hours === 20, '1. заявка, поданная до правки (12 мес.), даёт разрешение на прежние 12 мес., а не на 24', r);
      check(r.same && !r.err, '1. выданное разрешение держит срок, чтение case322 ничего не пересчитывает', r);
    }
    check(!errors.length, '1. ошибок страницы нет', errors);
    await ctx.close();
  } finally { await browser.close(); }
  console.log((fail ? 'FAIL' : 'OK') + ' · ' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
