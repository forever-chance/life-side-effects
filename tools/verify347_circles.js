// Проверки сборки 347 «Круги общения» (circles347-data.js, circles347.js).
//   node tools/verify347_circles.js            — с индексом цен 294
//   INF=off node tools/verify347_circles.js    — без индекса
//   BASE=1 — index.html без circles347*.js: проверки нового поведения падают (так было до 347).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind, документы.
//  1. «Друзья друзей»: свои люди друга — один и тот же круг, не больше предела, Math.random не тратится.
//  2. «Круг партнёра» и «Компания партнёра».
//  3. Пары людей: свободный знакомый сходится со свободным человеком мира; далёкому — без нового человека.
//  4. Круг знает о жизни человека: сменил работу, переехал — уходит из круга, запись.
//  5. Прежние коллеги: пункт «Ожидают ответа», «Остаться на связи», архив 275.27, «Бывший коллега».
//  6. Рекомендация коллеги: число на кнопке = исход.
//  7. «Позвать знакомого» в своё дело: число на кнопке = исход.
//  8. Общие друзья после расставания, «Познакомить своих», дружба тает, «Не встречались», окно «Круги общения».
//  9. Отрисовка и окна не пишут, месяц не тратит Math.random; под webdriver без флага — ничего; NaN нет.
// 10. Три года хода времени: ошибок и NaN нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="circles347(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', seed = 347, gender = 'f', flag = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  if (flag) await ctx.addInitScript(() => { window.__circ347On = 1; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = 70; } return p; };
    window.__adult = (age = 34) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__friend = (bond = 70, g = 'f', age = s.age) => { const p = __person('Друг', bond, age, g); p.social17 = { meetings: 8, circles: [], last: s.clock.ticks }; p.personal27527 = 3; return p; };
    window.__partner = () => { const P = __person('Партнер', 80, s.age, 'm'); P.partnerSince = s.year - 2; P.cohabit = true; return P; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__m347 = () => { if (typeof month347 !== 'function') return; const z = st347(); if (z.t0 == null) { z.mt = null; month347(); } z.mt = null; pre347(); z.mt = null; month347(); };
    window.__recs = re => s.log.filter(e => re.test(e.title)).map(e => e.title + ' — ' + e.text);
    if (typeof gate276 === 'function') { window.__gate0 = gate276; gate276 = () => true; }
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без circles347*.js' : 'код: circles347*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('circles347-data.js'), j = order.indexOf('circles347.js'), k = order.indexOf('forks306.js'), f90 = order.indexOf('fixes27590-data.js');
      const adm = order.indexOf('admission345.js');
      check(!BASE && d > adm && adm >= 0 && j === d + 1 && j < f90 && ORD.tail(order, j, k), '0. circles347-data.js и circles347.js — после admission345.js, перед fixes27590*.js и forks306.js', order.slice(Math.max(0, d - 2), j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(!BASE && ['circles347.js', 'circles347-data.js'].every(f => off.includes(f)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту, одна строка без перевода строки');
      const cache = +((D('offline-worker.js').match(/life-offline-317\.(\d+)/) || [])[1] || 0), dv = +((INDEX0.match(/director277-data\.js\?v=317\.(\d+)/) || [])[1] || 0);
      check(!BASE && cache >= 107 && dv >= 107, '0. кэш и director277-data.js ?v — 317.107 или новее', [cache, dv]);
      const dd = D('director277-data.js');
      check(!BASE && /fn:'circ347'/.test(dd) && /noticeClass277\.col347='ordinary'/.test(dd) && /freqTable277\.circ347=/.test(dd) && /\|Прежние коллеги\|/.test(dd), '0. director277-data.js: записи, пункт, частота, ключ по человеку');
      check(!BASE && /circles347: 347/.test(D('tools/order_check.js')), '0. order_check.js: LATE.circles347');
      const ta = D('tools/text_audit.py');
      check(!BASE && ['LIVE_DATA', 'MARKUP_FILES'].every(n => new RegExp(n + " = \\{[^}]*'circles347-data\\.js'").test(ta)), '0. circles347-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('circles347.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!BASE && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && /delete F\.circ347/.test(src), '0. без Math.random и lookbehind; продолжение 274 снимает s.circ347');
      check(!BASE && /circles347/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-347.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/circles/plan-347.md')), '0. CLAUDE.md, CHANGES-347.txt, plan-347.md');
      let audit = '';
      try { audit = require('child_process').execFileSync('python3', [path.join(ROOT, 'tools/text_audit.py'), '--examples'], { encoding: 'utf8' }); } catch (e) { audit = String(e.stdout || ''); }
      check(!BASE && !/circles347-data\.js/.test(audit), '0. text_audit: в circles347-data.js замечаний нет', audit.split('\n').filter(l => /circles347/.test(l)));
    }

    // ---------- 1–8. Взрослый герой ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        if (typeof intro347 !== 'function') return { none: true };
        const out = {};
        __adult(34);
        // --- 1. «Друзья друзей» ---
        const F = __friend(70, 'f');
        const n0 = s.people.length, made = [], stop = __rand();
        for (let i = 0; i < 8; i++) { s.clock.ticks++; const p = socialEncounter17('Друзья друзей', true); if (p) made.push(p.id); }
        out.rand1 = stop();
        out.net = s.people.filter(p => p.via347 === F.id).map(p => ({ id: p.id, met: (p.social17?.meetings || 0), city: p.city18 }));
        out.added = s.people.length - n0;
        out.introRecs = __recs(/^Знакомство через своих · /).length;
        out.allSame = made.every(id => out.net.some(x => x.id === id));
        // --- 2. «Круг партнёра», компания партнёра ---
        const P = __partner();
        s.clock.ticks++; const pp = socialEncounter17('Круг партнера', true);
        out.pVia = pp?.via347 === P.id;
        const z = st347(); if (z.t0 == null) { z.mt = null; month347(); }
        z.ps = { [P.id]: s.clock.ticks - 20 }; delete z.pc; circ347Cfg.pc.p = 1;
        s.clock.ticks++; z.mt = null; month347();
        out.pc = __recs(/^Компания партнёра · /);
        // --- 3. Пары ---
        const A = __person('Знакомый', 30, 30, 'f'), B = __person('Знакомый', 30, 31, 'm');
        A.orientation = 'hetero'; B.orientation = 'hetero'; A.unavailable18 = false; B.unavailable18 = false;
        adultState55(A); adultState55(B); A.agency55.partner = null; B.agency55.partner = null;
        circ347Cfg.match.p = 1;
        let n1 = s.people.length; adultSocial55(A);
        const AQ = living(A.agency55.partner); out.pair = { a: !!AQ, back: AQ?.agency55?.partner === A.id, world: !!AQ && AQ.via347 !== A.id, grew: s.people.length - n1 };
        const C1 = __person('Знакомый', 30, 50, 'm'); C1.orientation = 'gay'; adultState55(C1).partner = null; circ347Cfg.match.p = 0;
        n1 = s.people.length; adultSocial55(C1); out.far = { partner: C1.agency55.partner || null, grew: s.people.length - n1 };
        const F2 = __friend(75, 'm', 44); F2.orientation = 'gay'; adultState55(F2).partner = null;
        n1 = s.people.length; adultSocial55(F2); out.near = { grew: s.people.length - n1, partner: !!F2.agency55.partner };
        // --- 4. Круг знает о жизни человека ---
        circleScopes48().forEach(circleRecord48);
        const sc = circleScopes48().find(x => x.kind === 'work' && x.active);
        out.sc = !!sc;
        if (sc) {
          const m1 = circleMember48(sc), m2 = circleMember48(sc), m3 = circleMember48(sc);
          for (const m of [m1, m2, m3]) { m.social17 = { meetings: 4, circles: [], last: s.clock.ticks }; m.bond = 55; m.age = 35; m.inner.trust = 70; }
          s.clock.ticks++; z.mt = null; pre347(); month347(); // снимок занятий
          m1.occupation = 'Бухгалтер'; m2.city18 = cities[s.country].find(x => x !== residenceCity());
          s.clock.ticks++; z.mt = null; pre347(); month347();
          const rec = s.social48.scopes[sc.key];
          out.left = { m1: m1.left347?.why, m2: m2.left347?.why, inRoster: [m1.id, m2.id].filter(id => rec.roster.includes(id)).length, m3: rec.roster.includes(m3.id) };
          out.leftRecs = __recs(/^(Ушла с работы|Ушёл с работы|Переехала|Переехал) · /);
          // --- 6. Рекомендация коллеги ---
          const g = __cap(() => referralMenu(), /^Попросить рекомендацию/);
          const opt = g?.o.find(o => o.label === m3.name + ' · коллега');
          out.refOpt = opt && { label: opt.label, hint: opt.hint, disabled: opt.disabled };
          const pr = refOdds347(m3, refRole347(m3)), exp = h2752('347|ref|' + m3.id + '|0') < pr;
          out.refPct = Math.round(pr * 100);
          s.referral = null; opt?.fn(); __close();
          out.ref = { exp, got: s.referral?.id === m3.id, rec: __recs(/^Рекомендации не будет · /).length };
          // --- 5. Прежние коллеги ---
          const prevJob = s.job; s.job = null;
          s.clock.ticks++; z.mt = null; pre347(); month347();
          const items = decisionItems24().filter(i => i.ref?.kind === 'col347');
          out.item = items.map(i => i.title);
          const w = items[0] && __cap(() => openDecision24('col347', items[0].ref.id), /^Прежние коллеги · /);
          out.win = w && w.o.map(o => o.label);
          const keepOpt = w?.o.find(o => o.label === 'Остаться на связи · ' + m3.name);
          keepOpt?.fn(); __close();
          const w2 = items[0] && __cap(() => openDecision24('col347', items[0].ref.id), /^Прежние коллеги · /);
          const done = w2?.o.find(o => /^(Готово|Попрощаться)/.test(o.label)); done?.fn(); __close();
          out.kept = !!m3.keep347; out.formerRec = __recs(/^Прежние коллеги · /);
          out.itemGone = !decisionItems24().some(i => i.ref?.kind === 'col347');
          out.label = npcCard(m3).match(/<div class="eyebrow">([^<]*)</)?.[1] || '';
          // архив: 13 месяцев без контакта — оставшийся на связи не в архиве.
          const m4 = __person('Знакомый', 50, 35, 'm'); m4.contexts48 = { [sc.key]: 'colleague' }; m4.social17 = { meetings: 3, circles: [], last: s.clock.ticks };
          m3.social17.last = s.clock.ticks; m3.contactTick05 = s.clock.ticks; m3.personalLast27527 = null; m3.return27527 = s.clock.ticks;
          s.clock.ticks += 13; if (typeof ctxCache27527 !== 'undefined') ctxCache27527 = null;
          out.arch = { kept: archived27527(m3), other: archived27527(m4) };
          s.job = prevJob;
        }
        // --- 7. Позвать знакомого ---
        s.cash = Math.max(s.cash, 1e7);
        const sp = Object.keys(enterpriseSpecialties153.services || {}).find(k => k !== 'school196' && (typeof enterpriseAvailable253 !== 'function' || enterpriseAvailable253(k))) || null;
        let b = null; try { if (startEnterprise152('services', 'Проверка', sp, false)) { b = s.enterprise152; b.staff155 = []; b.cash = 1e6; b.mode263 = 'self'; } } catch (e) { out.bizErr = String(e); }
        s.pending = s.pending.filter(q => !['bzHire272', 'businessMode263', 'bzModel272'].includes(q.type)); __close();
        if (b) {
          const H = __person('Знакомый', 60, 30, 'm'); H.occupation = 'Без работы'; H.city18 = b.city;
          const card = __cap(() => enterpriseMenu152(), null);
          out.hireOpt = card?.o.find(o => /^Позвать знакомого · /.test(o.label))?.label || null;
          const hm = __cap(() => hireMenu347(b.id), /^Позвать знакомого/);
          const ho = hm?.o.find(o => o.label.startsWith(H.name + ' · '));
          const pr = hireOdds347(H), exp = h2752('347|hire|' + b.id + '|' + H.id + '|0') < pr;
          out.hireHint = ho?.hint; out.hirePct = Math.round(pr * 100);
          ho?.fn(); __close();
          out.hire = { exp, got: (b.staff155 || []).includes(H.id), occ: H.occupation };
        }
        // --- 8. Общие друзья, «Познакомить своих», дружба тает, «Не встречались», окно ---
        const viaP = s.people.filter(p => p.via347 === P.id && (p.social17?.meetings || 0) > 0);
        out.viaP = viaP.length;
        try { endPair27579(P, 'breakup'); } catch (e) { out.endErr = String(e); }
        out.split = __recs(/^Общие друзья · /);
        const X = __friend(72, 'f'), Y = __friend(68, 'm');
        const st = st347(); delete st.intrT;
        const g1 = __cap(() => introMenu347(), /^Кого знакомить/);
        const xo = g1?.o.find(o => o.label === X.name); const g2 = __cap(() => xo?.fn(), /^С кем познакомить/);
        const yo = g2?.o.find(o => o.label === Y.name);
        const prI = intrOdds347(X, Y), expI = h2752('347|intr|' + X.id + '|' + Y.id + '|' + (st.intrN || 0)) < prI;
        out.intrHint = yo?.hint; out.intrPct = Math.round(prI * 100);
        yo?.fn(); __close();
        out.intr = { exp: expI, got: (X.knows347 || []).includes(Y.id), rec: __recs(/^Познакомили своих · /).length };
        const Q = __friend(70, 'f'); Q.social17.last = s.clock.ticks - 30; Q.contactTick05 = null; Q.personalLast27527 = null; Q.return27527 = null; Q.lastVisit = -10;
        const b0 = Q.bond; s.clock.ticks += (3 - s.clock.ticks % 3) % 3 || 3; fade347(s.clock.ticks); out.fade = [b0, Q.bond];
        const U = __person('Партнёр близкого', 40, 40, 'm'); U.memories = []; delete U.social17;
        out.unseen = familyRelationGroups166().find(g => g.id === 'unseen347')?.list.some(p => p.id === U.id) || false;
        const cm = __cap(() => circlesMenu347(), /^Круги общения/);
        out.menu = cm?.o.map(o => o.label);
        const ps = personSections42(out.net.length ? s.people.find(p => p.id === out.net[0].id) : F);
        out.section = ps.some(x => /Круг общения/.test(JSON.stringify(x)));
        out.rand = __rand; out.bad = __bad(); out.err = window.__err347 || null;
        delete out.rand;
        return out;
      });
      if (r.error || r.none) check(false, '1–8. сценарий', r);
      else {
        check(r.net.length >= 1 && r.net.length <= circ347CapF(r) && r.allSame, '1. «Друзья друзей»: люди — из сети друга, не больше предела', [r.net, r.allSame]);
        check(r.rand1 === 0, '1. знакомство через своих не тратит Math.random', r.rand1);
        check(r.introRecs >= 1 && r.net.every(x => x.met > 0), '1. запись «Знакомство через своих · Имя»', r);
        check(r.pVia && r.pc.length === 1, '2. «Круг партнёра» — из сети партнёра; «Компания партнёра · Имя»', [r.pVia, r.pc]);
        check(r.pair.a && r.pair.back && r.pair.world && r.pair.grew === 0, '3. свободный знакомый сходится со свободным человеком мира', r.pair);
        check(!r.far.partner && r.far.grew === 0, '3. далёкому знакомому новый человек не заводится', r.far);
        check(r.near.grew === 1 && r.near.partner, '3. близкому другу без пары — как раньше (новый партнёр)', r.near);
        check(r.sc && r.left?.m1 === 'job' && r.left?.m2 === 'moved' && r.left.inRoster === 0 && r.left.m3, '4. сменил работу, переехал — ушёл из круга', r.left);
        check(r.leftRecs?.length >= 1 && r.leftRecs.every(x => !/««|»»/.test(x)), '4. записи «Ушла с работы» / «Переехал» (зарисовки — одна в месяц)', r.leftRecs);
        check(r.refOpt && /^согласится — \d+%$/.test(r.refOpt.hint) && r.refOpt.hint === 'согласится — ' + r.refPct + '%' && !r.refOpt.disabled, '6. рекомендация коллеги — «согласится — N%»', r.refOpt);
        check(r.ref && r.ref.exp === r.ref.got && (r.ref.exp ? r.ref.rec === 0 : r.ref.rec === 1), '6. число на кнопке = исход', r.ref);
        check(r.item?.length === 1 && r.win?.some(l => /^Остаться на связи · /.test(l)), '5. пункт «Прежние коллеги» и окно', [r.item, r.win]);
        check(r.kept && r.formerRec.length === 1 && r.itemGone, '5. «Остаться на связи» → запись, пункт уходит', [r.kept, r.formerRec, r.itemGone]);
        check(/^Бывш(ий|ая) коллега/.test(r.label), '5. в карточке — «Бывший коллега»', r.label);
        check(r.arch && r.arch.kept === false && r.arch.other === true, '5. архив: оставшийся на связи — нет, остальные по «закрытому кругу» — да', r.arch);
        check(r.hireOpt && String(r.hireHint || '').startsWith('согласится — ' + r.hirePct + '% · ') && r.hire && r.hire.exp === r.hire.got, '7. «Позвать знакомого»: число на кнопке = исход', [r.hireOpt, r.hireHint, r.hire, r.bizErr]);
        check(r.viaP >= 1 && r.split.length === 1, '8. общие друзья после расставания — запись', [r.viaP, r.split, r.endErr]);
        check(r.intrHint === 'поладят — ' + r.intrPct + '%' && r.intr.exp === r.intr.got && r.intr.rec === 1, '8. «Познакомить своих»: число = исход', [r.intrHint, r.intr]);
        check(r.fade[1] === r.fade[0] - 1, '8. дружба тает без контакта', r.fade);
        check(r.unseen, '8. «Не встречались» — отдельная группа');
        check(r.menu?.length >= 3 && r.menu.includes('Познакомить своих') && r.section, '8. окно «Круги общения» и раздел карточки', [r.menu, r.section]);
        check(!r.bad.length && !r.err, '9. NaN нет', [r.bad, r.err]);
      }
      check(!errors.length, '1–8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Отрисовка не пишет, месяц не тратит Math.random; без флага — ничего ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 3471 });
      const r = await ev(pg, () => {
        if (typeof month347 !== 'function') return { none: true };
        __adult(36); const F = __friend(70, 'm'); const P = __partner();
        __m347(); s.clock.ticks++; __m347();
        const steps = [['render', () => render()], ['circles', () => __cap(() => circlesMenu347())], ['ref', () => __cap(() => referralMenu())], ['groups', () => familyRelationGroups166()], ['sect', () => personSections42(F)]]; render(); const wrote = []; let a = SNAP(), b = a; for (const [n, f] of steps) { f(); const x = SNAP(); if (x !== b) { let i = 0; while (i < x.length && x[i] === b[i]) i++; wrote.push(n + ': ' + b.slice(Math.max(0, i - 120), i + 80) + ' ⇒ ' + x.slice(Math.max(0, i - 20), i + 80)); } b = x; }
        const stop = __rand(); s.clock.ticks++; st347().mt = null; pre347(); month347(); const n = stop();
        // без флага
        window.__circ347On = 0; const k0 = s.people.length; delete s.circ347;
        const stop2 = __rand(); s.clock.ticks++; month347(); const n2 = stop2();
        const off = { st: !!s.circ347, items: decisionItems24().some(i => i.ref?.kind === 'col347'), groups: familyRelationGroups166().some(g => g.id === 'unseen347') };
        window.__circ347On = 1;
        return { same: a === b, wrote, n, n2, off, bad: __bad() };
      });
      if (r.error || r.none) check(false, '9. сценарий', r);
      else {
        check(r.same, '9. отрисовка и окна ничего не пишут', r.wrote);
        check(r.n === 0, '9. месяц 347 не тратит Math.random', r.n);
        check(!r.off.st && !r.off.items && !r.off.groups, '9. под webdriver без __circ347On — ничего нового', r.off);
        check(!r.bad.length, '9. NaN нет', r.bad);
      }
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 10. Три года хода времени ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 3472 });
      const r = await ev(pg, () => {
        if (typeof month347 !== 'function') return { none: true };
        __adult(30); __friend(70, 'f'); __friend(65, 'm'); __partner();
        const errs = [];
        for (let i = 0; i < 36 && !s.dead; i++) {
          try {
            if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; s.illness = null;
            advanceMonth();
            if (i === 12) s.job = null;
            if (i === 18) { s.job = generateJob(); }
            for (let j = 0; j < 4 && s.pending.length; j++) { s.pending.shift(); if ($('#modal').open) closeModal(); }
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
          } catch (e) { errs.push(String(e && e.message || e)); }
        }
        return { errs: errs.slice(0, 3), bad: __bad(), err: window.__err347 || null, st: !!s.circ347?.t0 || s.circ347?.t0 === 0 };
      });
      if (r.error || r.none) check(false, '10. три года: сценарий', r);
      else {
        check(r.st, '10. состояние 347 заведено месяцем');
        check(!r.errs.length && !r.bad.length && !r.err, '10. ошибок и NaN нет', [r.errs, r.bad, r.err]);
      }
      check(!errors.length, '10. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
function circ347CapF() { return 3; }
