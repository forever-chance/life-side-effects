// Проверки сборки 424 «Сохранения и техника: хвосты» (fixes424-data.js, fixes424.js).
//   node tools/verify424_saves.js            — с индексом цен 294
//   INF=off node tools/verify424_saves.js    — без индекса
//   STORE=off — прежнее хранилище (localStorage)
//   BASE=1 — index.html без fixes424*: проверки нового поведения падают.
// Под navigator.webdriver подрезку журналов дела включает window.__fix424On.
//  0. Порядок файлов, офлайн-список, кэш, номер сборки.
//  1. «Скачать копию» у каждой жизни в «Персонажах»: файл формата 275.74 с одной жизнью (сборка, оглавление, сумма,
//     самопроверка, дата в имени); «Восстановить из файла» его принимает: в том же браузере — «уже есть», в новом —
//     новая жизнь с тем же id.
//  2. Журналы своего дела: старое закрытое уходит, нужное остаётся (идущие случаи, keep месяцев, последние 20/30,
//     «Вклад владельца», неоплаченные счета, ссылки 352, память управляющего, непрочитанное 330); bzCapital27512,
//     managerPast277c и условия 352 те же; без флага под webdriver s не меняется.
//  3. Подрезка при открытии жизни (через хранилище и «Персонажи»).
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes424(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'verify424-'));
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : '')); };
async function section(name, fn) { try { await fn(); } catch (e) { check(false, name + ' — раздел прерван', String(e && e.message || e).split('\n')[0].slice(0, 300)); } }

async function context(browser, flag = true) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || '');
  if (flag) await ctx.addInitScript(() => { window.__fix424On = true; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  return ctx;
}
const BOOTED = "typeof start==='function'&&document.readyState==='complete'&&(typeof store304==='undefined'||store304.mode==='ls'||store304.booted)";
function helpers() {
  window.__quiet = () => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} };
  window.__flush = () => { save(); if (typeof flushSave264 === 'function') flushSave264(); };
  window.__idle = async () => { await new Promise(r => setTimeout(r, 30)); if (typeof store304 !== 'undefined' && store304.mode === 'idb') await store304.idle(); };
  window.__close = () => { let g = 0; while ($('#modal').open && g++ < 5) closeModal(); s && (s.pending = []); };
  window.__month = n => { for (let i = 0; i < (n || 1) && !s.dead; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} } } s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; };
  window.__born = (c, seed) => { s = null; intro(); const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; set('country', c); set('startAge', '18'); if (seed) Math.random = seeded269(seed); start(); __quiet(); __close(); s.clock.running = false; };
  window.__modal = () => ({ open: $('#modal').open, title: document.querySelector('#modal h2')?.textContent || '', text: document.querySelector('#modal')?.textContent || '' });
  window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => new RegExp(re).test(b.textContent.trim()) && !b.disabled); if (!b) return false; b.click(); return true; };
}
async function openPage(ctx) {
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.__errors = errors;
  await pg.goto('https://game.local/index.html');
  await pg.waitForFunction(BOOTED, null, { timeout: 60000 });
  await pg.evaluate(helpers);
  return pg;
}
async function download(pg, fn, arg) {
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 30000 }), pg.evaluate(fn, arg)]);
  const file = path.join(TMP, 'dl-' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.json');
  await dl.saveAs(file);
  return { file, name: dl.suggestedFilename() };
}
async function pickFile(pg, file) {
  await pg.evaluate(() => { document.querySelector('.toast')?.remove(); __close(); });
  const [chooser] = await Promise.all([pg.waitForEvent('filechooser'), pg.evaluate(() => { pickSaveFile(); })]);
  await chooser.setFiles(file);
  await pg.waitForFunction(() => $('#modal').open && /Что в файле|Восстановить персонажей/.test(document.querySelector('#modal h2')?.textContent || '') || /Не удалось/.test(document.querySelector('.toast')?.textContent || ''), null, { timeout: 30000 }).catch(() => {});
  return pg.evaluate(() => __modal());
}
const fp = raw => { let h = 0x811c9dc5; for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); } return raw.length + ':' + (h >>> 0).toString(36); };

