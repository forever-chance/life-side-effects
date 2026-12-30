// Проверки сборки 395.20 «Новые портреты XII» (fixes39520.js, fixes39520-data.js).
//   node tools/verify39520_portraits.js        BASE=1 — без fixes39520.js и fixes39520-data.js (падает: подмена 395.19 прежняя, новых нет)
// Что проверяется:
// • файлы всех 7 стадий у 6 перерисовок и 48 новых на месте, с альфой, по краям прозрачно; все — в offline-assets.json;
// • portraitImage34 на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии (у перерисовок — их же папка, не подмена 395.19);
// • у шести перерисованных строк подмены возраста 275.38/275.40/275.49 и срезанной макушки нет, подмены 395.19 нет, их снова выдают
//   новым людям и показывают в галерее; 4-04 по-прежнему подменён и не выдаётся;
// • imageVersion '39520' у 54 портретов и только у них, адрес — ?v=39520; «Масло» — ?v=39520 без наклейки;
// • каталог по рисунку (in-164-04 — каштановые, 1-06 — светлые), пол прежний; новые — не доноры подмены, регионы происхождений известны;
// • p.portrait33.id в сохранении не меняется; ошибок нет.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const REDRAW = ['no-105-02', 'za-164-04', '4-05', 'no-164-02', 'in-164-04', '1-06'].map(x => 'portrait-' + x);
const NEW = ['eg-300-1-59','it-300-1-60','es-300-1-61','tr-300-1-62','ar-300-1-63','de-300-1-64','za-300-1-65','fr-300-1-66','jp-300-1-67','us-300-1-68','ru-300-1-69','ma-300-1-70','br-300-1-71','uk-300-1-72','no-300-1-73','rs-300-1-74','pl-300-1-75','kr-300-1-76','uk-300-1-77','mx-300-1-78','in-300-1-79','pe-300-1-80','ar-300-1-81','ke-300-1-82','nl-300-1-83','cn-300-1-84','za-300-1-85','us-300-1-86','au-300-1-87','ca-300-1-88','ng-300-1-89','ma-300-1-90','za-300-1-91','fr-300-1-92','ph-300-1-93','pl-300-1-94','de-300-1-95','it-300-1-96','pl-300-1-97','uk-300-1-98','de-300-1-99','no-300-1-100','rs-300-1-101','tr-300-1-102','mx-300-1-103','us-300-1-104','ca-300-1-105','jm-300-1-106'].map(x => 'portrait-' + x);
const IDS = [...REDRAW, ...NEW];
const ST = ['baby', 'toddler', 'child', 'teen', 'adult', 'mature', 'senior'];
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };

