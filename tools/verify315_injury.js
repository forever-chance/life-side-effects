// Проверки сборки 315 «Травма, которая закрывает карьеру» (injury315-data.js, injury315.js, injury315-win.js). Без сервера:
//   node tools/verify315_injury.js      BASE=1 — index.html без injury315*.js (проверки сборки падают)
//   INF=off — без индекса цен 294; LIVES=0 — без прогона жизней танцора; DUMP=1 — тексты окон
// 0. Подключение, ?v=, offline, кэш, CLAUDE.md, CHANGES-315.txt, без lookbehind и случайных чисел, классы в director277-data.js.
// 1. Данные: профессии в игре и «позже», группы, слова, тексты. 2. Травма на репетиции — болезнь, скорая, больничный 284, окно.
// 3. Окно: кнопки, карточка, шанс; каждая кнопка без ошибок и NaN. 4. «Вернуться»: вышло / не вышло, конец работы, «что
// дальше». 5. Возраст: «Ещё один сезон» / контракт не продлили. 6. «Стать педагогом»: приглашение от бывших коллег; «Сменить
// профессию»: поиск 299 по направлению. 7. Прогноз = факт до и после конца работы, пособие «fired». 8. Старая травма:
// health25, потолок 259, обострения. 9. Мысли 277.1. 10. Журнал 306. 11. Случайные числа и отрисовка. 12. Телефон.
// 13. Старое сохранение, продолжение 274. 14. Прогон жизней танцора до 60.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 275.75
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
const LIVES = +(process.env.LIVES ?? 4);
const DUMP = process.env.DUMP === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="injury315(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const ck = (f, label, extra = '') => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } check(ok, label, extra); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 800) }; } };
const note = t => console.log('note ' + t);

