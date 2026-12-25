// Проверки сборки 275.74 «Сохранения: импорт и ранние копии» (fixes27574.js, fixes27574-data.js; правки «275.74» в
// storage304-boot.js и storage304.js).
//   node tools/verify27574_saves.js     BASE=1 — страница без fixes27574*.js (проверки должны падать)
//   STORE=off — прежнее хранилище (localStorage, режим 'ls'); INF=off — без индекса цен.
//   FIXTURE=путь — снимок localStorage прежней сборки (JSON {ключ: значение}): жизни открываются, копия всех жизней с
//   оглавлением, повторный импорт этой копии ничего не дублирует.
//   OLD_REF=коммит — прежняя сборка для отката (по умолчанию 96e8c45 — 325, до 326; без git — раздел пропускается).
// Игра раздаётся с диска, сервер не нужен.
//  0. Порядок файлов, офлайн-список, кэш, префикс ранних копий в STORE304, без lookbehind.
//  1. Ранние копии: по одной на игровой год, прореживание (5 последних лет и старше — по одной на пятилетку), в базе
//     (не в localStorage при базе), в «что сколько занимает», случайные числа не тратятся.
//  2. «Вернуть более раннюю копию»: список, подтверждение, возврат; нынешняя версия — копией «перед возвратом»;
//     её можно вернуть обратно; перезагрузка — та же версия.
//  3. Копия всех жизней: номер сборки, оглавление, контрольная сумма, жизнь — строкой.
//  4. Импорт: окно «Что в файле» — то же «уже есть», у вас новее — пропуск; в новом браузере — новая с id из файла,
//     повтор — «уже есть», новее — замена (без дубля, прежняя — ранней копией); прежний импорт (новые id) узнаётся.
//  5. Повреждённый и обрезанный файл: контрольная сумма, «обрезан», читаемое спасается; мусор — сообщение.
//  6. Жизни вне списка и строки без сохранения: «Персонажи» показывают, кнопки возвращают и убирают; показ не пишет.
//  7. Удаление жизни убирает её ранние копии.
//  8. Место (STORE=off): точка не ложится сверх 60%; нет места — сперва уходят ранние копии.
//  9. Откат на прежнюю сборку (база): открывает жизнь, пишет; новая сборка снова видит ранние копии.
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const LS = process.env.STORE === 'off';
const STRIP = html => html.replace(/<script src="fixes27574(-data)?\.js[^"]*"><\/script>/g, '');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'verify27574-'));
const OLD_REF = process.env.OLD_REF || ['96e8c45', '4fb23f2'].find(r => { try { require('child_process').execSync(`git -C "${ROOT}" cat-file -e ${r}:storage304-boot.js`, { stdio: 'ignore' }); return true; } catch (e) { return false; } }) || '96e8c45'; /* 532: в неглубоком клоне 96e8c45 нет — берётся 4fb23f2 (502), прежняя сборка с той же моделью отката */ /* 275.92: закреплённая прежняя сборка (325, до 326) — origin/main сравнивал сборку саму с собой */
const OLD_BOOT = (() => { try { return require('child_process').execSync(`git -C "${ROOT}" show ${OLD_REF}:storage304-boot.js`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } })();
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); };
async function section(name, fn) { try { await fn(); } catch (e) { check(false, name + ' — раздел прерван', String(e && e.message || e).split('\n')[0].slice(0, 260)); } }
const KNOWN_ERRORS = /clubsCatalog19|reading 'name'/;
const fp = raw => { let h = 0x811c9dc5; for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); } return raw.length + ':' + (h >>> 0).toString(36); };

