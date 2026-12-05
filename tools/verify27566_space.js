// Проверки сборки 275.66 (fixes27566.js): место для жизней — завершённые жизни одной записью, «что сколько занимает».
//   node tools/verify27566_space.js            BASE=1 — страница без fixes27566.js (видно, что ловят проверки)
//   FIXTURE=путь — снимок хранилища (JSON {ключ: значение}) вместо жизней, прожитых здесь же: две завершённые (одна
//   продолжена за близкого) и одна живая — продолжение. Без него жизни проживаются страницей без fixes27566.js
//   (старое хранилище: у завершённых — резервные копии) — AGE1/AGE2 лет (по умолчанию 48 и 44), несколько минут.
//   SAVE_FIXTURE=путь — записать прожитый снимок, чтобы потом гонять с FIXTURE.
// Игра раздаётся с диска, сервер не нужен.
//  1. Открытие страницы: у завершённых жизней резервной копии больше нет, основная запись та же строка; живая жизнь —
//     основная читается и это та же жизнь, резервная копия — та же строка. Отметки life-space27566, отпечатки 275.
//  2. «Персонажи» — три жизни; у завершённых нет «Восстановить предыдущую версию».
//  3. Завершённая без продолжения открывается: итог, «Продолжить за близкого →», «Люди», древо; после записи копии нет.
//     Продолжение за близкого работает, у прежней жизни — ссылка и одна запись.
//  4. Продолжённая открывается, «Открыть продолжение →» ведёт в продолжение.
//  5. Жизнь, завершившаяся в этой вкладке и открытая, держит резервную копию (версия до смерти); ушли — копии нет.
//  6. От 80% места — предупреждение в «Персонажах» со списком «что сколько занимает» и размер у жизней; телефон 360×740
//     без горизонтальной прокрутки.
//  7. Нет места при записи: сперва убираются копии завершённых жизней и запись проходит; совсем нет — прежнее
//     сохранение не тронуто (откат), окно «Не удалось сохранить» — список, «Удалить «…»…», «Скачать копию всех жизней»;
//     после удаления запись проходит сама.
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const AGE1 = +(process.env.AGE1 || 48), AGE2 = +(process.env.AGE2 || 44);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'verify27566-'));
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {} }); /* 275.75: тест убирает за собой */
let pass = 0, fail = 0;
// 304: в режиме базы (без STORE=off) разделы 1б, 6, 7 (заполнитель до 80% и до отказа) не идут — это имитации устройства localStorage (квота 5 МБ,
// подмена Storage.prototype), которого у базы нет; их проверяет этот же тест с STORE=off, а место и запись в базу —
// verify304_storage.js. Пропуск печатается.
const DB304 = process.env.STORE !== 'off';
const SIM304 = [];
const SIMSECT304 = ['1б. открытие страницы, когда занято от 80%', '6. предупреждение о месте', '7. нет места'];
let skipped304 = 0;
const sim304 = label => { if (!DB304 || !SIM304.some(r => r.test(label))) return false; skipped304++; console.log('skip ' + label + ' — имитация localStorage, проверяется с STORE=off'); return true; };
const check = (ok, label, extra = '') => { if (sim304(label)) return; ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra ? ' — ' + extra : '')); };
async function section(name, fn) { if (DB304 && SIMSECT304.includes(name)) { skipped304++; console.log('skip раздел «' + name + '» — имитация localStorage, проверяется с STORE=off'); return; } try { await fn(); } catch (e) { check(false, name + ' — раздел прерван', String(e && e.message || e).split('\n')[0].slice(0, 220)); } }
const KNOWN_ERRORS = /clubsCatalog19|reading 'name'/;