// Раздутое дело: закрытое (месяц его не трогает), 120 старых решённых случаев и нужные.
function fatBiz(T) {
  const ev = (typeof businessEvents254 !== 'undefined' ? businessEvents254 : []).filter(e => e && e.id).slice(0, 6).map(e => e.id);
  const kind = id => businessIndex254[id]?.kind;
  const cases = [], ledger = [], receivables = [];
  for (let i = 0; i < 120; i++) {
    const id = 'bzT-case254-' + (i + 1), event = ev[i % ev.length];
    cases.push({ id, business: 'bzT', event, tick: i, finished: i + 1, status: i % 3 ? 'resolved' : 'expired', choiceIndex: i % 3 ? i % 2 : null, plan: { op: 'advertise' }, entity: { id: 'op' + i, kind: kind(event), status: 'done' } });
    ledger.push({ id: id + ':cost', case: id, tick: i, amount: -10, note: 'Расход по делу' });
    if (i % 10 === 0) receivables.push({ id: id + ':invoice', case: id, amount: 50, status: 'paid' });
  }
  // нужные старые
  cases[5].status = 'resolved'; cases[5].plan = { op: 'ignore' }; cases[5].ign330 = undefined; // непрочитанное 330
  receivables.push({ id: cases[7].id + ':invoice', case: cases[7].id, amount: 70, status: 'overdue' }); // неоплаченный
  ledger.push({ id: cases[9].id + ':receipt', case: cases[9].id, tick: 9, amount: 40, note: 'Оплата' }); // ссылка 352
  ledger.push({ id: 'dep1', tick: 3, amount: 500, note: 'Вклад владельца' }, { id: 'dep2', tick: 4, amount: 300, note: 'Вклад владельца' });
  cases.push({ id: 'bzT-case254-201', business: 'bzT', event: ev[0], tick: T - 1, status: 'offered', entity: { id: 'opX', kind: kind(ev[0]), status: 'open' } });
  cases.push({ id: 'bzT-case254-202', business: 'bzT', event: ev[1], tick: T - 2, status: 'scheduled', entity: { id: 'opY', kind: kind(ev[1]), status: 'open' } });
  const allocations = {}; for (let t = 0; t < T; t += 5) allocations[t] = { sales: 1, production: 1 };
  const modifiers = [{ case: 'old', until: 10, demand: .9 }, { case: 'live', until: T + 3, demand: 1.1 }, { case: 'cut272', until: T + 2, price: 1 }];
  return { id: 'bzT', title: 'Тестовое дело', status: 'closed', country: s.country, city: residenceCity(), specialty: 'cafe', capital27512: 1000, cash: 0, history: [], manager277c: { last: { case: cases[11].id } },
    cases254: { serial: 202, lastMonth: -1, cooldowns: {}, cases, ledger, modifiers, receivables, allocations } };
}

