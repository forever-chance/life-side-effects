// Проверки сборки 395.18 «Новые портреты XI» (fixes39518.js, перерисовки 55 портретов в папках старых id).
//   node tools/verify39518_portraits.js        BASE=1 — без fixes39518.js (падает: imageVersion прежний, детям отдаются подмены прежних таблиц)
// Что проверяется:
// • файлы всех 7 стадий у 55 портретов на месте, с альфой, по краям прозрачно;
// • portraitImage34 на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии, у разных людей одинаково;
// • строк подмены возраста 275.38/275.40/275.49 и срезанной макушки у этих id нет; imageVersion '39518' в адресе картинки;
// • каталог по новому рисунку: au-237-1-4 — рыжие волосы; ma-229-2-3, id-226-1-1, ma-229-1-4 — светлая кожа, mixed-231-1-1 — средняя; пол прежний;
// • «Масло»: ?v=39518 без наклейки (oil39320.css); остальные портреты не тронуты.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const IDS = ['pl-230-2-5', 'au-237-2-5', 'ma-103-01', 'au-237-1-4', '3-04', 'au-232-2-3', 'f-110-01', '1-10', 'ma-229-2-3', 'au-232-1-5', 'au-237-1-3', 'mixed-231-1-1', 'ma-229-1-1', 'th-235-1-1', 'id-226-1-1', 'pl-230-1-1', 'no-164-09', 'au-232-1-1', 'za-101-01', 'tr-163-04', 'tr-233-1-2', 'pl-230-1-4', 'th-235-1-2', 'mixed-236-1-4', 'tr-233-2-3', 'ma-229-1-4', 'au-105-02', 'it-230-2-1', '5-10', 'no-100-01', 'id-227-1-4', 'in-131-01', 'za-164-09', 'in-164-10', 'pl-230-1-3', 'eg-164-06', 'id-226-2-1', 'za-164-01', 'id-227-1-1', 'it-228-2-1', 'pl-230-2-3', 'f-109-01', 'mixed-231-1-4', 'eg-164-03', 'za-164-07', 'no-164-10', 'in-164-07', 'za-164-05', 'id-227-2-4', 'id-227-2-5', '4-09', '5-06', 'au-232-2-1', 'mixed-231-2-5', 'mixed-236-2-5'].map(x => 'portrait-' + x);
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
  check('файлы 55 × 7 стадий на месте: RGBA, альфа, по краям и сверху прозрачно, высота 250–520', !bad.length, bad.slice(0, 5));

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'image/webp' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes39518\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': rel.endsWith('.html') ? 'text/html' : 'text/javascript' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&typeof portraitImage34==='function'", null, { timeout: 60000 });
  const t = await pg.evaluate(([IDS, ST]) => {
    const AGES = [1, 4, 8, 13, 25, 50, 70];
    const out = { wrong: [], stage: [], rows: [], ver: [], meta: {}, others: 0, src: '' };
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
      if (a.imageVersion !== '39518') out.ver.push([id, a.imageVersion]);
      out.meta[id] = [a.tone, a.naturalHair || null, portraitHair27540(a), a.presentation];
    }
    const NEW = ['in-300-1-31', 'es-300-1-32', 'mx-300-1-33', 'pl-300-1-34', 'nl-300-1-35', 'br-300-1-36', 'us-300-1-37', 'ke-300-1-38', 'br-300-1-39', 'cn-300-1-40', 'kr-300-1-41', 'jp-300-1-42', 'fr-300-1-43', 'it-300-1-44', 'in-300-1-45', 'tr-300-1-46', 'uk-300-1-47', 'ph-300-1-48', 'mx-300-1-49', 'za-300-1-50', 'uk-300-1-51', 'us-300-1-52', 'za-300-1-53', 'us-300-1-54', 'ke-300-1-55', 'ke-300-1-56', 'br-300-1-57', 'mx-300-1-58'].map(x => 'portrait-' + x);
    out.nw = NEW.map(id => { const a = portraitCatalog33.find(x => x.id === id); if (!a) return [id, 'нет']; const bad = AGES.filter((age, i) => portraitImage34({ id: 'n', age, gender: a.presentation, portrait33: { id } }, a) !== 'portraits34/' + id + '/' + ST[i] + '.webp'); return [id, portraitCatalog33.filter(x => x.id === id).length, a.imageVersion, portraitDonorSkip27538.includes(id) && portraitTeenSkip27540.includes(id), bad.length]; });
    out.others = portraitCatalog33.filter(a => !IDS.includes(a.id) && !NEW.includes(a.id) && a.imageVersion === '39518').length;
    out.v17 = portraitCatalog33.filter(a => a.imageVersion === '39517').length;
    out.kidsLeft = Object.keys(portraitKids27538).filter(id => !IDS.includes(id)).length;
    out.agesLeft = Object.keys(portraitAges27549).length;
    out.src = portraitHTML33({ id: 'x', name: 'Тест', age: 4, portrait33: { id: 'portrait-au-237-1-4' } }, 'x');
    return out;
  }, [IDS, ST]);
  check('стадии по возрасту: 1, 4, 8, 13, 25, 50, 70 → 0–2 … 60+', !t.stage.length, t.stage);
  check('portraitImage34 у 55 портретов на 1, 4, 8, 13, 25, 50, 70 лет — собственный файл этой стадии', !t.wrong.length, t.wrong.slice(0, 5));
  check('строк подмены возраста 275.38/275.40/275.49 и срезанной макушки у этих id нет', !t.rows.length, t.rows);
  check('imageVersion 39518 у всех 55 и только у них, адрес картинки — ?v=39518; перерисовки 395.17 (16) не тронуты', !t.ver.length && !t.others && t.v17 === 16 && /\?v=39518/.test(t.src), [t.ver, t.others, t.v17, t.src.slice(0, 200)]);
  const m = t.meta;
  const TONE = { 'ma-229-2-3': 'light', 'id-226-1-1': 'light', 'ma-229-1-4': 'light', 'mixed-231-1-1': 'medium', 'in-164-10': 'light', 'eg-164-06': 'light', 'za-164-01': 'medium', '5-06': 'medium', 'id-227-2-5': 'light', '4-09': 'medium' };
  const MALE = ['pl-230-2-5', 'au-237-2-5', 'ma-103-01', 'au-237-1-4', 'za-101-01', 'tr-163-04', 'tr-233-1-2', 'pl-230-1-4', 'th-235-1-2', 'mixed-236-1-4', 'tr-233-2-3', 'ma-229-1-4', 'au-105-02', 'it-230-2-1', 'id-227-1-4', 'in-131-01', 'in-164-10', 'eg-164-06', 'id-226-2-1', 'pl-230-2-3', 'mixed-231-1-4', 'no-164-10', 'id-227-2-5', '5-06', 'mixed-231-2-5', 'mixed-236-2-5'];
  check('каталог по рисунку: au-237-1-4 — рыжие (R), 5-10 и za-164-09 — тёмные (D); тон кожи по рисунку; пол прежний у всех 55', m['portrait-au-237-1-4'][1] === 'red' && m['portrait-au-237-1-4'][2] === 'R' && m['portrait-5-10'][2] === 'D' && m['portrait-za-164-09'][2] === 'D' && Object.entries(TONE).every(([k, v]) => m['portrait-' + k][0] === v) && IDS.every(id => m[id][3] === (MALE.includes(id.replace('portrait-', '')) ? 'm' : 'f')), m);
  const css = fs.readFileSync(path.join(ROOT, 'oil39320.css'), 'utf8');
  check('«Масло»: ?v=39518 без наклейки — в тех же четырёх правилах, что ?v=39517', (css.match(/\?v=39518"\]/g) || []).length === 4 && (css.match(/\?v=39517"\]/g) || []).length === 4);
  check('строки таблиц у других портретов остались (275.38: ' + t.kidsLeft + ', 275.49: ' + t.agesLeft + ')', t.kidsLeft > 10 && t.agesLeft >= 1 /* 395.20: перерисованы ещё 6 — строк 275.49 осталась одна */ /* 395.18: перерисованы 55 — строк 275.49 осталось 5 */ /* 395.14: 35 строк 275.49; 395.16 и 395.17 сняли ещё */, [t.kidsLeft, t.agesLeft]);
  check('28 новых портретов серии 300 (in-300-1-31…mx-300-1-58): в каталоге по одному, imageVersion 39518, свои стадии по возрасту, не доноры подмены', t.nw.every(x => x[1] === 1 && x[2] === '39518' && x[3] === true && x[4] === 0), t.nw);
  check('ошибок на странице нет', !errors.length, errors.slice(0, 3));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