async function context(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || '');
  if (opts.seed) await ctx.addInitScript(snap => { const L = window.__store304Off ? localStorage : window.localStorage; if (L.getItem('__seeded27574')) return; L.clear(); for (const [k, v] of Object.entries(snap)) L.setItem(k, v); L.setItem('__seeded27574', '1'); }, opts.seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const old = opts.old?.();
    let body;
    if (rel === 'offline-game.js') body = '';
    else if (rel === 'index.html') body = BASE || old ? STRIP(INDEX) : INDEX;
    else if (rel === 'storage304-boot.js' && old && OLD_BOOT) body = OLD_BOOT;
    else body = fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  return ctx;
}
const BOOTED = "typeof start==='function'&&document.readyState==='complete'&&(typeof store304==='undefined'||store304.mode==='ls'||store304.booted)";
async function openPage(ctx) {
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.__errors = errors;
  await pg.goto('https://game.local/index.html');
  await pg.waitForFunction(BOOTED, null, { timeout: 60000 });
  await pg.evaluate(helpers);
  return pg;
}
async function reload(pg) { await pg.reload(); await pg.waitForFunction(BOOTED, null, { timeout: 60000 }); await pg.evaluate(helpers); }
function helpers() {
  window.__dec = raw => {
    if (raw == null) return null;
    if (raw.startsWith('deflate-v1:')) { const b = atob(raw.slice(11)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return JSON.parse(pako.inflate(u, { to: 'string' })); }
    return JSON.parse(raw);
  };
  window.__quiet = () => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} };
  window.__flush = () => { save(); if (typeof flushSave264 === 'function') flushSave264(); };
  window.__idle = async () => { await new Promise(r => setTimeout(r, 30)); if (typeof store304 !== 'undefined' && store304.mode === 'idb') await store304.idle(); };
  window.__db = async () => { if (typeof store304 === 'undefined' || store304.mode !== 'idb') return null; const d = await store304.dbRead(); return Object.fromEntries(d); };
  window.__real = () => { const L = window.localStorage, o = {}; for (let i = 0; i < L.length; i++) { const k = L.key(i); o[k] = L.getItem(k); } return o; };
  window.__close = () => { let g = 0; while ($('#modal').open && g++ < 5) closeModal(); s && (s.pending = []); };
  window.__month = n => { for (let i = 0; i < (n || 1) && !s.dead; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} } } s.pending = []; if ($('#modal').open) closeModal(); };
  // Месяцы с записью каждые полгода (как дважды в месяц в игре — точка ложится при первой записи года).
  window.__years = async n => { for (let i = 0; i < 12 * n; i++) { __month(1); if (i % 6 === 5) { __flush(); await new Promise(r => setTimeout(r, 5)); } } __flush(); await __idle(); };
  window.__born = c => { s = null; intro(); const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; set('country', c); set('startAge', '18'); start(); __quiet(); __close(); };
  window.__val = k => (typeof store304 !== 'undefined' && store304.getAsync) ? store304.getAsync(k) : Promise.resolve(localStorage.getItem(k));
  window.__toast = () => document.querySelector('.toast')?.textContent || '';
  window.__modal = () => ({ open: $('#modal').open, title: document.querySelector('#modal h2')?.textContent || '', text: document.querySelector('#modal > p')?.textContent || '', opts: [...document.querySelectorAll('#modal .options button')].map(b => ({ t: b.textContent.trim(), d: b.disabled })), list: [...document.querySelectorAll('#modal .import27574-list li')].map(li => li.textContent) });
  window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => new RegExp(re).test(b.textContent.trim()) && !b.disabled); if (!b) return false; b.click(); return true; };
  window.__points = id => { const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('life-point27574-' + (id || s.saveId) + '@')) out.push(k); } return out.sort(); };
}
async function download(pg, fn) {
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 60000 }), pg.evaluate(fn)]);
  const file = path.join(TMP, 'dl-' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.json');
  await dl.saveAs(file);
  return { file, name: dl.suggestedFilename() };
}
async function pickFile(pg, file) {
  await pg.evaluate(() => { document.querySelector('.toast')?.remove(); __close(); });
  const [chooser] = await Promise.all([pg.waitForEvent('filechooser'), pg.evaluate(() => { pickSaveFile(); })]);
  await chooser.setFiles(file);
  await pg.waitForFunction(() => $('#modal').open && /Что в файле|Восстановить персонажей/.test(document.querySelector('#modal h2')?.textContent || '') || /Не удалось/.test(document.querySelector('.toast')?.textContent || ''), null, { timeout: 60000 }).catch(() => {});
  return pg.evaluate(() => ({ ...__modal(), toast: __toast() }));
}
// Файл копии в формате 275.74 из жизней (как exportText27574).
function exportText(lives, extra = {}) {
  const jsons = lives.map(l => JSON.stringify(l));
  const toc = lives.map((l, i) => ({ n: i + 1, id: l.saveId ?? null, name: l.name, surname: l.surname, country: l.country, age: l.age, year: l.year, month: l.clock?.month ?? null, dead: !!l.dead, size: jsons[i].length, sum: fp(jsons[i]) }));
  const head = { format: 'life-side-effects', version: 1, build: '275.74', exportedAt: new Date().toISOString(), count: lives.length, ...extra };
  return '{\n' + Object.entries(head).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + ',\n"toc":[\n' + toc.map(x => JSON.stringify(x)).join(',\n') + '\n],\n"sum":' + JSON.stringify(fp(JSON.stringify(toc))) + ',\n"lives":[\n' + jsons.join(',\n') + '\n]\n}\n';
}
const tmpFile = (name, text) => { const f = path.join(TMP, name); fs.writeFileSync(f, text); return f; };

