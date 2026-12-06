// Проверки сборки 316 «Романтика: шансы и отказы» (romance316.js, числа и тексты — romance316-data.js).
// Без сервера:  node tools/verify316_romance.js      BASE=1 — без romance316*.js (видно, что проверки ловят старое поведение)
//   INF=off — без индекса цен 294; без INF — с индексом.
// 0. Подключение: romance316-data.js и romance316.js — после goals314.js, перед forks306.js; офлайн-список, кэш, text_audit,
//    без lookbehind; таблица стран — все 25; классы записей и пункта — в director277-data.js.
// 1. Черты: ключи love.* в trait2772, у каждого один знак — пар, где ключ идёт в разные стороны, нет (275.65).
// 2. Свидание со знакомым: «Встречи» → «Свидания» показывают «согласится — N%, взаимная симпатия — M%» и «симпатия M%»
//    на кнопках; planMeeting53 не тратит Math.random, у задачи t.rom316 {pr = показанному, roll = h2752}; отказ прийти —
//    по тому же броску; итог свидания — взаимность по броску (раньше — всегда), хвост к записи о встрече.
//    Честность: доля «симпатия» по броскам ≈ средний показанный шанс.
// 3. Знакомство из поиска (romanceDate18): шанс = spark316, бросок h2752, Math.random не тратится.
// 4. «Предложить встречаться»: три числа в сумме 100, честность распределения; ответы «да» / «не торопиться» (пауза,
//    причина, пункт «Ожидают ответа» в срок, «×», открывает окно) / «останемся друзьями» (роль «Друг», близость прежняя,
//    настроение −1…−3 один раз, свидания — серые с причиной, инициатива 'pair' молчит, развилка 306 с who и alt).
//    Без наказания за попытки: второй отказ от другого человека бьёт по настроению так же, как первый.
// 5. Брак: числа, «да» (через окно фамилии — брак), «давай не торопиться» (пауза, пункт, инициатива 'marry' молчит),
//    «нет» (настроение, напряжение +4 с причиной, развилка 306); класс записей — ответ.
// 6. Отрисовка и окна ничего не пишут в s, случайные числа не тратят.
// 7. Финал 309: отказ — развилка с судьбой человека; продолжение 274 снимает паузы прежнего героя; старая задача без
//    t.rom316 — прежнее поведение (взаимность «да»).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 400) }; } };
const strip = html => html.replace(/<script src="romance316(-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 316 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(strip(body.toString('utf8')));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'es') {
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await det.beforeBirth(pg, { seed: 316 });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 1;
    s.orientation = 'hetero';
    window.__btn = re => [...document.querySelectorAll('#modal .options button')].find(b => re.test((b.firstChild?.textContent || '').trim()));
    window.__click = re => { const b = window.__btn(re); if (!b || b.disabled) return false; b.click(); return true; };
    window.__modal = () => $('#modal').open ? $('#modal').innerText : '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = function () { n++; return R(); }; return () => { Math.random = R; return n; }; };
    // Человек для романтики: взрослый, того же города, взаимная ориентация.
    window.__mk = (role = 'Знакомый', extra = {}) => {
      const g = s.gender === 'f' ? 'm' : 'f';
      const p = person(role, s.age + 1, g); p.orientation = 'hetero'; p.city18 = residenceCity(); p.country = s.country; p.bond = 55;
      s.people.push(p); enrichPerson(p); p.alive = true;
      Object.assign(p, extra);
      if (extra.inner) p.inner = { ...p.inner, ...extra.inner };
      return p;
    };
    // Найти тик, на котором бросок даёт нужный ответ (ключи — как в romance316.js).
    window.__tickFor = (key, o, want, from) => {
      for (let k = 0; k < 600; k++) {
        const r = h2752('316|' + key(from + k));
        const a = r < o.yes ? 'yes' : r < o.yes + (1 - o.yes) * o.wait ? 'wait' : 'no';
        if (a === want) return from + k;
      }
      return null;
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без romance316*.js' : 'код: romance316*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));

  // ---------- 0. Подключение ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('romance316-data.js'), r = order.indexOf('romance316.js'), f = order.indexOf('forks306.js');
    check(BASE || d > order.indexOf('goals314.js') && d > order.indexOf('biz312.js') && d > order.indexOf('injury315.js') && d > order.indexOf('troupe317.js') && d > order.indexOf('finale309.js') && d > order.indexOf('director277-data.js') && r === d + 1 && r < f && order.slice(r + 1, f).every(x => /^(biz312|injury315|fixes27571|fixes27570|fixes27573|fixes2738|fixes2739|fixes27310|fixes2737|fixes27576|fixes27577|fixes27578|mortality2581|fixes2943|fixes27574)(-data)?\.js$/.test(x)), '0. romance316-data.js, romance316.js — после goals314.js, перед forks306.js', order.slice(Math.max(0, d - 2), f + 1));
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), assets = JSON.parse(raw);
    check(BASE || assets.includes('romance316.js') && assets.includes('romance316-data.js') && !/\n/.test(raw.trim()) && /life-offline-31[6-9]|life-offline-3[2-9]\d/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: файлы в списке (одна строка), кэш поднят');
    check(BASE || /'romance316-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit видит данные (LIVE_DATA)');
    check(BASE || ['romance316.js', 'romance316-data.js'].every(f => !/\(\?<[=!]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))), '0. без lookbehind');
    const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(BASE || /rom316:'ordinary'/.test(dd) && /Не торопиться\|Останемся друзьями\|Свадьба подождёт\|Ответ — нет/.test(dd), '0. класс пункта rom316 и записей — в director277-data.js');
  }

  const { pg, ctx, errors } = await page(browser);
  await born(pg, 'es');

  // ---------- 0б. Страны, 1. Черты ----------
  {
    const r = await ev(pg, () => {
      const cc = Object.keys(countries), T = typeof romance316Country === 'object' ? romance316Country : {};
      const miss = cc.filter(c => !T[c] || !(T[c].date > 0) || !Number.isFinite(T[c].pair) || !Number.isFinite(T[c].marry) || !(T[c].wed?.length === 2) || !/^[ВСН]$/.test(T[c].c));
      const K = traitKeys2772, F = traitFx2772, keys = Object.keys(K).filter(k => /^love\./.test(k));
      const list = [...opposedTraits43, ...opposedNew2772, ...(typeof opposedMore27565 !== 'undefined' ? opposedMore27565 : [])];
      const key = (a, b) => [a, b].sort().join('|'), inList = new Set(list.map(([a, b]) => key(a, b)));
      const ids = characterCatalog43.map(x => x.id), bad = [];
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) for (const k of keys) {
        const a = F[ids[i]]?.[k], b = F[ids[j]]?.[k];
        if (a != null && b != null && a * b < 0 && !inList.has(key(ids[i], ids[j]))) bad.push(ids[i] + '+' + ids[j] + ':' + k);
      }
      const signs = keys.map(k => new Set(ids.map(id => Math.sign(F[id]?.[k] || 0)).filter(Boolean)).size);
      return { n: cc.length, miss, keys, bad, signs };
    });
    check(r.n === 25 && Array.isArray(r.miss) && r.miss.length === 0, '0. таблица стран romance316Country — все 25 (date, pair, marry, wed, уверенность)', r.miss || r);
    check(r.keys?.length === 5 && r.bad?.length === 0 && r.signs?.every(n => n === 1), '1. черты: ключи love.* (5), у каждого один знак, спорных пар нет', r);
  }

  // ---------- 2. Свидание со знакомым ----------
  {
    const r = await ev(pg, () => {
      const out = {};
      const p = __mk('Знакомый');
      p.romance18 = { dates: 0, mutual: false, after: 0 };
      const sp = typeof spark316 === 'function' ? spark316(p, {}).p : null, acc = typeof accept316 === 'function' ? accept316(p) : null;
      out.sp = sp; out.acc = acc;
      meetingsMenu53(p.id); out.menu = __modal();
      __click(/^Свидания$/); out.list = __modal();
      out.hints = [...document.querySelectorAll('#modal .options button:not([disabled]) small')].map(x => x.textContent);
      closeModal();
      // Отказ прийти (бросок ≥ шанса) — без задачи и без Math.random.
      const T0 = s.clock.ticks;
      let kNo = null, kYes = null;
      for (let k = 0; k < 300 && (kNo == null || kYes == null); k++) { const r = h2752('316|acc|' + p.id + '|' + (T0 + k)); if (r >= acc && kNo == null) kNo = T0 + k; if (r < acc && kYes == null) kYes = T0 + k; }
      s.clock.ticks = kNo; p.meetingAfter53 = 0;
      const L0 = log, titles = []; log = function (title, ...rest) { titles.push(title); return L0.call(this, title, ...rest); };
      let stop = __rand(); const n0 = s.clock.tasks.length; let ok0; try { ok0 = planMeeting53(p.id, 'dateWalk'); } finally { log = L0; } out.randNo = stop();
      out.refused = { ok: ok0, tasks: s.clock.tasks.length - n0, log: titles[0] };
      s.clock.ticks = kYes; p.meetingAfter53 = 0;
      stop = __rand(); const ok1 = planMeeting53(p.id, 'dateWalk'); out.randYes = stop();
      const t = s.clock.tasks.at(-1);
      out.task = { ok: ok1, kind: t.kind, rom: t.rom316, roll: h2752('316|spark|' + p.id + '|' + kYes + '|0'), sp: spark316(p, {}).p };
      // Итог: задача завершена — взаимность по броску.
      t.progress = t.duration; const head = s.log[0];
      finishTask(t);
      out.after = { mutual: p.romance18?.mutual, dates: p.romance18?.dates, state: t.state };
      const i = s.log.indexOf(head), added = s.log.slice(0, i < 0 ? 0 : i);
      out.entry = added.find(e => e.title === 'Свидание на прогулке')?.text || '';
      s.clock.ticks = T0;
      // Честность: доля «симпатия» по броскам ≈ средний показанный шанс (разные люди и месяцы).
      let n = 0, sum = 0, hit = 0;
      for (let j = 0; j < 40; j++) {
        const q = __mk('Знакомый', { ready18: 30 + (j * 7) % 60, bond: 30 + j % 40 });
        for (let k = 0; k < 15; k++) { const o = spark316(q, {}).p, r = h2752('316|spark|' + q.id + '|' + (T0 + k * 3) + '|0'); n++; sum += o; if (r < o) hit++; }
        q.alive = false;
      }
      out.honest = { n, mean: sum / n, hit: hit / n };
      return out;
    });
    check(r.sp > 0 && r.sp < 1 && r.acc > 0 && r.acc <= 1, '2. шанс симпатии и согласия — числа 0…1', [r.sp, r.acc]);
    const line = r.sp != null ? 'согласится — ' + Math.round(r.acc * 100) + '%, взаимная симпатия — ' + Math.round(r.sp * 100) + '%' : '§';
    check(String(r.menu).includes(line), '2. «Встречи · Имя»: у «Свидания» — оба числа', r.menu);
    check(String(r.list).includes('Свидание: ' + line), '2. «Свидания»: строка с числами в тексте окна', r.list);
    check(r.hints?.length >= 2 && r.hints.every(h => h.includes('симпатия ' + Math.round(r.sp * 100) + '%')), '2. на кнопках свиданий — «симпатия N%» (и у концерта, кино, выставки)', r.hints);
    check(r.refused?.ok === false && r.refused.tasks === 0 && r.refused.log === 'В этот раз не получилось' && r.randNo === 0, '2. отказ прийти — по броску h2752 (≥ показанного шанса), без задачи и без Math.random', r.refused);
    check(r.task?.ok === true && r.randYes === 0 && r.task.rom && Math.abs(r.task.rom.pr - r.task.sp) < 1e-4 && Math.abs(r.task.rom.roll - r.task.roll) < 1e-4 && r.task.rom.ok === (r.task.rom.roll < r.task.rom.pr), '2. задача свидания: t.rom316 — показанный шанс и бросок h2752, Math.random не тратится', r.task);
    check(r.after?.state === 'completed' && r.after.mutual === r.task?.rom?.ok, '2. итог свидания: взаимность = бросок < шанса (раньше — всегда «да»)', [r.after, r.task?.rom]);
    check(/Искры|искры|Симпатия взаимна|увидеться снова/.test(r.entry || ''), '2. к записи о встрече дописан итог: искра или нет', r.entry);
    check(r.honest && Math.abs(r.honest.hit - r.honest.mean) < .05, '2. честность: доля симпатии по броскам ≈ средний шанс (' + (r.honest ? Math.round(r.honest.hit * 100) + '% против ' + Math.round(r.honest.mean * 100) + '%, n=' + r.honest.n : '') + ')', r.honest);
  }

  // ---------- 3. Знакомство из поиска ----------
  {
    const r = await ev(pg, () => {
      // Неделя свободна (иначе окно «Неделя не сходится» откладывает задачу).
      s.clock.tasks = s.clock.tasks.filter(t => !['meeting53', 'romanceDate18'].includes(t.kind));
      const rs = romanceState18(); rs.search = true; rs.lastRefresh = -100; refreshRomance18();
      const p = rs.pool.find(c => romanceEligible18(c));
      if (!p) return { none: rs.pool.length };
      const stop = __rand(); const n0 = s.clock.tasks.length, toasts = [], T = toast; toast = m => toasts.push(m);
      try { startDate18(p.id, 'dateWalk'); } finally { toast = T; }
      const n = stop(), t = s.clock.tasks.slice(n0).find(x => x.kind === 'romanceDate18');
      if (!t) return { toasts, n, tasks: s.clock.tasks.slice(n0).map(x => x.kind), after: p.romance18, ticks: s.clock.ticks, exp: p.expires18 };
      romanceSearch18(); const list = __modal(); closeModal();
      return { n, t: t && { pr: t.probability, roll: t.roll, out: t.outcomeRoll }, sp: date18Chance316(p), h: h2752('316|spark|' + p.id + '|' + s.clock.ticks), list };
    });
    check(r.t && Math.abs(r.t.pr - r.sp) < 1e-4 && Math.abs(r.t.roll - r.h) < 1e-4 && r.n === 0, '3. знакомство из поиска: шанс — прежний (формула startDate18), бросок h2752, Math.random не тратится', r);
  }

  // ---------- 4. «Предложить встречаться» ----------
  {
    const r = await ev(pg, () => {
      const out = {};
      const mk = () => { const p = __mk('Знакомый', { inner: { affection: 55, trust: 55, strain: 10 } }); p.romance18 = { dates: 2, mutual: true, after: 0 }; return p; };
      const p = mk(), o = pairOdds316(p);
      relationshipMenu63(p.id); out.menu = __modal(); closeModal();
      proposeRelationship18(p.id); out.ask = __modal(); out.hint = __btn(/^Предложить встречаться$/)?.querySelector('small')?.textContent || ''; closeModal();
      const nums = (out.hint.match(/(\d+)%/g) || []).map(x => parseInt(x)); out.nums = nums;
      out.yes = Math.round(o.yes * 100);
      // честность распределения
      let n = 0; const c = { yes: 0, wait: 0, no: 0 }, e = { yes: 0, wait: 0, no: 0 };
      for (let j = 0; j < 30; j++) {
        const q = mk(); q.inner.affection = 35 + j; const oo = pairOdds316(q);
        for (let k = 0; k < 20; k++) { const r = h2752('316|pair|' + q.id + '|' + (k * 5) + '|0'); n++; e.yes += oo.yes; e.wait += (1 - oo.yes) * oo.wait; e.no += (1 - oo.yes) * (1 - oo.wait); c[r < oo.yes ? 'yes' : r < oo.yes + (1 - oo.yes) * oo.wait ? 'wait' : 'no']++; }
        q.alive = false;
      }
      out.dist = Object.fromEntries(Object.keys(c).map(k => [k, [Math.round(100 * c[k] / n), Math.round(100 * e[k] / n)]]));
      p.alive = false;
      // «не торопиться»
      const T0 = s.clock.ticks, w = mk(), ow = pairOdds316(w);
      s.clock.ticks = __tickFor(t => 'pair|' + w.id + '|' + t + '|0', ow, 'wait', T0);
      const m0 = s.mood; proposeRelationship18(w.id); __click(/^Предложить встречаться$/);
      out.wait = { reply: __modal(), mood: s.mood - m0, st: w.rom316?.pair, why: relationshipReasons63(w), log: s.log[0]?.title, cls: recordClass277(s.log[0]?.title, 'Отношения', false), partner: !!currentPartner(), dates: relationshipReasons63(w).length };
      closeModal();
      const until = w.rom316?.pair?.until;
      s.clock.ticks = until - 1; out.wait.before = decisionItems24().filter(i => i.ref.kind === 'rom316').length;
      s.clock.ticks = until; const it = decisionItems24().find(i => i.ref.kind === 'rom316'); out.wait.item = it && [it.title, it.note];
      out.wait.dismiss = typeof dismissKind59 === 'function' && it ? dismissKind59(it.ref) : null;
      if (it) { openDecision24('rom316', it.ref.id); out.wait.opens = __modal().split('\n').find(x => /Предложить встречаться ·/.test(x)) || ''; closeModal(); }
      if (it) { quickDismiss59('rom316', it.ref.id); out.wait.snoozed = decisionItems24().filter(i => i.ref.kind === 'rom316').length; }
      s.clock.ticks = until + 3; out.wait.gone = decisionItems24().filter(i => i.ref.kind === 'rom316').length;
      out.wait.again = relationshipReasons63(w).length;
      w.alive = false;
      // «останемся друзьями» — два разных человека с одной привязанностью: удар по настроению одинаковый
      const fr = [];
      for (let j = 0; j < 2; j++) {
        const f = mk(), of = pairOdds316(f), bond0 = f.bond;
        s.clock.ticks = __tickFor(t => 'pair|' + f.id + '|' + t + '|0', of, 'no', T0 + 40 * (j + 1));
        s.mood = 60; proposeRelationship18(f.id); __click(/^Предложить встречаться$/); const reply = __modal(); closeModal();
        fr.push({ reply, mood: s.mood - 60, role: f.role, bond: f.bond - bond0, st: f.rom316?.pair, elig: romanceEligible18(f), mw: meetingWhy53(f, 'dateWalk'), ini: initiativeWhy68(f, 'pair'), log: s.log[0]?.title,
          fork: (s.forks306?.list || []).find(x => x.kind === 'ask316' && x.who?.[0] === f.id) });
        f.alive = false;
      }
      out.fr = fr;
      // «да»
      const y = mk(), oy = pairOdds316(y);
      s.clock.ticks = __tickFor(t => 'pair|' + y.id + '|' + t + '|0', oy, 'yes', T0 + 200);
      proposeRelationship18(y.id); __click(/^Предложить встречаться$/); closeModal();
      out.yesRes = { partner: currentPartner()?.id === y.id, log: s.log[0]?.title };
      if (currentPartner()) { currentPartner().role = 'Бывший партнер'; }
      s.clock.ticks = T0;
      return out;
    });
    check(Array.isArray(r.nums) && r.nums.length === 3 && r.nums.reduce((a, b) => a + b, 0) === 100 && r.nums[0] === r.yes, '4. «Обсудить отношения»: «да / не торопиться / останемся друзьями» — три числа, в сумме 100', r.hint);
    check(/«Да» — \d+%/.test(r.menu || ''), '4. «Предложить встречаться · Имя»: числа на кнопке и в карточке', r.menu);
    check(/Помогает: |Мешает: /.test(r.ask || ''), '4. в окне — «Помогает» / «Мешает»', r.ask);
    check(r.dist && Object.values(r.dist).every(([a, b]) => Math.abs(a - b) <= 5), '4. честность: доли ответов по броскам ≈ показанным', r.dist);
    const W = r.wait || {};
    check(W.st?.ans === 'wait' && W.mood === 0 && /^Не торопиться · /.test(W.log || '') && W.cls === 'answer' && !W.partner && /«/.test(W.reply || ''), '4. «не торопиться»: пауза, запись «Не торопиться · Имя» (ответ), окно с репликой, без настроения', W);
    check((W.why || []).some(x => /просит не торопиться — вернуться к разговору можно с /.test(x)), '4. «не торопиться»: кнопка серая с причиной и датой', W.why);
    check(W.before === 0 && Array.isArray(W.item) && /: вернуться к разговору$/.test(W.item[0]) && W.dismiss === 'snooze' && /Предложить встречаться ·/.test(W.opens || '') && W.snoozed === 0 && W.gone === 0 && W.again === 0, '4. пункт «Ожидают ответа» — в срок, открывает окно, «×» прячет, через 3 месяца уходит; после срока можно снова', W);
    const F = r.fr || [];
    check(F.length === 2 && F.every(f => f.st?.ans === 'friends' && f.role === 'Друг' && f.bond === 0 && f.elig === false && /^Останемся друзьями · /.test(f.log || '') && /«/.test(f.reply)), '4. «останемся друзьями»: роль «Друг», близость прежняя, свидания закрыты, запись и окно', F.map(f => ({ ...f, fork: !!f.fork })));
    check(F.length === 2 && F.every(f => f.mood <= -1 && f.mood >= -3) && F[0].mood === F[1].mood, '4. след отказа — настроение −1…−3 один раз, без накопления за попытки', F.map(f => f.mood));
    check(F.length === 2 && F.every(f => f.mw.some(x => /остаться друзьями/.test(x)) && f.ini), '4. после «друзей»: свидания серые с причиной, инициатива «встречаться» молчит', F.map(f => [f.mw, f.ini]));
    check(F.length === 2 && F.every(f => f.fork && f.fork.pick?.ans === 'friends' && f.fork.alt?.[0]?.ans === 'yes' && f.fork.alt[0].pr > 0 && f.fork.who?.length === 1), '4. журнал 306: отказ — развилка ask316 (who, alt с шансом «да»)', F.map(f => f.fork));
    check(r.yesRes?.partner === true && r.yesRes.log === 'Вы решили быть вместе', '4. «да» — пара, как раньше', r.yesRes);
  }

  // ---------- 5. Брак ----------
  {
    const r = await ev(pg, () => {
      const out = {}, T0 = s.clock.ticks;
      const mkP = () => { for (const x of s.people) if (x.role === 'Партнер') x.role = 'Бывший партнер'; const p = __mk('Партнер', { partnerSince: s.year - 3, cohabit: true, inner: { trust: 70, strain: 10, affection: 70 } }); return p; };
      for (const want of ['wait', 'no', 'yes']) {
        const P = mkP(), o = marryOdds316(P);
        marriageDialog(P.id); const win = __modal(), hint = __btn(/^Сделать предложение$/)?.querySelector('small')?.textContent || ''; closeModal();
        s.clock.ticks = __tickFor(t => 'marry|' + P.id + '|' + t + '|0', o, want, T0 + 300);
        const m0 = s.mood, s0 = P.inner.strain, mood = s.mood;
        marriageDialog(P.id); __click(/^Сделать предложение$/);
        const reply = __modal();
        if (want === 'yes') __click(/^(Оставить свою|Взять фамилию)/);
        closeModal();
        const x = { win, hint, reply, mood: s.mood - m0, strain: P.inner.strain - s0, married: !!P.married, st: P.rom316?.marry, log: s.log[0]?.title, cls: recordClass277(s.log[0]?.title, 'Отношения', false),
          ini: initiativeWhy68(P, 'marry'), why: P.why27547, fork: (s.forks306?.list || []).find(f => f.kind === 'ask316' && f.who?.[0] === P.id), yes: Math.round(o.yes * 100) };
        if (want !== 'yes' && P.rom316?.marry) {
          marriageDialog(P.id); x.grey = __btn(/^Сделать предложение$/)?.disabled; x.greyWhy = __btn(/^Сделать предложение$/)?.querySelector('small')?.textContent; closeModal();
          s.clock.ticks = P.rom316.marry.until; x.item = decisionItems24().filter(i => i.ref.kind === 'rom316').map(i => i.title);
        }
        out[want] = x; s.clock.ticks = T0;
        if (P.married) { P.married = false; }
      }
      return out;
    });
    for (const k of ['wait', 'no', 'yes']) {
      const x = r[k] || {};
      const nums = (String(x.hint).match(/(\d+)%/g) || []).map(v => parseInt(v));
      check(nums.length === 3 && nums.reduce((a, b) => a + b, 0) === 100 && nums[0] === x.yes && /«Да» — \d+%[\s·]*«давай не торопиться» — \d+%[\s·]*«нет» — \d+%/.test(x.hint), '5. ' + k + ': «Сделать предложение» — три числа (в сумме 100)', x.hint);
    }
    const W = r.wait || {}, N = r.no || {}, Y = r.yes || {};
    check(W.st?.ans === 'wait' && /^Свадьба подождёт · /.test(W.log || '') && W.cls === 'answer' && W.mood === -1 && W.strain === 0 && W.ini && W.grey === true && /не торопиться со свадьбой/.test(W.greyWhy || '') && W.item?.length === 1 && /снова о свадьбе/.test(W.item[0]), '5. «давай не торопиться»: пауза, запись, −1 настроения, серая кнопка с причиной, инициатива брака молчит, пункт в срок', W);
    check(N.st?.ans === 'no' && /^Ответ — нет · /.test(N.log || '') && N.cls === 'answer' && N.mood <= -2 && N.mood >= -3 && N.strain === 4 && Array.isArray(N.why) && N.why.some(w => w[2] === 4) && N.grey === true && (N.item || []).length === 0, '5. «нет»: настроение −2…−3, напряжение +4 с причиной (275.47), пауза без пункта', N);
    check(N.fork && N.fork.pick?.ask === 'marry' && N.fork.pick.ans === 'no' && N.fork.alt?.[0]?.ans === 'yes', '5. журнал 306: «нет» на предложение — развилка ask316', N.fork);
    check(Y.married === true && !Y.st && /Фамилия после свадьбы|Теперь в браке/.test(Y.reply + Y.log), '5. «да» — прежний путь (фамилия, «Теперь в браке»)', Y);
  }

  // ---------- 5б. По проверке 316 ----------
  {
    const r = await ev(pg, () => {
      const out = {};
      // 1. хвост искры — по исходу 277m
      const tails = [];
      for (let j = 0; j < 8; j++) {
        const p = __mk('Знакомый', { inner: { affection: 40, trust: 30, strain: 60 } }); p.romance18 = { dates: 0, mutual: false, after: 0 }; p.bond = 20;
        s.clock.fatigue = 95; s.mood = 20;
        const k = ['dateWalk', 'restaurant'][j % 2], cfg = meetingKinds53[k];
        const T = task16('meeting53', cfg.name + ' · ' + p.name, 1, { person53: p.id, meeting53: k, home53: s.country, city53: residenceCity(), partner53: false, startCostRatio: 0 }, cfg.hours);
        if (!T?.rom316) continue;
        T.rom316.ok = j % 2 === 0; T.progress = T.duration; const head = s.log[0];
        finishTask(T);
        const i = s.log.indexOf(head), e = s.log.slice(0, i < 0 ? 0 : i).find(x => x.title === cfg.name);
        tails.push({ tier: window.__meet277mLast?.tier, ok: T.rom316.ok, text: e?.text || '' });
        p.alive = false;
      }
      out.tails = tails;
      s.mood = 60; s.clock.fatigue = 20;
      // 2. встречная инициатива 'pair' и 'marry'
      for (const x of s.people) { if (x.role === 'Партнер') x.role = 'Бывший партнер'; x.married = false; }
      const f = __mk('Знакомый', { inner: { affection: 55, trust: 55, strain: 10 } }); f.romance18 = { dates: 2, mutual: true, after: 0 };
      initiatives68().offers.forEach(o => { if (o.status === 'offered') o.status = 'declined'; });
      const q = { id: 'ini316a', person: f.id, kind: 'pair', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 };
      initiatives68().offers.push(q);
      const o1 = pairOdds316(f);
      proposeRelationship18(f.id); out.iniHint = __btn(/^Предложить встречаться$/)?.querySelector('small')?.textContent || ''; out.iniText = __modal();
      __click(/^Предложить встречаться$/); if ($('#modal').open) closeModal();
      out.pairIni = { yes: o1.yes, partner: currentPartner()?.id === f.id, st: q.status };
      const P = currentPartner(); if (P) { P.inner = { ...P.inner, trust: 30, strain: 60 }; P.partnerSince = s.year; }
      const q2 = { id: 'ini316b', person: P?.id, kind: 'marry', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 };
      initiatives68().offers.push(q2);
      marriageDialog(P.id); __click(/^Сделать предложение$/); __click(/^(Оставить свою|Взять фамилию)/); if ($('#modal').open) closeModal();
      out.marryIni = { married: !!P.married, st: q2.status };
      P.married = false; P.role = 'Бывший партнер'; P.cohabit = false;
      // 3. «позвали сами» — по типу очереди, при переименованном заголовке
      const g = __mk('Друг', { inner: { affection: 50, trust: 50, strain: 0 } }); g.romance18 = { dates: 0, mutual: false, after: 0 };
      s.pending = []; queueOnce({ type: 'romance', id: g.id }); resolvePending();
      out.invTitle = document.querySelector('#modal h2')?.textContent || '';
      __click(/^Запланировать встречу$/); if ($('#modal').open) __click(/^Решить на месте/); if ($('#modal').open) closeModal();
      const tg = s.clock.tasks.find(x => x.kind === 'meeting53' && x.person53 === g.id);
      out.inv = { rom: tg?.rom316, sp: spark316(g, { invited: true }).p };
      g.alive = false;
      // 4. «останемся друзьями» — p.rejected на время паузы, потом снимается
      const h = __mk('Знакомый', { inner: { affection: 55, trust: 55, strain: 10 } }); h.romance18 = { dates: 2, mutual: true, after: 0 };
      const oh = pairOdds316(h), T0 = s.clock.ticks;
      s.clock.ticks = __tickFor(x => 'pair|' + h.id + '|' + x + '|0', oh, 'no', T0 + 500);
      proposeRelationship18(h.id); __click(/^Предложить встречаться$/); if ($('#modal').open) closeModal();
      out.rej = { during: h.rejected === true, why: relationshipReasons63(h) };
      s.clock.ticks = h.rom316.pair.until; const am = R316.advanceMonth; R316.advanceMonth = () => null;
      try { advanceMonth(); } finally { R316.advanceMonth = am; }
      out.rej.after = h.rejected; s.clock.ticks = T0; h.alive = false;
      // 6. «Уже знакомы»: числа у «Встретиться», серая «Обсудить отношения» в паузе
      const w = __mk('Знакомый', { inner: { affection: 55, trust: 55, strain: 10 } }); w.romance18 = { dates: 2, mutual: true, after: 0 };
      w.rom316 = { pair: { ans: 'wait', t: s.clock.ticks, until: s.clock.ticks + 4, n: 1, w: 1 } };
      const rs = romanceState18(); rs.format = 'relationship'; rs.search = true;
      romanceSearch18(); __click(/^Продолжить с человеком из контактов/);
      const bm = __btn(new RegExp('^Встретиться · ' + w.name)), bo = __btn(new RegExp('^Обсудить отношения · ' + w.name));
      out.contacts = { meet: bm?.querySelector('small')?.textContent || '', obs: bo ? [bo.disabled, bo.querySelector('small')?.textContent || ''] : null };
      if ($('#modal').open) closeModal(); w.alive = false;
      // 8. тайная связь — не свидание 316
      out.side = typeof sideRelationship63 === 'function';
      // 9. подсказки: без «характер:» и без повтора
      const texts = [];
      for (let j = 0; j < 30; j++) { const x = __mk('Знакомый'); x.inner = { affection: 20 + j * 2, trust: 30 + j, strain: j * 3 }; texts.push(factors316(x, pairOdds316(x).f)); x.alive = false; }
      out.fx = texts;
      return out;
    });
    const T = r.tails || [];
    check(T.length >= 6 && T.every(x => !(['bad', 'meh'].includes(x.tier) && /Было приятно|Симпатия взаимна —/.test(x.text))) && T.some(x => ['bad', 'meh'].includes(x.tier)), '5б.1 хвост искры — по исходу встречи: после плохого вечера без «было приятно» / «симпатия взаимна»', T.map(x => [x.tier, x.ok, x.text.slice(-70)]));
    check(r.pairIni?.yes === 1 && r.pairIni.partner && r.pairIni.st === 'accepted' && /«Да» — 100%/.test(r.iniHint) && /сам[а]? предлагает/.test(r.iniText || ''), '5б.2 встречная инициатива «встречаться»: ваше предложение — «да» (100%), инициатива закрыта как принятая', [r.pairIni, r.iniHint]);
    check(r.marryIni?.married === true && r.marryIni.st === 'accepted', '5б.2 встречная инициатива брака: «да», инициатива принята', r.marryIni);
    check(!/приглашает на свидание$/.test(r.invTitle) && r.inv?.rom?.inv === 1 && Math.abs(r.inv.rom.pr - r.inv.sp) < 1e-4, '5б.3 «позвали сами» — и при переименованном заголовке («' + r.invTitle + '»)', r.inv);
    check(r.rej?.during === true && r.rej.after === false && !(r.rej.why || []).some(x => /выбрал остаться знакомыми/.test(x)), '5б.4 «останемся друзьями» — p.rejected на паузу (источники «первого шага» его не берут), после — снят', r.rej);
    check(/согласится — \d+%, взаимная симпатия — \d+%/.test(r.contacts?.meet || '') && r.contacts?.obs?.[0] === true && /просит не торопиться/.test(r.contacts.obs[1]), '5б.6 «Уже знакомы»: числа у «Встретиться», «Обсудить отношения» в паузе — серая с причиной', r.contacts);
    check((r.fx || []).length && r.fx.every(x => !/характер:/.test(x) && !/(\b[^,.:]+\b), \1[,.]/.test(x)), '5б.9 «Помогает / Мешает» — без «характер: …» и повторов', (r.fx || []).filter(x => /характер:/.test(x)).slice(0, 3));
  }

  // ---------- 6. Отрисовка и окна ничего не пишут ----------
  {
    const r = await ev(pg, () => {
      const p = __mk('Знакомый'); p.romance18 = { dates: 2, mutual: true, after: 0 };
      const P = __mk('Друг');
      const all = () => { render(); meetingsMenu53(p.id); closeModal(); meetingList255(p.id, true); closeModal(); relationshipMenu63(p.id); closeModal();
        proposeRelationship18(p.id); closeModal(); personDetail(p.id); closeModal(); decisionItems24(); spark316(P, {}); pairOdds316(P); };
      all(); // прогрев: прежний код (relationshipProgress63, карточка) заводит свои поля при первом показе
      const a = SNAP(), stop = __rand();
      all();
      const n = stop(), b = SNAP();
      P.character43 = undefined; spark316(P, {}); pairOdds316(P); marryOdds316(P);
      return { same: a === b, n, ch: P.character43 === undefined };
    });
    check(r.same === true && r.n === 0 && r.ch === true, '6. отрисовка и окна (встречи, свидания, предложение, карточка, пункты) не пишут в s и не тратят случайные числа', r);
  }

  // ---------- 7. Финал 309, продолжение 274, старые задачи ----------
  {
    const r = await ev(pg, () => {
      const out = {};
      const f = (s.forks306?.list || []).find(x => x.kind === 'ask316' && x.pick?.ask === 'pair');
      if (f && typeof life309 === 'function') {
        const H = JSON.parse(SNAP()); H.dead = true; H.age = Math.max(H.age, 40);
        try { const L = life309(H, H); const v = forkView309(L, f); out.view = v && { pick: v.pick, what: v.what }; } catch (e) { out.err = String(e.message); }
      }
      // продолжение: паузы прежнего героя снимаются
      const keep = R316.transformLife274; R316.transformLife274 = () => null;
      const F = { people: [{ id: 'a', rom316: { pair: { ans: 'friends', until: 999 } } }] };
      try { transformLife274(F, {}); } finally { R316.transformLife274 = keep; }
      out.cont = !F.people[0].rom316;
      // старая задача без t.rom316: прежнее поведение — взаимность «да»
      const q = __mk('Знакомый'); q.romance18 = { dates: 0, mutual: false, after: 0 };
      const t = task16('meeting53', 'Свидание на прогулке · ' + q.name, 1, { person53: q.id, meeting53: 'dateWalk', home53: s.country, city53: residenceCity(), partner53: false, startCostRatio: 0 }, 2);
      delete t.rom316; t.progress = t.duration; finishTask(t);
      out.old = { mutual: q.romance18.mutual, state: t.state };
      return out;
    });
    check(r.view && /ответил[а]?: «Давай останемся друзьями»/.test(r.view.pick || '') && r.view.what, '7. финал 309: отказ — развилка «Предложили встречаться, а Имя ответил(а)…» с судьбой человека', r);
    check(r.cont === true, '7. продолжение 274: паузы и ответы прежнему герою снимаются');
    check(r.old?.mutual === true && r.old.state === 'completed', '7. задача без t.rom316 (сохранение до 316) — прежнее поведение', r.old);
  }

  check(errors.length === 0, 'ошибок страницы нет', errors.slice(0, 5));
  await ctx.close();
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
