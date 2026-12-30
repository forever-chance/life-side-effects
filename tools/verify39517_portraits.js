// Проверки сборки 395.17 «Новые портреты X» (fixes39517.js, перерисовки 16 портретов в папках старых id).
//   node tools/verify39517_portraits.js        BASE=1 — без fixes39517.js (падает: imageVersion прежний, детям отдаются подмены прежних таблиц)
// Что проверяется:
// • файлы всех 7 стадий у 16 портретов на месте, с альфой, по краям прозрачно;
// • portraitImage34 на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии, у разных людей одинаково;
// • строк подмены возраста 275.38/275.40/275.49 и срезанной макушки у этих id нет; imageVersion '39517' в адресе картинки; pl-102-01 на 0 и 4 года — своя стадия;
// • каталог по новому рисунку: 5-05, th-235-1-4, 2-09 — светлая кожа; it-230-2-2, it-230-2-5 — каштановые волосы; пол прежний;
// • «Масло»: ?v=39517 без наклейки (oil39320.css); остальные портреты не тронуты.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const IDS = ['mixed-231-1-2', '2-08', 'mixed-236-1-3', 'it-230-2-2', 'it-230-1-2', 'mixed-236-2-4', '5-05', 'au-237-1-5', 'th-235-1-4', '1-04', 'it-230-2-5', 'it-101-01', 'tr-233-1-5', '2-09', 'mixed-231-1-5', 'pl-102-01'].map(x => 'portrait-' + x);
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
  check('файлы 16 × 7 стадий на месте: RGBA, альфа, по краям и сверху прозрачно, высота 250–520', !bad.length, bad.slice(0, 5));

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'image/webp' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes39517\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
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
      if (a.imageVersion !== '39517') out.ver.push([id, a.imageVersion]);
      out.meta[id] = [a.tone, a.naturalHair || null, portraitHair27540(a), a.presentation];
    }
    out.others = portraitCatalog33.filter(a => !IDS.includes(a.id) && a.imageVersion === '39517').length;
    out.v16 = portraitCatalog33.filter(a => a.imageVersion === '39516').length;
        const pa = portraitCatalog33.find(x => x.id === 'portrait-pl-102-01');
    out.pl = [0, 4].map(age => portraitImage34({ id: 'pl', age, gender: 'f', portrait33: { id: pa.id } }, pa));
    out.kidsLeft = Object.keys(portraitKids27538).filter(id => !IDS.includes(id)).length;
    out.agesLeft = Object.keys(portraitAges27549).length;
    out.ages = portraitAges27549; out.vers = Object.fromEntries(portraitCatalog33.map(a => [a.id, String(a.imageVersion || '')]));
    out.src = portraitHTML33({ id: 'x', name: 'Тест', age: 4, portrait33: { id: 'portrait-pl-102-01' } }, 'x');
    return out;
  }, [IDS, ST]);
  check('стадии по возрасту: 1, 4, 8, 13, 25, 50, 70 → 0–2 … 60+', !t.stage.length, t.stage);
  check('portraitImage34 у 16 портретов на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии', !t.wrong.length, t.wrong.slice(0, 5));
  check('строк подмены возраста 275.38/275.40/275.49 и срезанной макушки у этих id нет', !t.rows.length, t.rows);
  check('imageVersion 39517 у всех 16 и только у них, адрес картинки — ?v=39517; перерисовки 395.16 (12) не тронуты', !t.ver.length && !t.others && t.v16 === 12 && /\?v=39517/.test(t.src), [t.ver, t.others, t.v16, t.src.slice(0, 200)]);
  const m = t.meta;
  const P = { 'mixed-231-1-2': 'm', '2-08': 'm', 'mixed-236-1-3': 'f', 'it-230-2-2': 'f', 'it-230-1-2': 'm', 'mixed-236-2-4': 'f', '5-05': 'm', 'au-237-1-5': 'f', 'th-235-1-4': 'm', '1-04': 'f', 'it-230-2-5': 'm', 'it-101-01': 'm', 'tr-233-1-5': 'f', '2-09': 'm', 'mixed-231-1-5': 'f', 'pl-102-01': 'f' };
  check('каталог по рисунку: 5-05, th-235-1-4, 2-09 — светлая кожа; it-230-2-2, it-230-2-5 — каштановые волосы; пол прежний у всех 16', ['5-05', 'th-235-1-4', '2-09'].every(k => m['portrait-' + k][0] === 'light') && ['it-230-2-2', 'it-230-2-5'].every(k => m['portrait-' + k][1] === 'brown') && Object.entries(P).every(([k, g]) => m['portrait-' + k][3] === g), m);
  check('pl-102-01 (жалоба 03.12) на 0 и 4 года — своя «0–2» и «3–5»', t.pl[0] === 'portraits34/portrait-pl-102-01/baby.webp' && t.pl[1] === 'portraits34/portrait-pl-102-01/toddler.webp', t.pl);
  const css = fs.readFileSync(path.join(ROOT, 'oil39320.css'), 'utf8');
  check('«Масло»: ?v=39517 без наклейки — в тех же четырёх правилах, что ?v=39516', (css.match(/\?v=39517"\]/g) || []).length === 4 && (css.match(/\?v=39516"\]/g) || []).length === 4);
  /* 395.20: в таблице 275.49 осталась одна строка — вместо порога по числу строк сверяется с исходной таблицей */
  const SRC = eval('(' + fs.readFileSync(path.join(ROOT, 'fixes27549-data.js'), 'utf8').match(/const portraitAges27549=(\{[\s\S]*?\n\});/)[1] + ')');
  const lost = Object.keys(SRC).filter(id => t.ages[id] ? JSON.stringify(t.ages[id]) !== JSON.stringify(SRC[id]) : !/^39/.test(t.vers[id]));
  const extra = Object.keys(t.ages).filter(id => !SRC[id]);
  check('строки таблиц у других портретов остались (275.38: ' + t.kidsLeft + ', 275.49: ' + t.agesLeft + '): строки 275.49 сняты только у перерисованных, оставшиеся — как в исходной таблице', t.kidsLeft > 10 && t.agesLeft >= 1 && !lost.length && !extra.length, [t.kidsLeft, t.agesLeft, lost, extra]);
  check('ошибок на странице нет', !errors.length, errors.slice(0, 3));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
