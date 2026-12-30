// Проверки сборки 395.15 «Новые портреты VIII» (fixes39515.js, перерисовки 8 портретов в папках старых id).
//   node tools/verify39515_portraits.js        BASE=1 — без fixes39515.js (падает: imageVersion прежний, детям отдаются подмены прежних таблиц)
// Что проверяется:
// • файлы всех 7 стадий у 8 портретов на месте, с альфой, по краям прозрачно;
// • portraitImage34 на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии, у разных людей одинаково;
// • строк подмены возраста (у серий 162–164 строка 275.38 — ['toddler', 'child'], своя стадия) 275.38/275.40/275.49 и срезанной макушки у этих id нет; imageVersion '39515' в адресе картинки;
// • каталог по новому рисунку: mixed-231-2-3 — тёмная кожа, 3-05 и ma-229-2-5 — светлая, au-237-1-1 — светлые волосы (hairLook L);
// • новый портрет серии 300 no-300-1-30 (лист 14-04): запись каталога, свои стадии, не донор подмены;
// • «Масло»: ?v=39515 без наклейки (oil39320.css); остальные портреты не тронуты.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const IDS = ['it-163-01', 'it-230-1-1', 'ma-229-2-5', 'au-237-1-1', 'mixed-231-2-3', '3-05', 'no-162-05', 'it-228-1-4'].map(x => 'portrait-' + x);
const NEW = 'portrait-no-300-1-30';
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
  try { bad = JSON.parse(cp.execFileSync('python3', ['-c', py, JSON.stringify(IDS.concat([NEW])), JSON.stringify(ST)], { cwd: ROOT }).toString()); } catch (e) { bad = [String(e.message).slice(0, 300)]; }
  check('файлы 8 + 1 новый × 7 стадий на месте: RGBA, альфа, по краям и сверху прозрачно, высота 250–520', !bad.length, bad.slice(0, 5));

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'image/webp' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes39515\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': rel.endsWith('.html') ? 'text/html' : 'text/javascript' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&typeof portraitImage34==='function'", null, { timeout: 60000 });
  const t = await pg.evaluate(([IDS, ST, NEW]) => {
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
      if (a.imageVersion !== '39515') out.ver.push([id, a.imageVersion]);
      out.meta[id] = [a.tone, a.naturalHair || null, portraitHair27540(a)];
    }
    out.others = portraitCatalog33.filter(a => !IDS.includes(a.id) && a.id !== NEW && a.imageVersion === '39515').length;
    out.kidsLeft = Object.keys(portraitKids27538).filter(id => !IDS.includes(id)).length;
    out.agesLeft = Object.keys(portraitAges27549).length;
    out.ages = portraitAges27549; out.vers = Object.fromEntries(portraitCatalog33.map(a => [a.id, String(a.imageVersion || '')]));
    out.src = portraitHTML33({ id: 'x', name: 'Тест', age: 4, portrait33: { id: 'portrait-no-162-05' } }, 'x');
    const n = portraitCatalog33.find(x => x.id === NEW);
    out.nw = n ? { meta: [n.presentation, n.tone, n.naturalHair, n.imageVersion, Object.keys(n.origins100 || {})[0]], skip: portraitDonorSkip27538.includes(NEW) && portraitTeenSkip27540.includes(NEW), rows: !!(portraitKids27538[NEW] || portraitTeens27540[NEW] || portraitAges27549[NEW]), wrong: AGES.map((age, i) => portraitImage34({ id: 'n', age, gender: 'f', portrait33: { id: NEW } }, n) === 'portraits34/' + NEW + '/' + ST[i] + '.webp' ? '' : age).filter(Boolean), dup: portraitCatalog33.filter(x => x.id === NEW).length } : null;
    return out;
  }, [IDS, ST, NEW]);
  check('стадии по возрасту: 1, 4, 8, 13, 25, 50, 70 → 0–2 … 60+', !t.stage.length, t.stage);
  check('portraitImage34 у 8 портретов на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии', !t.wrong.length, t.wrong.slice(0, 5));
  check('строк подмены возраста 275.38/275.40/275.49 и срезанной макушки у этих id нет', !t.rows.length, t.rows);
  check('imageVersion 39515 у всех 8 и только у них, адрес картинки — ?v=39515', !t.ver.length && !t.others && /\?v=39515/.test(t.src), [t.ver, t.others, t.src.slice(0, 200)]);
  const m = t.meta;
  check('каталог по рисунку: mixed-231-2-3 — тёмная кожа, 3-05 и ma-229-2-5 — светлая, au-237-1-1 — светлые волосы, пол прежний', m['portrait-mixed-231-2-3'][0] === 'deep' && m['portrait-3-05'][0] === 'light' && m['portrait-ma-229-2-5'][0] === 'light' && m['portrait-au-237-1-1'][1] === 'blond' && m['portrait-au-237-1-1'][2] === 'L', m);
  const nw = t.nw;
  check('новый портрет no-300-1-30 (лист 14-04): в каталоге один раз — женщина, светлая кожа, светлые волосы, норвежское, imageVersion 39515', nw && nw.dup === 1 && nw.meta.join('|') === 'f|light|blond|39515|норвежское', nw);
  check('no-300-1-30 на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл стадии, строк подмены нет', nw && !nw.wrong.length && !nw.rows, nw);
  check('no-300-1-30 донором подмены «o» не берётся (portraitDonorSkip27538, portraitTeenSkip27540)', nw && nw.skip, nw);
  const css = fs.readFileSync(path.join(ROOT, 'oil39320.css'), 'utf8');
  check('«Масло»: ?v=39515 без наклейки — в тех же четырёх правилах, что ?v=39514', (css.match(/\?v=39515"\]/g) || []).length === 4 && (css.match(/\?v=39514"\]/g) || []).length === 4);
  /* 395.20: в таблице 275.49 осталась одна строка — вместо порога по числу строк сверяется с исходной таблицей */
  const SRC = eval('(' + fs.readFileSync(path.join(ROOT, 'fixes27549-data.js'), 'utf8').match(/const portraitAges27549=(\{[\s\S]*?\n\});/)[1] + ')');
  const lost = Object.keys(SRC).filter(id => t.ages[id] ? JSON.stringify(t.ages[id]) !== JSON.stringify(SRC[id]) : !/^39/.test(t.vers[id]));
  const extra = Object.keys(t.ages).filter(id => !SRC[id]);
  check('строки таблиц у других портретов остались (275.38: ' + t.kidsLeft + ', 275.49: ' + t.agesLeft + '): строки 275.49 сняты только у перерисованных, оставшиеся — как в исходной таблице', t.kidsLeft > 15 && t.agesLeft >= 1 && !lost.length && !extra.length, [t.kidsLeft, t.agesLeft, lost, extra]);
  check('ошибок на странице нет', !errors.length, errors.slice(0, 3));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
