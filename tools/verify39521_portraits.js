// Проверки сборки 395.21 «Новые портреты XIII» (fixes39521.js, fixes39521-data.js), вместе с тем, что 395.20 осталась целой.
//   node tools/verify39521_portraits.js        BASE=1 — без fixes39521.js и fixes39521-data.js (падает: новых нет)
// Что проверяется:
// • файлы всех 7 стадий у 60 новых на месте, с альфой, по краям прозрачно; одинаковых картинок в portraits34 нет; все — в offline-assets.json;
// • номера 107…164, 168, 169, id и номера серии 300 во всём каталоге не повторяются;
// • portraitImage34 на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии; imageVersion '39521' только у них;
// • новые — не доноры подмены, регионы происхождений известны, есть в галерее и выдаются новым людям;
// • 395.20 цела: 48 новых и 6 перерисовок в каталоге и галерее; 4-04 подменён 5-05 и не выдаётся; псевдонимы не выдаются;
// • p.portrait33.id в сохранении не меняется; ошибок нет.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const DATA = fs.readFileSync(path.join(ROOT, 'fixes39521-data.js'), 'utf8');
const NEW = [...DATA.matchAll(/"id":"(portrait-[a-z]+-300-1-\d+)"/g)].map(m => m[1]);
const OLD20 = [...fs.readFileSync(path.join(ROOT, 'fixes39520-data.js'), 'utf8').matchAll(/"id":"(portrait-[a-z]+-300-1-\d+)"/g)].map(m => m[1]);
const REDRAW = ['no-105-02', 'za-164-04', '4-05', 'no-164-02', 'in-164-04', '1-06'].map(x => 'portrait-' + x);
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
import hashlib,glob
seen={}
for f in glob.glob('portraits34/*/*.webp'):
  h=hashlib.md5(open(f,'rb').read()).hexdigest()
  if h in seen and any('/%s/'%i in f or '/%s/'%i in seen[h] for i in ids): bad.append([f,'копия '+seen[h]])
  seen[h]=f
