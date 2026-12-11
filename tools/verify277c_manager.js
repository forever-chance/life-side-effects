// Проверки сборки 277c «Управляющий» (manager277c.js, таблицы director277-data.js). Игра раздаётся с диска, сервер не нужен:
//   node tools/verify277c_manager.js        BASE=1 — без manager277c.js (видно, что проверки ловят старое поведение)
// Что проверяется:
// • таблица видов: управляющий решает только обычные виды событий 254 (managerKinds277c), не тяжёлые и с бесплатным
//   вариантом; заказы со счётом, сотрудники, цены, оборудование, аренда, конкурент, проверки, продажа — вам;
// • с управляющим обычное событие дела: нет окна, пункта «Ожидают ответа», записи «Истории», время не останавливается,
//   решение — по правилу (бесплатный вариант; «как вы решали раньше»), итог в срок — тоже без записи; виден в «Делах
//   предприятия» и в карточке дела («Управляющий решил: …»);
// • деньги: решение управляющего и то же решение вручную (подтверждение окна) при одинаковых случайных числах дают
//   за 8 месяцев одинаковые счёт дела, историю, журнал операций и модификаторы спроса;
// • без управляющего («сам») — как было: окно, пункт, запись, время стоит;
// • вам по-прежнему: заказ со счётом, конкурент, уход сотрудника, улучшение процесса (254), конкурент / продажа помещения /
//   уход сотрудника (266), повышение аренды, «Дело может закрыться» (272);
// • отчёт кинотеатра при управляющем не приходит, при «сам» — приходит;
// • 12 месяцев игры (advanceMonth) с частыми событиями: решения управляющего без окон, пунктов и записей;
// • сохранение с делом и управляющим открывается после обновления страницы, месяцы идут без ошибок и NaN.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
// BASE=1: функций 277c нет — раздел падает целиком, его проверки считаются проваленными.
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n')[0].slice(0, 300) + ')'); return { error: String(e.message || e).slice(0, 300) }; } };

async function page(browser, ctx = null) {
  ctx ??= await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { let a = 2773; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="manager277c\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false;
    pulse = function () {}; // месяцы — только по проверке
    window.T = {
      open: (type, spec, name, n = 0, mode = 'self') => {
        s.cash = Math.max(s.cash, 1e9);
        if (!startEnterprise152(type, name, spec, ownedEnterprises168().length > 0)) return null;
        const b = s.enterprise152; b.mode263 = mode; b.staff155 = []; b.cash = 1e6;
        businessState254(b);
        for (let k = 0; k < n; k++) T.hire(b);
        s.pending = s.pending.filter(q => !['bzHire272', 'businessMode263'].includes(q.type));
        return b;
      },
      hire: b => {
        const p = { id: 'v277c-' + b.id + '-' + b.staff155.length, name: 'Анна Ли ' + (b.staff155.length + 1), role: 'Знакомый', alive: true, age: 30, gender: 'f',
          country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], inner: { trust: 50, affection: 50, strain: 0, desire: 0 } };
        s.people.push(p); b.staff155.push(p.id); return p;
      },
      // Месяц дела: ядро 263 (и обёртки) + события 254 (их месяц — внутри autonomousMonth).
      month: (list, n = 1) => { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; for (const b of list) enterpriseLocationMonth168(b); businessMonth254(); } },
      // Открытые дела 254 — истекли, паузы событий сняты: следующее событие можно вызвать сразу.
      fresh: () => { for (const b of ownedEnterprises168()) { const st = businessState254(b); for (const c of st.cases) if (['offered', 'proposal', 'saleProposal', 'scheduled'].includes(c.status)) { c.status = 'expired'; c.entity.status = 'expired'; } st.cooldowns = {}; } },
      // Новых событий 254 нет (пауза у всех): месяцы двигают только уже начатые.
      hush: b => { const st = businessState254(b); for (const e of businessEvents254) st.cooldowns[e.id] = s.clock.ticks + 24; /* 330: и события вида */ for (const e of (typeof biz330Events !== 'undefined' ? biz330Events : [])) st.cooldowns[e.id] = s.clock.ticks + 24; },
      item: q => decisionItems24().some(i => i.ref?.kind === 'business254' && i.ref.id === q?.id),
      buttons: () => [...document.querySelectorAll('#modal .options button')].map(b => ({ label: b.childNodes[0]?.textContent?.trim() || b.textContent.trim(), hint: b.querySelector('small')?.textContent || '' })),
      seed: n => { let x = n >>> 0 || 1; Math.random = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; },
      clean: () => { if ($('#modal').open) closeModal(); s.pending = []; },
    };
  });
}
async function born(pg, country = 'nl') {
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await helpers(pg);
  await pg.evaluate(() => { s.age = 35; s.cash = 1e9; s.skill = 60; s.illness = null; });
}

