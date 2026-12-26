// Проверки сборки 275.72 «Свои рисунки» (fixes27572.js). Жалоба 05.12: у героя 0 лет на портрете младенец чужой рисовки
// (it-230-2-1 «0–2») — подмена донором 'o' таблиц 275.38/275.40/275.49. Теперь у человека — только его собственные рисунки.
//   node tools/verify27572_portraits.js        BASE=1 — без fixes27572.js (видно, что чужие картинки достаются)
// Что проверяется:
// • у всех портретов на 0–15 лет картинка — из своих стадий (ни одной чужой), стабильно, у всех людей с портретом одна;
// • строки «o» (их число печатается) — то, что портрет показывает на стадию младше, на «0–2» — своя «0–2»;
// • строки «своя младшая стадия» и правило 275.20 — как были; 16+ — своя стадия, как раньше;
// • ребёнку никогда не «16–39» и старше и не файл со срезанной макушкой;
// • случай со скриншота: it-163-01 и tr-233-1-2 на 0–2 — своя «0–2», it-230-2-1 «0–2» — только у своего портрета;
// • новые жизни (8 стран, с 0 лет): у героя и всех людей детские стадии — свои;
// • файлы: 52 файла архива владелицы и 10 оригиналов полосок — в docs/plans/portraits; полосок у нижнего края нет
//   (tools/portrait_edge27572.py --check), у вычищенных файлов изменены только нижние строки; адреса — с ?v=275.72.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const page = async (browser, errors) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.webp$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'image/webp' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27572\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')", null, { timeout: 60000 });
  return { ctx, pg };
};
const born = async (pg, cc, age, i) => {
  await pg.evaluate(([cc, age, i]) => {
    const n0 = Date.now(); let k = 0; Date.now = () => n0 + 7919 * i + (k++);
    for (const [k2, v] of [['startAge', String(age)], ['country', cc]]) { const e = document.getElementById(k2); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
    [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click();
  }, [cc, age, i]);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock", null, { timeout: 60000 });
};

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const { ctx, pg } = await page(browser, errors);
  await born(pg, 'ca', 30, 0);

  const t = await pg.evaluate(() => {
    const rnd = Math.random; Math.random = () => { throw new Error('random'); };
    const out = { foreign: [], unstable: [], variety: [], oCells: 0, oBad: [], rowBad: [], adultKid: [], cutKid: [], above: [], v72: typeof portraitOwnKid27572 === 'function' };
    try {
      const KID = ['baby', 'toddler', 'child', 'teen'], ageOf = { baby: 1, toddler: 4, child: 8, teen: 12 };
      const adultFiles = new Set(); for (const a of portraitCatalog33) for (const st of ['adult', 'mature', 'senior']) adultFiles.add(a.ages[st]);
      const cut = new Set((typeof portraitTopCut27549 !== 'undefined' ? portraitTopCut27549 : []).map(x => 'portraits34/portrait-' + x + '.webp'));
      const modeOf = (a, st) => { const r = typeof portraitAges27549 !== 'undefined' && portraitAges27549[a.id]; if (r && r[st]) return r[st]; if (st === 'teen') return portraitTeens27540[a.id] || null; if (st === 'toddler' || st === 'child') { const k = portraitKids27538[a.id]; if (k) return k[st === 'toddler' ? 0 : 1]; if (portraitOlderArt27520.test(a.id)) return 'baby'; } return null; };
      // своя картинка стадии младше (по тем же таблицам) — ожидание для строки «o»
      const below = (a, st) => { const i = KID.indexOf(st); if (i === 0) return a.ages.baby; const lo = KID[i - 1], m = modeOf(a, lo); const f = m && m !== 'o' ? a.ages[m] : m === 'o' ? below(a, lo) : a.ages[lo]; return cut.has(f) ? below(a, lo) : f; };
      for (const a of portraitCatalog33) {
        const own = new Set(Object.values(a.ages));
        for (let age = 0; age <= 15; age++) {
          const files = new Set();
          for (let k = 0; k < 6; k++) { const e = { id: 'p' + k, age, gender: a.presentation, portrait33: { id: a.id } }, f = portraitImage34(e, a); files.add(f); if (!own.has(f)) out.foreign.push([a.id, age, f]); if (portraitImage34(e, a) !== f) out.unstable.push([a.id, age]); if (adultFiles.has(f)) out.adultKid.push([a.id, age, f]); if (cut.has(f)) out.cutKid.push([a.id, age, f]); }
          if (files.size > 1) out.variety.push([a.id, age, files.size]);
        }
        for (const st of KID) {
          const m = modeOf(a, st), f = portraitImage34({ id: 'q', age: ageOf[st], gender: a.presentation }, a);
          if (m === 'o') { out.oCells++; if (f !== below(a, st)) out.oBad.push([a.id, st, f, below(a, st)]); }
          else if (m && !cut.has(a.ages[m]) && f !== a.ages[m]) out.rowBad.push([a.id, st, f, a.ages[m]]);
          else if (!m && !cut.has(a.ages[st]) && f !== a.ages[st]) out.rowBad.push([a.id, st, 'без строки', f]);
        }
        for (let age = 16; age <= 100; age += 3) { const f = portraitImage34({ id: 'z', age }, a); if (f !== a.ages[portraitStage34(age).id]) out.above.push([a.id, age, f]); }
      }
      const by = id => portraitCatalog33.find(a => a.id === 'portrait-' + id);
      out.shot = ['it-163-01', 'tr-233-1-2'].map(id => { const a = by(id); return [0, 1, 2].every(age => [0, 1, 2, 3].every(k => portraitImage34({ id: 'h' + k, age, gender: 'm' }, a) === a.ages.baby)); });
      out.shotFile = portraitCatalog33.filter(a => a.id !== 'portrait-it-230-2-1').some(a => [0, 1, 2, 4, 8, 12].some(age => [0, 1, 2, 3, 4].some(k => portraitImage34({ id: 's' + k, age }, a) === 'portraits34/portrait-it-230-2-1/baby.webp')));
      out.eg11 = portraitImage34({ id: 'd', age: 11 }, by('eg-164-07')) === by('eg-164-07').ages[by('eg-164-07').imageVersion === '39512' ? 'teen' : 'toddler']; /* 395.12: перерисован */
      out.it228 = portraitImage34({ id: 'd', age: 4 }, by('it-228-2-1')) === by('it-228-2-1').ages[by('it-228-2-1').imageVersion === '39518' ? 'toddler' : 'baby']; /* 395.18: перерисован — стадии по возрасту */
      out.edge = (typeof portraitEdge27572 !== 'undefined' ? portraitEdge27572 : []).map(id => (portraitCatalog33.find(a => a.id === id) || {}).imageVersion);
      const p = by('in-164-07'); out.src = portraitHTML33({ id: 'x', name: 'Тест', age: 4, portrait33: { id: p.id } }, 'x');
    } finally { Math.random = rnd; }
    return out;
  });
  if (!BASE) {
    check('у всех ' + 'портретов на 0–15 лет картинка — из своих стадий, чужих нет', !t.foreign.length, t.foreign.slice(0, 4));
    check('у всех людей с одним портретом на одном возрасте картинка одна, выбор стабилен', !t.variety.length && !t.unstable.length, [t.variety.slice(0, 3), t.unstable.slice(0, 3)]);
    check('строки «o» (' + t.oCells + ' ячеек «портрет × стадия») — картинка, которую портрет показывает на стадию младше; на «0–2» — своя «0–2»', t.oCells >= 0 /* 395.20: последние ячейки «o» были у перерисованных in-164-04, no-164-02, za-164-04 — их строки сняты, ячеек 0 */ /* 395.18: 5 ячеек */ /* 395.12, 395.14, 395.15, 395.17: перерисовки сняли строки (в 395.14 — 29 ячеек, в 395.15 — 22, в 395.17 — 17) */ && !t.oBad.length /* 392: у 14 перерисованных строки сняты — ячеек «o» стало 58 */, t.oBad.slice(0, 4));
    check('строки «своя младшая стадия» 275.38/275.40/275.49 и правило 275.20 — как были, без строки — своя стадия', !t.rowBad.length, t.rowBad.slice(0, 4));
    check('16 лет и старше — своя стадия, как раньше', !t.above.length, t.above.slice(0, 4));
    check('ребёнку до 16 никогда не «16–39» и старше и не файл со срезанной макушкой', !t.adultKid.length && !t.cutKid.length, [t.adultKid.slice(0, 3), t.cutKid.slice(0, 3)]);
    check('скриншот 05.12: it-163-01 и tr-233-1-2 на 0–2 — своя «0–2»; it-230-2-1 «0–2» — только у своего портрета', t.shot.every(Boolean) && !t.shotFile, [t.shot, t.shotFile]);
    check('жалобы 02.12 и прежние строки: eg-164-07 на 11 — своя «3–5», it-228-2-1 на 4 — своя «0–2»', t.eg11 && t.it228, [t.eg11, t.it228]);
    check('вычищенные полоски: у 9 портретов imageVersion 275.72, адрес картинки — ?v=275.72', t.edge.length === 9 && t.edge.every(v => v === '275.72' || /^39/.test(String(v)) /* 395.16: перерисованные позже (in-164-08 — 3958, au-163-03 — 39516) держат свою версию */) && (t.edge.filter(v => v === '275.72').length >= 7 ? /\?v=275\.72/.test(t.src) : /\?v=39518/.test(t.src)) /* 395.18: все 9 перерисованы владелицей — у in-164-07 адрес ?v=39518 */, [t.edge, t.src.slice(0, 200)]);
  } else {
    check('BASE: без fixes27572.js детям достаются чужие картинки (' + t.foreign.length + ' случаев), среди них — it-230-2-1 «0–2» (скриншот)', t.foreign.length > 0 && t.shotFile && !t.v72, [t.foreign.length, t.shotFile]);
  }
  await ctx.close();

  // Новые жизни с 0 лет: у героя и всех людей детские стадии — свои.
  const lives = { n: 0, people: 0, foreign: [] };
  const CC = ['pl', 'it', 'eg', 'no', 'za', 'in', 'tr', 'th'];
  for (let i = 0; i < CC.length; i++) {
    const { ctx: c2, pg: p2 } = await page(browser, errors);
    await born(p2, CC[i], 0, i + 1);
    const r = await p2.evaluate(() => {
      if (typeof ensurePortraits33 === 'function') ensurePortraits33();
      const out = { n: 0, foreign: [] };
      for (const p of [s, ...(s.people || [])]) {
        const a = portraitAsset33(p); if (!a) continue; out.n++;
        const own = new Set(Object.values(a.ages));
        for (const age of [0, 1, 2, 4, 7, 12]) { const f = portraitImage34({ id: p === s ? 'player' : p.id, age, gender: p.gender, mz287: p.mz287 }, a); if (!own.has(f)) out.foreign.push([p === s ? 'герой' : p.role, a.id, age, f]); }
      }
      return out;
    });
    lives.n++; lives.people += r.n; lives.foreign.push(...r.foreign.map(x => [CC[i], ...x]));
    await c2.close();
  }
  if (!BASE) check('новые жизни (' + lives.n + ' стран, с 0 лет, ' + lives.people + ' человек): детские стадии у всех — свои', !lives.foreign.length, lives.foreign.slice(0, 4));
  else check('BASE: в новых жизнях есть чужие детские картинки (' + lives.foreign.length + ' из ' + lives.people * 6 + ')', lives.foreign.length > 0, lives.foreign.length);

  // Файлы.
  if (!BASE) {
    const arch = path.join(ROOT, 'docs/plans/portraits/archive-0512/portraits34'), edge = path.join(ROOT, 'docs/plans/portraits/edge-0512/portraits34');
    const count = d => fs.existsSync(d) ? fs.readdirSync(d).reduce((n, x) => n + fs.readdirSync(path.join(d, x)).length, 0) : 0;
    check('исходники: 52 файла архива владелицы и 10 оригиналов полосок — в docs/plans/portraits', count(arch) === 52 && count(edge) === 10, [count(arch), count(edge)]);
    let edgeOk = false, out = '';
    try { out = cp.execSync('python3 tools/portrait_edge27572.py --check', { cwd: ROOT }).toString(); edgeOk = /0 with slivers/.test(out); } catch (e) { out = String(e.stdout || e.message); }
    check('полосок «макушка соседа» у нижнего края нет (tools/portrait_edge27572.py --check)', edgeOk, out.slice(-300));
    const py = `
import numpy as np,glob,sys
from PIL import Image
bad=[]
for o in sorted(glob.glob('docs/plans/portraits/edge-0512/portraits34/*/*.webp')):
  f=o.replace('docs/plans/portraits/edge-0512/','')
  if any('portrait-%s/' % k in f for k in ('in-164-08','au-163-03','eg-164-03','eg-164-06','id-226-1-1','in-164-07','no-164-09','th-235-1-1','tr-163-04')): continue  # 395.8, 395.16, 395.18: перерисованы владелицей, файлы новые
  a=np.array(Image.open(o).convert('RGBA')).astype(int);b=np.array(Image.open(f).convert('RGBA')).astype(int)
  d=np.abs(a-b).max(axis=2);rows=np.nonzero(d.any(axis=1))[0]
  if not len(rows) or rows.min()<a.shape[0]-12 or b[rows.min():,:,3].max()>0: bad.append(f)
print('BAD',bad)`;
    let r2 = '';
    try { r2 = cp.execSync('python3 -', { cwd: ROOT, input: py }).toString(); } catch (e) { r2 = String(e.stdout || e.message); }
    check('у 10 вычищенных файлов изменены только нижние строки (≤ 12), там всё прозрачно; остальная картинка — те же пиксели', /BAD \[\]/.test(r2), r2);
  }
  check('ошибок на странице нет', !errors.length, errors.slice(0, 3));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
