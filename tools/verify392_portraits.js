// Проверки сборки 392 «Новые портреты I» (fixes392.js, перерисовки 14 портретов в папках старых id).
//   node tools/verify392_portraits.js        BASE=1 — без fixes392.js (падает: детям отдаются подмены прежних таблиц)
// Что проверяется:
// • файлы всех 7 стадий у 14 портретов на месте, с альфой, по краям прозрачно, сверху пусто (не «срезанная макушка»);
// • portraitImage34 на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии, у разных людей одинаково;
// • строк подмены возраста (у серий 162–164 строка 275.38 — ['toddler', 'child'], своя стадия) 275.38/275.40/275.49 и срезанной макушки у этих id нет; imageVersion '392' в адресе картинки;
// • каталог по новому рисунку: 4-07, no-164-07 — каштановые/русые, it-230-1-3 и it-228-2-3 — тёмные, ma-229-1-3 — тёмная кожа;
// • остальные портреты не тронуты (imageVersion и строки таблиц прежние).
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const IDS = ['5-01', 'ma-229-1-3', 'eg-162-10', 'id-226-1-4', 'za-163-08', 'eg-164-02', 'mixed-231-2-1', '4-07', 'no-164-07', 'it-230-1-3', '5-09', 'it-228-2-3', 'mixed-231-2-2', 'pl-163-05'].map(x => 'portrait-' + x);
const ST = ['baby', 'toddler', 'child', 'teen', 'adult', 'mature', 'senior'];
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };

(async () => {
  // Файлы.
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
  check('файлы 14 × 7 стадий на месте: RGBA, альфа, по краям и сверху прозрачно, высота 250–520', !bad.length, bad.slice(0, 5));

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'image/webp' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes392\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': rel.endsWith('.html') ? 'text/html' : 'text/javascript' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&typeof portraitImage34==='function'", null, { timeout: 60000 });
  const t = await pg.evaluate(([IDS, ST]) => {
    const out = { wrong: [], stage: [], rows: [], ver: [], meta: {}, others: 0, src: '' };
    const AGES = [1, 4, 8, 13, 25, 50, 70];
    for (const id of IDS) {
      const a = portraitCatalog33.find(x => x.id === id);
      if (!a) { out.wrong.push([id, 'нет в каталоге']); continue; }
      AGES.forEach((age, i) => {
        if (portraitStage34(age).id !== ST[i]) out.stage.push([age, portraitStage34(age).id]);
        const want = 'portraits34/' + id + '/' + ST[i] + '.webp';
        for (let k = 0; k < 4; k++) { const f = portraitImage34({ id: 'v' + k, age, gender: a.presentation, portrait33: { id } }, a); if (f !== want) { out.wrong.push([id, age, f]); break; } }
      });
      const k = id.replace('portrait-', '');
      const r38 = portraitKids27538[id];
      if ((r38 && (r38[0] !== 'toddler' || r38[1] !== 'child')) || portraitTeens27540[id] || portraitAges27549[id] || portraitTopCut27549.some(x => x.startsWith(k + '/'))) out.rows.push(id);
      if (a.imageVersion !== '392' && !(a.imageVersion === '3958' && ['portrait-5-01', 'portrait-eg-164-02'].includes(id))) out.ver.push([id, a.imageVersion]); /* 395.8: 5-01 и eg-164-02 перерисованы ещё раз — версия 3958 */
      out.meta[id] = [a.tone, a.naturalHair || null];
    }
    out.others = portraitCatalog33.filter(a => !IDS.includes(a.id) && a.imageVersion === '392').length;
    out.kidsLeft = Object.keys(portraitKids27538).filter(id => !IDS.includes(id)).length;
    out.agesLeft = Object.keys(portraitAges27549).length;
    out.src = portraitHTML33({ id: 'x', name: 'Тест', age: 4, portrait33: { id: 'portrait-eg-162-10' } }, 'x');
    return out;
  }, [IDS, ST]);
  check('стадии по возрасту: 1, 4, 8, 13, 25, 50, 70 → 0–2 … 60+', !t.stage.length, t.stage);
  check('portraitImage34 у 14 портретов на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии', !t.wrong.length, t.wrong.slice(0, 5));
  check('строк подмены возраста 275.38/275.40/275.49 и срезанной макушки у этих id нет', !t.rows.length, t.rows);
  check('imageVersion 392 у всех 14 и только у них, адрес картинки — ?v=392', !t.ver.length && !t.others && /\?v=392/.test(t.src), [t.ver, t.others, t.src.slice(0, 200)]);
  const m = t.meta;
  check('каталог по рисунку: 4-07 и no-164-07 — каштановые, it-230-1-3 и it-228-2-3 — тёмные, ma-229-1-3 — тёмная кожа', m['portrait-4-07'][1] === 'brown' && m['portrait-no-164-07'][1] === 'brown' && m['portrait-it-230-1-3'][1] === 'dark' && m['portrait-it-228-2-3'][1] === 'dark' && m['portrait-ma-229-1-3'][0] === 'deep', m);
  check('строки таблиц у других портретов остались (275.38: ' + t.kidsLeft + ', 275.49: ' + t.agesLeft + ')', t.kidsLeft > 20 && t.agesLeft > 40, [t.kidsLeft, t.agesLeft]);
  check('ошибок на странице нет', !errors.length, errors.slice(0, 3));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
