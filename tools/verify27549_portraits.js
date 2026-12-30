// 275.72: подмены «o» (донор) сняты fixes27572.js — строки «o» проверяются как своя картинка (стадия младше).
// Проверки сборки 275.49 (fixes27549-data.js, fixes27549.js): все портреты осмотрены на всех стадиях; таблица portraitAges27549 —
// что показывать на детской стадии вместо картинки не того возраста (своя младшая стадия или та же стадия донора с той же внешностью).
// Жалоба: дочь 11 лет (eg-164-07) — взрослая девушка без макушки; верх головы срезан в самом файле при нарезке листа.
//   node tools/verify27549_portraits.js        BASE=1 — без fixes27549*.js (видно, что ловит прежнее поведение 275.40)
//   SHOTS=папка — снимки дочери 11 лет (eg-164-07) в списке «Люди» и в окне, телефон 360×740 и широкий экран
//                 (SHOTS_TAG=before|after, по умолчанию по режиму)
// Что проверяется:
// • таблица: только портреты каталога, только детские стадии, замена — «o» или своя МЛАДШАЯ стадия;
// • жалоба: eg-164-07, 11 лет → своя «3–5», верх головы целый (canvas), прежняя «10–15» срезана;
// • все подмены «o» 275.38/275.40/275.49 — та же стадия, тот же пол, тон, цвет волос, своя картинка донора не в таблице;
// • до 16 лет никогда не отдаётся картинка «16–39» и старше и файл со срезанной макушкой; 16+ — как раньше; без строки — как раньше;
// • все файлы со срезанной макушкой (canvas: волосы в верхних строках ≥ 15 % ширины) — в списке portraitTopCut27549,
//   взрослые из них показываются с мягкой маской верхнего края;
// • карточка и окно дочери 11 лет на телефоне и широком экране: один портрет, тот же, что отдаёт portraitImage34, целиком в блоке.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '', TAG = process.env.SHOTS_TAG || (BASE ? 'before' : 'after');
const CUT = 0.15; // доля ширины кадра, где в верхних трёх строках — тёмные непрозрачные пиксели (волосы упираются в край)
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27549(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => {
    for (const [k, v] of [['startAge', '40'], ['country', 'ca']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
    [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click();
  });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });

  // Доля «срезанного верха» у файла: верхние три строки, непрозрачные тёмные пиксели (волосы), по ширине кадра.
  const topCut = files => pg.evaluate(async files => {
    const out = {};
    for (const f of files) {
      const img = new Image(); img.src = f; await img.decode();
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = 3;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, 3).data; let n = 0;
      for (let x = 0; x < c.width; x++) for (let y = 0; y < 3; y++) { const i = (y * c.width + x) * 4; if (d[i + 3] > 100 && (d[i] + d[i + 1] + d[i + 2]) / 3 < 140) { n++; break; } }
      out[f] = n / c.width;
    }
    return out;
  }, files);

  const eg = await pg.evaluate(() => { const a = portraitCatalog33.find(a => a.id === 'portrait-eg-164-07'); return { v: a.imageVersion, teen: a.ages.teen, toddler: a.ages.toddler, at11: portraitImage34({ id: 'd', age: 11, gender: 'f' }, a) }; });

  if (!BASE) {
    const t = await pg.evaluate(() => {
      const rnd = Math.random; Math.random = () => { throw new Error('random'); };
      const ST = ['baby', 'toddler', 'child', 'teen'];
      const out = { rows: 0, cells: 0, girlsTeen: 0, badId: [], badRow: [], donorBad: [], oCount: 0, adultFile: [], kidCut: [], other: [], above15: [], unstable: [], kidFiles: [], cutAdult: [], total: portraitCatalog33.length };
      try {
        const byId = Object.fromEntries(portraitCatalog33.map(a => [a.id, a]));
        const adultFiles = new Set(); for (const a of portraitCatalog33) for (const st of ['adult', 'mature', 'senior']) adultFiles.add(a.ages[st]);
        const cut = new Set(portraitTopCut27549.map(x => 'portraits34/portrait-' + x + '.webp'));
        out.cutAdult = [...cut].filter(f => /\/(adult|mature|senior)\.webp$/.test(f));
        for (const [id, row] of Object.entries(portraitAges27549)) {
          const a = byId[id]; if (!a) { out.badId.push(id); continue; } out.rows++;
          for (const [st, m] of Object.entries(row)) {
            out.cells++; if (st === 'teen' && a.presentation === 'f') out.girlsTeen++;
            if (!ST.includes(st) || !(m === 'o' || (ST.indexOf(m) >= 0 && ST.indexOf(m) < ST.indexOf(st) && a.ages[m]))) out.badRow.push([id, st, m]);
          }
        }
        // Все подмены 'o' (275.38, 275.40, 275.49): донор того же пола, тона и цвета волос, его своя картинка стадии годится.
        const owner = {}; for (const d of portraitCatalog33) for (const st of ST) owner[d.ages[st]] = [d, st];
        const oCells = [];
        for (const [id, r] of Object.entries(portraitKids27538)) { if (r[0] === 'o') oCells.push([id, 'toddler']); if (r[1] === 'o') oCells.push([id, 'child']); }
        for (const [id, m] of Object.entries(portraitTeens27540)) if (m === 'o') oCells.push([id, 'teen']);
        for (const [id, row] of Object.entries(portraitAges27549)) for (const [st, m] of Object.entries(row)) if (m === 'o') oCells.push([id, st]);
        const ageOf = { baby: 1, toddler: 4, child: 8, teen: 12 };
        out.v72 = typeof portraitOwnKid27572 === 'function'; /* 275.72: подмен донором нет — у строки «o» своя картинка */
        for (const [id, st] of oCells) {
          const a = byId[id];
          if (out.v72) { for (let i = 0; i < 5; i++) { const file = portraitImage34({ id: 'q' + i, age: ageOf[st] }, a); out.oCount++; if (file !== portraitOwnKid27572(a, st) || !Object.values(a.ages).includes(file) || adultFiles.has(file)) out.donorBad.push([id, st, file]); } continue; }
          for (let i = 0; i < 25; i++) {
            const file = portraitImage34({ id: 'q' + i, age: ageOf[st] }, a), o = owner[file];
            if (!o) { out.donorBad.push([id, st, 'не детская картинка', file]); continue; }
            const [d, dst] = o; if (d.id === a.id) continue; out.oCount++;
            if (dst !== st || d.presentation !== a.presentation || d.tone !== a.tone || portraitHair27540(d) !== portraitHair27540(a) || portraitBad27549(d, st) || /-16[234]-/.test(d.id) || d.imageVersion) out.donorBad.push([id, st, file]);
          }
        }
        const kidSet = new Set();
        for (const a of portraitCatalog33) {
          for (let age = 0; age <= 100; age++) {
            const e = { id: 'x' + (age % 4), age, gender: a.presentation, portrait33: { id: a.id } }, file = portraitImage34(e, a), base = portraitImageBase27549(e, a), st = portraitStage34(age).id;
            if (age < 16) {
              if (adultFiles.has(file)) out.adultFile.push([a.id, age, file]);
              for (let k = 0; k < 6; k++) kidSet.add(portraitImage34({ id: 'y' + k + a.id, age, portrait33: { id: a.id } }, a));
              kidSet.add(file);
              if (portraitImage34(e, a) !== file) out.unstable.push([a.id, age]);
              const mode = portraitAges27549[a.id] && portraitAges27549[a.id][st];
              if (mode && mode !== 'o' && file !== a.ages[mode]) out.other.push([a.id, age, file]);
              // Без строки 275.49: как раньше, кроме подмен 'o' 275.38/275.40 (у них донор теперь без «негодных»).
              const prevO = (st === 'teen' && portraitTeens27540[a.id] === 'o') || ((st === 'toddler' || st === 'child') && portraitKids27538[a.id] && portraitKids27538[a.id][st === 'toddler' ? 0 : 1] === 'o');
              if (!mode && !prevO && file !== base) out.other.push([a.id, age, 'без строки не как раньше']);
            } else if (file !== base) out.above15.push([a.id, age]);
          }
        }
        out.kidFiles = [...kidSet];
        out.kidCut = out.kidFiles.filter(f => cut.has(f));
      } finally { Math.random = rnd; }
      return out;
    });
    check('таблица: ' + t.rows + ' портретов, ' + t.cells + ' замен стадий (девочек на 10–15 — ' + t.girlsTeen + '), все id есть в каталоге', t.rows >= 1 && t.girlsTeen >= 1 /* 395.20: перерисованы ещё 4 из таблицы — остался 1 портрет (девочка на 10–15) */ /* 395.18: перерисованы 52 — осталось 5 и 1 */ && t.rows >= 1 /* 395.12–395.17: перерисовки сняли строки (в 395.14 — 35 и 13, в 395.15 — 32 и 12, в 395.16 — 27 и 11, в 395.17 — 22 и 9) */ && !t.badId.length, t.badId);
    check('в таблице только детские стадии; замена — «o» или своя МЛАДШАЯ стадия, картинка есть', !t.badRow.length, t.badRow);
    check('жалоба: дочь 11 лет с портретом eg-164-07 — своя «3–5 лет», не «10–15»', eg.v === '39512' ? eg.at11 === eg.teen /* 395.12: eg-164-07 перерисован, «10–15» нарисована по возрасту */ : eg.at11 === eg.toddler && eg.at11 !== eg.teen, eg);
    if (t.v72) check('275.72: все строки «o» 275.38, 275.40, 275.49 (' + t.oCount + ' проб) — своя картинка (стадия младше), не чужая и не взрослая', !t.donorBad.length && t.oCount >= 0 /* 395.20: последние строки «o» были у перерисованных — проб 0 */, t.donorBad.slice(0, 4));
    else check('все подмены «o» 275.38, 275.40, 275.49 (' + t.oCount + ' случаев): та же стадия, тот же пол, тон кожи и цвет волос, своя картинка донора годится', !t.donorBad.length && t.oCount > 0, t.donorBad.slice(0, 4));
    // 275.54, жалоба 03.12: pl-102-01 (рыжая, серьги) — своя «0–2» нарисована девочкой лет 7; на 0–2 и 3–5 лет её картинки не отдаются.
    const pl = await pg.evaluate(() => {
      const a = portraitCatalog33.find(a => a.id === 'portrait-pl-102-01'), own = Object.values(a.ages), out = {};
      for (const age of [0, 1, 2, 4, 5, 7, 12]) { const f = new Set(); for (let k = 0; k < 8; k++) f.add(portraitImage34({ id: 'pl' + k, age, gender: 'f', portrait33: { id: a.id } }, a)); out[age] = [...f]; }
      return { a: a.ages, out, own, v: a.imageVersion };
    });
    if (pl.v === '39517' /* 395.17: pl-102-01 перерисован — стадии по возрасту */) check('395.17: pl-102-01 перерисован — на 0–2 своя «0–2», на 4–5 своя «3–5», на 7 своя «6–9», на 12 своя «10–15»', [0, 1, 2].every(age => pl.out[age][0] === pl.a.baby) && [4, 5].every(age => pl.out[age][0] === pl.a.toddler) && pl.out[7][0] === pl.a.child && pl.out[12][0] === pl.a.teen, pl.out);
    else if (t.v72) check('275.72: pl-102-01 на 0–5 лет — своя «0–2» (решение владелицы 05.12: свои рисунки, без доноров)', [0, 1, 2, 4, 5].every(age => pl.out[age].length === 1 && pl.out[age][0] === pl.a.baby), pl.out);
    else check('жалоба 03.12: pl-102-01 на 0 и 4 года — не своя «0–2»/«3–5» (на 0–2 — картинки доноров, у всех свои стадии «0–2»)', [0, 1, 2, 4, 5].every(age => pl.out[age].every(f => f !== pl.a.baby && f !== pl.a.toddler && !pl.own.includes(f))) && pl.out[0].length >= 1, pl.out);
    if (pl.v !== '39517') check('pl-102-01 на 7 лет — своя «0–2» (на вид 7), на 12 — своя «6–9»', pl.out[7].length === 1 && pl.out[7][0] === pl.a.baby && pl.out[12].length === 1 && pl.out[12][0] === pl.a.child, pl.out);
    check('до 16 лет никогда не отдаётся картинка стадии «16–39» и старше (ни у одного из ' + t.total + ' портретов)', !t.adultFile.length, t.adultFile.slice(0, 4));
    check('до 16 лет никогда не отдаётся файл со срезанной макушкой (список portraitTopCut27549)', !t.kidCut.length, t.kidCut.slice(0, 4));
    check('0–15 лет: картинка = строка таблицы, без строки — как раньше', !t.other.length, t.other.slice(0, 4));
    check('16 лет и старше — как до 275.49', !t.above15.length, t.above15.slice(0, 4));
    check('выбор стабилен, случайные числа не тратятся', !t.unstable.length, t.unstable.slice(0, 4));
    const cut = await topCut(t.kidFiles), bad = Object.entries(cut).filter(([, v]) => v >= CUT).map(([f, v]) => f.replace(/portraits34\/portrait-|\.webp/g, '') + ' ' + v.toFixed(2));
    check('картинки для 0–15 лет (' + t.kidFiles.length + ' файлов) сверху не срезаны: волосы в верхних строках < ' + CUT + ' ширины', !bad.length, bad);
    const all = await pg.evaluate(() => portraitCatalog33.flatMap(a => Object.values(a.ages)));
    const allCut = await topCut([...new Set(all)]), listed = await pg.evaluate(() => portraitTopCut27549.map(x => 'portraits34/portrait-' + x + '.webp'));
    const missing = Object.entries(allCut).filter(([f, v]) => v >= CUT && !listed.includes(f)).map(([f]) => f);
    check('все файлы со срезанной макушкой (' + listed.length + ') — в списке portraitTopCut27549', !missing.length, missing);
    // Маска верхнего края у срезанных взрослых картинок; у обычных — нет.
    const mask = await pg.evaluate(files => {
      const box = document.createElement('div'); document.body.appendChild(box);
      const res = files.map(f => { const i = document.createElement('img'); i.setAttribute('src', f + '?v=166'); box.appendChild(i); const cs = getComputedStyle(i); return (cs.maskImage || cs.webkitMaskImage || 'none'); });
      box.remove(); return res;
    }, [t.cutAdult[0], 'portraits34/portrait-1-01/adult.webp']);
    if (t.cutAdult.length) check('срезанная сверху взрослая картинка — с мягкой маской верхнего края, обычная — без', /gradient/.test(mask[0]) && !/gradient/.test(mask[1]), mask);
    else console.log('     (395.20: срезанных сверху взрослых картинок в списке не осталось — все перерисованы; маска не проверяется)');
  } else {
    const t = await pg.evaluate(() => typeof portraitAges27549);
    check('BASE: без fixes27549.js дочь 11 лет с eg-164-07 — «10–15 лет» (прежнее поведение), таблицы нет', eg.at11 === eg.teen && t === 'undefined', [eg, t]);
  }
  const egCut = await topCut([eg.at11, eg.teen]);
  if (!BASE) check('жалоба: у картинки дочери 11 лет верх головы целый (' + egCut[eg.at11].toFixed(3) + '), у прежней «10–15» срезан (' + egCut[eg.teen].toFixed(2) + ')', egCut[eg.at11] < 0.05 && (eg.v === '39512' || egCut[eg.teen] >= CUT) /* 395.12: «10–15» перерисована целой */, egCut);
  else check('BASE: картинка дочери 11 лет срезана сверху (' + egCut[eg.at11].toFixed(2) + ')', egCut[eg.at11] >= CUT, egCut);

  // Дочь 11 лет (eg-164-07): карточка в «Люди» и окно человека, телефон и широкий экран.
  const id = await pg.evaluate(() => {
    const mate = person('Знакомый', 41, 'm'); mate.city18 = residenceCity(); s.people.push(mate); enrichPerson(mate);
    mate.role = 'Партнер'; mate.partnerSince = s.year - 14; mate.cohabit = true; mate.married = true; mate.bond = 80;
    const p = person('Ребенок', 11, 'f'); p.city18 = residenceCity(); p.bond = 70; p.name = 'Джессика';
    p.parentId = mate.id; p.birth49 = { method: 'birth', parents: ['player', mate.id] };
    s.people.push(p); enrichPerson(p); p.age = 11; p.gender = 'f'; p.portrait33 = { id: 'portrait-eg-164-07' }; delete p.appearance49;
    familySchoolState(); familyState27(); ensureRelations();
    return p.id;
  });
  for (const [vw, vh, tag] of [[360, 740, 'phone'], [1280, 800, 'wide']]) {
    await pg.setViewportSize({ width: vw, height: vh });
    const r = await pg.evaluate(async id => {
      const p = s.people.find(x => x.id === id), want = portraitImage34(p, portraitAsset33(p));
      if ($('#modal').open) closeModal();
      let box = document.getElementById('box27549'); if (!box) { box = document.createElement('div'); box.id = 'box27549'; box.className = 'people-list'; document.getElementById('app').prepend(box); }
      box.innerHTML = npcCard(p); box.scrollIntoView();
      const fit = async root => {
        const imgs = [...root.querySelectorAll('img')].filter(i => /portraits34\//.test(i.getAttribute('src')));
        for (const i of imgs) { i.loading = 'eager'; if (!i.complete) await i.decode().catch(() => {}); }
        return imgs.map(i => {
          const wrap = i.closest('.portrait-button33') || i.parentElement, b = wrap.getBoundingClientRect(), r = i.getBoundingClientRect(), cs = getComputedStyle(i);
          // Видимая часть картинки при object-fit: contain — по пропорциям файла внутри рамки img.
          const k = Math.min(r.width / i.naturalWidth, r.height / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k;
          const left = r.left + (r.width - w) / 2, top = r.top + (r.height - h) / 2;
          const ow = getComputedStyle(wrap).overflow;
          return { src: i.getAttribute('src').replace(/\?.*/, ''), fit: cs.objectFit, pos: cs.objectPosition, top: top - b.top, bottom: b.bottom - (top + h), left: left - b.left, right: b.right - (left + w), w: Math.round(w), h: Math.round(h), ow };
        });
      };
      const list = await fit(box);
      personDetail(id); await new Promise(r => setTimeout(r, 30));
      const modal = await fit($('#modal'));
      return { want, list, modal };
    }, id);
    const ok = x => x.length === 1 && x[0].src === r.want && x[0].fit === 'contain' && x[0].top >= -0.5 && x[0].bottom >= -0.5 && x[0].left >= -0.5 && x[0].right >= -0.5 && x[0].h > 30;
    check(`карточка дочери 11 лет в «Люди» (${vw}×${vh}): один портрет, тот же, что отдаёт portraitImage34, целиком внутри блока`, ok(r.list), r.list);
    check(`окно дочери 11 лет (${vw}×${vh}): один портрет, целиком внутри блока`, ok(r.modal), r.modal);
    if (SHOTS) {
      fs.mkdirSync(SHOTS, { recursive: true });
      await pg.waitForTimeout(250);
      await pg.screenshot({ path: path.join(SHOTS, `daughter-eg-164-07-11-modal-${tag}-${TAG}.png`) });
      await pg.evaluate(id => { closeModal(); let box = document.getElementById('box27549'); if (!box) { box = document.createElement('div'); box.id = 'box27549'; box.className = 'people-list'; document.getElementById('app').prepend(box); } box.innerHTML = npcCard(s.people.find(x => x.id === id)); box.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); box.scrollIntoView(); }, id);
      await pg.waitForFunction(() => [...document.querySelectorAll('#box27549 img')].every(i => i.complete));
      const el = await pg.$('#box27549');
      await el.screenshot({ path: path.join(SHOTS, `daughter-eg-164-07-11-list-${tag}-${TAG}.png`) });
    } else await pg.evaluate(() => closeModal());
  }
  check('ошибок на странице нет', !errors.length, errors);
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