(async () => {
  console.log(BASE ? 'BASE: без manager277c.js' : 'код: manager277c.js' + (INDEX.includes('manager277c.js') ? ' (из index.html)' : ' (нет в index.html!)'));

  // ---------- 0. Подключение ----------
  {
    const src = n => INDEX.indexOf('src="' + n);
    const order = ['director277-data.js', 'manager277c.js', 'director277.js', 'gate277b.js', 'bootstrap61.js'].map(src);
    check(!BASE && order.every(i => i > 0) && order.every((x, i) => !i || order[i - 1] < x), 'manager277c.js — после director277-data.js, перед director277.js (режиссёр оборачивает manager277c)', order);
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8');
    check(!BASE && assets.includes('"manager277c.js"') && !/\s/.test(assets.trim()), 'manager277c.js — в offline-assets.json (одна строка без пробелов)');
    check(/'life-offline-(277c|275\.(3\d|[4-9]\d)|27[7-9][.\da-z]*|28\d[.\da-z]*|29\d[.\da-z]*|3\d\d[.\da-z]*)'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), "офлайн: кэш не старше 277c"); /* 275.30: при слиянии кэш поднимается */
    const code = fs.existsSync(path.join(ROOT, 'manager277c.js')) ? fs.readFileSync(path.join(ROOT, 'manager277c.js'), 'utf8') : '';
    check(!BASE && code && !/\(\?<[=!]/.test(code), 'manager277c.js без lookbehind');
  }

  const browser = await chromium.launch();
  const { pg, ctx, errors } = await page(browser);
  await born(pg, 'nl');

  // ---------- 1. Таблица видов ----------
  {
    const r = await ev(pg, () => {
      const b = T.open('trade253', 'BZ002', 'Лавка', 1, 'manager');
      const out = { handled: [], player: [], noFree: [], ord: 0, option: 0, backing: 0, skip: [], byKind: {} };
      for (const e of businessEvents254) {
        const h = managerHandles277c(b, e), ord = managerKinds277c.has(e.kind) && !freqTable277.business254.heavy(e);
        if (h && !ord) out.player.push(e.id + ' ' + e.kind);
        if (h) out.handled.push(e.kind);
        if (ord) out.ord++;
        if (ord && !h) out.noFree.push(e.id + ' ' + e.kind + ' ' + e.choices.map(c => c.label).join('/'));
        if (!ord) continue;
        // По шаблону (без счёта дела): нейтральный вариант есть / только «Вернуть» (нужна оплаченная партия) / пропуск.
        const probe = { event: e.id, unit: 1000, salesBacking: 0, costBacking: 0 }, ops = e.choices.map((c, i) => businessPlan254(b, probe, i));
        const k = ops.some(p => managerNeutral277c(p) && p.op !== 'return') ? 'option' : ops.some(p => managerNeutral277c(p)) ? 'backing' : 'skip';
        if (k === 'skip') out.skip.push(e.id + ' ' + e.kind); else out[k]++;
        (out.byKind[e.kind] ??= { option: 0, backing: 0, skip: 0 })[k]++;
      }
      out.kinds = [...new Set(out.handled)].sort();
      b.mode263 = 'self'; out.self = businessEvents254.filter(e => managerHandles277c(b, e)).length;
      b.mode263 = 'partial'; out.partial = businessEvents254.filter(e => managerHandles277c(b, e)).length;
      out.src = [managerSource277c(b, businessIndex254.E0103), (b.mode263 = 'manager', managerSource277c(b, businessIndex254.E0103)), managerSource277c(b, businessIndex254.E0398)];
      closeEnterprise152(b.id); T.clean();
      return out;
    });
    check(!r.error && !r.player.length, 'управляющий не берёт виды, которые ваши (заказы со счётом, сотрудники, цены, оборудование, аренда, тяжёлое, продажа)', r.player || r);
    check(!r.error && r.handled?.length === r.ord && r.ord >= 200 && !r.noFree.length, 'все обычные события — управляющему: ' + (r.handled?.length ?? '—') + ' (вариантом ' + r.option + ', «Вернуть» при оплаченной партии ' + r.backing + ', пропуском ' + (r.skip?.length ?? '—') + ')', r);
    if (process.env.TABLE) console.log(JSON.stringify(r.byKind));
    check(!r.error && r.self === 0 && r.partial === 0, 'владелец «сам» и «частично» — управляющего нет, всё как было', r);
    check(!r.error && JSON.stringify(r.src) === JSON.stringify(['business254', 'manager277c', 'business254']), 'частота: обычное при управляющем — свой источник manager277c, остальное — business254', r.src);
  }

  // ---------- 2–3. С управляющим и без: окно, пункт, запись, время ----------
  {
    const r = await ev(pg, () => {
      const out = {};
      const run = (mode, id) => {
        T.clean(); T.fresh();
        const b = T.open('craft253', 'BZ003', 'Мастерская ' + mode, 0, mode);
        T.hush(b); T.month([b], 2); T.fresh(); T.clean();
        s.clock.running = true;
        const head = s.log[0], len = s.log.length, pend = s.pending.length;
        const q = businessOffer254(b, id);
        const o = { q: !!q, status: q?.status, mgr: q?.manager277c || null, item: T.item(q), running: s.clock.running, logged: s.log[0] !== head, pend: s.pending.length - pend, modal: $('#modal').open };
        s.clock.running = false;
        // Итог в срок: без записи «Истории» (управляющий), месяц без новых событий.
        const head2 = s.log[0]; T.hush(b); T.month([b], 1);
        o.after = q?.status; o.resLogged = s.log.slice(0, Math.max(0, s.log.indexOf(head2))).some(e => /Заказчик|Решение по делу/.test(e.title + ' ' + e.text));
        o.result = q?.result || '';
        // Журнал и карточка дела.
        businessJournal254(b.id); o.journal = T.buttons().map(x => x.label + ' | ' + x.hint); T.clean();
        selectEnterprise168(b.id); enterpriseMenu152(); o.card = document.querySelector('#modal')?.innerText || ''; T.clean();
        closeEnterprise152(b.id); T.clean();
        return o;
      };
      out.mgr = run('manager', 'E0105');
      out.self = run('self', 'E0105');
      return out;
    });
    const m = r.mgr || {}, f = r.self || {};
    check(!r.error && m.q && m.mgr && m.mgr.index === 1 && m.mgr.how === 'free', 'управляющий: «Заказчик требует переделать работу» — бесплатный вариант «Спорить» (без расходов со счёта дела)', m);
    check(!r.error && m.q && !m.item && m.status === 'scheduled', 'управляющий: пункта «Ожидают ответа» нет, решение в работе', m);
    check(!r.error && m.q && m.running === true && !m.modal && m.pend === 0, 'управляющий: время не остановлено, окна нет, очередь пуста', m);
    check(!r.error && m.q && !m.logged && !m.resLogged, 'управляющий: ни событие, ни решение, ни итог в «Историю» не пишутся', m);
    check(!r.error && m.after === 'resolved' && m.result, 'управляющий: итог пришёл в срок (тот же businessApply254)', m);
    check(!r.error && (m.journal || []).some(l => /\| Управляющий решил: «[^»]+»/.test(l)), '«Дела предприятия»: «Управляющий решил: «Спорить»»', m.journal);
    check(!r.error && /Управляющий решил: [^\n]+ — «[^»]+»\./.test(m.card || ''), 'карточка дела: строка «Управляющий решил: …»', (m.card || '').slice(0, 600));
    check(!r.error && f.q && f.status === 'offered' && !f.mgr && f.item && f.running === false && f.logged, 'без управляющего («сам») — как было: пункт, запись, время стоит', f);
    check(!r.error && !(f.journal || []).some(l => /Управляющий/.test(l)) && !/Управляющий решил/.test(f.card || ''), 'без управляющего — в журнале и карточке нет «Управляющий решил»', f.journal);
  }

  // ---------- 4. Вам по-прежнему (с управляющим) ----------
  {
    const r = await ev(pg, () => {
      const out = {};
      T.clean(); T.fresh();
      const b = T.open('craft253', 'BZ003', 'Мастерская вам', 2, 'manager');
      T.hush(b); T.month([b], 13); T.clean();
      for (const id of ['E0106', 'E0398', 'E0399', 'E0407']) {
        T.fresh(); s.clock.running = true;
        const q = businessOffer254(b, id);
        out[id] = { q: !!q, status: q?.status, mgr: !!q?.manager277c, item: T.item(q), running: s.clock.running };
      }
      T.fresh(); s.clock.running = false;
      // 266: конкурент, продажа помещения, уход сотрудника; 263: повышение аренды — при «удачном» случайном числе.
      const forced = fn => { const R = Math.random; Math.random = () => 0.001; try { fn(); } finally { Math.random = R; } };
      b.cash = 1e9; b.lastRentOffer159 = -99; b.opened159 = s.clock.ticks - 30; T.hush(b);
      forced(() => T.month([b], 1)); out.c266 = s.pending.map(q => q.type); out.rent = !!b.rentOffer159 && decisionItems24().some(i => i.ref?.kind === 'enterpriseRent239');
      s.pending = []; forced(() => T.month([b], 1)); out.l266 = s.pending.map(q => q.type);
      s.pending = []; forced(() => T.month([b], 1)); out.s266 = s.pending.map(q => q.type);
      s.pending = [];
      // 272: дело может закрыться.
      b.cash = -1e7; bzWarn272(b); out.final = s.pending.map(q => q.type); out.finalItem = decisionItems24().some(i => i.ref?.kind === 'bz272');
      T.clean(); b.cash = 1e6; delete b.final272; closeEnterprise152(b.id); T.clean();
      return out;
    });
    const cs = ['E0106', 'E0398', 'E0399', 'E0407'];
    check(!r.error && cs.every(id => r[id]?.q && r[id].status === 'offered' && !r[id].mgr && r[id].item && r[id].running === false),
      'с управляющим вам: крупный заказ (счёт к оплате), конкурент, уход сотрудника, улучшение процесса — окно и пункт, время стоит', cs.map(id => id + ':' + JSON.stringify(r[id])));
    check(!r.error && (r.c266 || []).includes('competitor266') && (r.l266 || []).includes('landlord266') && (r.s266 || []).includes('staffLeave266'), 'с управляющим вам (266): конкурент, продажа помещения, уход сотрудника', r);
    check(!r.error && r.rent, 'с управляющим вам: повышение аренды — пункт «Ожидают ответа»', r);
    check(!r.error && (r.final || []).includes('bzFinal272'), 'с управляющим вам: «Дело может закрыться» — окно', r);
  }

  // ---------- 5. Деньги: управляющий = то же решение вручную ----------
  {
    const r = await ev(pg, () => {
      const out = {};
      T.clean(); T.fresh();
      const b = T.open('trade253', 'BZ002', 'Лавка деньги', 1, 'manager');
      T.hush(b); T.month([b], 3); T.fresh(); T.clean();
      const snap = JSON.stringify(s), id = b.id;
      const flow = (auto, past) => {
        s = JSON.parse(snap); T.clean();
        const bb = ownedEnterprises168().find(x => x.id === id); selectEnterprise168(id);
        if (past != null) businessState254(bb).cases.push({ id: id + '-past277c', business: id, event: 'E0103', tick: s.clock.ticks - 30, status: 'resolved', choiceIndex: past, entity: { status: 'completed' } });
        T.seed(4242);
        let q, idx;
        if (auto) { q = businessOffer254(bb, 'E0103'); idx = q?.manager277c?.index; }
        else { q = (typeof manager277cBase !== 'undefined' ? manager277cBase.offer : businessOffer254)(bb, 'E0103'); idx = window.__idx277c; if (q) businessCommit254(q.id, idx); }
        T.hush(bb); T.month([bb], 8); T.clean();
        const st = businessState254(bb);
        return { idx, how: q?.manager277c?.how || null, cash: bb.cash, hist: bb.history.slice(-9).map(h => [h.sales, h.costs, h.paid]), ledger: st.ledger.map(x => x.note + ':' + x.amount), status: q?.status, result: q?.result,
          mods: st.modifiers.map(m => [m.demand, m.price, m.overhead, m.until]), prices: bb.prices156 || 'standard', recv: st.receivables.length };
      };
      out.autoFree = flow(true, null); window.__idx277c = out.autoFree.idx; out.handFree = flow(false, null);
      out.autoPast = flow(true, 0); window.__idx277c = out.autoPast.idx; out.handPast = flow(false, 0);
      s = JSON.parse(snap); T.clean();
      return out;
    });
    const same = (a, b) => a && b && JSON.stringify({ ...a, how: 0 }) === JSON.stringify({ ...b, how: 0 });
    check(!r.error && [1, 2].includes(r.autoFree?.idx) && r.autoFree.how === 'free', 'запасы (E0103): по умолчанию — нейтральный вариант («Вернуть» или «Списать»), не «Скидка» (цена ×0,94)', r.autoFree);
    check(!r.error && r.autoFree?.idx != null && r.autoFree.status === 'resolved' && r.autoFree.ledger.length && same(r.autoFree, r.handFree) && Number.isFinite(r.autoFree.cash), 'деньги за 8 месяцев: управляющий = тот же вариант вручную (счёт, история, журнал, модификаторы)', { a: r.autoFree, h: r.handFree });
    check(!r.error && r.autoPast?.idx === 0 && r.autoPast.how === 'past', '«как вы решали раньше»: прежде вы дали скидку — управляющий даёт скидку, хоть она и не нейтральна', r.autoPast);
    check(!r.error && r.autoPast?.idx != null && r.autoPast.status === 'resolved' && same(r.autoPast, r.handPast), 'деньги за 8 месяцев: управляющий = «Скидка» вручную', { a: r.autoPast, h: r.handPast });
  }

  // ---------- 6. Отчёт кинотеатра ----------
  {
    const r = await ev(pg, () => {
      const out = {};
      for (const mode of ['manager', 'self']) {
        T.clean(); T.fresh();
        const b = T.open('culture253', 'BZ007', 'Кино ' + mode, 1, mode);
        const got = [];
        for (let i = 0; i < 7; i++) { T.hush(b); T.month([b], 1); got.push(...s.pending.map(q => q.type)); s.pending = []; }
        selectEnterprise168(b.id); enterpriseMenu152(); const card = document.querySelector('#modal')?.innerText || ''; T.clean();
        out[mode] = { reports: got.filter(t => t === 'cinemaReport269').length, card: /отчёт по фильмам/.test(card), cinema: cinemaBusiness269(b) };
        closeEnterprise152(b.id); T.clean();
      }
      return out;
    });
    check(!r.error && r.manager?.cinema && r.manager.reports === 0 && r.manager.card, 'кинотеатр с управляющим: отчёта по фильмам нет, в карточке — «отчёт по фильмам — сеансы как были»', r);
    check(!r.error && r.self?.reports >= 2, 'кинотеатр «сам»: отчёт по фильмам приходит, как раньше', r);
  }

  // ---------- 7. 12 месяцев игры с частыми событиями ----------
  {
    const r = await ev(pg, () => {
      T.clean(); T.fresh();
      for (const b of ownedEnterprises168()) if (b.status === 'active') closeEnterprise152(b.id);
      T.clean();
      const b = T.open('trade253', 'BZ002', 'Лавка год', 1, 'manager');
      const keep = businessEvents254.map(e => e.p);
      for (const e of businessEvents254) e.p = managerKinds277c.has(e.kind) ? 0.5 : 0;
      /* 330: события вида — так же: только те, что решает управляющий */
      const E330 = typeof biz330Events !== 'undefined' ? biz330Events : [], keep330 = E330.map(e => e.p);
      for (const e of E330) if (!managerKinds277c.has(e.kind)) e.p = 0;
      const out = { items: 0, stops: 0, windows: [], logs: [], errs: [] };
      const titles = new Set(businessEvents254.map(e => e.title).concat(['Решение по делу']));
      try {
        for (let i = 0; i < 12; i++) {
          T.clean(); s.clock.running = true; s.clock.resumeAfterChoice = false;
          const head = s.log[0];
          advanceMonth();
          if (s.clock.yearDue) { s.pending = []; rollYear(); }
          const fresh = s.log.slice(0, Math.max(0, s.log.indexOf(head) < 0 ? s.log.length : s.log.indexOf(head)));
          out.logs.push(...fresh.filter(e => titles.has(e.title) || [...titles].some(t => String(e.title).startsWith(t))).map(e => e.title));
          out.items += decisionItems24().filter(x => x.ref?.kind === 'business254').length;
          out.windows.push(...s.pending.filter(q => q.businessId === b.id).map(q => q.type));
          if ($('#modal').open && /Своё дело|Лавка/.test(document.querySelector('#modal h2')?.textContent || '')) out.stops++;
        }
      } catch (e) { out.errs.push(String(e.stack || e).slice(0, 300)); }
      businessEvents254.forEach((e, i) => e.p = keep[i]);
      E330.forEach((e, i) => { e.p = keep330[i]; });
      const st = businessState254(b);
      out.decided = st.cases.filter(c => c.manager277c).length;
      out.player = st.cases.filter(c => !c.manager277c).map(c => c.event + ':' + c.status);
      out.finite = Number.isFinite(b.cash) && b.history.every(h => ['sales', 'costs', 'paid', 'cash'].every(k => Number.isFinite(h[k])));
      closeEnterprise152(b.id); T.clean();
      return out;
    });
    check(!r.error && !r.errs?.length && r.decided >= 3, '12 месяцев (advanceMonth): управляющий решил ' + (r.decided ?? '—') + ' событий сам', r);
    check(!r.error && r.items === 0 && !r.logs?.length && r.stops === 0, '12 месяцев: ни пункта «Ожидают ответа», ни записи «Истории», ни окна дела от этих событий', r);
    check(!r.error && r.finite, '12 месяцев: деньги дела конечны', r);
  }

  // ---------- 9. «Как раньше» по виду: тот же номер, если действие на нём то же ----------
  {
    const r = await ev(pg, () => {
      T.clean(); T.fresh();
      for (const x of ownedEnterprises168()) if (x.status === 'active') closeEnterprise152(x.id);
      T.clean();
      const b = T.open('rental253', 'BZ001', 'Прокат', 1, 'manager');
      T.hush(b); T.month([b], 3); T.fresh(); T.clean();
      // Вы раньше выбрали «Альтернативный маршрут» (reschedule, №2) в другом событии того же вида (погода, E0112).
      businessState254(b).cases.push({ id: b.id + '-past-w', business: b.id, event: 'E0112', tick: s.clock.ticks - 20, status: 'resolved', choiceIndex: 2, entity: { status: 'completed' } });
      const q = businessOffer254(b, 'E0102');
      const out = { idx: q?.manager277c?.index, how: q?.manager277c?.how, status: q?.status };
      closeEnterprise152(b.id); T.clean();
      return out;
    });
    check(!r.error && r.idx === 2 && r.how === 'past', '«как раньше» по виду: «Альтернативный маршрут» (№2), а не первый «Перенос» с тем же действием', r);
  }

  // ---------- 10. Пропуск: нейтрального нет — как истёкшее без ответа ----------
  {
    const r = await ev(pg, () => {
      T.clean(); T.fresh();
      for (const x of ownedEnterprises168()) if (x.status === 'active') closeEnterprise152(x.id);
      T.clean();
      const b = T.open('culture253', 'BZ007', 'Кино пропуск', 1, 'manager');
      T.hush(b); T.month([b], 3); T.fresh(); T.clean();
      const snap = JSON.stringify(s), id = b.id;
      const flow = auto => {
        s = JSON.parse(snap); T.clean();
        const bb = ownedEnterprises168().find(x => x.id === id); selectEnterprise168(id);
        T.seed(99);
        s.clock.running = true;
        const head = s.log[0], st = businessState254(bb), c0 = bb.cash, m0 = JSON.stringify(st.modifiers), l0 = st.ledger.length;
        const q = auto ? businessOffer254(bb, 'E0114') : (typeof manager277cBase !== 'undefined' ? manager277cBase.offer : businessOffer254)(bb, 'E0114');
        // Без ответа (до 277c): businessMonth254 по сроку ставит только статус expired — здесь сразу, чтобы месяцы шли
        // одинаково (пока событие открыто, businessMonth254 не перебирает новые события и не тратит на них случайные числа).
        if (!auto && q) { q.status = 'expired'; q.entity.status = 'expired'; }
        const o = { how: q?.manager277c?.how, status: q?.status, entity: q?.entity?.status, cashSame: bb.cash === c0, modsSame: JSON.stringify(st.modifiers) === m0, ledgerSame: st.ledger.length === l0, item: T.item(q), running: s.clock.running, logged: s.log[0] !== head };
        { // в обоих путях одинаково: карточка дела тратит случайные числа (фасад)
          businessJournal254(id); o.journal = T.buttons().map(x => x.hint); T.clean();
          enterpriseMenu152(); o.card = document.querySelector('#modal')?.innerText || ''; T.clean();
        }
        s.clock.running = false;
        T.hush(bb); T.month([bb], 6); T.clean();
        o.after = q?.status; o.cash = bb.cash; o.hist = bb.history.slice(-7).map(h => [h.sales, h.costs]); o.mods = JSON.stringify(st.modifiers); o.ledger = st.ledger.length;
        return o;
      };
      const out = { auto: flow(true), expire: flow(false) };
      s = JSON.parse(snap); T.clean();
      return out;
    });
    const a = r.auto || {}, x = r.expire || {};
    check(!r.error && a.how === 'skip' && a.status === 'expired' && a.entity === 'expired' && a.cashSame && a.modsSame && a.ledgerSame, 'пропуск («Меньше зрителей»: «Реклама» стоит денег, «Меньше сеансов» урезает спрос): событие закрыто, денег и модификаторов не меняет', a);
    check(!r.error && a.status && !a.item && a.running === true && !a.logged, 'пропуск: без пункта, без записи, время идёт', a);
    check(!r.error && (a.journal || []).includes('Управляющий не стал ничего менять') && /ничего не менял/.test(a.card || ''), 'пропуск: «Управляющий не стал ничего менять» в «Делах предприятия» и в карточке', { j: a.journal, card: (a.card || '').slice(0, 400) });
    check(!r.error && a.status && x.after === 'expired' && a.cash === x.cash && JSON.stringify(a.hist) === JSON.stringify(x.hist) && a.mods === x.mods && a.ledger === x.ledger, 'пропуск = событие, которое истекло без ответа (до 277c): за 6 месяцев те же деньги и модификаторы', { a, x });
  }

  // ---------- 11. Сохранение посреди срока: итог ровно один раз ----------
  {
    const r0 = await ev(pg, () => {
      T.clean(); T.fresh();
      for (const x of ownedEnterprises168()) if (x.status === 'active') closeEnterprise152(x.id);
      T.clean();
      const b = T.open('leisure253', 'BZ004', 'Парус', 1, 'manager');
      T.hush(b); T.month([b], 3); T.fresh(); T.clean();
      businessState254(b).cases.push({ id: b.id + '-past-c', business: b.id, event: 'E0107', tick: s.clock.ticks - 20, status: 'resolved', choiceIndex: 0, entity: { status: 'completed' } });
      const q = businessOffer254(b, 'E0107');
      save(); if (typeof flushSave264 === 'function') flushSave264();
      return { id: b.id, qid: q?.id, status: q?.status, idx: q?.manager277c?.index, due: q?.due - s.clock.ticks };
    });
    const step = async n => {
      await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock"); await helpers(pg);
      return ev(pg, ([a, n]) => {
        const b = ownedEnterprises168().find(x => x.id === a.id), st = businessState254(b), q = st.cases.find(c => c.id === a.qid);
        const head = s.log[0];
        T.hush(b); T.month([b], n);
        const o = { status: q?.status, finished: q?.finished, ledger: st.ledger.filter(x => x.case === a.qid).map(x => x.note), mods: st.modifiers.filter(m => m.case === a.qid).length, logs: s.log.slice(0, Math.max(0, s.log.indexOf(head))).filter(e => /групп|Решение по делу|мастер-класс/i.test(e.title)).length };
        save(); if (typeof flushSave264 === 'function') flushSave264();
        return o;
      }, [r0, n]);
    };
    const r1 = await step(1), r2 = await step(2), r3 = await step(2);
    check(!r0.error && r0.idx === 0 && r0.status === 'scheduled' && r0.due === 2, 'посреди срока: «как раньше» — «Открыть группу», итог через 2 месяца', r0);
    check(!r1.error && r1.status === 'scheduled' && !r2.error && r2.status === 'resolved' && r3.status === 'resolved' && r3.finished === r2.finished &&
      r3.ledger.filter(x => x === 'Оплата по делу').length <= 1 && r3.ledger.filter(x => /расходы/.test(x)).length === 1 && r3.ledger.length === r2.ledger.length && !r1.logs && !r2.logs && !r3.logs,
      'сохранение и обновление посреди срока: итог ровно один раз, без записей «Истории»', { r1, r2, r3 });
  }

  // ---------- 12–14. Закрытие до срока, отмена, смена режима, два дела ----------
  {
    const r = await ev(pg, () => {
      const out = {};
      const reset = () => { T.clean(); T.fresh(); for (const x of ownedEnterprises168()) if (x.status === 'active') closeEnterprise152(x.id); T.clean(); };
      const past = (b, ev, i) => businessState254(b).cases.push({ id: b.id + '-past-' + ev, business: b.id, event: ev, tick: s.clock.ticks - 20, status: 'resolved', choiceIndex: i, entity: { status: 'completed' } });
      // Закрытие дела до срока.
      reset();
      let b = T.open('leisure253', 'BZ004', 'Парус закр', 1, 'manager'); T.hush(b); T.month([b], 3); T.fresh(); T.clean(); past(b, 'E0107', 0);
      let q = businessOffer254(b, 'E0107');
      out.close = { before: q?.status }; closeEnterprise152(b.id); T.clean();
      out.close.after = q?.status; out.close.ok = Number.isFinite(s.cash);
      // Отмена (клиент умер) — «Отменено» в журнале.
      reset();
      b = T.open('rental253', 'BZ001', 'Прокат отм', 1, 'manager'); T.hush(b); T.month([b], 3); T.fresh(); T.clean();
      q = businessOffer254(b, 'E0102'); out.cancel = { before: q?.status, how: q?.manager277c?.how };
      const c = q?.customer && living(q.customer); if (c) c.alive = false;
      T.hush(b); T.month([b], 1);
      businessJournal254(b.id); out.cancel.after = q?.status; out.cancel.hint = T.buttons()[0]?.hint; T.clean();
      // Смена режима «управляющий → сам» до итога.
      reset();
      b = T.open('leisure253', 'BZ004', 'Парус режим', 1, 'manager'); T.hush(b); T.month([b], 3); T.fresh(); T.clean(); past(b, 'E0107', 0);
      q = businessOffer254(b, 'E0107'); b.mode263 = 'self';
      const head = s.log[0]; T.hush(b); T.month([b], 2);
      out.mode = { status: q?.status, mgr: !!q?.manager277c, logs: s.log.slice(0, Math.max(0, s.log.indexOf(head))).filter(e => /групп|мастер-класс|Решение/i.test(e.title)).length, receipts: businessState254(b).ledger.filter(x => x.case === q?.id && x.note === 'Оплата по делу').length };
      // Два дела: вы ответили в одном («сам»), управляющий в другом решает так же по виду; карточки — каждая о своём.
      reset();
      const A = T.open('trade253', 'BZ002', 'Лавка А', 1, 'manager'), B = T.open('trade253', 'BZ005', 'Пластинки Б', 1, 'self');
      T.hush(A); T.hush(B); T.month([A, B], 3); T.fresh(); T.clean();
      const qB = businessOffer254(B, 'E0109'); out.two = { qB: qB?.status, commitB: !!qB && businessCommit254(qB.id, 2) }; T.clean();
      s.clock.running = true;
      const qA = businessOffer254(A, 'E0103'); out.two.qA = { status: qA?.status, idx: qA?.manager277c?.index, how: qA?.manager277c?.how, running: s.clock.running };
      out.two.lastA = A.manager277c?.last?.case === qA?.id; out.two.lastB = !B.manager277c;
      selectEnterprise168(A.id); enterpriseMenu152(); out.two.cardA = /Управляющий решил/.test(document.querySelector('#modal')?.innerText || ''); T.clean();
      selectEnterprise168(B.id); enterpriseMenu152(); out.two.cardB = /Управляющий решил/.test(document.querySelector('#modal')?.innerText || ''); T.clean();
      s.clock.running = false;
      reset();
      return out;
    });
    check(!r.error && r.close?.before === 'scheduled' && r.close.after === 'cancelled' && r.close.ok, 'закрытие дела до срока: решение управляющего отменено, без ошибок', r.close);
    check(!r.error && r.cancel?.before === 'scheduled' && r.cancel.after === 'cancelled' && r.cancel.hint === 'Отменено', 'отменённое решение управляющего — «Отменено» в «Делах предприятия»', r.cancel);
    check(!r.error && r.mode?.mgr && r.mode.status === 'resolved' && !r.mode.logs && r.mode.receipts <= 1, 'смена режима «управляющий → сам» до итога: итог один раз и без записи (решение было управляющего)', r.mode);
    check(!r.error && r.two?.commitB && r.two.qA?.idx === 2 && r.two.qA.how === 'past' && r.two.qA.running === true && r.two.lastA && r.two.lastB && r.two.cardA && !r.two.cardB, 'два дела: ваш ответ в одном («Списать») — управляющий другого решает так же; карточки — каждая о своём', r.two);
  }

  // ---------- 8. Сохранение с делом и управляющим: обновление страницы ----------
  {
    const r0 = await ev(pg, () => {
      T.clean(); T.fresh();
      const b = T.open('trade253', 'BZ002', 'Лавка сохр', 1, 'manager');
      T.hush(b); T.month([b], 2); T.fresh(); T.clean();
      const q = businessOffer254(b, 'E0103');
      save(); if (typeof flushSave264 === 'function') flushSave264();
      return { id: b.id, mgr: !!q?.manager277c };
    });
    await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock"); await helpers(pg);
    const r = await ev(pg, id => {
      const b = ownedEnterprises168().find(x => x.id === id), out = { found: !!b, mode: b?.mode263 };
      for (let i = 0; i < 6; i++) { T.clean(); advanceMonth(); if (s.clock.yearDue) { s.pending = []; rollYear(); } }
      T.clean();
      out.finite = !!b && Number.isFinite(b.cash) && b.history.every(h => ['sales', 'costs', 'paid', 'cash'].every(k => Number.isFinite(h[k])));
      out.cash = Number.isFinite(s.cash);
      businessJournal254(id); out.journal = T.buttons().some(x => /Управляющий решил/.test(x.hint)); T.clean();
      return out;
    }, r0.id);
    check(!r0.error && !r.error && r.found && r.mode === 'manager' && r.finite && r.cash, 'сохранение с делом и управляющим: открылось после обновления, 6 месяцев без NaN', { r0, r });
    check(!r.error && r.journal && r0.mgr, 'после обновления: в «Делах предприятия» видно решение управляющего', { r0, r });
  }

  check(!errors.length, 'ошибок на странице нет', errors.slice(0, 5));
  await ctx.close();
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1 — без manager277c.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
