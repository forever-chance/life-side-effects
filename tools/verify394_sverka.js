// Проверки сборки 394 «Сверка №25» (fixes394-data.js, fixes394.js, oil39314.js, verify390_nk.js).
//   node tools/verify394_sverka.js            — с индексом цен 294
//   INF=off node tools/verify394_sverka.js    — без индекса
//   BASE=1 — index.html без fixes394*.js и oil39314.js из origin/main: проверки сборки падают.
// ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн, кэш 317.194, ?v=, CLAUDE.md, CHANGES-394.txt, text_audit (имя после предлога — 0).
//  1. Запись о предложении близкого при 382 — «к сроку решите сами»; развод и «Самостоятельность · нет» — как было.
//  2. 386 не зовёт и не предлагает встречаться тому, чьё предложение ждёт ответа или отклонено меньше 3 мес. назад.
//  3. 386 не зовёт партнёра жить к себе, пока идёт уведомление о выезде (275.76) или ждёт переезд 377.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const CHANGED = ['oil39314.js'];
const OLD = {};
if (BASE) for (const f of CHANGED) { try { OLD[f] = cp.execSync('git show origin/main:' + f, { cwd: ROOT, maxBuffer: 64e6 }); } catch (e) {} }
const INDEX = BASE ? INDEX0.replace(/<script src="fixes394(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const FL = ['__fam340On', '__money344On', '__circ347On', '__vol348On', '__bday361On', '__wed359On', '__mir342On', '__kin339On', '__elder338On', '__step363On', '__move377On', '__char382On', '__fix388On', '__auto386On', '__fix394On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 394, gender = 'f', lvl = 'some', age = '18', origin = 'local' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([lvl, fl]) => { window.__auto325Def = 'some'; if (lvl) window.__auto325Lvl = lvl; for (const k of fl) window[k] = 1; }, [lvl, FL]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (BASE && OLD[rel]) return r.fulfill({ status: 200, body: OLD[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || /\.(webp|png|jpg)$/.test(rel)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age, origin]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', origin);
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { for (let i = 0; i < 4 && $('#modal').open; i++) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__P = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = s.country; P.city18 = residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = !!o.cohabit;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает'; P.orientation = 'hetero'; s.orientation = 'hetero';
      return P;
    };
    window.__opt = (i, label, hint = '') => ({ i, label, hint, dis: false });
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, gender, age, origin]);
  return { pg, ctx, errors };
}