(async () => {
  const py = `
import json,sys
import numpy as np
from PIL import Image
ids=json.loads(sys.argv[1]);st=json.loads(sys.argv[2]);bad=[]
for i in ids:
  for s in st:
    f='portraits34/%s/%s.webp'%(i,s)
    try: im=Image.open(f)
    except Exception as e: bad.append([f,'нет']);continue
    if im.mode!='RGBA': bad.append([f,im.mode]);continue
    a=np.array(im)[:,:,3]
    if a.max()<255 or (a==0).mean()<0.15: bad.append([f,'альфа']);continue
    if a[:3].max()>0 or a[:,:2].max()>0 or a[:,-2:].max()>0 or a[-2:].max()>0: bad.append([f,'край']);continue
    if im.height>520 or im.height<250: bad.append([f,im.size])
print(json.dumps(bad))`;
  let bad = ['?'];
  try { bad = JSON.parse(cp.execFileSync('python3', ['-c', py, JSON.stringify(IDS), JSON.stringify(ST)], { cwd: ROOT }).toString()); } catch (e) { bad = [String(e.message).slice(0, 300)]; }
  check('файлы 54 × 7 стадий на месте: RGBA, альфа, по краям и сверху прозрачно, высота 250–520', !bad.length, bad.slice(0, 5));
  const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
  const miss = ['fixes39520.js', 'fixes39520-data.js', ...NEW.flatMap(id => ST.map(s => 'portraits34/' + id + '/' + s + '.webp'))].filter(f => !assets.includes(f));
  check('новые файлы — в offline-assets.json', !BASE && !miss.length, miss.slice(0, 5));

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
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes39520(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': rel.endsWith('.html') ? 'text/html' : rel.endsWith('.css') ? 'text/css' : 'text/javascript' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&typeof portraitImage34==='function'&&document.querySelector('#country')", null, { timeout: 60000 });
  const g = await pg.evaluate(() => (typeof creationPool36 === 'function' ? creationPool36() : []).map(a => a.id));
  const t = await pg.evaluate(([IDS, REDRAW, NEW, ST]) => {
    const AGES = [1, 4, 8, 13, 25, 50, 70];
    const out = { wrong: [], rows: [], ver: [], meta: {}, others: 0, src: '', sub: [], nw: [], reg: [] };
    for (const id of IDS) {
      const a = portraitCatalog33.find(x => x.id === id);
      if (!a) { out.wrong.push([id, 'нет в каталоге']); continue; }
      AGES.forEach((age, i) => {
        const want = 'portraits34/' + id + '/' + ST[i] + '.webp';
        for (let k = 0; k < 4; k++) { const f = portraitImage34({ id: 'v' + k, age, gender: a.presentation, portrait33: { id } }, a); if (f !== want) { out.wrong.push([id, age, f]); break; } }
      });
      if (a.imageVersion !== '39520') out.ver.push([id, a.imageVersion]);
      out.meta[id] = [a.tone, a.naturalHair || null, portraitHair27540(a), a.presentation];
    }
    for (const id of REDRAW) {
      const k = id.replace('portrait-', ''), r38 = portraitKids27538[id];
      if ((r38 && (r38[0] !== 'toddler' || r38[1] !== 'child')) || portraitTeens27540[id] || portraitAges27549[id] || portraitTopCut27549.some(x => x.startsWith(k + '/'))) out.rows.push(id);
      if ((typeof portraitSub39519 !== 'undefined' && portraitSub39519[id]) || portraitAliases114.has(id)) out.sub.push(id);
      const h = portraitHTML33({ id: 'x', name: 'Тест', age: 30, gender: 'm', portrait33: { id } }, 'x');
      if (!h.includes('/' + id + '/') || !h.includes('?v=39520')) out.sub.push([id, h.slice(0, 160)]);
    }
    out.keep404 = typeof portraitSub39519 !== 'undefined' && portraitSub39519['portrait-4-04'] === 'portrait-5-05' && portraitAliases114.has('portrait-4-04');
    out.nw = NEW.map(id => { const a = portraitCatalog33.find(x => x.id === id); if (!a) return [id, 'нет']; return [id, portraitCatalog33.filter(x => x.id === id).length, a.imageVersion, portraitDonorSkip27538.includes(id) && portraitTeenSkip27540.includes(id), Object.keys(a.origins100 || {}).length]; });
    for (const id of NEW) { const a = portraitCatalog33.find(x => x.id === id); for (const o of Object.keys((a && a.origins100) || {})) if (!portraitRegion27540[o]) out.reg.push([id, o]); }
    out.others = portraitCatalog33.filter(a => !IDS.includes(a.id) && a.imageVersion === '39520').length;
    out.v18 = portraitCatalog33.filter(a => a.imageVersion === '39518').length;
    out.src = portraitHTML33({ id: 'x', name: 'Тест', age: 4, portrait33: { id: 'portrait-in-164-04' } }, 'x');
    return out;
  }, [IDS, REDRAW, NEW, ST]);
  check('portraitImage34 у 54 портретов на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии', !t.wrong.length, t.wrong.slice(0, 5));
  check('у шести перерисованных строк подмены возраста 275.38/275.40/275.49 и срезанной макушки нет', !t.rows.length, t.rows);
  check('у шести перерисованных подмены 395.19 нет, выдача не запрещена, картинка — своя, ?v=39520', !t.sub.length, t.sub);
  check('imageVersion 39520 у 54 и только у них, адрес — ?v=39520; новые 395.18 не тронуты (' + t.v18 + ')', !t.ver.length && !t.others && t.v18 >= 60 && /\?v=39520/.test(t.src), [t.ver, t.others, t.v18, t.src.slice(0, 200)]);
  const m = t.meta;
  check('каталог по рисунку: in-164-04 — каштановые (D), 1-06 — светлые (L), za-164-04 — тёмная кожа; шесть перерисованных — мужские', m['portrait-in-164-04'][1] === 'brown' && m['portrait-in-164-04'][2] === 'D' && m['portrait-1-06'][2] === 'L' && m['portrait-za-164-04'][0] === 'deep' && REDRAW.every(id => m[id][3] === 'm'), REDRAW.map(id => [id, m[id]]));
  check('48 новых серии 300 (eg-300-1-59 … jm-300-1-106): в каталоге по одному, imageVersion 39520, не доноры подмены, с происхождением', NEW.length === 48 && t.nw.every(x => x[1] === 1 && x[2] === '39520' && x[3] === true && x[4] > 0), t.nw.filter(x => !(x[1] === 1 && x[2] === '39520' && x[3] === true && x[4] > 0)));
  check('регионы происхождений новых известны (portraitRegion27540)', !t.reg.length, t.reg);
  check('в галерее создания жизни — шесть перерисованных и новые, без 4-04 (' + g.length + ')', REDRAW.every(id => g.includes(id)) && NEW.filter(id => g.includes(id)).length === 48 && !g.includes('portrait-4-04'), g.length);
  const css = fs.readFileSync(path.join(ROOT, 'oil39320.css'), 'utf8');
  check('«Масло»: ?v=39520 без наклейки — в тех же четырёх правилах, что ?v=39518', (css.match(/\?v=39520"\]/g) || []).length === 4 && (css.match(/\?v=39518"\]/g) || []).length === 4);

  await pg.evaluate(() => {
    const n0 = Date.now(); let k = 0; Date.now = () => n0 + (k++);
    const e = document.getElementById('country'); if (e) { e.value = 'ru'; e.dispatchEvent(new Event('change', { bubbles: true })); }
    [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click();
  });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock", null, { timeout: 60000 });
  const as = await pg.evaluate(([REDRAW, NEW]) => {
    const out = {};
    // Новые люди: перерисованные и новые снова выпадают, 4-04 — нет.
    const seen = {}; let n = 0;
    for (let i = 0; i < 4000; i++) {
      const p = { id: 't39520-' + i, name: 'Имя' + i, gender: i % 2 ? 'm' : 'f', age: 20 + i % 40, origins: [['русское'], ['зулусское'], ['индийское'], ['норвежское'], ['японское'], ['мексиканское']][i % 6] };
      try { assignPortrait33(p); } catch (e) { out.err = String(e.message); break; }
      if (p.portrait33) { n++; seen[p.portrait33.id] = (seen[p.portrait33.id] || 0) + 1; }
    }
    out.assign = { n, redraw: REDRAW.filter(id => seen[id]).length, nw: NEW.filter(id => seen[id]).length, old404: seen['portrait-4-04'] || 0 };
    return out;
  }, [REDRAW, NEW]);
  t.assign = as.assign; t.err = as.err;
  check('4-04 по-прежнему подменён 5-05 и не выдаётся', t.keep404 && t.assign.old404 === 0, [t.keep404, t.assign.old404]);
  check('новым людям за ' + t.assign.n + ' назначений выпадают перерисованные (' + t.assign.redraw + ' из 6) и новые (' + t.assign.nw + ' из 48)', !t.err && t.assign.n > 3500 && t.assign.redraw >= 4 && t.assign.nw >= 30, [t.err, t.assign]);
  const keepId = await pg.evaluate(() => { const q = s.people.find(p => p.gender === 'm' && p.alive !== false) || s.people[0]; q.portrait33 = { id: 'portrait-za-164-04', assigned: 0, source: 'variety49' }; try { ensurePortraits33(); } catch (e) {} render(); for (let i = 0; i < 3; i++) { try { advanceMonth(); } catch (e) {} } render(); return q.portrait33 && q.portrait33.id; });
  check('p.portrait33.id в сохранении прежний после отрисовки и трёх месяцев', keepId === 'portrait-za-164-04', keepId);
  check('ошибок на странице нет', !errors.length, errors.slice(0, 3));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