(async () => {
  const browser = await chromium.launch();
  console.log('Режим:', LS ? 'STORE=off (localStorage)' : 'база (IndexedDB)', BASE ? '· BASE=1 — без fixes27574*.js' : '', process.env.INF === 'off' ? '· INF=off' : '');

  await section('0. порядок и файлы', async () => {
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = order.indexOf('fixes27574.js'), d = order.indexOf('fixes27574-data.js'), f = order.indexOf('forks306.js'), a = order.indexOf('fixes27571.js');
    check(d >= 0 && i === d + 1 && i < f && i > a && order.indexOf('storage304.js') > f, '0. fixes27574-data.js и fixes27574.js — после fixes27571.js, перед forks306.js и storage304.js', order.slice(i - 2, i + 3));
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8');
    check(assets.includes('fixes27574.js') && assets.includes('fixes27574-data.js') && JSON.stringify(assets) === raw && [...assets].sort().join('\n') === assets.join('\n'), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
    const w = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8');
    check(/const offlineCache = 'life-offline-317\.(1[6-9]|[2-9]\d|1\d\d|[2-9]\d\d)';/.test(w) /* 275.75: и новее */, '0. кэш life-offline-317.16 и новее');
    const boot = fs.readFileSync(path.join(ROOT, 'storage304-boot.js'), 'utf8');
    check(/prefixes:\[[^\]]*'life-point27574-'/.test(boot) && /bulky304/.test(boot), '0. префикс ранних копий — в STORE304, в аварийную копию не идут');
    const src = ['fixes27574.js', 'fixes27574-data.js'].map(x => fs.existsSync(path.join(ROOT, x)) ? fs.readFileSync(path.join(ROOT, x), 'utf8') : '').join('\n');
    check(!/\(\?<[!=]/.test(src) && src.length > 0, '0. без lookbehind (Safari до 16.4)');
    check(/\?v=275\.74/.test(INDEX.match(/storage304-boot\.js\?v=[^"]*/)?.[0] || '') && /\?v=275\.74/.test(INDEX.match(/storage304\.js\?v=[^"]*/)?.[0] || ''), '0. ?v= тронутых storage304*.js — 275.74');
  });

  // ---------- 1–3, 6–7: одна жизнь ----------
  let F1 = null, F2 = null, F1data = null, F2data = null, lifeId = null;
  await section('1. ранние копии', async () => {
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(() => { localStorage.clear(); __born('ru'); });
    lifeId = await pg.evaluate(() => s.saveId);
    // Случайные числа: запись с новой точкой не тратит Math.random.
    const rnd = await pg.evaluate(async () => {
      await __years(1);
      const R = Math.random; let n = 0; Math.random = function () { n++; return R.apply(this, arguments); };
      try { s.year++; save(); flushSave264(); await new Promise(r => setTimeout(r, 30)); } finally { Math.random = R; s.year--; }
      const made = __points().some(k => /\.(\d+)\./.exec(k.split('@')[1])?.[1] == s.year + 1);
      for (const k of __points()) if (k.split('@')[1].split('.')[1] == s.year + 1) localStorage.removeItem(k);
      return { n, made };
    });
    check(rnd.made && rnd.n === 0, '1. новая ранняя копия не тратит случайные числа', rnd);
    await pg.evaluate(() => __years(11));
    const r = await pg.evaluate(async () => {
      const pts = __points().map(k => { const [kind, t, y, m, a] = k.split('@')[1].match(/^(.)(\d+)\.(\d+)\.(\d+)\.(\d+)/).slice(1); return { kind, t: +t, y: +y, m: +m, a: +a, k }; });
      const db = await __db();
      return { year: s.year, age: s.age, born: s.birthYear, pts, inDb: db ? pts.every(p => typeof db[p.k] === 'string' && db[p.k].startsWith('deflate-v1:')) : null, inReal: Object.keys(__real()).filter(k => k.startsWith('life-point27574-')).length, readable: (await Promise.all(pts.map(p => __val(p.k)))).every(v => __dec(v)?.saveId === s.saveId), mem: typeof store304 !== 'undefined' && store304.memKeys ? store304.memKeys().filter(k => k.startsWith('life-point27574-')).length : 0, mode: typeof store304 !== 'undefined' ? store304.mode : '-' };
    });
    const ys = r.pts.filter(p => p.kind === 'y').map(p => p.y).sort((a, b) => b - a);
    const recent = ys.slice(0, 5), older = ys.slice(5);
    check(ys.length >= 6 && recent.every((y, i) => y === r.year - i) && new Set(ys).size === ys.length, '1. копия на начало каждого из последних пяти игровых лет', { year: r.year, ys });
    check(older.length <= 3 && new Set(older.map(y => Math.floor(y / 5))).size === older.length && older.every(y => y < recent[4]), '1. старше пяти лет — не больше трёх, по одной на пятилетку', older);
    check(r.readable, '1. ранняя копия — запись той же жизни (тот же формат «deflate-v1:»)');
    if (!LS) check(r.inDb === true && r.inReal === 0, '1. ранние копии — в базе, не в localStorage', r);
    if (!LS) check(r.mem === 0, '1. значений ранних копий нет в памяти слоя 304 (читаются из базы по запросу)', r.mem);
    const sp = await pg.evaluate(() => { const sp = space27566(), x = sp.lives[s.saveId]; const rows = spaceRows27566(sp, [{ id: s.saveId, life: s }]); return { points: x.points || 0, row: rows.find(r => r.id === s.saveId)?.text || '' }; });
    check(sp.points > 0 && /ранние копии/.test(sp.row), '1. «что сколько занимает»: ранние копии — в строке жизни', sp);
    // ---------- 2. Вернуть более раннюю копию ----------
    const before = await pg.evaluate(() => ({ t: s.clock.ticks, y: s.year, main: localStorage.getItem('life-character-' + s.saveId) }));
    const menu = await pg.evaluate(() => { openLives(); const b = document.querySelector('#modal .life-points27574'); const has = !!b; b?.click(); return { has, ...__modal() }; });
    check(menu.has && /Ранние копии/.test(menu.title) && menu.opts.length >= 7 && menu.opts.slice(0, -1).every(o => /^[А-Я][а-я]+ \d{4} · \d+ (год|года|лет)/.test(o.t)), '2. «Персонажи» → «Вернуть более раннюю копию» → список (месяц и год, возраст)', menu);
    const pick = r.pts.filter(p => p.kind === 'y').sort((a, b) => b.y - a.y)[3];
    const ask = await pg.evaluate(k => { const btns = [...document.querySelectorAll('#modal .options button')]; const i = btns.findIndex(b => b.textContent.includes(String(k.y)) && b.textContent.includes(String(k.a))); btns[i]?.click(); return __modal(); }, pick);
    check(/Вернуть раннюю копию/.test(ask.title) && ask.opts.some(o => /^Вернуть копию \(/.test(o.t)) && /не пропадёт/.test(ask.text), '2. подтверждение: что сейчас, что в копии, нынешняя версия не пропадёт', ask);
    const after = await pg.evaluate(async () => { __click('^Вернуть копию'); __close(); await __idle(); return { t: s.clock.ticks, y: s.year, back: localStorage.getItem('life-character-' + s.saveId + '-backup'), pts: __points(), toast: __toast() }; });
    const rPoint = after.pts.find(k => /@r/.test(k));
    check(after.t === pick.t && after.y === pick.y, '2. возвращена выбранная копия (тот же месяц игры)', { after: [after.t, after.y], pick });
    check(after.back === before.main && !!rPoint && /@r(\d+)\./.exec(rPoint)?.[1] == before.t, '2. нынешняя версия — копией «перед возвратом» и резервной копией', { rPoint, bt: before.t });
    await reload(pg);
    check(await pg.evaluate(t => s?.clock?.ticks === t, pick.t), '2. после перезагрузки — возвращённая версия');
    // Обратно — к версии «перед возвратом».
    const back2 = await pg.evaluate(async () => { openLives(); document.querySelector('#modal .life-points27574')?.click(); const btns = [...document.querySelectorAll('#modal .options button')]; const i = btns.findIndex(b => /перед прошлым возвратом/.test(b.textContent)); btns[i]?.click(); __click('^Вернуть копию'); __close(); await __idle(); return { t: s.clock.ticks }; });
    check(back2.t === before.t, '2. версию «перед возвратом» можно вернуть так же', { back2, before: before.t });
    // ---------- 3. Копия всех жизней ----------
    await pg.evaluate(async () => { __born('de'); await __years(1); });
    const d1 = await download(pg, () => exportLives());
    F1 = d1.file; const text1 = fs.readFileSync(F1, 'utf8'); F1data = JSON.parse(text1);
    const sumsOk = F1data.toc.length === F1data.lives.length && F1data.lives.every((l, i) => fp(JSON.stringify(l)) === F1data.toc[i].sum && F1data.toc[i].size === JSON.stringify(l).length);
    check(F1data.format === 'life-side-effects' && F1data.version === 1 && /^\d+(\.\d+)*$/.test(F1data.build || '') && F1data.count === 2, '3. копия: прежний формат, номер сборки, число жизней', { build: F1data.build, count: F1data.count });
    check(sumsOk && F1data.sum === fp(JSON.stringify(F1data.toc)) && F1data.toc.every(x => x.name && x.country && Number.isFinite(x.age) && Number.isFinite(x.year) && typeof x.dead === 'boolean'), '3. оглавление (имя, страна, возраст, год, размер, отпечаток) и контрольная сумма сходятся', F1data.toc);
    check(text1.split('\n').filter(l => l.startsWith('{"v":1')).length === 2 && /^life-side-effects-backup-\d{4}-\d\d-\d\d\.json$/.test(d1.name), '3. жизнь — строкой JSON, в имени файла дата', d1.name);
    // ---------- 4а. Импорт в тот же браузер ----------
    let m = await pickFile(pg, F1);
    check(/Что в файле/.test(m.title) && m.list.length === 2 && m.list.every(x => /уже есть/.test(x)) && m.opts[0].d, '4. тот же файл: «Что в файле», обе жизни «уже есть — пропустим», импортировать нечего', m);
    check(m.list.every(x => /·\s*(жива|завершена)\s*·/.test(x) && /\d{4}/.test(x)), '4. в списке — имя, страна, возраст, жива ли, дата игры', m.list);
    await pg.evaluate(() => __close());
    await pg.evaluate(() => __years(1));
    const d2 = await download(pg, () => exportLives());
    F2 = d2.file; F2data = JSON.parse(fs.readFileSync(F2, 'utf8'));
    m = await pickFile(pg, F1);
    check(m.list.some(x => /у вас новее/.test(x)) && m.list.some(x => /уже есть/.test(x)) && m.opts[0].d, '4. файл старше ваших жизней: «у вас новее — пропустим»', m.list);
    await pg.evaluate(() => __close());
    // ---------- 6. Жизни вне списка ----------
    const st = await pg.evaluate(() => {
      const index = vaultIndex(), gone = index.ids.find(id => id !== s.saveId);
      index.ids = index.ids.filter(x => x !== gone); index.ids.push('life-nothing27574'); localStorage.setItem('life-vault-v1', JSON.stringify(index));
      const snap = JSON.stringify(vaultIndex());
      openLives();
      const box = document.querySelector('#modal .strays27574')?.textContent || '';
      const same = JSON.stringify(vaultIndex()) === snap;
      return { gone, box, same };
    });
    check(/Найдены жизни вне списка/.test(st.box) && /Вернуть в список/.test(st.box) && /строка без сохранения/.test(st.box) && st.same, '6. «Персонажи»: «Найдены жизни вне списка» и строка без сохранения; показ список не меняет', st);
    const st2 = await pg.evaluate(gone => { [...document.querySelectorAll('#modal .strays27574-go')].find(b => /Вернуть/.test(b.textContent)).click(); const a = vaultIndex().ids.includes(gone); [...document.querySelectorAll('#modal .strays27574-go')].find(b => /Убрать/.test(b.textContent))?.click(); return { a, b: !vaultIndex().ids.includes('life-nothing27574'), box: !!document.querySelector('#modal .strays27574') }; }, st.gone);
    check(st2.a && st2.b && !st2.box, '6. «Вернуть в список» и «Убрать из списка» работают', st2);
    await pg.evaluate(() => __close());
    // ---------- 7. Удаление ----------
    const del = await pg.evaluate(async id => { const n = __points(id).length; deleteLife17(id); __close(); await __idle(); return { n, left: __points(id).length }; }, lifeId);
    check(del.n > 0 && del.left === 0, '7. удаление жизни убирает её ранние копии', del);
    const errs = pg.__errors.filter(e => !KNOWN_ERRORS.test(e));
    check(!errs.length, '1–7. без ошибок на странице', errs.slice(0, 3));
    await ctx.close();
  });

  // ---------- 2б. Ветки и копии «перед возвратом» ----------
  await section('2б. ветки и копии «перед возвратом»', async () => {
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(async () => { localStorage.clear(); __born('ru'); await __years(6); });
    const r = await pg.evaluate(async () => {
      const out = {}, menuHints = () => { openLives(); document.querySelector('#modal .life-points27574')?.click(); const m = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent); __close(); return m; };
      const restore = async key => { const p = pointParse27574(key); const i = points27574(s.saveId).findIndex(x => x.key === key); if (i < 0) return false; pointsIds27574 = [s.saveId]; pointAsk27574(s.saveId, key, 0); if (!__click('^Вернуть копию')) return false; __close(); await __idle(); return s.clock.ticks === p.t; };
      const ys = points27574(s.saveId).filter(p => p.kind === 'y').sort((a, b) => b.y - a.y);
      const P = ys[Math.min(3, ys.length - 1)]; /* 420: годовых копий бывает меньше четырёх (запись копии — отдельной задачей) */ if (!P) return { skip: 1 }; out.T0 = s.clock.ticks; out.P = P.t;
      __flush(); await __idle(); const snap0 = JSON.parse(JSON.stringify(s));
      out.ok1 = await restore(P.key);
      out.br1 = s.branch27574;
      await __years(2); out.T1 = s.clock.ticks;
      // Файл с брошенным ходом этой жизни (до возврата): не «в файле новее — заменит», а «прежний ход жизни», можно отдельной.
      const pl = plan27574({ items: [{ i: 0, life: snap0, sumOk: true }], meta: {} });
      out.past = pl[0].status; out.pastMark = mark27574(pl[0]); out.pastAlt = alt27574(pl[0]);
      const mine = points27574(s.saveId).filter(p => p.kind === 'y' && p.b === s.branch27574);
      out.own = await Promise.all(mine.map(async p => __dec(await __val(p.key))?.branch27574));
      const hints = menuHints();
      out.hintP = hints.some(h => h.includes(String(P.y)) && /годовая копия/.test(h));
      out.hintOld = hints.some(h => /прежний ход жизни/.test(h));
      out.ok2 = await restore(P.key);
      __month(6); __flush(); await __idle(); out.T2 = s.clock.ticks;
      out.ok3 = await restore(P.key);
      out.r = points27574(s.saveId).filter(p => p.kind === 'r').map(p => p.t);
      out.errs = 0;
      return out;
    });
    if (r && r.skip) { console.log('     2б. годовых копий нет — раздел пропущен'); return; }
    check(r.ok1 && r.ok2 && r.ok3, '2б. ту же раннюю копию можно вернуть несколько раз', r);
    check(r.br1 && r.own.length >= 1 && r.own.every(b => b === r.br1), '2б. после возврата жизнь идёт новой веткой, её годовые копии — свои', r);
    check(r.past === 'past' && r.pastAlt && /прежний ход жизни — тот, что был до возврата копии за .+ — пропустим \(можно добавить отдельной жизнью\)/.test(r.pastMark), '2б. импорт брошенного хода жизни — «в файле ваш прежний ход жизни», по умолчанию пропуск, можно отдельной жизнью', { past: r.past, mark: r.pastMark });
    check(r.hintP && r.hintOld, '2б. возвращённая копия — в этом ходе жизни, годовые копии брошенной ветки подписаны «прежний ход жизни»', r);
    check(r.r.length === 2 && r.r[0] === r.T2 && r.r.includes(r.T1), '2б. копии «перед возвратом» — две самые новые по времени создания (последняя — с меньшим тиком — на месте)', r);
    // Испорченная основная запись: при возврате резервная (целая) уходит в копию «перед возвратом» и сама не тронута.
    const b = await pg.evaluate(async () => {
      const id = s.saveId, key = 'life-character-' + id; __flush(); await __idle();
      const back = localStorage.getItem(key + '-backup'), bt = __dec(back).clock.ticks;
      localStorage.setItem(key, 'deflate-v1:AAAAbroken'); await __idle();
      const P = points27574(id).filter(p => p.kind === 'y').sort((a, b) => a.y - b.y)[0];
      const rBefore = points27574(id).filter(p => p.kind === 'r').length;
      await pointRestore27574(id, P.key); __close(); await __idle();
      const rs = points27574(id).filter(p => p.kind === 'r');
      const rec = JSON.parse(localStorage.getItem('life-saves275')).lives[id];
      return { bt, backSame: localStorage.getItem(key + '-backup') === back, rNewest: rs[0]?.t, rBefore, rAfter: rs.length, mainT: __dec(localStorage.getItem(key))?.clock?.ticks, P: P.t, recOk: rec?.b === fingerprint275(back) };
    });
    check(b.backSame && b.rNewest === b.bt && b.mainT === b.P && b.recOk, '2б. основная запись испорчена: резервная не тронута, её версия — копией «перед возвратом», отпечаток — её', b);
    // Запись основной при возврате не прошла (localStorage — имитация нехватки места): всё как было, тост правдивый.
    if (LS) {
      const q = await pg.evaluate(async () => {
        const id = s.saveId, key = 'life-character-' + id; __flush(); await __idle();
        const snap = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; };
        const P = points27574(id).filter(p => p.kind === 'y').sort((a, b) => a.y - b.y)[0], a = snap();
        const set = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) { if (k === key) throw new DOMException('Квота', 'QuotaExceededError'); return set.call(this, k, v); };
        let res; try { res = await pointRestore27574(id, P.key); } finally { Storage.prototype.setItem = set; }
        const z = snap(), diff = [...new Set([...Object.keys(a), ...Object.keys(z)])].filter(k => a[k] !== z[k]);
        return { res, diff, toast: __toast() };
      });
      check(q.res === false && !q.diff.length && /не хватает места\. Ничего не изменилось/.test(q.toast), '2б. возврат не записался (нет места) — резервная и отпечатки как были, лишней копии «перед возвратом» нет, «Ничего не изменилось» — правда', q);
    }
    // База: ключи ранних копий (значений в памяти нет) видны одинаково — key(i)/length, Object.keys, 'k' in; clear() убирает их и из базы.
    if (!LS) {
      const lk = await pg.evaluate(async () => {
        __flush(); await __idle();
        const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('life-point27574-')) ks.push(k); }
        const obj = Object.keys(localStorage).filter(k => k.startsWith('life-point27574-')).length, inOk = ks.every(k => k in localStorage);
        const lazyN = store304.lazyKeys().length, syncNull = ks.filter(k => localStorage.getItem(k) == null).length;
        const asyncOk = (await Promise.all(ks.map(k => store304.getAsync(k)))).filter(v => typeof v === 'string' && v.startsWith('deflate-v1:')).length;
        localStorage.clear(); await __idle();
        const db = await __db();
        return { n: ks.length, obj, inOk, lazyN, syncNull, asyncOk, dbLeft: Object.keys(db || {}).filter(k => k.startsWith('life-point27574-')).length, lazyAfter: store304.lazyKeys().length };
      });
      check(lk.n > 0 && lk.lazyN > 0 && lk.obj === lk.n && lk.inOk && lk.asyncOk === lk.n, '2б. база: ключи ранних копий без значений в памяти видны в key(i)/length, Object.keys и «in»; значение — store304.getAsync', lk);
      check(lk.dbLeft === 0 && lk.lazyAfter === 0, '2б. localStorage.clear() убирает и ранние копии в базе', lk);
    }
    const errs = pg.__errors.filter(e => !KNOWN_ERRORS.test(e));
    check(!errs.length, '2б. без ошибок на странице', errs.slice(0, 3));
    await ctx.close();
  });

  // ---------- 4б. Импорт в новый браузер ----------
  await section('4. импорт в новый браузер', async () => {
    if (!F1 || !F2) throw new Error('нет файлов копии');
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(() => { localStorage.clear(); s = null; intro(); });
    let m = await pickFile(pg, F1);
    check(/Что в файле/.test(m.title) && m.list.length === 2 && m.list.every(x => /новая/.test(x)) && /Импортировать 2/.test(m.opts[0].t) && /Нужно около .*свободно/.test(m.text), '4. новый браузер: обе «новая — добавим», «Импортировать 2», «нужно / свободно»', m);
    await pg.setViewportSize({ width: 360, height: 740 });
    const wide = await pg.evaluate(() => { const d = $('#modal'); return { page: document.documentElement.scrollWidth, modal: d.scrollWidth - d.clientWidth }; });
    check(wide.page <= 360 && wide.modal <= 1, '4. «Что в файле» на телефоне 360 px — без горизонтальной прокрутки', wide);
    await pg.setViewportSize({ width: 1280, height: 900 });
    await pg.evaluate(() => __click('^Импортировать 2'));
    const a = await pg.evaluate(async () => { await __idle(); return { ids: vaultIndex().ids, title: document.querySelector('#modal h2')?.textContent || '', toast: __toast() }; });
    check(a.ids.length === 2 && F1data.lives.every(l => a.ids.includes(l.saveId)) && /Ваши персонажи/.test(a.title), '4. добавлены под id из файла, открыты «Персонажи»', a);
    m = await pickFile(pg, F1);
    check(m.list.every(x => /уже есть/.test(x)) && m.opts[0].d, '4. повторный импорт того же файла — ничего не дублирует', m.list);
    m = await pickFile(pg, F2);
    check(m.list.some(x => /в файле новее — заменит/.test(x)) && /Импортировать 1/.test(m.opts[0].t) && m.opts.some(o => /другие версии — отдельными жизнями \(1\)/.test(o.t)), '4. файл новее: «в файле новее — заменит вашу», можно и отдельной жизнью', m);
    const newer = F2data.lives.find(l => F1data.lives.find(o => o.saveId === l.saveId)?.clock.ticks !== l.clock.ticks);
    await pg.evaluate(() => __click('^Импортировать 1'));
    const b = await pg.evaluate(async id => { await __idle(); return { ids: vaultIndex().ids, t: readLife(id)?.clock?.ticks, r: __points(id).filter(k => /@r/.test(k)), back: __dec(localStorage.getItem('life-character-' + id + '-backup'))?.clock?.ticks, toast: __toast() }; }, newer.saveId);
    const old = F1data.lives.find(o => o.saveId === newer.saveId);
    check(b.ids.length === 2 && b.t === newer.clock.ticks && b.r.length === 1 && b.back === old.clock.ticks && /Заменено/.test(b.toast), '4. замена: дубля нет, жизнь — из файла, прежняя — ранней копией и резервной', { b, want: newer.clock.ticks, old: old.clock.ticks });
    await ctx.close();
    // Жизнь, импортированная прежним способом (новый id), узнаётся.
    const ctx2 = await context(browser);
    const p2 = await openPage(ctx2);
    await p2.evaluate(d => { localStorage.clear(); s = null; importLives(d); intro(); }, F1data);
    m = await pickFile(p2, F1);
    check(m.list.every(x => /уже есть/.test(x)), '4. жизни, импортированные прежней сборкой (другие id), узнаются по содержимому', m.list);
    m = await pickFile(p2, F2);
    check(m.list.some(x => /в файле новее/.test(x)) && !m.list.some(x => /новая/.test(x)), '4. и по «личности», когда в файле новее', m.list);
    await p2.evaluate(() => __click('^Импортировать'));
    check(await p2.evaluate(() => vaultIndex().ids.length) === 2, '4. после замены жизней по-прежнему две');
    await ctx2.close();
  });

  // ---------- 5. Повреждённый файл ----------
  await section('5. повреждённый и обрезанный файл', async () => {
    if (!F2data) throw new Error('нет файла копии');
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(() => { localStorage.clear(); s = null; intro(); });
    const full = exportText(F2data.lives);
    const lines = full.split('\n'), li = lines.findIndex(l => l.startsWith('{"v":1')) + 1;
    const cut = lines.slice(0, li).join('\n') + '\n' + lines[li].slice(0, Math.floor(lines[li].length * .6));
    let m = await pickFile(pg, tmpFile('cut.json', cut));
    check(/Что в файле/.test(m.title) && /обрезан/.test(m.text) && /в оглавлении 2 жизни, прочитать удалось 1 жизнь/.test(m.text) && /Импортировать 1/.test(m.opts[0].t), '5. обрезанный файл: честно сказано, читаемая жизнь спасается', m);
    await pg.evaluate(() => __click('^Импортировать 1'));
    check(await pg.evaluate(() => vaultIndex().ids.length) === 1, '5. спасённая жизнь записана');
    const nm = F2data.lives[1].name, L2 = lines[li], L2bad = L2.replace('"name":' + JSON.stringify(nm), '"name":' + JSON.stringify(nm.slice(0, -1) + (nm.slice(-1) === 'а' ? 'о' : 'а'))), bad = full.replace(L2, L2bad);
    m = await pickFile(pg, tmpFile('bad.json', bad));
    check(bad !== full && L2 !== L2bad && m.list.some(x => /контрольная сумма не сошлась/.test(x)), '5. изменённая жизнь: «повреждена (контрольная сумма не сошлась)»', m.list);
    await pg.evaluate(() => __close());
    // Обрезанный файл, в котором ещё и первая жизнь изменена: сумма проверяется и при спасении (общая сумма — после оглавления).
    const L1 = lines[li - 1], L1bad = L1.replace('"cash":' + F2data.lives[0].cash, '"cash":' + (F2data.lives[0].cash + 100000));
    m = await pickFile(pg, tmpFile('cutbad.json', cut.replace(L1, L1bad)));
    check(L1 !== L1bad && /обрезан/.test(m.text) && m.list.length === 1 && /контрольная сумма не сошлась/.test(m.list[0]) && m.opts[0].d, '5. обрезанный файл с изменённой жизнью: сумма проверена и при спасении', m);
    await pg.evaluate(() => __close());
    m = await pickFile(pg, tmpFile('toc.json', full.replace('"dead":false', '"dead":true')));
    check(/Оглавление файла повреждено/.test(m.text), '5. изменённое оглавление: «Оглавление файла повреждено»', m.text);
    await pg.evaluate(() => __close());
    m = await pickFile(pg, tmpFile('junk.json', '{"format":"life-side-effects","lives":[{"v":1,"name":'));
    check(!m.open && /Не удалось прочитать сохранение/.test(m.toast), '5. файл без читаемых жизней — сообщение', m);
    // Прежний формат (до 275.74, отступы) — принимается.
    m = await pickFile(pg, tmpFile('old.json', JSON.stringify({ format: 'life-side-effects', version: 1, exportedAt: new Date().toISOString(), lives: [F2data.lives[0]] }, null, 2)));
    check(/Что в файле/.test(m.title) && /прежней версии игры/.test(m.text), '5. копия прежнего формата принимается (без оглавления — так и сказано)', m.text);
    await pg.evaluate(() => __close());
    await ctx.close();
  });

  // ---------- 5б. Импорт: продолжена, повторы, откат ----------
  await section('5б. импорт: продолженная жизнь, повторы в файле, откат', async () => {
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(async () => { localStorage.clear(); __born('ru'); await __years(2); });
    const F = await download(pg, () => exportLives());
    const c = await pg.evaluate(async () => {
      const id = s.saveId, life = JSON.parse(JSON.stringify(s));
      life.clock.ticks -= 6; life.dead = true; life.continued274 = { saveId: 'life-heir27574', name: 'Наследник', label: 'Сын' };
      const st = packChecked275(JSON.stringify(life));
      s = null; intro();
      localStorage.setItem('life-character-' + id, st); localStorage.setItem('life-character-' + id + '-backup', st); rememberWrite275(id, st, st); await __idle();
      return id;
    });
    let m = await pickFile(pg, F.file);
    check(m.list.length === 1 && /продолжена за близкого — пропустим/.test(m.list[0]) && m.opts[0].d, '5б. у вас жизнь продолжена за близкого, в файле версия новее — не заменяется', m.list);
    await pg.evaluate(() => __close());
    // Две копии одной жизни в файле (старая — под другим id): берётся новая, старая — «другой ход жизни», по кнопке — отдельной жизнью.
    const d = await pg.evaluate(async () => {
      localStorage.clear(); __born('de'); await __years(1);
      const old = JSON.parse(JSON.stringify(s)); old.saveId = 'life-old27574x'; await __years(2);
      const nw = JSON.parse(JSON.stringify(s));
      localStorage.clear(); s = null; intro();
      return JSON.stringify({ format: 'life-side-effects', version: 1, lives: [old, nw] });
    });
    m = await pickFile(pg, tmpFile('dup.json', d));
    check(/Импортировать 1/.test(m.opts[0].t) && m.list.some(x => /другой ход жизни/.test(x)) && m.list.some(x => /новая/.test(x)) && m.opts.some(o => /другие версии — отдельными жизнями \(1\)/.test(o.t)), '5б. две копии одной жизни в файле: берётся новая, старая — «другой ход жизни»', m);
    const dn = await pg.evaluate(async () => { const n = !!__click('другие версии — отдельными'); await __idle(); return { n, ids: vaultIndex().ids.length, charOk: vaultIndex().ids.every(id => readLife(id)) }; });
    check(dn.n && dn.ids === 2 && dn.charOk, '5б. «Импортировать, другие версии — отдельными жизнями» — обе жизни', dn);
    // Откат: запись второй жизни не прошла — ничего не записано, новая копия «перед возвратом» убрана.
    const ctx2 = await context(browser);
    const p2 = await openPage(ctx2);
    await p2.evaluate(() => { localStorage.clear(); s = null; intro(); });
    await pg.evaluate(async () => { localStorage.clear(); __born('ru'); await __years(1); __born('fr'); await __years(1); });
    const F1 = await download(pg, () => exportLives());
    m = await pickFile(p2, F1.file); await p2.evaluate(() => __click('^Импортировать'));
    const ids = await p2.evaluate(async () => { await __idle(); __close(); return vaultIndex().ids; });
    await pg.evaluate(async id => { loadCharacter(id); __close(); await __years(1); }, ids[0]);
    const F2 = await download(pg, () => exportLives());
    await p2.evaluate(async id => { deleteLife17(id); __close(); await __idle(); }, ids[1]);
    const snap = await p2.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
    m = await pickFile(p2, F2.file);
    const rb = await p2.evaluate(async id2 => {
      const base = setWithRoom275; setWithRoom275 = function (k, v, id) { if (k === 'life-character-' + id2) throw new Error('boom'); return base.call(this, k, v, id); };
      try { __click('^Импортировать'); } finally { setWithRoom275 = base; }
      await __idle(); const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return { o, toast: __toast() };
    }, ids[1]);
    const diff = [...new Set([...Object.keys(snap), ...Object.keys(rb.o)])].filter(k => snap[k] !== rb.o[k]);
    check(m.list.some(x => /в файле новее/.test(x)) && !diff.length && /Ничего не записано/.test(rb.toast), '5б. запись не прошла — хранилище как было (и без новой копии «перед возвратом»), сказано честно', { diff, toast: rb.toast });
    const errs = [...pg.__errors, ...p2.__errors].filter(e => !KNOWN_ERRORS.test(e));
    check(!errs.length, '5б. без ошибок на странице', errs.slice(0, 3));
    await ctx.close(); await ctx2.close();
  });

  // ---------- 8. Место (localStorage) ----------
  await section('8. место', async () => {
    if (!LS) { console.log('skip 8. место — имитация квоты localStorage, проверяется с STORE=off'); return; }
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(async () => { localStorage.clear(); __born('fr'); await __years(3); });
    const r = await pg.evaluate(async () => {
      const n0 = __points().length, sp = space27566();
      localStorage.setItem('filler27574', 'x'.repeat(Math.floor((sp.quota * .62 - sp.total) / 2)));
      /* 275.75: сама жизнь (основная запись и резервная копия) за два года растёт — это не ранние копии; её рост из доли вычитаем */
      const lifeB = () => ['', '-backup'].reduce((n, x) => n + 2 * (localStorage.getItem('life-character-' + s.saveId + x) || '').length, 0), L0 = lifeB();
      const b0 = __points(), before = b0.length; await __years(2); const after = __points().length, grow = Math.max(0, lifeB() - L0) / space27566().quota, share = space27566().share - grow, added = __points().filter(k => !b0.includes(k)).length;
      localStorage.removeItem('filler27574');
      // Нет места при записи жизни: сперва уходят ранние копии.
      await __years(2); const had = __points().length;
      const set = Storage.prototype.setItem; let thrown = 0;
      Storage.prototype.setItem = function (k, v) { if (k.startsWith('life-character-') && !k.endsWith('-backup') && __points().length) { thrown++; throw new DOMException('Квота', 'QuotaExceededError'); } return set.call(this, k, v); };
      let ok = false;
      try { s.flags.q27574 = 1; save(); ok = flushSave264(); } finally { Storage.prototype.setItem = set; }
      return { n0, before, after, share, grow, added, had, thrown, ok, left: __points().length, state: status275.state, back: !!localStorage.getItem('life-character-' + s.saveId + '-backup') };
    });
    check(r.n0 >= 3 && r.after <= r.before && (r.share <= .601 || r.added === 0), '8. занято около 60% — ранние копии сверх 60% места не растут (новая — только вместо старых этой жизни)', r);
    check(r.had > 0 && r.thrown >= 1 && r.ok && r.left === 0 && r.state === 'saved' && r.back, '8. нет места — сперва уходят ранние копии, запись проходит, резервная копия цела', r);
    await ctx.close();
  });

  // ---------- 9. Откат на прежнюю сборку ----------
  await section('9. откат', async () => {
    if (LS || BASE) { console.log('skip 9. откат — только с базой'); return; }
    if (!OLD_BOOT) { check(false, '9. откат — нет git ' + OLD_REF + ' (задайте OLD_REF)'); return; } /* 532: не пропускать молча */
    let old = false;
    const ctx = await context(browser, { old: () => old });
    const pg = await openPage(ctx);
    await pg.evaluate(async () => { localStorage.clear(); __born('es'); await __years(3); });
    const a = await pg.evaluate(() => ({ id: s.saveId, t: s.clock.ticks, n: __points().length }));
    old = true; await reload(pg);
    const o = await pg.evaluate(async () => { const r = { id: s?.saveId, t: s?.clock?.ticks, see: __points(s?.saveId).filter(k => localStorage.getItem(k) != null).length, f27574: typeof pointsMenu27574 }; __month(2); __flush(); await __idle(); r.t2 = s.clock.ticks; return r; });
    check(o.id === a.id && o.t === a.t && o.f27574 === 'undefined' && o.see === 0, '9. прежняя сборка открывает ту же жизнь, ранних копий не видит', { a, o });
    old = false; await reload(pg);
    const n = await pg.evaluate(() => ({ t: s.clock.ticks, n: __points().length }));
    check(n.t === o.t2 && n.n === a.n, '9. снова новая сборка: сыгранное в прежней на месте, ранние копии целы', { n, a, o });
    const errs = pg.__errors.filter(e => !KNOWN_ERRORS.test(e));
    check(!errs.length, '9. без ошибок на странице', errs.slice(0, 3));
    await ctx.close();
  });

  // ---------- FIXTURE ----------
  if (process.env.FIXTURE) await section('FIXTURE. снимок прежней сборки', async () => {
    const snap = JSON.parse(fs.readFileSync(process.env.FIXTURE, 'utf8'));
    const ids = JSON.parse(snap['life-vault-v1']).ids;
    const ctx = await context(browser, { seed: snap });
    const pg = await openPage(ctx);
    await pg.waitForTimeout(800);
    const r = await pg.evaluate(ids => ({ n: ids.filter(id => readLife(id)).length, open: !!s }), ids);
    check(r.n === ids.length && r.open, 'FIXTURE. жизни прежней сборки читаются, открыта жизнь', r);
    const d = await download(pg, () => exportLives());
    const data = JSON.parse(fs.readFileSync(d.file, 'utf8'));
    check(data.toc.length === ids.length && data.lives.every((l, i) => fp(JSON.stringify(l)) === data.toc[i].sum), 'FIXTURE. копия с оглавлением всех жизней, суммы сходятся', data.toc.length);
    const m = await pickFile(pg, d.file);
    check(m.list.length === ids.length && m.list.every(x => /уже есть/.test(x)), 'FIXTURE. её же импорт — всё «уже есть»', m.list);
    await ctx.close();
  });

  await browser.close();
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