print(json.dumps(bad))`;
  let bad = ['?'];
  try { bad = JSON.parse(cp.execFileSync('python3', ['-c', py, JSON.stringify(NEW), JSON.stringify(ST)], { cwd: ROOT }).toString()); } catch (e) { bad = [String(e.message).slice(0, 300)]; }
  check('файлы 60 × 7 стадий на месте: RGBA, альфа, по краям и сверху прозрачно, высота 250–520', !bad.length, bad.slice(0, 5));
  const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
  const miss = ['fixes39521.js', 'fixes39521-data.js', ...NEW.flatMap(id => ST.map(s => 'portraits34/' + id + '/' + s + '.webp'))].filter(f => !assets.includes(f));
  check('новые файлы — в offline-assets.json', !BASE && !miss.length, miss.slice(0, 5));

  const nums = NEW.map(id => +id.split('-').pop());
  const WANT = [...Array.from({ length: 58 }, (_, i) => 107 + i), 168, 169];
  check('60 новых, номера 107…164, 168, 169 (165–167 и 170 убраны)', nums.join() === WANT.join() && !DATA.match(/-300-1-(16[567]|170)"/), [NEW.length, nums.slice(-6)]);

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
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes39521(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': rel.endsWith('.html') ? 'text/html' : rel.endsWith('.css') ? 'text/css' : 'text/javascript' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&typeof portraitImage34==='function'&&document.querySelector('#country')", null, { timeout: 60000 });
  const g = await pg.evaluate(() => (typeof creationPool36 === 'function' ? creationPool36() : []).map(a => a.id));
  const t = await pg.evaluate(([NEW, OLD20, REDRAW, ST]) => {
    const AGES = [1, 4, 8, 13, 25, 50, 70];
    const out = { wrong: [], ver: [], nw: [], reg: [], lost: [] };
    for (const id of NEW) {
      const a = portraitCatalog33.find(x => x.id === id);
      if (!a) { out.wrong.push([id, 'нет в каталоге']); out.nw.push([id, 0]); continue; }
      AGES.forEach((age, i) => {
        const want = 'portraits34/' + id + '/' + ST[i] + '.webp';
        for (let k = 0; k < 4; k++) { const f = portraitImage34({ id: 'v' + k, age, gender: a.presentation, portrait33: { id } }, a); if (f !== want) { out.wrong.push([id, age, f]); break; } }
      });
      if (a.imageVersion !== '39521') out.ver.push([id, a.imageVersion]);
      out.nw.push([id, 1, portraitDonorSkip27538.includes(id) && portraitTeenSkip27540.includes(id), Object.keys(a.origins100 || {}).length]);
      for (const o of Object.keys(a.origins100 || {})) if (!portraitRegion27540[o]) out.reg.push([id, o]);
    }
    for (const id of [...OLD20, ...REDRAW]) { const a = portraitCatalog33.find(x => x.id === id); if (!a || a.imageVersion !== '39520' || portraitAliases114.has(id) || (typeof portraitSub39519 !== 'undefined' && portraitSub39519[id])) out.lost.push(id); }
    const ids = portraitCatalog33.map(a => a.id);
    out.dupId = ids.filter((id, i) => ids.indexOf(id) !== i);
    const nums = ids.map(id => (id.match(/-300-1-(\d+)$/) || [])[1]).filter(Boolean);
    out.dupNum = nums.filter((n, i) => nums.indexOf(n) !== i);
    out.others = portraitCatalog33.filter(a => !NEW.includes(a.id) && a.imageVersion === '39521').length;
    out.aliases = [...portraitAliases114];
    out.keep404 = typeof portraitSub39519 !== 'undefined' && Object.keys(portraitSub39519).join() === 'portrait-4-04' && portraitAliases114.has('portrait-4-04');
    out.src = portraitHTML33({ id: 'x', name: 'Тест', age: 4, portrait33: { id: NEW[0] || 'portrait-4-05' } }, 'x');
    return out;
  }, [NEW, OLD20, REDRAW, ST]);
  check('portraitImage34 у 60 новых на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии', NEW.length === 60 && !t.wrong.length, t.wrong.slice(0, 5));
  check('imageVersion 39521 у 60 и только у них, адрес — ?v=39521', !t.ver.length && !t.others && /\?v=39521/.test(t.src), [t.ver, t.others, t.src.slice(0, 200)]);
  check('в каталоге по одному, с происхождением, не доноры подмены', t.nw.every(x => x[1] === 1 && x[2] === true && x[3] > 0), t.nw.filter(x => !(x[2] === true && x[3] > 0)).slice(0, 5));
  check('id и номера серии 300 во всём каталоге не повторяются', !t.dupId.length && !t.dupNum.length, [t.dupId, t.dupNum]);
  check('регионы происхождений новых известны (portraitRegion27540)', !t.reg.length, t.reg);
  check('395.20 цела: 48 новых и 6 перерисовок в каталоге, без подмен и запрета выдачи', OLD20.length === 48 && !t.lost.length, t.lost);
  const all = [...NEW, ...OLD20, ...REDRAW];
  check('в галерее — 60 новых и 54 из 395.20, без 4-04 и псевдонимов (' + g.length + ')', all.every(id => g.includes(id)) && !t.aliases.some(id => g.includes(id)), [all.filter(id => !g.includes(id)).slice(0, 5), g.length]);
  const css = fs.readFileSync(path.join(ROOT, 'oil39320.css'), 'utf8');
  check('«Масло»: ?v=39521 без наклейки — в тех же четырёх правилах, что ?v=39520', (css.match(/\?v=39521"\]/g) || []).length === 4 && (css.match(/\?v=39520"\]/g) || []).length === 4);

  await pg.evaluate(() => {
    const n0 = Date.now(); let k = 0; Date.now = () => n0 + (k++);
    const e = document.getElementById('country'); if (e) { e.value = 'ru'; e.dispatchEvent(new Event('change', { bubbles: true })); }
    [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click();
  });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock", null, { timeout: 60000 });
  const as = await pg.evaluate(([NEW, ALIASES]) => {
    const out = {};
    const origins = ['русское', 'зулусское', 'индийское', 'норвежское', 'японское', 'мексиканское', 'итальянское', 'турецкое', 'французское', 'польское', 'бразильское', 'ирландское'];
    const seen = {}; let n = 0;
    for (let i = 0; i < 9000; i++) {
      const p = { id: 't39521-' + i, name: 'Имя' + i, gender: (i >> 4) % 2 ? 'm' : 'f', age: 20 + i % 40, origins: [origins[i % origins.length]] };
      try { assignPortrait33(p); } catch (e) { out.err = String(e.message); break; }
      if (p.portrait33) { n++; seen[p.portrait33.id] = 1; }
    }
    out.assign = { n, nw: NEW.filter(id => seen[id]).length, banned: ALIASES.filter(id => seen[id]) };
    return out;
  }, [NEW, t.aliases]);
  check('4-04 — единственная подмена и не выдаётся', t.keep404, t.keep404);
  check('новым людям за ' + as.assign.n + ' назначений выпадают новые (' + as.assign.nw + ' из 60); убранные портреты не выдаются', !as.err && as.assign.n > 8000 && as.assign.nw >= 38 && !as.assign.banned.length, [as.err, as.assign]);
  const keepId = await pg.evaluate(() => { const ids = ['portrait-4-04', 'portrait-za-164-04', 'portrait-jp-300-1-67']; const qs = s.people.slice(0, 3); qs.forEach((q, i) => { q.portrait33 = { id: ids[i], assigned: 0, source: 'variety49' }; }); try { ensurePortraits33(); } catch (e) {} render(); for (let i = 0; i < 3; i++) { try { advanceMonth(); } catch (e) {} } render(); return qs.map((q, i) => q.portrait33 && q.portrait33.id === ids[i]); });
  check('p.portrait33.id из старого сохранения (4-04, перерисованный, из 395.20) прежний после трёх месяцев', keepId.length > 0 && keepId.every(Boolean), keepId);
  check('ошибок на странице нет', !errors.length, errors.slice(0, 3));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