async function context(browser, { strip, viewport, seed } = {}) {
  const ctx = await browser.newContext({ viewport: viewport || { width: 1280, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || ''); /* 304: STORE=off — сохранения в localStorage, как до 304 */
  // Засев один раз на контекст: метка в localStorage — вторая вкладка и перезагрузка хранилище не трогают.
  if (seed) await ctx.addInitScript(snap => { if (localStorage.getItem('__seeded27566')) return; localStorage.clear(); for (const [k, v] of Object.entries(snap)) localStorage.setItem(k, v); localStorage.setItem('__seeded27566', '1'); }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && strip ? INDEX.replace(/<script src="fixes27566\.js[^"]*"><\/script>/, '').replace(/<script src="fixes27574(-data)?\.js[^"]*"><\/script>/g, '') /* 275.74: прежнее хранилище — и без ранних копий */ : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  return ctx;
}
async function openPage(ctx) {
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.readyState==='complete'");
  await pg.evaluate(helpers);
  return { pg, errors };
}
function helpers() {
  window.__dec = raw => {
    if (raw == null) return null;
    if (raw.startsWith('deflate-v1:')) { const b = atob(raw.slice(11)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return JSON.parse(pako.inflate(u, { to: 'string' })); }
    return JSON.parse(raw);
  };
  window.__quiet = () => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} };
  window.__flush = () => { save(); if (typeof flushSave264 === 'function') flushSave264(); };
  window.__snap = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; };
  window.__get = k => localStorage.getItem(k);
  window.__die = () => { s.age = Math.max(s.age, 99); s.birthYear = s.year - s.age; let g = 0; while (!s.dead && g++ < 60) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} } } s.pending = []; if ($('#modal').open) closeModal(); __flush(); return !!s.dead; };
  window.__close = () => { let g = 0; while ($('#modal').open && g++ < 5) closeModal(); s && (s.pending = []); };
  // Тексты кнопок окна.
  window.__opts = () => [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim());
  window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => new RegExp(re).test(b.textContent.trim())); if (!b) return false; b.click(); return true; };
}
// Жизни через игру (страница без fixes27566.js — старое хранилище): L1 — до AGE1 лет и смерть, L2 — до AGE2, смерть и
// продолжение за близкого (L3 живая).
async function generate(browser) {
  const ctx = await context(browser, { strip: true });
  const { pg, errors } = await openPage(ctx);
  const H = fs.readFileSync(path.join(ROOT, 'tools/harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(');
  const born = async (c) => {
    await pg.evaluate(c => { s = null; intro(); const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; set('country', c); set('startAge', '18'); start(); __quiet(); __close(); }, c);
    await pg.evaluate(H);
  };
  const live = async age => { while (await pg.evaluate(a => s.age < a && !s.dead, age)) await pg.evaluate(() => { for (let i = 0; i < 40; i++) __H.run(1, .25); __H.texts = []; __H.actions = []; }); };
  await pg.evaluate(() => localStorage.clear());
  await born('ru'); await live(AGE1); await pg.evaluate(() => __die());
  await born('de'); await live(AGE2); await pg.evaluate(() => __die());
  const cont = await pg.evaluate(() => { const c = continueCandidates274().filter(c => !c.disabled); if (!c.length) return false; const ok = continueAs274(c[0].id); __close(); __flush(); return ok; });
  if (!cont) throw new Error('продолжение за близкого не вышло');
  /* 275.67: продолжение бывает за пожилого близкого — на эти 20 месяцев смерть выключена (бросок тот же), иначе «живой» жизни в снимке нет */
  await pg.evaluate(() => { const dc = typeof deathChance258 === 'function' ? deathChance258 : null; if (dc) deathChance258 = () => 0; try { for (let i = 0; i < 20; i++) __H.run(1, .25); } finally { if (dc) deathChance258 = dc; } __close(); __flush(); });
  const snap = await pg.evaluate(() => __snap());
  if (errors.filter(e => !KNOWN_ERRORS.test(e)).length) console.log('ошибки при проживании:', errors.slice(0, 3));
  await ctx.close();
  return snap;
}
const pako = require(path.join(ROOT, 'vendor/pako-1.0.11.min.js'));
const dec = raw => raw == null ? null : JSON.parse(raw.startsWith('deflate-v1:') ? Buffer.from(pako.inflate(Buffer.from(raw.slice(11), 'base64'))).toString('utf8') : raw);
const chars = o => Object.entries(o).reduce((a, [k, v]) => a + k.length + v.length, 0);
const mb = n => (2 * n / 1048576).toFixed(2) + ' МБ';

(async () => {
  const browser = await chromium.launch();
  let snap;
  if (process.env.FIXTURE) snap = JSON.parse(fs.readFileSync(process.env.FIXTURE, 'utf8'));
  else { const t0 = Date.now(); snap = await generate(browser); console.log(`жизни прожиты за ${Math.round((Date.now() - t0) / 1000)} с`); }
  if (process.env.SAVE_FIXTURE) fs.writeFileSync(process.env.SAVE_FIXTURE, JSON.stringify(snap));
  // Что в снимке.
  const vault = JSON.parse(snap['life-vault-v1']);
  const lives = vault.ids.map(id => ({ id, life: dec(snap['life-character-' + id]), main: snap['life-character-' + id], back: snap['life-character-' + id + '-backup'] }));
  const dead = lives.filter(x => x.life.dead), alive = lives.filter(x => !x.life.dead);
  const L1 = dead.find(x => !x.life.continued274), L2 = dead.find(x => x.life.continued274), L3 = alive[0];
  console.log('снимок:', lives.map(x => `${x.life.name} ${x.life.age} ${x.life.dead ? (x.life.continued274 ? 'завершена, продолжена' : 'завершена') : 'живая'} — ${mb(x.main.length)} + копия ${mb((x.back || '').length)}`).join('; '), '· всего', mb(chars(snap)));
  check(L1 && L2 && L3 && L1.back && L2.back && L3.back, '0. снимок: две завершённые (одна продолжена) и живая, у всех резервные копии');
  const ctx = await context(browser, { strip: BASE, seed: snap });
  const P = await openPage(ctx);
  const { pg } = P;
  await pg.waitForFunction(() => typeof space27566Ready === 'undefined' || space27566Ready, null, { timeout: 30000 }).catch(() => {});
  await pg.waitForTimeout(700);

  const same = (raw, x) => raw != null && JSON.stringify(dec(raw)) === JSON.stringify(x.life);
  const store = ([a, b, c]) => ({
    a: { main: __get('life-character-' + a), back: __get('life-character-' + a + '-backup'), plain: __get('life-plain275-' + a) },
    b: { main: __get('life-character-' + b), back: __get('life-character-' + b + '-backup') },
    c: { main: __get('life-character-' + c), back: __get('life-character-' + c + '-backup') },
    active: s?.saveId, book: JSON.parse(localStorage.getItem('life-space27566') || 'null'), rec: JSON.parse(localStorage.getItem('life-saves275') || 'null')
  });
  const liveSame = (r) => { const c = dec(r.c.main); return r.active === L3.id && r.c.back === L3.back && c && c.saveId === L3.id && c.clock.ticks === L3.life.clock.ticks && c.people.length === L3.life.people.length && c.log.length === L3.life.log.length; };
  await section('1. открытие страницы (места хватает)', async () => {
    const r = await pg.evaluate(store, [L1.id, L2.id, L3.id]);
    check(r.b.back === null && r.b.main === L2.main, '1. продолженная: копии нет, основная запись та же строка (без пересжатия)');
    check(r.a.back === L1.back && r.a.main === L1.main && r.a.plain === null, '1. завершённая без продолжения: места хватает — копия (версия до смерти) на месте, запись та же');
    check(liveSame(r), '1. живая жизнь: резервная копия та же строка, основная — та же жизнь');
    check(r.book?.lives?.[L1.id]?.d === 1 && r.book?.lives?.[L2.id]?.d === 1 && r.book.lives[L2.id].c === 1 && !r.book.lives[L1.id].c, '1. отметки life-space27566 у завершённых (продолжена — c)');
    check(r.rec?.lives?.[L2.id]?.b == null, '1. отпечатки 275: у продолженной резервной копии нет');
    const after = await pg.evaluate(() => { const o = __snap(); for (const k of Object.keys(o)) if (k.startsWith('life-point27574-')) delete o[k]; return o; }); /* 275.74: ранняя копия открытой жизни — не про 275.66 */
    console.log('     место без нехватки: было', mb(chars(snap)), '→ стало', mb(chars(after)));
    check(chars(after) < chars(snap) - L2.back.length * .9, '1. места стало меньше на копию продолженной', mb(chars(snap) - chars(after)));
  });

  await section('1б. открытие страницы, когда занято от 80%', async () => {
    const filler = Math.ceil(5 * 1048576 * .84 / 2 - chars(snap));
    const fat = { ...snap, 'verify27566-filler': 'x'.repeat(Math.max(0, filler)) };
    const c2 = await context(browser, { strip: BASE, seed: fat });
    const Q = await openPage(c2);
    await Q.pg.waitForFunction(() => typeof space27566Ready === 'undefined' || space27566Ready, null, { timeout: 30000 }).catch(() => {});
    await Q.pg.waitForTimeout(500);
    const r = await Q.pg.evaluate(store, [L1.id, L2.id, L3.id]);
    check(r.a.back === null && r.b.back === null && same(r.a.main, L1) && same(r.b.main, L2), '1б. копий у завершённых нет, основные записи — те же жизни');
    // Пересжимается по одной жизни, пока места не станет меньше 80%: вторая может остаться прежней.
    const z = [[r.a.main, L1, L1.id], [r.b.main, L2, L2.id]].filter(([m, x, id]) => r.book?.lives?.[id]?.z === 9);
    check(z.length >= 1 && z.every(([m, x]) => m.startsWith('deflate-v1:') && m.length < x.main.length), '1б. основные записи завершённых сжаты сильнее (тот же формат), пока места мало', `${L1.main.length} → ${r.a.main.length}, ${L2.main.length} → ${r.b.main.length}`);
    const old = await Q.pg.evaluate(raw => { try { const b = atob(raw.slice(11)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return validLife(JSON.parse(pako.inflate(u, { to: 'string' }))); } catch (e) { return false; } }, r.a.main);
    check(old, '1б. сильнее сжатую запись читает и прежний разбор saves.js');
    check(liveSame(r), '1б. живая жизнь не тронута');
    const after = await Q.pg.evaluate(() => { const o = __snap(); delete o['verify27566-filler']; delete o.__seeded27566; return o; });
    const before = { ...snap };
    console.log('     место при нехватке (без заполнителя): было', mb(chars(before)), '→ стало', mb(chars(after)));
    await c2.close();
  });

  await section('2. «Персонажи»', async () => {
    const r = await pg.evaluate(() => { openLives(); const cards = [...document.querySelectorAll('#modal .life-card21')]; const out = { n: cards.length, restore: cards.map(c => !!c.querySelector('.life-restore275')), names: cards.map(c => c.textContent.slice(0, 60)) }; __close(); return out; });
    check(r.n === 3, '2. в «Персонажах» три жизни', JSON.stringify(r.names));
    check(r.restore.filter(Boolean).length === 2, '2. «Восстановить предыдущую версию» — у живой и у непродолженной завершённой (места хватает), не у продолженной', JSON.stringify(r.restore));
  });

  let L4 = null;
  await section('3. завершённая без продолжения', async () => {
    const r = await pg.evaluate(id => {
      loadCharacter(id); __close(); tab = 'story'; render();
      const story = document.body.textContent;
      const out = { id: s.saveId, dead: !!s.dead, end: /Завершённая жизнь/.test(story), cont: /Продолжить за близкого/.test(story) };
      try { setTab('people'); out.people = document.querySelectorAll('#app .person, #app .npc-card, #app [onclick*="personDetail"]').length; } catch (e) { out.people = 'ошибка ' + e.message; }
      try { if (typeof treeView90 === 'function' || typeof familyTree90 === 'function') { setTab('people'); } out.tree = typeof treeLayout90 === 'function' ? !!treeLayout90 : null; } catch (e) { out.tree = 'ошибка'; }
      setTab('story'); __flush();
      out.back = __get('life-character-' + id + '-backup');
      return out;
    }, L1.id);
    check(r.id === L1.id && r.dead && r.end && r.cont, '3. открыта: итог и «Продолжить за близкого →»', JSON.stringify(r).slice(0, 160));
    check(typeof r.people === 'number', '3. «Люди» рисуются', String(r.people));
    check(r.back === L1.back, '3. места хватает — после записи копия та же (версия до смерти)');
    const c = await pg.evaluate(id => {
      const list = continueCandidates274().filter(c => !c.disabled); if (!list.length) return { ok: false };
      const ok = continueAs274(list[0].id); __close(); __flush();
      const old = __dec(__get('life-character-' + id));
      return { ok, alive: !s.dead, newId: s.saveId, link: old?.continued274?.saveId, back: __get('life-character-' + id + '-backup'), newMain: !!__get('life-character-' + s.saveId) };
    }, L1.id);
    L4 = c.newId;
    check(c.ok && c.alive && c.link === c.newId && c.newMain, '3. продолжение за близкого: новая жизнь записана, у прежней — ссылка', JSON.stringify(c).slice(0, 120));
    check(c.back === null, '3. у продолженной — одна запись (без резервной копии)');
  });

  await section('4. продолжённая', async () => {
    const r = await pg.evaluate(([id, next]) => {
      loadCharacter(id); __close(); tab = 'story'; render();
      const out = { dead: !!s.dead, open: /Открыть продолжение/.test(document.body.innerText) };
      openContinued274(); __close();
      out.now = s.saveId; out.next = next; out.back = __get('life-character-' + id + '-backup');
      return out;
    }, [L2.id, L3.id]);
    check(r.dead && r.open && r.now === L3.id, '4. открыта, «Открыть продолжение →» ведёт в продолжение', JSON.stringify(r));
    check(r.back === null, '4. копии так и нет');
  });

  await section('5. завершилась в этой вкладке', async () => {
    const r = await pg.evaluate(([id, other]) => {
      loadCharacter(id); __close();
      const died = __die();
      const back1 = __dec(__get('life-character-' + id + '-backup'));
      openLives(); const restore = [...document.querySelectorAll('#modal .life-restore275')].length; __close();
      loadCharacter(other); __close(); __flush();
      const back2 = !!__get('life-character-' + id + '-backup');
      // Места стало мало — при следующем разборе копия уходит.
      for (const k of Object.keys(localStorage)) if (k.startsWith('life-point27574-')) localStorage.removeItem(k); /* 275.74: ранние копии уходят первыми — здесь про копию завершённой жизни */
      if (typeof store304 !== 'undefined' && store304.mode === 'idb') { ui304.est = { usage: 9e8, quota: 1e9 }; sweep27566(); ui304.est = null; } /* 304: в базе «места мало» — по estimate() */
      else {
      const need = Math.ceil(5 * 1048576 * .84 / 2) - Object.keys(localStorage).reduce((n, k) => n + k.length + localStorage.getItem(k).length, 0);
      localStorage.setItem('verify27566-filler', 'x'.repeat(Math.max(0, need)));
      sweep27566();
      localStorage.removeItem('verify27566-filler');
      }
      return { died, back1: back1 ? { dead: !!back1.dead } : null, restore, back2, back3: __get('life-character-' + id + '-backup') };
    }, [L4, L3.id]);
    check(r.died && r.back1 && r.back1.dead === false && r.restore >= 1, '5. открыта и только что завершилась — копия (версия до смерти) на месте', JSON.stringify(r).slice(0, 120));
    check(r.back2 === true, '5. перешли в другую жизнь, места хватает — копия остаётся');
    check(r.back3 === null, '5. места стало мало — копия убрана');
  });

  await section('6. предупреждение о месте', async () => {
    for (const [label, viewport] of [['широкий экран', null], ['телефон 360×740', { width: 360, height: 740 }]]) {
      const pg2 = viewport ? (await openPage(await (async () => { const c2 = await context(browser, { strip: BASE, viewport }); await c2.addInitScript(sn => { if (sessionStorage.getItem('__seeded27566b')) return; localStorage.clear(); for (const [k, v] of Object.entries(sn)) localStorage.setItem(k, v); sessionStorage.setItem('__seeded27566b', '1'); }, await pg.evaluate(() => __snap())); return c2; })())).pg : pg;
      if (viewport) await pg2.waitForTimeout(1300);
      const before = await pg2.evaluate(() => { openLives(); const b = !!document.querySelector('#modal .space27566'); __close(); return b; });
      const r = await pg2.evaluate(() => {
        let used = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); used += 2 * (k.length + localStorage.getItem(k).length); }
        const need = Math.ceil((5 * 1048576 * .86 - used) / 2);
        if (need > 0) localStorage.setItem('verify27566-filler', 'x'.repeat(need));
        openLives();
        const box = document.querySelector('#modal .space27566'), m = document.querySelector('#modal');
        const out = { box: !!box, text: box ? box.innerText : '', items: box ? box.querySelectorAll('li').length : 0, sizes: document.querySelectorAll('#modal .size27566').length, cards: document.querySelectorAll('#modal .life-card21').length,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, modalOverflow: m.scrollWidth - m.clientWidth };
        return out;
      });
      await pg2.screenshot({ path: path.join(TMP, 'space-' + (viewport ? 'phone' : 'wide') + '.png') });
      await pg2.evaluate(() => { __close(); localStorage.removeItem('verify27566-filler'); });
      check(!before, `6. ${label}: меньше 80% — предупреждения нет`);
      check(r.box && /почти занято/.test(r.text) && /из 5\s*МБ/.test(r.text) && r.items >= 3 && /МБ/.test(r.text), `6. ${label}: от 80% — предупреждение со списком «что сколько занимает»`, r.text.replace(/\s+/g, ' ').slice(0, 220));
      check(r.sizes === r.cards && r.cards >= 3, `6. ${label}: размер у каждой жизни`, r.sizes + '/' + r.cards);
      check(r.overflow <= 0 && r.modalOverflow <= 0, `6. ${label}: без горизонтальной прокрутки`, r.overflow + '/' + r.modalOverflow);
    }
    console.log('     снимки:', TMP);
  });

  await section('7. нет места', async () => {
    // Старая копия у завершённой жизни (как до 275.66) и «квота» чуть выше занятого: запись живой жизни растёт.
    const a = await pg.evaluate(([deadId]) => {
      __close();
      localStorage.setItem('life-character-' + deadId + '-backup', localStorage.getItem('life-character-' + deadId));
      const used = () => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + localStorage.getItem(k).length; } return n; };
      const real = Storage.prototype.setItem;
      window.__limit = used() + 200;
      Storage.prototype.setItem = function (k, v) { const old = this.getItem(k); const next = used() - (old == null ? 0 : k.length + old.length) + k.length + String(v).length; if (next > window.__limit) { const e = new DOMException('квота', 'QuotaExceededError'); throw e; } return real.call(this, k, v); };
      window.__realSet = real; window.__used = used;
      let pad = ''; for (let i = 0; i < 1500; i++) pad += Math.random().toString(36).slice(2);
      s.flags.pad27566 = pad;
      const ok = (() => { try { save(); return flushSave264(); } catch (e) { return 'исключение ' + e.message; } })();
      return { ok, back: __get('life-character-' + deadId + '-backup'), saved: !!__dec(__get('life-character-' + s.saveId))?.flags?.pad27566 };
    }, [L2.id]);
    check(a.ok === true && a.back === null && a.saved, '7. нет места: копия завершённой жизни убрана, запись прошла', JSON.stringify({ ok: a.ok, back: a.back && a.back.length, saved: a.saved }));
    const b = await pg.evaluate(() => {
      const id = s.saveId, main0 = __get('life-character-' + id), back0 = __get('life-character-' + id + '-backup');
      window.__limit = __used() - 10;
      let pad = ''; for (let i = 0; i < 3000; i++) pad += Math.random().toString(36).slice(2);
      s.flags.pad27566b = pad;
      let ok; try { save(); ok = flushSave264(); } catch (e) { ok = 'исключение ' + e.message; }
      const out = { ok, sameMain: __get('life-character-' + id) === main0, sameBack: __get('life-character-' + id + '-backup') === back0, status: status275.state + '/' + status275.issue };
      saveTrouble275();
      const m = document.querySelector('#modal');
      out.title = m.querySelector('h2')?.textContent; out.text = m.innerText; out.opts = __opts();
      return out;
    });
    check(b.ok === false && b.sameMain && b.sameBack && b.status === 'failed/quota', '7. совсем нет места: прежнее сохранение и копия не тронуты (откат)', JSON.stringify({ ok: b.ok, sameMain: b.sameMain, sameBack: b.sameBack, status: b.status }));
    const names = [L1, L2].map(x => x.life.name + ' ' + x.life.surname);
    check(/Что сколько занимает/.test(b.text) && /МБ/.test(b.text) && b.opts.includes('Скачать копию всех жизней') && names.every(n => b.opts.some(o => o.startsWith('Удалить «' + n + '»'))) && !b.opts.some(o => o.includes(L3.life.name + ' ' + L3.life.surname)),
      '7. окно «Не удалось сохранить»: список, «Удалить «…»…» у других жизней, «Скачать копию всех жизней»', JSON.stringify(b.opts));
    const c = await pg.evaluate(name => {
      __click('^Удалить «' + name);
      const confirm = document.querySelector('#modal h2')?.textContent;
      __click('навсегда$');
      __close();
      return { confirm, saved: !!__dec(__get('life-character-' + s.saveId))?.flags?.pad27566b, status: status275.state, alive: !s.dead };
    }, names[0]);
    check(c.confirm === 'Удалить эту жизнь?' && c.saved && c.status !== 'failed' && c.alive, '7. удалили жизнь с подтверждением — игра сохранилась сама', JSON.stringify(c));
    await pg.evaluate(() => { Storage.prototype.setItem = window.__realSet; });
  });

  await section('8. повреждённая запись завершённой жизни', async () => {
    // Копии у завершённой жизни больше нет: повреждённая основная запись — жизнь пропадает из списка, остальные на месте.
    const r = await pg.evaluate(([id, live]) => {
      __close();
      localStorage.setItem('life-character-' + id, 'deflate-v1:AAAA');
      openLives();
      const cards = [...document.querySelectorAll('#modal .life-card21')].map(c => c.textContent);
      __close();
      return { n: cards.length, live: !!readLife(live), open: s?.saveId === live && !s.dead };
    }, [L2.id, L3.id]);
    check(r.n >= 1 && r.live && r.open, '8. завершённая жизнь с повреждённой записью не мешает остальным', JSON.stringify(r));
  });

  await section('9. две вкладки', async () => {
    // Вкладка A открыла завершённую жизнь; вкладка B при нехватке места пересжимает её основную запись. A пишет дальше
    // без «Не удалось сохранить».
    const c3 = await context(browser, { strip: BASE, seed: snap });
    const A = await openPage(c3);
    await A.pg.waitForTimeout(1200);
    // B открывается на другой жизни (вкладка, открытая на той же жизни, перепишет её и без 275.66 — это не про место).
    await A.pg.evaluate(([id, live]) => { loadCharacter(id); __close(); __flush(); const v = vaultIndex(); v.active = live; localStorage.setItem('life-vault-v1', JSON.stringify(v)); }, [L1.id, L3.id]);
    const B = await openPage(c3);
    await B.pg.waitForTimeout(1200);
    const b = await B.pg.evaluate(([dead, live]) => {
      __close();
      const db = typeof store304 !== 'undefined' && store304.mode === 'idb'; /* 304: в базе «места мало» — по estimate() */
      for (const k of Object.keys(localStorage)) if (k.startsWith('life-point27574-')) localStorage.removeItem(k); /* 275.74: ранние копии уходят первыми */
      const need = Math.ceil(5 * 1048576 * .84 / 2) - Object.keys(localStorage).reduce((n, k) => n + k.length + localStorage.getItem(k).length, 0);
      if (db) ui304.est = { usage: 9e8, quota: 1e9 }; else localStorage.setItem('verify27566-filler', 'x'.repeat(Math.max(0, need)));
      const before = __get('life-character-' + dead);
      if (typeof sweep27566 === 'function') sweep27566();
      if (db) ui304.est = null; else localStorage.removeItem('verify27566-filler');
      return { changed: __get('life-character-' + dead) !== before };
    }, [L1.id, L3.id]);
    // 304: пересжатая запись уходит в базу и через BroadcastChannel — во вкладку A.
    await B.pg.evaluate(() => typeof store304 !== 'undefined' && store304.idle ? store304.idle() : null); await A.pg.waitForTimeout(300);
    const a = await A.pg.evaluate(() => {
      const toasts = []; const t0 = toast; toast = m => { toasts.push(m); return t0(m); };
      s.flags.tab27566 = 'A'; let ok; try { save(); ok = flushSave264(); } catch (e) { ok = 'исключение ' + e.message; }
      toast = t0;
      return { ok, toasts, status: status275.state, saved: __dec(__get('life-character-' + s.saveId))?.flags?.tab27566 };
    });
    check(b.changed, '9. вкладка B пересжала запись жизни, открытой в A');
    check(a.ok === true && a.saved === 'A' && a.status !== 'failed' && !a.toasts.length, '9. вкладка A сохраняет дальше без «Не удалось сохранить»', JSON.stringify(a));
    await c3.close();
  });

  const errs = P.errors.filter(e => !KNOWN_ERRORS.test(e));
  check(!errs.length, 'ошибок на странице нет', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1 — без fixes27566.js)' : ''}${skipped304 ? `, пропущено ${skipped304} (имитации localStorage)` : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