async function page(browser, { seed = 315, country = 'nl', gender = 'f', age = '18', viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  /* 275.75: общая заготовка детерминизма — под параллельным прогоном зерно жизни уходило от счётчика Date.now, и раздел 15 мигал */
  await det.install(ctx);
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
  await pg.evaluate(([seed, country, gender, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    if (window.__detBirth) window.__detBirth(); Math.random = seeded269(seed);
    start();
    if (window.__detAfter) window.__detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__has = () => typeof openWin315 === 'function';
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__year = () => { if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    // Месяц: окна 315 (в очереди и у шлюза) — в window.__q, очередь чистится.
    window.__month = (keepIll = false) => {
      __close(); s.clock.running = false; if (!keepIll && !(s.illness && s.illness.inj315 != null)) s.illness = null; __room(); advanceMonth();
      const q = [...(s.pending || []), ...((s.director277?.g?.held || []).map(h => h.q))].filter(q => q && q.type === 'career315');
      s.pending = []; if (s.director277?.g) s.director277.g.held = []; if ($('#modal').open) closeModal(); __year(); window.__q = q; return q;
    };
    window.__grow = to => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    // Нанять на профессию pid через настоящий отклик (вакансия направления переписывается на pid).
    window.__hire = (pid, months = 60, age = 25) => {
      delete s.injury315;
      __grow(age); s.job = null; s.workHours = null; s.illness = null; if (s.health284) s.health284.sick = null; s.skill = 80; s.cash = Math.max(s.cash, c().cost * 6);
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.illness = null;
      const P = profession16(pid), x = path16(); x.experience.skills[P.field] = 80; x.languages.en = 6; x.languages[country16[s.country][0]] = 6;
      const ok = v => v.country === s.country && !jobEligibility16(v).why.length;
      let v = null;
      for (const f of [P.field, 'service', 'business', 'media', 'trade', 'education']) {
        for (const fmt of ['near', 'far']) {
          Object.assign(x.view, { country: s.country, field: f, format: fmt, page: 0, fit68: 'all', fte28: 'all', salary270: 'all', sort270: 'none', experience45: 'all', documents45: 'all', contract45: 'all' });
          x.marketKey = null; makeVacancies16();
          v = x.vacancies.find(v => v.profession === pid && ok(v)) || x.vacancies.find(v => v.fraction28 === 1 && ok(v)) || x.vacancies.find(ok);
          if (v) break;
        }
        if (v) break;
      }
      if (!v) { window.__why = 'novac ' + x.vacancies.length; return null; }
      v.profession = pid; v.title = P.title; v.experience45 = 0;
      x.search = false; const n0 = x.jobApplications.length;
      applyJob16(v.id); const a = x.jobApplications.slice(n0).find(a => a.vacancy?.id === v.id) || x.jobApplications.at(-1); a.vacancy.profession = pid; a.vacancy.title = P.title; a.roll = 0; a.interviewRoll = 0;
      for (let i = 0; i < 4 && a.status === 'submitted'; i++) __month();
      interview16(a.id); for (let i = 0; i < 4 && a.status === 'interviewing'; i++) __month();
      acceptJob16(a.id); startJob16(a.id);
      if (!s.job) { window.__why = 'nojob ' + a.status; return null; }
      if (s.job.contract45) s.job.contract45.type = 'permanent';
      __close(); s.illness = null;
      x.experience.jobs[pid] = months;
      s.health259 ??= { fitness: 30, lastMonth: -1, fit: null }; s.health259.fitness = 60;
      s.cash = c().cost * 4;
      if (s.character43) s.character43.ids = [];
      delete s.injury315; s.injury315 = undefined; delete s.injury315;
      __month(); // снимок первого месяца
      return s.job.title;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ({ l: (typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim(), h: [...b.querySelectorAll('small')].map(x => x.textContent).join(' · '), d: b.disabled }));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim())); if (!b || b.disabled) return false; b.click(); return true; };
    window.__open = q => { __close(); s.pending = [q]; resolvePending(); return { open: $('#modal').open, text: $('#modal').innerText, labels: __labels() }; };
    window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.filter(x => !/\.(nan|NaN)/.test(x)); };
    window.__bad = t => /[{}]|undefined|null|NaN/.test(t);
    window.__logs = (n = 8) => s.log.slice(0, n).map(e => e.title + ' — ' + e.text);
    // Травма на репетиции в этом месяце: риск 100% тяжёлой (или умеренной).
    window.__force = (kind, sev, fn) => { const k = injury315Kinds[kind], keep = k.risk.slice(), pm = perMonth315; k.risk = sev === 3 ? [1, 0] : sev === 2 ? [0, 1] : [0, 0]; perMonth315 = y => y > 0 ? 1 : 0; const ip = window.incidentPool56; if (ip) window.incidentPool56 = () => []; try { return fn(); } finally { k.risk = keep; perMonth315 = pm; if (ip) window.incidentPool56 = ip; } };
    window.__injure = (sev = 3, kind = 'dance') => { if (s.incidents56) s.incidents56.injury = null; if (s.health284?.sick) s.health284.sick = null; return __force(kind, sev, () => __month(true)); };
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без injury315*.js' : 'код: injury315*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const w = order.indexOf('injury315-win.js'), d = order.indexOf('injury315-data.js'), c = order.indexOf('injury315.js'), k = order.indexOf('forks306.js'), b = order.indexOf('bootstrap61.js');
    check(w > order.indexOf('elder311-win.js') && w < order.indexOf('gate277b.js'), '0. injury315-win.js — после elder311-win.js, до gate277b.js');
    check(d > order.indexOf('reviews313.js') && d > order.indexOf('elder311.js') && d > order.indexOf('biz312.js') && d > order.indexOf('goals314.js') && c === d + 1 && c < k && k < b && require('./order_check').tail(order, c, k) /* 275.75: общая проверка порядка */, '0. injury315-data.js и injury315.js — после biz312.js (и 313, 314), перед forks306.js', order.slice(d - 1, k + 2));
    const V = require('./lib/ver454'); // 541: ?v — «не меньше своего номера» (injury315-data.js подняли до 541)
    check(['injury315.js', 'injury315-data.js', 'injury315-win.js'].every(f => V.fileV(INDEX_RAW, f, 315, 315)) && /director277-data\.js\?v=(31[5-9]|3[2-9]\d)/.test(INDEX_RAW), '0. ?v=315 и новее у файлов сборки и director277-data.js');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['injury315.js', 'injury315-data.js', 'injury315-win.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: три файла, одна строка, по алфавиту');
    check(/life-offline-(31[5-9]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-315 (или новее)');
    const files = ['injury315.js', 'injury315-data.js', 'injury315-win.js'];
    const lb = files.filter(f => fs.existsSync(path.join(ROOT, f)) && /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!lb.length && files.every(f => fs.existsSync(path.join(ROOT, f))), '0. файлы есть, без lookbehind', lb);
    const src = fs.existsSync(path.join(ROOT, 'injury315.js')) ? fs.readFileSync(path.join(ROOT, 'injury315.js'), 'utf8').replace(/Math\.random=function|const keep=Math\.random|Math\.random!==keep\)Math\.random=keep/g, '') : '';
    check(src && !/Math\.random|Date\.now|[^a-zA-Z0-9]chance\(|[^a-zA-Z0-9]pick\(|[^a-zA-Z0-9]rnd\(/.test(src) && /h2752\(/.test(src), '0. injury315.js не зовёт случайные числа и часы (кроме подмены в calm315)');
    check(/injury315/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')), '0. CLAUDE.md: абзац о 315');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-315.txt')), '0. CHANGES-315.txt');
    const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(/career315:'answer'/.test(dir) && /stage315:12/.test(dir) && /'Сцена позади'/.test(dir) && /'Травма на репетиции'/.test(dir) && /'Травма осталась'/.test(dir), '0. классы окна, записей и мыслей — строками в director277-data.js');
    check(/'injury315-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. injury315-data.js — в LIVE_DATA text_audit');
    check(/verify315_injury/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. release-suite.sh гоняет verify315');
  }

  const browser = await chromium.launch();
  try {
    const { pg, ctx, errors } = await page(browser, {});
    // ---------- 1. Данные ----------
    const r1 = await ev(pg, () => {
      if (!__has()) return { no: true };
      const ids = Object.keys(injury315Profs), inGame = ids.filter(id => profession16(id)), later = ids.filter(id => injury315Profs[id].later);
      const words = Object.keys(injury315Kinds).every(k => injury315Words[k] && injury315Words[k].inj && injury315Words[k].end && injury315Words[k].back);
      const age = Object.keys(injury315Kinds).filter(k => injury315Kinds[k].end).every(k => injury315T.age[k] && injury315Thoughts.stage[k]);
      const teach = Object.entries(injury315Kinds).filter(([k]) => k !== 'heavy').map(([k, K]) => [k, teachPid315(K)]);
      const near = Object.values(injury315Kinds).every(K => K.near.every(f => fields16[f]));
      return { inGame, later, both: ids.filter(id => !injury315Profs[id].later && !profession16(id)), laterIn: later.filter(id => profession16(id)), words, age, teach, near, sev: Object.keys(injury315Sev).every(n => injury315Part[n]) };
    });
    ck(() => !r1.no && r1.inGame.includes('dancer') && !r1.both.length, '1. профессии без «later» есть в игре (танцор, склад, рабочий сцены, садовник, курьер)', r1);
    note('1. «позже» (подхватятся сами): ' + (r1.later || []).join(', ') + (r1.laterIn?.length ? ' · уже в игре: ' + r1.laterIn.join(', ') : ''));
    ck(() => r1.words && r1.age && r1.near && r1.sev && r1.teach.every(([, p]) => p), '1. у групп есть слова, тексты возраста и мыслей, педагог/тренер в игре, смежные направления', r1);

    // ---------- 2. Травма на репетиции ----------
    const r2 = await ev(pg, () => {
      if (!__has()) return { no: true };
      const title = __hire('dancer', 72, 26); if (!title) return { nohire: window.__why };
      const dbg = { st: JSON.stringify(s.injury315).slice(0, 300), can: canInjure315(s.injury315, s.clock.ticks + 1), kind: jobKind315(), wait: waits315(), away: away315(), leave: onLeave315(s.clock.ticks + 1), sick: JSON.stringify(s.health284?.sick || null), ill: JSON.stringify(s.illness), inj: JSON.stringify(s.incidents56?.injury || null), age: s.age };
      const T = s.clock.ticks + 1, q = __injure(3);
      const sk = s.health284?.sick;
      return { title, pid: s.job?.professionId, ill: s.illness && { name: s.illness.name, inj: s.illness.inj315, treated: s.illness.treated }, q: q.map(q => ({ why: q.why, sev: q.sev, name: q.name, left: q.left })), sick: sk ? { start: sk.start, days: sk.days } : null, T, logs: __logs(4), hist: s.injury315?.hist?.length, dbg };
    });
        ck(() => r2.pid === 'dancer' && r2.ill?.name === 'Перелом' && r2.ill.inj === r2.T, '2. травма на репетиции — болезнь «Перелом» (life23) в этом месяце', r2);
    ck(() => r2.q.length === 1 && r2.q[0].why === 'inj' && r2.q[0].sev === 3, '2. тяжёлая травма открывает «Карьера под вопросом»', r2.q);
    ck(() => r2.sick && r2.sick.start === r2.T && r2.ill.treated, '2. скорая и больничный 284 — как у любой тяжёлой болезни', r2);
    ck(() => r2.logs.some(l => /^Скорая помощь — (Неудачное приземление|Неловкое движение)/.test(l)), '2. запись «Скорая помощь» начинается с того, как случилась травма', r2.logs);

    // ---------- 3. Окно ----------
    const r3 = await ev(pg, () => {
      if (!__has() || !window.__q?.length) return { no: true };
      const q = { ...window.__q[0], t: s.clock.ticks };
      const w = __open(q), title = $('#modal h2')?.textContent || '';
      const card = $('#modal').innerHTML;
      const out = { title, w, chance: /Шанс вернуться\s*\d+%/i.test($('#modal').innerText), card273: !!$('#modal .main273, #modal .card273') };
      // Переключение направления не закрывает окно.
      const before = __labels().find(b => /^Направление · /.test(b.l))?.l;
      __click(/^Направление · /);
      out.after = __labels().find(b => /^Направление · /.test(b.l))?.l; out.before = before; out.still = $('#modal').open && s.pending[0] === undefined ? false : $('#modal').open;
      __close();
      return out;
    });
    ck(() => !r3.no && /Перелом/.test(r3.w.text) && r3.w.open, '3. окно открывается, текст — о травме', r3);
    const L3 = (r3?.w?.labels || []).map(b => b.l);
    ck(() => ['Вернуться после восстановления', 'Стать педагогом', 'Сменить профессию', 'Решить после восстановления'].every(l => L3.includes(l)), '3. кнопки: вернуться, стать педагогом, сменить профессию, решить после восстановления', L3);
    ck(() => r3.chance, '3. карточка: «Шанс вернуться N%»');
    ck(() => r3.before && r3.after && r3.before !== r3.after && r3.still, '3. «Направление · …» меняется, окно остаётся', r3);
    ck(() => !/[{}]|undefined|NaN/.test(r3.w.text), '3. в тексте окна нет разметки, undefined, NaN', r3.w?.text);
    if (DUMP) note('3. окно:\n' + r3.w?.text);

    // ---------- 4. «Вернуться»: вышло ----------
    const r4 = await ev(pg, () => {
      if (!__has()) return { no: true };
      const keep = { ...injury315Cfg.ret }; injury315Cfg.ret.min = .999; injury315Cfg.ret.max = .999;
      try {
        const q = { ...window.__q[0], t: s.clock.ticks };
        __open(q); const ok = __click(/^Вернуться после восстановления$/);
        const P = s.injury315.plan, out = { ok, plan: P && { kind: P.kind, due: P.due, ok: P.ok }, T: s.clock.ticks };
        const F = forecast27514(6); out.notes = F.map(r => r.notes.join(','));
        for (let i = 0; i < 8 && s.injury315.plan; i++) __month(true);
        out.job = s.job?.professionId; out.logs = __logs(8); out.risk = s.injury315.risk; out.err = window.__err315 || null; out.nan = __nan().slice(0, 4);
        return out;
      } finally { Object.assign(injury315Cfg.ret, keep); }
    });
    ck(() => r4.ok && r4.plan?.kind === 'return' && r4.plan.ok && r4.plan.due > r4.T, '4. «Вернуться после восстановления» — итог в конце восстановления, бросок поставлен', r4);
    ck(() => r4.job === 'dancer' && r4.logs.some(l => /^Снова на сцене/.test(l)) && r4.risk?.until > r4.T, '4. вышло: работа та же, запись «Снова на сцене», два года травмы чаще', r4);
    ck(() => !r4.notes.some(n => /конец работы/.test(n)), '4. вышло: прогноз конца работы не показывает', r4?.notes);
    ck(() => !r4.err && !r4.nan.length, '4. без ошибок и NaN', r4);

    // ---------- 4б. «Вернуться»: не вышло — прогноз = факт, конец работы, «что дальше» ----------
    const r4b = await ev(pg, () => {
      if (!__has()) return { no: true };
      const ab0 = thought277.auto.base; thought277.auto.base = 0;
      const keep = { ...injury315Cfg.ret }; injury315Cfg.ret.min = .001; injury315Cfg.ret.max = .001;
      try {
        s.injury315.risk = null; s.illness = null; s.cash = c().cost * 6;
        const dbg = { can: canInjure315(s.injury315, s.clock.ticks + 1), sick: JSON.stringify(s.health284?.sick || null), st: JSON.stringify(s.injury315).slice(0, 400), job: s.job?.professionId, inc: !!s.incidents56?.injury, ill: !!s.illness };
        const q = __injure(3); if (!q.length) return { noq: true, dbg, after: JSON.stringify(s.injury315).slice(0, 500), logs: __logs(5), err: window.__err315, t: s.clock.ticks };
        __open({ ...q[0], t: s.clock.ticks }); __click(/^Вернуться после восстановления$/); __close();
        const P = s.injury315.plan, T = s.clock.ticks, out = { plan: { ...P }, T };
        const F = forecast27514(6); out.F = F.map(r => Math.round(r.cash)); out.notes = F.map(r => r.notes.join(','));
        out.lr = lossReason283(T);
        const fact = [], ends = [];
        for (let k = 1; k <= 6; k++) { const qq = __month(true); fact.push(Math.round(s.cash)); ends.push(s.job ? 1 : 0); if (qq.length && !out.over) out.over = qq.map(q => ({ why: q.why, sub: q.sub })); }
        out.fact = fact; out.ends = ends; out.emp = (path16().experience.employment || []).at(-1); out.logs = __logs(12);
        out.search = !!path16().search; out.claim = s.pension283?.claim ? s.pension283.claim.reason : (typeof ben283 === 'function' ? 'b' : null);
        out.err = window.__err315 || null;
        return out;
      } finally { Object.assign(injury315Cfg.ret, keep); thought277.auto.base = ab0; }
    });
    ck(() => r4b.plan && !r4b.plan.ok && r4b.plan.kind === 'return', '4б. бросок «не вышло» поставлен при выборе', r4b);
    const dueK = r4b?.plan ? r4b.plan.due - r4b.T : 0;
    ck(() => r4b.notes[dueK - 1] && /конец работы/.test(r4b.notes[dueK - 1]), '4б. прогноз помечает месяц конца работы', r4b);
    ck(() => r4b.F && r4b.F.every((f, i) => Math.abs(f - r4b.fact[i]) <= 2), '4б. прогноз = факт на 6 месяцев (конец работы внутри)', r4b);
    ck(() => r4b.emp?.reason === 'injury315' && r4b.emp.type === 'redundancy' && r4b.ends[dueK - 1] === 0 && (dueK < 2 || r4b.ends[dueK - 2] === 1), '4б. работа кончается в месяц срока: запись в истории работ — не по своей воле', r4b);
    ck(() => r4b.logs.some(l => /^Сцена позади — /.test(l)) && r4b.search, '4б. запись «Сцена позади», поиск работы включился сам', r4b);
    ck(() => r4b.over && r4b.over[0].why === 'over' && r4b.over[0].sub === 'fail', '4б. приходит «что дальше» (окно без «Вернуться»)', r4b?.over);

    if (process.env.ONLY4) { await browser.close(); process.exit(0); }
    // ---------- 5. Возраст ----------
    const r5 = await ev(pg, () => {
      if (!__has()) return { no: true };
      const out = {};
      __hire('dancer', 180, 39);
      s.injury315.age = null; s.illness = null;
      const keepA = { ...injury315Cfg.agePick }; injury315Cfg.agePick.from = 1; injury315Cfg.agePick.to = 1; injury315Cfg.agePick.after = 1;
      let q = []; try { s.lastIllnessTick = s.clock.ticks; q = __force('dance', 0, () => __month()); } finally { Object.assign(injury315Cfg.agePick, keepA); }
      out.q = q.map(q => q.why); out.why = window.__why;
      if (!q.length) return { ...out, st: JSON.stringify(s.injury315), ill: s.illness, age: s.age, job: s.job?.professionId, pend: s.pending.length, logs: __logs(4) };
      // Шанс на кнопке — тот, что показан: «не оставят» задаём до показа окна.
      const keep = { ...injury315Cfg.stay }; injury315Cfg.stay.min = .001; injury315Cfg.stay.max = .001;
      try {
        const w = __open({ ...q[0], t: s.clock.ticks }); out.text = w.text; out.labels = w.labels.map(b => b.l);
        out.chance = /Шанс остаться ещё на сезон\s*\d+%/i.test /* 454: «Масло» — прописные */(w.text);
        __click(/^Остаться ещё на сезон$/);
      } finally { Object.assign(injury315Cfg.stay, keep); }
      const P = s.injury315.plan; out.plan = P && { kind: P.kind, ok: P.ok, k: P.due - s.clock.ticks };
      let over = null; for (let i = 0; i < 5 && s.job; i++) { const qq = __month(); if (qq.length) over = qq.map(q => q.sub); }
      if (!over) { const qq = __month(); if (qq.length) over = qq.map(q => q.sub); }
      out.job = !!s.job; out.over = over; out.logs = __logs(6);
      return out;
    });
    ck(() => r5.q?.[0] === 'age' && /Вам (39|40) лет/.test(r5.text) && r5.labels.includes('Остаться ещё на сезон') && r5.labels.includes('Подумать до конца сезона') && r5.chance, '5. возраст: «Вам 39 лет…», «Остаться ещё на сезон» с шансом, «Подумать до конца сезона»', r5);
    ck(() => r5.plan?.kind === 'stay' && r5.plan.k === 3 && !r5.job && r5.logs.some(l => /^Сцена позади — Контракт не продлили/.test(l)) && (r5.over || []).includes('age'), '5. не оставили: работа кончается через 3 мес., «Контракт не продлили», окно «что дальше»', r5);

    // ---------- 6. «Стать педагогом» со стажем — приглашение; «Сменить профессию» — поиск ----------
    const r6 = await ev(pg, () => {
      if (!__has()) return { no: true };
      const out = {};
      __hire('dancer', 96, 30); s.illness = null;
      const q = __injure(3); if (!q.length) return { noq: true };
      const x = path16(), n0 = x.jobApplications.length;
      __open({ ...q[0], t: s.clock.ticks }); out.hint = __labels().find(b => b.l === 'Стать педагогом')?.h;
      out.click = __click(/^Стать педагогом$/); __close();
      const a = x.jobApplications.slice(n0).find(a => a.teach315);
      out.app = a && { status: a.status, p: a.probability, prof: a.vacancy.profession, title: a.vacancy.title, src: a.vacancy.source, sal: a.vacancy.salary, roll: a.interviewRoll };
      out.plan = s.injury315.plan && { kind: s.injury315.plan.kind }; out.logs = __logs(3);
      out.item = (typeof decisionItems24 === 'function' ? decisionItems24() : []).some(i => /Педагог по танцу/.test(i.title || i.label || ''));
      // «Сменить профессию» в окне «что дальше» — поиск по выбранному направлению.
      const keepJob = s.job; s.job = null;
      const w = __open({ type: 'career315', why: 'over', sub: 'fail', t0: s.clock.ticks, t: s.clock.ticks, k: 'dance' });
      out.overLabels = w.labels.map(b => b.l);
      __click(/^Направление · /); const f = __labels().find(b => /^Направление · /.test(b.l))?.l;
      __click(/^Сменить профессию$/);
      s.job = keepJob;
      out.f = f; out.search = x.search; out.view = x.searchView78?.field; out.tab = typeof tab !== 'undefined' ? tab : null;
      out.err = window.__err315 || null;
      return out;
    });
    ck(() => /бывшие коллеги зовут/.test(r6.hint || '') && r6.app && r6.app.status === 'interview' && r6.app.title === 'Педагог по танцу' && r6.app.p > .55 && r6.app.sal > 0, '6. «Стать педагогом» со стажем 8 лет — приглашение на собеседование «Педагог по танцу»', r6);
    ck(() => r6.plan?.kind === 'leave' && r6.logs.some(l => /^Уход со сцены — Вы решили не возвращаться на сцену/.test(l)), '6. уход со сцены — запись и конец работы в срок', r6);
    ck(() => !r6.overLabels.includes('Вернуться после восстановления') && r6.overLabels.includes('Пока ничего не решать') && r6.overLabels.includes('Стать педагогом'), '6. «что дальше»: без «Вернуться», есть «Стать педагогом» и «Пока ничего не решать»', r6?.overLabels);
    ck(() => r6.search && r6.f && r6.view && r6.f.includes(fieldName(r6.view)) && r6.tab === 'trajectory', '6. «Сменить профессию» — поиск по выбранному направлению, открываются вакансии', r6);
    function fieldName(f) { return { education: 'Педагогика', arts: 'Искусство', service: 'Сервис' }[f] || f; }

    // ---------- 7. Тяжёлая работа: без «педагога»; умеренная травма — без окна ----------
    const r7 = await ev(pg, () => {
      if (!__has()) return { no: true };
      const out = {};
      out.hire = __hire('warehouse', 24, 28);
      const q1 = __injure(2, 'heavy');
      out.mod = { q: q1.length, ill: s.illness?.name, logs: __logs(2) };
      s.illness = null; s.injury315.hist = []; if (s.health284) s.health284.sick = null;
      const q2 = __injure(3, 'heavy');
      out.q2 = q2.length;
      if (q2.length) { const w = __open({ ...q2[0], t: s.clock.ticks }); out.labels = w.labels.map(b => b.l); out.text = w.text; __close(); }
      return out;
    });
    ck(() => r7.hire && r7.mod.q === 0 && /Растяжение|Боль в спине/.test(r7.mod.ill || '') && r7.mod.logs.some(l => /^Травма на работе/.test(l)), '7. склад: умеренная травма — запись и больничный, без окна', r7);
    ck(() => r7.q2 === 1 && r7.labels.includes('Вернуться после восстановления') && r7.labels.includes('Сменить профессию') && !r7.labels.some(l => /педагог|тренер/i.test(l)) && /Начальник спрашивает/.test(r7.text), '7. склад: тяжёлая травма — окно без «Стать педагогом»', r7);

    // ---------- 8. Старая травма — своё поле, не health25 (откат) ----------
    const r8 = await ev(pg, () => {
      if (!__has()) return { no: true };
      __hire('dancer', 60, 30);
      const c0 = healthCeiling259(); s.health259.fitness = 80; const cap0 = chronicCostHours25();
      addChronic315(s.injury315, 'knee', s.clock.ticks);
      const c1 = healthCeiling259();
      const out = { inH25: (s.health25?.conditions || []).some(q => q.id === 'injury315'), cat: typeof chronicCatalog25 === 'object' && 'injury315' in chronicCatalog25, dc: c0 - c1, fit: s.health259.fitness, logs: __logs(2) };
      const keep = injury315Cfg.chronic.flare; injury315Cfg.chronic.flare = 1; s.injury315.chronic.last = -99;
      let fl = 0, hrs = 0;
      try { for (let i = 0; i < 12; i++) { const e0 = s.injury315.chronic.ep; __month(); if (s.injury315.chronic.ep > e0) fl++; if (s.injury315.chronic.fl > 0) hrs = Math.max(hrs, chronicCostHours25() - cap0); } } finally { injury315Cfg.chronic.flare = keep; }
      out.fl = fl; out.hrs = hrs; out.flareLog = s.log.slice(0, 40).filter(e => e.title === 'Старая травма').map(e => e.text)[0];
      // «Здоровье и долгосрочная помощь» — строка старой травмы, окно, режим восстановления.
      __close(); healthOverview25(); out.overview = __labels().map(b => b.l);
      __click(/^Старая травма · /); out.win = { title: $('#modal h2')?.textContent || '', text: $('#modal').innerText, labels: __labels().map(b => b.l) };
      __click(/^Поддерживать режим сна/); out.routine = !!s.health25?.routine; __close();
      return out;
    });
    ck(() => !r8.inH25 && !r8.cat && r8.dc === 5 && r8.fit === 55 && r8.logs.some(l => /^Травма осталась — Травма так и не прошла до конца: колено/.test(l)), '8. старая травма — своё поле (не health25 и не каталог), потолок здоровья −5, форма не выше 55, запись', r8);
    ck(() => r8.fl >= 1 && r8.fl <= 3 && r8.hrs === 4 && /^Колено снова напомнило о себе\. Ближайшие 2 мес\. — без нагрузки\.$/.test(r8.flareLog || ''), '8. обострения — свои, не чаще раза в 6 мес., −4 ч в неделю, срок в тексте', r8);
    ck(() => r8.overview.some(l => /^Старая травма · колено$/.test(l)) && /Режим сна/.test(r8.win.text) && r8.routine, '8. «Здоровье»: строка «Старая травма · колено», окно, режим восстановления', r8);

    // ---------- 9. Мысли 277.1 ----------
    const r9 = await ev(pg, () => {
      if (!__has()) return { no: true };
      if (s.health25) s.health25.routine = false;
      const st = s.injury315; st.past = { pid: 'dancer', k: 'dance', title: 'Артист танцевальной труппы', end: s.clock.ticks - 6 };
      const keepJob = s.job; s.job = null;
      const c = candidateList2771().filter(c => /315$/.test(c.src));
      const out = { src: c.map(c => c.src) };
      const st2 = c.find(c => c.src === 'stage315'); if (st2) { const cur = { ...st2.make(), src: st2.src, key: st2.key }; out.text = cur.text; out.acts = acts2771(cur).map(a => a.label); out.still = still2771(cur); }
      const pn = c.find(c => c.src === 'pain315'); if (pn) { const cur = { ...pn.make(), src: pn.src, key: pn.key }; out.pain = cur.text; out.pacts = acts2771(cur).map(a => a.label); }
      s.job = keepJob;
      return out;
    });
    ck(() => r9.src.includes('stage315') && /снится сцена/.test(r9.text) && r9.acts.includes('Подвигаться для себя') && r9.still, '9. мысль «Иногда снится сцена…» с кнопками', r9);
    ck(() => r9.src.includes('pain315') && /Опять ноет колено/.test(r9.pain) && r9.pacts.includes('Здоровье'), '9. мысль о старой травме → «Здоровье»', r9);

    // ---------- 10. Журнал 306 ----------
    const r10 = await ev(pg, () => (s.forks306?.list || []).filter(r => r.kind === 'career315').map(r => ({ pick: r.pick?.c, alt: (r.alt || []).map(a => a.c), by: r.by })));
    ck(() => Array.isArray(r10) && r10.some(r => r.pick === 'ret' && r.alt.includes('teach') && r.by === 'player') && r10.some(r => r.pick === 'teach'), '10. развилка в журнале 306 (выбор и отвергнутые варианты)', r10);
    // ---------- 15. Проверка 315: закрытая группа, поиск, лестница, проценты, тяжёлая работа, отпуск 302 ----------
    const r15 = await ev(pg, () => {
      if (!__has()) return { no: true };
      const out = {};
      // Закрытая группа: после «Сцена позади» танцевальные вакансии — серые; поиск — не по своей профессии.
      __hire('dancer', 72, 30); s.illness = null;
      const keep = { ...injury315Cfg.ret }; injury315Cfg.ret.min = .001; injury315Cfg.ret.max = .001;
      try { const q = __injure(3); out.qn = q?.length || 0; /* 275.75: без окна «Карьера под вопросом» __open молча ничего не делал */ if (out.qn) { __open({ ...q[0], t: s.clock.ticks }); out.back = __click(/^Вернуться после восстановления$/); } __close(); } finally { Object.assign(injury315Cfg.ret, keep); }
      path16().search = false;
      for (let i = 0; i < 8 && s.job; i++) __month(true);
      const x = path16(), v0 = (x.vacancies || [])[0] || { country: s.country, city: residenceCity(), salary: 1000, fraction28: 1 };
      out.closedWhy = jobEligibility16({ ...v0, profession: 'dancer', title: 'Артист танцевальной труппы' }).why;
      out.otherWhy = jobEligibility16({ ...v0, profession: 'tutor', title: 'Репетитор' }).why;
      out.search = { on: !!x.search, field: x.searchView78?.field };
      // Лестница места педагога.
      const j = { title: 'Педагог по танцу', professionId: 'tutor', teach315: 'dance' };
      out.ladder = [2, 3, 4].map(r => ladderTitle27524(j, r));
      out.ladder0 = ladderTitle27524({ title: 'Репетитор', professionId: 'tutor' }, 2);
      // «Почему N%»: сумма строк = итог (или «не меньше / не больше»).
      const bad = [];
      for (const age of [22, 30, 38, 46, 58]) for (const fit of [10, 50, 90]) for (const chronic of [false, true]) for (const K of [injury315Kinds.dance, injury315Kinds.heavy]) {
        const R = retParts315(3, { age, fit, chronic, repeat: true }, K), lim = R.parts.find(p => p[0] === 'min' || p[0] === 'max');
        const sum = Math.round(R.parts.filter(p => p[0] !== 'min' && p[0] !== 'max').reduce((n, p) => n + p[1], 0) * 100);
        if (lim ? Math.round(lim[1] * 100) !== Math.round(R.p * 100) : sum !== Math.round(R.p * 100)) bad.push([age, fit, chronic, sum, R.p]);
        const txt = partsText315(R.parts); if (/\.\./.test(txt)) bad.push(txt);
      }
      out.bad = bad;
      // Тяжёлая работа: перелом в 35 и 50, старая травма после неудачи.
      const H = injury315Kinds.heavy;
      out.heavy = { r35: retParts315(3, { age: 35, fit: 20 }, H).p, r50: retParts315(3, { age: 50, fit: 20 }, H).p, chr: Math.max(...[30, 45, 60].map(a => chronicChance315(false, 3, a, H))) };
      // Склад: «Сменить профессию» по умолчанию — не своё направление.
      out.nearWh = nearOf315('heavy', 'warehouse')[0];
      // Второе окно: «Взять отпуск за свой счёт» — просьба руководителю с шансом.
      __hire('dancer', 72, 30); s.illness = null;
      const w = __open({ type: 'career315', why: 'inj', t0: s.clock.ticks, t: s.clock.ticks, k: 'dance', jk: jk315(), sev: 3, name: 'Перелом', left: 3, again: 1 });
      out.leave = w.labels.find(b => b.l === 'Взять отпуск за свой счёт');
      __close();
      return out;
    });
    ck(() => r15.qn > 0 && r15.back, '15. тяжёлая травма — окно «Карьера под вопросом», выбран «Вернуться после восстановления»', { qn: r15.qn, back: r15.back });
    ck(() => r15.closedWhy.includes('Тело больше не выдерживает этой нагрузки') && !r15.otherWhy.includes('Тело больше не выдерживает этой нагрузки'), '15. после «Сцена позади» танцор не нанимается снова (причина у вакансии), другие — как были', r15);
    ck(() => r15.search.on && r15.search.field === 'education', '15. поиск после конца карьеры — педагогика, не своё направление', r15.search);
    ck(() => r15.ladder[0] === 'Старший педагог по танцу' && r15.ladder[2] === 'Руководитель танцевальной студии' && r15.ladder0 !== r15.ladder[0], '15. лестница «Педагог по танцу» — своя (не «Старший репетитор»)', r15.ladder);
    ck(() => !r15.bad.length, '15. «Почему N%»: сумма строк = итог, без «..»', r15.bad);
    ck(() => Math.abs(r15.heavy.r35 - .75) <= .03 && Math.abs(r15.heavy.r50 - .45) <= .03 && r15.heavy.chr <= .4, '15. склад: вернуться после перелома в 35 ≈75%, в 50 ≈45%; старая травма после неудачи ≤ 40%', r15.heavy);
    ck(() => r15.nearWh !== 'service', '15. склад: «Сменить профессию» — не своё направление по умолчанию', r15.nearWh);
    ck(() => r15.leave && (r15.leave.d || /^просьба руководителю[\s·]*шанс \d+%/.test(r15.leave.h)), '15. «Взять отпуск за свой счёт» — просьба руководителю с шансом', r15.leave);

    check(!errors.length, 'без ошибок страницы (основная)', errors.slice(0, 3));
    await ctx.close();

    // ---------- 16. США: место держат 84 дня, лечение дольше — вернуться на это место нельзя ----------
    if (!BASE) {
      const { pg: p, ctx: c, errors: e } = await page(browser, { country: 'us', seed: 315 });
      const r = await ev(p, () => {
        const out = { hire: __hire('dancer', 72, 27) }; const q = __injure(3); if (!q.length) return out;
        const w = __open({ ...q[0], t: s.clock.ticks }); out.btn = w.labels.find(b => b.l === 'Вернуться после восстановления'); out.text = w.text; __close();
        return out;
      });
      ck(() => r.btn && r.btn.d && /Место держат только/.test(r.btn.h) && /Место\s*держат только/i.test(r.text) && /Шанс вернуться\s*0%/i.test(r.text), '16. США: «Вернуться» — серая, «Место держат только …», шанс 0%', r);
      // 284 (подтверждён на main): работа кончилась по больничному — прогноз видит пособие (lossReason283 без s.job).
      const r2 = await ev(p, () => {
        const ab0 = thought277.auto.base; thought277.auto.base = 0;
        try {
          __hire('accountant', 72, 30); for (let i = 0; i < 14; i++) __month();
          s.cash = c().cost * 3; s.illness = { name: 'Перелом', severity: 'тяжёлая', left: 5, recovery23: 3, treated: false }; s.lastIllnessTick = s.clock.ticks; illStart284(s.illness);
          const F = forecast27514(6).map(r => Math.round(r.cash)), fact = [];
          for (let i = 1; i <= 6; i++) { __month(true); fact.push(Math.round(s.cash)); }
          return { F, fact, job: !!s.job };
        } finally { thought277.auto.base = ab0; }
      });
      ck(() => !r2.job && r2.F.every((f, i) => Math.abs(f - r2.fact[i]) <= 2), '16. 284: работа кончилась по больничному — прогноз = факт (пособие 283 видно)', r2);
      check(!e.length, '16. без ошибок страницы', e.slice(0, 3));
      await c.close();
    }

    // ---------- 17. Декрет: возраст не спрашивает в декрет, спросит после ----------
    if (!BASE) {
      const { pg: p, ctx: c, errors: e } = await page(browser, { country: 'nl', seed: 5315, gender: 'f' });
      const r = await ev(p, () => {
        __hire('dancer', 180, 38);
        const k = person('Ребенок', 0, 'f', s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player'] }; s.people.push(k); enrichPerson(k); k.role = 'Ребенок';
        family54().leaves.push({ person: 'player', child: k.id, status: 'active', started: s.clock.ticks, ends: s.clock.ticks + 2, employer: company18()?.id });
        s.injury315.age = null; const keepA = { ...injury315Cfg.agePick }; injury315Cfg.agePick.from = 1; injury315Cfg.agePick.to = 1; injury315Cfg.agePick.after = 1;
        const seen = [];
        try { for (let i = 0; i < 4; i++) { s.lastIllnessTick = s.clock.ticks; const q = __force('dance', 0, () => __month()); seen.push((parentalLeave54('player') ? 'd' : '-') + ':' + q.map(x => x.why).join(',')); } } finally { Object.assign(injury315Cfg.agePick, keepA); }
        return { seen };
      });
      const dec = r.seen.filter(x => x.startsWith('d')), after = r.seen.filter(x => x.startsWith('-'));
      ck(() => dec.length && dec.every(x => x === 'd:') && after.some(x => /age/.test(x)), '17. декрет: окно по возрасту не приходит в декрет и приходит после', r.seen);
      check(!e.length, '17. без ошибок страницы', e.slice(0, 3));
      await c.close();
    }

    // ---------- 11. Случайные числа и отрисовка ----------
    if (!BASE) {
      const { pg: p, ctx: c, errors: e } = await page(browser, { seed: 9315 });
      const r = await ev(p, () => {
        __hire('dancer', 72, 34);
        const R = Math.random, keepRender = render; let n = 0; const where = {}; let part = 'month';
        Math.random = () => { n++; where[part] = (where[part] || 0) + 1; return R(); };
        render = function () {};
        const out = {};
        try {
          // Сам месяц игры тратит числа — считаем только наш код: месяц без сборки и с ней на одном зерне — ниже.
          part = 'occ'; const st = s.injury315; st.mt = null; s.clock.ticks++;
          __force('dance', 3, () => month315());
          const q = s.pending.filter(q => q.type === 'career315'); s.pending = [];
          part = 'open'; __open({ ...q[0], t: s.clock.ticks });
          part = 'click'; __click(/^Стать педагогом$/);
          part = 'begin'; s.clock.ticks = s.injury315.plan ? s.injury315.plan.due : s.clock.ticks; begin315();
          part = 'thought'; thoughtCands315();
          part = 'chronic'; addChronic315(s.injury315, 'back', s.clock.ticks); s.injury315.fm = null; chronicFlare315(s.injury315, s.clock.ticks + 7);
        } finally { Math.random = R; render = keepRender; }
        out.n = n; out.where = where;
        __close(); render(); render(); const a = JSON.stringify(s); render(); thoughtCands315(); render(); const b = JSON.stringify(s);
        out.same = a === b;
        if (!out.same) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { out.diff = a.slice(Math.max(0, i - 120), i + 60) + ' ||| ' + b.slice(Math.max(0, i - 120), i + 60); break; } }
        return out;
      });
      ck(() => r.n === 0, '11. травма, окно, клик, конец работы, мысли и старая травма не тратят случайные числа игры', r);
      ck(() => r.same, '11. отрисовка не пишет в s', r.diff);
      check(!e.length, '11. без ошибок страницы', e.slice(0, 3));
      await c.close();
    }

    // ---------- 12. Телефон 360×740 ----------
    if (!BASE) {
      const { pg: p, ctx: c, errors: e } = await page(browser, { viewport: { width: 360, height: 740 } });
      const r = await ev(p, () => {
        __hire('dancer', 72, 30);
        __open({ type: 'career315', why: 'inj', t0: s.clock.ticks, t: s.clock.ticks, k: 'dance', jk: jk315(), sev: 3, name: 'Перелом', left: 3 });
        const d = $('#modal'), btns = [...d.querySelectorAll('button')].filter(b => /Вернуться|педагогом|Сменить|Решить/.test(b.textContent));
        return { n: btns.length, scroll: document.documentElement.scrollWidth <= 360 && d.scrollWidth <= 360, right: btns.every(b => b.getBoundingClientRect().right <= 361) };
      });
      ck(() => r.n >= 4 && r.scroll && r.right, '12. телефон 360×740: четыре кнопки, без горизонтальной прокрутки', r);
      check(!e.length, '12. без ошибок страницы', e.slice(0, 3));
      await c.close();
    }

    // ---------- 13. Старое сохранение и продолжение 274 ----------
    if (!BASE) {
      const { pg: p, ctx: c, errors: e } = await page(browser, { seed: 1315 });
      const r = await ev(p, () => {
        __hire('dancer', 72, 30);
        // Старое сохранение: перелом уже идёт, состояния 315 нет — первый месяц только снимок, окна задним числом нет.
        delete s.injury315; s.illness = { name: 'Перелом', severity: 'тяжёлая', left: 4, recovery23: 3, treated: true }; s.lastIllnessTick = s.clock.ticks + 1;
        const q = __month(true);
        const out = { q: q.length, init: s.injury315?.init != null };
        const q2 = __month(true); out.q2 = q2.length;
        // Продолжение 274: у нового героя — заново.
        const F = { injury315: { v: 1 } }, keepT = B315.transformLife274; B315.transformLife274 = () => null;
        try { transformLife274(F, s); } finally { B315.transformLife274 = keepT; } out.del = !('injury315' in F);
        return out;
      });
      ck(() => r.q === 0 && r.q2 === 0 && r.init, '13. старое сохранение: идущая травма окна задним числом не даёт', r);
      ck(() => r.del, '13. продолжение 274 начинает заново (s.injury315 не переносится)', r);
      check(!e.length || e.every(x => /transformLife274|Cannot read/.test(x)), '13. без ошибок страницы', e.slice(0, 3));
      await c.close();
    }

    // ---------- 14. Прогон жизней танцора до 60 ----------
    if (!BASE && LIVES > 0) {
      const lives = [['nl', 'f'], ['ru', 'm'], ['us', 'f'], ['fr', 'm'], ['jp', 'f'], ['br', 'm']].slice(0, LIVES);
      const res = [];
      for (const [cc, gender] of lives) {
        const { pg: p, ctx: c, errors: e } = await page(browser, { country: cc, gender, seed: 3150 + cc.charCodeAt(0) + (gender === 'f' ? 7 : 0) });
        const r = await ev(p, () => {
          Math.random = (rand => () => .1 + .89 * rand())(seeded269(s.name.length * 31 + s.country.charCodeAt(0)));
          const title = __hire('dancer', 12, 20); if (!title) return { nohire: true };
          s.health259.fitness = 60;
          const out = { windows: [], end: null, cause: null, chronic: null, health: [] };
          const pickBtn = () => {
            // Политика: вернуться / остаться, пока можно; иначе — педагог.
            const L = __labels().filter(b => !b.d).map(b => b.l);
            const pick = ['Вернуться после восстановления', 'Остаться ещё на сезон', 'Стать педагогом', 'Сменить профессию'].find(l => L.includes(l));
            if (pick) __click(new RegExp('^' + pick + '$'));
          };
          for (let i = 0; i < 40 * 12 && !s.dead && s.age < 60; i++) {
            __close(); s.clock.running = false; __room();
            const had = !!s.job && s.job.professionId === 'dancer';
            advanceMonth();
            for (let j = 0; j < 6 && s.pending.length; j++) {
              const q = s.pending[0];
              if (q.type === 'career315') { out.windows.push(s.age + ':' + q.why); resolvePending(); if ($('#modal').open) pickBtn(); for (let z = 0; z < 3 && $('#modal').open; z++) closeModal(); }
              else s.pending.shift();
            }
            if (s.director277?.g) s.director277.g.held = [];
            __close(); __year();
            if (had && (!s.job || s.job.professionId !== 'dancer') && out.end == null) { out.end = s.age; const e = (path16().experience.employment || []).at(-1); out.cause = e?.reason || 'other'; out.ended = s.log.slice(0, 6).map(e => e.title).filter(t => /позади|Работа закончилась/.test(t)); }
            if (s.injury315?.chronic && out.chronic == null) out.chronic = s.age;
            if (s.clock.month === 0) out.health.push(Math.round(s.health));
          }
          out.age = s.age; out.dead = s.dead; out.err = window.__err315 || null; out.nan = __nan().slice(0, 4); out.injuries = (s.injury315?.hist || []).length;
          out.fit = Math.round(s.health259?.fitness || 0);
          return out;
        });
        res.push([cc + gender, r]);
        ck(() => !r.error && !r.nohire && !r.err && !r.nan.length, '14 ' + cc + gender + '. жизнь танцора 20–60: без ошибок и NaN', r.error || r.err || r.nan || r);
        check(!e.length, '14 ' + cc + gender + '. без ошибок страницы', e.slice(0, 3));
        note('14 ' + cc + gender + ': конец сцены в ' + r.end + ' (' + r.cause + ' ' + JSON.stringify(r.ended || []) + ') · окна ' + JSON.stringify(r.windows) + ' · старая травма с ' + r.chronic + ' · травм ' + r.injuries + ' · форма ' + r.fit + ' · до ' + r.age + (r.dead ? ' (умер)' : ''));
        await c.close();
      }
      const ended = res.filter(([, r]) => r.end != null);
      check(ended.length >= Math.ceil(res.length / 2), '14. сцена кончается у большинства до 60 лет', res.map(([k, r]) => k + ':' + r.end));
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
