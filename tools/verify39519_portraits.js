// Проверки сборки 395.19 «Последние старые портреты» (fixes39519.js).
//   node tools/verify39519_portraits.js        BASE=1 — без fixes39519.js (падает: картинки прежние, семь портретов выдаются новым людям)
// Что проверяется:
// • у человека с одним из семи неперерисованных портретов (1-06, 4-04, 4-05, in-164-04, no-105-02, no-164-02, za-164-04) на 1, 4, 8, 13, 25, 50, 70 лет
//   картинка — та же, что у человека с выбранным портретом новой рисовки (детские стадии — по его таблицам), адрес — ?v= выбранного;
// • p.portrait33.id в сохранении не меняется (и после месяцев игры);
// • новым людям за тысячи назначений эти семь не выпадают; в галерее создания жизни их нет;
// • 395.20: шесть из семи перерисованы и с подмены сняты — проверяются те, что остались в portraitSub39519 (4-04);
// • выбранные портреты — в новой рисовке (imageVersion 39…), того же пола; ошибок на странице нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const SUB = { '1-06': '3-02', '4-04': '5-05', '4-05': 'tr-131-01', 'in-164-04': 'mixed-231-1-2', 'no-105-02': 'pl-230-2-3', 'no-164-02': '5-02', 'za-164-04': 'mixed-231-2-3' };
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.addInitScript(() => { window.__inf294Off = true; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'image/webp' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes39519\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' ')));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')", null, { timeout: 60000 });
  // 395.20: подмены, которые остались (перерисованные 395.20 сняты с portraitSub39519)
  const live = await pg.evaluate(() => typeof portraitSub39519 === 'undefined' ? null : Object.fromEntries(Object.entries(portraitSub39519).map(([a, b]) => [a.replace('portrait-', ''), b.replace('portrait-', '')])));
  if (live) { for (const k of Object.keys(SUB)) if (!(k in live)) delete SUB[k]; }
  const g = await pg.evaluate(() => (typeof creationPool36 === 'function' ? creationPool36() : []).map(a => a.id));
  await pg.evaluate(() => {
    const n0 = Date.now(); let k = 0; Date.now = () => n0 + (k++);
    const e = document.getElementById('country'); if (e) { e.value = 'ru'; e.dispatchEvent(new Event('change', { bubbles: true })); }
    [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click();
  });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock", null, { timeout: 60000 });

  const t = await pg.evaluate((SUB) => {
    const AGES = [1, 4, 8, 13, 25, 50, 70];
    const out = { img: [], ver: [], kind: [], html: [] };
    for (const [o, n] of Object.entries(SUB)) {
      const old = 'portrait-' + o, nu = 'portrait-' + n, A = portraitCatalog33.find(x => x.id === nu);
      if (!A) { out.kind.push([nu, 'нет']); continue; }
      if (!/^39/.test(String(A.imageVersion || '')) || A.presentation !== 'm') out.kind.push([nu, A.imageVersion, A.presentation]);
      for (const age of AGES) for (let k = 0; k < 3; k++) {
        const a = { id: 'o' + k + o, name: 'Тест', age, gender: 'm', portrait33: { id: old } }, b = { id: 'o' + k + o, name: 'Тест', age, gender: 'm', portrait33: { id: nu } };
        const fa = portraitImage34(a), fb = portraitImage34(b);
        if (!fa || fa !== fb || !fa.includes('/' + nu + '/')) out.img.push([o, age, fa, fb]);
      }
      const h = portraitHTML33({ id: 'x', name: 'Тест', age: 30, gender: 'm', portrait33: { id: old } }, 'x');
      if (!h.includes('/' + nu + '/') || !h.includes('?v=' + A.imageVersion)) out.html.push([o, h.slice(0, 200)]);
    }
    // Новые люди: тысячи назначений.
    const olds = Object.keys(SUB).map(x => 'portrait-' + x);
    let hit = [], n = 0;
    const pool = [...portraitPool33({ gender: 'm' }), ...portraitPool33({ gender: 'f' })].map(a => a.id);
    for (let i = 0; i < 3000; i++) {
      const p = { id: 't39519-' + i, name: 'Имя' + i, gender: i % 2 ? 'm' : 'f', age: 20 + i % 40, origins: [['русское'], ['зулусское'], ['хинди'], ['норвежское']][i % 4] };
      try { assignPortrait33(p); } catch (e) { hit.push(String(e.message)); break; }
      if (p.portrait33) n++;
      if (olds.includes(p.portrait33?.id)) hit.push(p.portrait33.id);
    }
    out.assign = { n, hit: hit.slice(0, 5), pool: pool.filter(id => olds.includes(id)) };
    // Человек сохранения с прежним портретом: id не меняется после отрисовки и ensurePortraits33.
    const q = s.people.find(p => p.gender === 'm' && p.alive !== false) || s.people[0];
    q.portrait33 = { id: 'portrait-' + Object.keys(SUB)[0], assigned: 0, source: 'variety49' }; out.keepId = q.id; out.keepPid = q.portrait33.id;
    return out;
  }, SUB);
  check('картинка у человека с одним из семи портретов — та же, что у выбранного портрета (1, 4, 8, 13, 25, 50, 70 лет)', !t.img.length, t.img.slice(0, 5));
  check('выбранные портреты — новой рисовки (imageVersion 39…), мужские', !t.kind.length, t.kind);
  check('portraitHTML33 — файл выбранного портрета и его ?v=', !t.html.length, t.html.slice(0, 3));
  check('новым людям за ' + t.assign.n + ' назначений семь не выпали, в пуле их нет (' + Object.keys(SUB).join(', ') + ')', Object.keys(SUB).length > 0 && t.assign.n > 2500 && !t.assign.hit.length && !t.assign.pool.length, t.assign);
  check('в галерее создания жизни семи нет (' + g.length + ' портретов)', g.length > 50 && !g.some(id => Object.keys(SUB).includes(id.replace('portrait-', ''))), g.length);

  await pg.evaluate(() => { try { ensurePortraits33(); } catch (e) {} render(); for (let i = 0; i < 3; i++) { try { advanceMonth(); } catch (e) {} } render(); });
  const keep = await pg.evaluate(id => s.people.find(p => p.id === id)?.portrait33?.id, t.keepId);
  check('p.portrait33.id в сохранении прежний после отрисовки и трёх месяцев', keep === t.keepPid, keep);
  check('ошибок на странице нет', !errors.length, errors.slice(0, 3));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