(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes394*.js' : 'код: 394') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes394-data.js'), j = order.indexOf('fixes394.js'), c91 = order.indexOf('country391.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(d > c91 && j === d + 1 && f90 > j && k > j && ORD.bad(order, j, k).every(f => /^oil39\d*\.js$/.test(f)), '0. fixes394*.js — после country391.js, перед fixes27590*.js и forks306.js (между ними — только точечные и оформление «Масла»)', ORD.bad(order, j, k));
      const off = JSON.parse(D('offline-assets.json'));
      check(off.includes('fixes394-data.js') && off.includes('fixes394.js') && !D('offline-assets.json').endsWith('\n'), '0. офлайн-список');
      check(+((D('offline-worker.js').match(/'life-offline-317\.(\d+)'/) || [])[1] || 0) >= 194, '0. кэш 317.194 и новее'); /* 395: следующая сборка поднимает кэш */
      check(require('./lib/ver454').fv(INDEX0, 'fixes394.js', 394) && require('./lib/ver454').fv(INDEX0, 'oil39314.js', 394), '0. ?v=394');
      check(/(Текущая сборка|до неё) 394 «Сверка №25»|Текущая сборка — 394 «Сверка №25»/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-394.txt')), '0. CLAUDE.md и CHANGES-394.txt');
      const ta = cp.execSync('python3 tools/text_audit.py', { cwd: ROOT }).toString();
      check(BASE ? false : /имя после предлога: 0/.test(ta), '0. text_audit: имя после предлога — 0', (ta.match(/имя после предлога: .*/) || [''])[0]);
      check(!/let |var /.test(D('fixes394.js').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n').replace(/\{[^]*\}/g, '')) && !/\(\?<[=!]/.test(D('fixes394.js')), '0. без верхних let/var и lookbehind');
    }
    const { pg, errors } = await page(browser, {});
    const r = await ev(pg, () => {
      const o = {};
      __adult(30);
      const P = __P(); P.partnerSince = s.year - 10;
      // 1.
      window.__auto325Lvl = 'some';
      const txt = 'Можно согласиться, отказаться или поговорить — само ничего не изменится.';
      log(P.name + ' предлагает съехаться', P.name + ' предлагает жить вместе. ' + txt, 'Отношения'); o.some = s.log[0].text;
      log(P.name + ' хочет обсудить развод', 'Можно согласиться, отказаться или поговорить — решать вам, само ничего не изменится.', 'Отношения'); o.div = s.log[0].text;
      try { __room(); const L0 = s.log.length; P.cohabit = false; const q0 = offerInitiative68(P, 'cohabit'); o.ini = q0 ? (s.log.length > L0 ? s.log[0].text : 'нет записи') : null; } catch (e) { o.ini = 'err ' + e.message; }
      window.__auto325Lvl = 'off';
      log(P.name + ' предлагает пожениться', txt, 'Отношения'); o.off = s.log[0].text;
      window.__auto325Lvl = 'some';
      // 2.
      const keep = window.romanceEligible18; window.romanceEligible18 = () => true;
      const p = s.people.find(x => x.alive !== false && x.id !== P.id && x.id) || P;
      const L = initiatives68().offers, t = s.clock.ticks;
      o.e0 = elig386(p);
      const q = { id: 'ini394', person: p.id, kind: 'date', status: 'offered', created: t }; L.push(q);
      o.e1 = elig386(p);
      q.status = 'declined'; o.e2 = elig386(p);
      q.created = t - 5; o.e3 = elig386(p);
      L.splice(L.indexOf(q), 1); window.romanceEligible18 = keep;
      // 3.
      initiatives68().offers = initiatives68().offers.filter(q => q.person !== P.id);
      const kw = window.heroCohabitWhy323, kr = window.requestHousehold54; let n = 0;
      window.heroCohabitWhy323 = () => ''; window.requestHousehold54 = () => { n++; return true; };
      s.lease27576 = { to: 'parents', at: t + 2 }; together386(P); o.lease = n;
      delete s.lease27576; s.move377 = { wait: { pid: P.id, t } }; together386(P); o.wait = n;
      delete s.move377; together386(P); o.free = n;
      window.heroCohabitWhy323 = kw; window.requestHousehold54 = kr;
      o.T = T394 ? T394.ini382 : null;
      return o;
    });
    if (r && r.error) check(false, 'сценарий', r);
    else {
      if (want(1)) {
        check(/решите сами, по характеру\.$/.test(r.some), '1. «Самостоятельность · немного»: «к сроку решите сами»', r.some);
        if (r.ini !== null) check(/решите сами, по характеру\.$/.test(r.ini), '1. настоящее предложение человека (offerInitiative68 → 275.75) — «к сроку решите сами»', r.ini); else console.log('note 1: offerInitiative68 не создал предложение');
        check(/само ничего не изменится\.$/.test(r.div), '1. развод — 382 не решает: текст прежний', r.div);
        check(/само ничего не изменится\.$/.test(r.off), '1. «Самостоятельность · нет» — текст прежний', r.off);
      }
      if (want(2)) {
        check(r.e0 === true && r.e1 === false, '2. предложение человека ждёт ответа — 386 его не зовёт', r);
        check(r.e2 === false && r.e3 === true, '2. отклонили только что — не зовёт, через 5 мес. — снова можно', r);
      }
      if (want(3)) check(r.lease === 0 && r.wait === 0 && r.free === 1, '3. уведомление о выезде и переезд 377 — партнёра к себе не зовёт; без них — зовёт', r);
    }
    check(!errors.length, 'ошибок страницы нет', errors);
  } catch (e) { check(false, 'исключение', String(e.stack || e)); }
  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