(async () => {
  const browser = await chromium.launch();
  console.log('Режим:', process.env.STORE === 'off' ? 'STORE=off' : 'база', BASE ? '· BASE=1' : '', process.env.INF === 'off' ? '· INF=off' : '');

  await section('0. файлы', async () => {
    const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('fixes424-data.js'), i = order.indexOf('fixes424.js'), a = order.indexOf('fixes420.js'), q = order.indexOf('fixes27590-data.js');
    check(d > a && i === d + 1 && i < q, '0. fixes424-data.js и fixes424.js — после fixes420.js, перед fixes27590*.js', order.slice(a, a + 4));
    check(/fixes424(-data)?\.js\?v=424/.test(INDEX0), '0. ?v=424');
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), assets = JSON.parse(raw);
    check(assets.includes('fixes424.js') && assets.includes('fixes424-data.js') && raw.trim().split('\n').length === 1, '0. offline-assets.json — оба файла, одна строка');
    check(require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 264), '0. кэш 317.264');
    check(/build414=\{name:'(?:4[2-9]\d|[5-9]\d\d)',title:'[^']+',cache:'317\.(26[4-9]|2[7-9]\d|[3-9]\d\d)'\}/.test(fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8')), '0. build414 — 424');
    const src = ['fixes424.js', 'fixes424-data.js'].map(f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : '').join('\n');
    check(src.length > 0 && !/\(\?<[=!]/.test(src) && !/^(let|var) /m.test(src) && !/Math\.random/.test(src.replace(/\/\/.*$/gm, '')), '0. без lookbehind, верхних let/var и Math.random');
    const oc = fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8');
    check(/fixes424: 424/.test(oc), '0. LATE.fixes424 = 424');
  });

  await section('1. копия одной жизни', async () => {
    const ctx = await context(browser), pg = await openPage(ctx);
    const A = await pg.evaluate(async () => { __born('ru', 424); __month(14); __flush(); await __idle(); return { id: s.saveId, name: s.name + ' ' + s.surname }; });
    const Bl = await pg.evaluate(async () => { __born('de', 425); __month(3); __flush(); await __idle(); return { id: s.saveId, name: s.name + ' ' + s.surname }; });
    const ui = await pg.evaluate(() => { __close(); openLives(); const cards = [...document.querySelectorAll('#modal .life-card21')]; return { cards: cards.length, btns: [...document.querySelectorAll('#modal .life-copy424')].map(b => [b.textContent, b.getAttribute('aria-label')]) }; });
    check(ui.cards >= 2 && ui.btns.length === ui.cards, '1. «Скачать копию» — у каждой жизни в «Персонажах»', ui);
    await pg.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 50))));
    const last = await pg.evaluate(() => [...document.querySelectorAll('#modal .life-card21')].map(c => { const b = c.querySelector('.life-copy424'); const o = c.querySelector('.life-restore275,.life-points27574'); return { last: !!b && c.lastElementChild === b, dx: b && o ? Math.round(b.getBoundingClientRect().left - o.getBoundingClientRect().left) : 0 }; }));
    check(last.every(x => x.last && Math.abs(x.dx) <= 1), '1. «Скачать копию» — последней в карточке и вровень с «Вернуть более раннюю копию»', last);
    // iPhone без «Поделиться файлом» — окно с запасными путями, а не молчаливое скачивание
    const ap = await pg.evaluate(k => { const was = window.apple304; window.apple304 = () => true; try { lifeCopy424(k); } finally { window.apple304 = was; } const m = __modal(); const labels = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim()); __close(); openLives(); return { title: m.title, labels }; }, 0);
    check(/^Копия жизни · /.test(ap.title) && ap.labels.some(l => /Скачать файл/.test(l)) && ap.labels.some(l => /новой вкладке/.test(l)) && ap.labels.some(l => /Скопировать текст/.test(l)), '1. iPhone/iPad — окно «Копия жизни» с запасными путями', ap);
    const k = await pg.evaluate(name => [...document.querySelectorAll('#modal .life-copy424')].findIndex(b => (b.getAttribute('aria-label') || '').includes(name)), A.name);
    check(k >= 0, '1. кнопка жизни A найдена по имени', A.name);
    const dl = await download(pg, k => { [...document.querySelectorAll('#modal .life-copy424')][k].click(); }, k);
    const text = fs.readFileSync(dl.file, 'utf8');
    let data = null; try { data = JSON.parse(text); } catch (e) {}
    check(/^life-side-effects-life-\d{4}-\d\d-\d\d(-[A-Za-z0-9]+)?\.json$/.test(dl.name), '1. имя файла с датой', dl.name);
    check(!!data && data.format === 'life-side-effects' && data.version === 1 && data.count === 1 && data.lives.length === 1 && data.toc.length === 1 && +data.build >= 424 /* 541: без потолка 4xx */, '1. формат копии: номер игры (build414), оглавление, одна жизнь', data && { c: data.count, b: data.build });
    check(!!data && data.lives[0].saveId === A.id && data.toc[0].id === A.id && data.toc[0].sum === fp(JSON.stringify(data.lives[0])) && data.sum === fp(JSON.stringify(data.toc)), '1. жизнь A, суммы жизни и оглавления сходятся');
    check(!!data && /\n"lives":\[\n\{.*\}\n\]\n\}\n$/s.test(text) && text.split('\n').filter(l => l.startsWith('{"saveId"') || l.startsWith('{"')).length >= 1, '1. жизнь — одной строкой');
    // открытая жизнь — тоже, и сначала записывается
    const dl2 = await download(pg, () => { __close(); openLives(); const i = Z424.ids.indexOf(s.saveId); [...document.querySelectorAll('#modal .life-copy424')][i].click(); });
    const d2 = JSON.parse(fs.readFileSync(dl2.file, 'utf8'));
    check(d2.lives[0].saveId === Bl.id && d2.lives[0].clock.ticks === await pg.evaluate(() => s.clock.ticks), '1. открытая жизнь — нынешнее состояние');
    // тот же браузер: «уже есть»
    const m1 = await pickFile(pg, dl.file);
    check(/Что в файле/.test(m1.title) && /уже есть/i.test(m1.text), '1. импорт в том же браузере — «уже есть»', m1.title + ' | ' + m1.text.slice(0, 300));
    await ctx.close();
    // новый браузер: новая жизнь с id из файла
    const ctx2 = await context(browser), pg2 = await openPage(ctx2);
    await pg2.evaluate(async () => { __born('br', 426); __month(1); __flush(); await __idle(); });
    const m2 = await pickFile(pg2, dl.file);
    check(/Что в файле/.test(m2.title) && /нов/i.test(m2.text), '1. импорт в новом браузере — новая жизнь', m2.title + ' | ' + m2.text.slice(0, 300));
    const ok2 = await pg2.evaluate(async () => { const b = [...document.querySelectorAll('#modal button')].find(b => /^Импортировать/.test(b.textContent.trim()) && !b.disabled); if (!b) return { none: true, labels: [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim()) }; b.click(); await __idle(); return { ids: vaultIndex().ids }; });
    check(Array.isArray(ok2.ids) && ok2.ids.includes(A.id), '1. после импорта жизнь A — в списке с тем же id', ok2);
    check(pg2.__errors.length === 0 && pg.__errors.length === 0, '1. без ошибок страницы', [...pg.__errors, ...pg2.__errors].slice(0, 3));
    await ctx2.close();
  });

  await section('2. журналы своего дела', async () => {
    const ctx = await context(browser), pg = await openPage(ctx);
    const r = await pg.evaluate(fatBiz => {
      __born('ru', 427); __month(2);
      const T = s.clock.ticks + 200; s.clock.ticks = T; // старые случаи — давно
      const mk = new Function('return (' + fatBiz + ')')();
      const b = mk(T); s.otherEnterprises168 = [b];
      s.fu352 = s.fu352 || {}; s.fu352.arm = [{ id: 'biz:x', b: 'bzT', r: b.cases254.cases[9].id, x: {} }];
      const st = b.cases254, C0 = st.cases.map(q => q.id), n0 = { c: st.cases.length, l: st.ledger.length, r: st.receivables.length, m: st.modifiers.length, a: Object.keys(st.allocations).length, len: JSON.stringify(st).length };
      const cap0 = typeof bzCapital27512 === 'function' ? bzCapital27512(b) : null;
      // managerPast277c: на время — дело действующее
      const probe = { id: 'probe', event: st.cases[0].event, tick: T };
      const L20 = C0.slice(-20);
      const past = () => { b.status = 'active'; try { return typeof managerPast277c === 'function' ? JSON.stringify(managerPast277c(probe)) : null; } finally { b.status = 'closed'; } };
      const past0 = past();
      const paid0 = (st.ledger || []).some(x => x.id === C0[9] + ':receipt');
      const snap0 = JSON.stringify(s);
      // без флага (webdriver): ход месяца не подрезает
      window.__fix424On = false; s.clock.ticks = T; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      const noFlag = b.cases254.cases.length === n0.c;
      window.__fix424On = true;
      advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false;
      const s2 = b.cases254, ids = new Set(s2.cases.map(q => q.id));
      return { n0, n1: { c: s2.cases.length, l: s2.ledger.length, r: s2.receivables.length, m: s2.modifiers.length, a: Object.keys(s2.allocations).length, len: JSON.stringify(s2).length },
        noFlag, act: ids.has('bzT-case254-201') && ids.has('bzT-case254-202'), last20: L20.every(id => ids.has(id)),
        ign: ids.has(C0[5]), recv: ids.has(C0[7]) && s2.receivables.some(x => x.status === 'overdue'), arm: ids.has(C0[9]),
        paid: (s2.ledger || []).some(x => x.id === C0[9] + ':receipt') === paid0, mgr: ids.has(C0[11]),
        dep: s2.ledger.filter(x => x.note === 'Вклад владельца').length, cap: typeof bzCapital27512 === 'function' ? bzCapital27512(b) === cap0 : true,
        past: past() === past0, past0, mods: s2.modifiers.map(m => m.case), alloc: Object.keys(s2.allocations).map(Number).every(t => t >= s.clock.ticks - cfg424.biz.alloc),
        paidRecv: s2.receivables.filter(x => x.status === 'paid').every(x => ids.has(x.case)), snapLen: snap0.length, sLen: JSON.stringify(s).length };
    }, fatBiz.toString()).catch(e => ({ error: String(e.message || e) }));
    if (r.error) { check(false, '2. раздел', r.error); await ctx.close(); return; }
    check(r.noFlag, '2. под webdriver без флага — журналы не подрезаются');
    check(r.n1.c < r.n0.c && r.n1.c <= 30, '2. случаев меньше', [r.n0.c, r.n1.c]);
    check(r.n1.l < r.n0.l, '2. операций по счёту меньше', [r.n0.l, r.n1.l]);
    check(r.n1.len < r.n0.len * 0.5, '2. журнал дела — меньше половины прежнего', [r.n0.len, r.n1.len]);
    check(r.act && r.last20, '2. идущие случаи и последние 20 — на месте');
    check(r.ign && r.recv && r.arm && r.mgr, '2. непрочитанное 330, неоплаченный счёт, ссылка 352, последнее управляющего — на месте', r);
    check(r.paid, '2. условие 352 «оплачено» — то же');
    check(r.dep === 2 && r.cap, '2. «Вклад владельца» — все, bzCapital27512 тот же');
    check(r.past, '2. managerPast277c — то же решение', r.past0);
    check(JSON.stringify(r.mods) === JSON.stringify(['live', 'cut272']), '2. отработавший модификатор ушёл, действующие остались', r.mods);
    check(r.alloc && r.n1.a < r.n0.a, '2. старое распределение выручки ушло', [r.n0.a, r.n1.a]);
    check(r.paidRecv && r.n1.r < r.n0.r, '2. оплаченные счета старых случаев ушли', [r.n0.r, r.n1.r]);
    check(pg.__errors.length === 0, '2. без ошибок страницы', pg.__errors.slice(0, 3));
    await ctx.close();
  });

  await section('3. подрезка при открытии', async () => {
    const ctx = await context(browser), pg = await openPage(ctx);
    const id = await pg.evaluate(async fatBiz => {
      __born('ru', 428); __month(2);
      const mk = new Function('return (' + fatBiz + ')')();
      s.clock.ticks += 200; s.otherEnterprises168 = [mk(s.clock.ticks)];
      window.__fix424On = false; __flush(); await __idle(); window.__fix424On = true;
      return s.saveId;
    }, fatBiz.toString());
    await pg.reload(); await pg.waitForFunction(BOOTED, null, { timeout: 60000 }); await pg.evaluate(helpers);
    const r1 = await pg.evaluate(id => ({ id: s?.saveId, n: s?.otherEnterprises168?.[0]?.cases254?.cases?.length }), id);
    check(r1.id === id && r1.n > 0 && r1.n < 122, '3. открытие страницы — журнал подрезан', r1);
    // «Персонажи»: другая жизнь, потом снова эта
    await pg.evaluate(async fatBiz => {
      const mk = new Function('return (' + fatBiz + ')')();
      s.otherEnterprises168 = [mk(s.clock.ticks)]; window.__fix424On = false; __flush(); await __idle(); window.__fix424On = true;
      const me = s.saveId; __born('de', 429); __flush(); await __idle(); window.__me = me;
    }, fatBiz.toString());
    const r2 = await pg.evaluate(async () => { loadCharacter(window.__me); await __idle(); return { id: s.saveId, n: s.otherEnterprises168?.[0]?.cases254?.cases?.length }; });
    check(r2.id === id && r2.n > 0 && r2.n < 122, '3. открытие через «Персонажи» — журнал подрезан', r2);
    check(pg.__errors.length === 0, '3. без ошибок страницы', pg.__errors.slice(0, 3));
    await ctx.close();
  });

  await section('4. след крупной траты', async () => {
    const ctx = await context(browser), pg = await openPage(ctx);
    const r = await pg.evaluate(() => {
      __born('ru', 430); __month(2); window.__big424 = null;
      const step = fn => { const base = monthlyFinance; monthlyFinance = function (...a) { const o = base.apply(this, a); fn(); return o; }; try { __month(1); } finally { monthlyFinance = base; } };
      // переезд в страну с другой валютой: деньги пересчитаны — не крупная трата
      step(() => { const k = fxRate86('ru', 'de'); s.cash = s.cash * k; s.country = 'de'; });
      const afterMove = window.__big424?.n || 0;
      s.cash = c().cost * 10;
      step(() => { s.cash -= c().cost * 5; });
      return { afterMove, after: window.__big424?.n || 0, rec: window.__big424?.list?.[0] || null };
    });
    check(r.afterMove === 0, '4. месяц переезда в другую страну — без следа', r);
    check(r.after === 1 && r.rec && r.rec.drop > 0, '4. непонятная трата больше 24 месяцев расходов — след', r);
    await ctx.close();
  });

  await browser.close();
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
