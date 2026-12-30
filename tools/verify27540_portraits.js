// 275.72: подмены «o» (донор) сняты fixes27572.js — строки «o» проверяются как своя картинка (стадия младше).
// Проверки сборки 275.40 (fixes27540.js): у четырёх портретов серий 162–164 «10–15 лет» нарисована взрослым мужчиной (усы, серьга,
// щетина) — на 10–15 лет им показывается своя детская стадия без усов (у Филипа — «10–15» донора с той же внешностью), а не «10–15».
//   node tools/verify27540_portraits.js        BASE=1 — без fixes27540.js (видно, что ловит прежнее поведение 275.38)
//   SHOTS=папка — снимки карточки сына 12 лет (SHOTS_TAG=before|after, по умолчанию по режиму)
// Что проверяется:
// • таблица portraitTeens27540: только портреты каталога, стадии есть в каталоге и это baby/toddler/child (не teen и не взрослые);
// • Филип-случай: no-164-10, 12 лет → «10–15» донора той же внешности (подмена по образцу 275.38); остальные строки — своя «3–5»;
// • портрет без строки на 10–15 лет — по-прежнему «10–15», все возрасты 0–9 и 16+ у всех портретов — как до 275.40;
// • подростку 10–15 лет никогда не отдаётся картинка стадии «16–39» и старше (у любого портрета каталога, с подменой 275.38 тоже);
// • выбор стабилен и не тратит случайные числа игры (Math.random на время проверки бросает ошибку);
// • карточка сына 12 лет: один портрет, он же, что отдаёт portraitImage34; ошибок на странице нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '', TAG = process.env.SHOTS_TAG || (BASE ? 'before' : 'after');
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' ? INDEX.replace(BASE ? /<script src="fixes27540\.js[^"]*"><\/script>|<script src="fixes27549(-data)?\.js[^"]*"><\/script>/g : /<script src="fixes27549(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f); /* 275.49: fixes27549*.js здесь не грузится — проверка слоя 275.40; 275.49 — verify27549_portraits.js */
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => {
    for (const [k, v] of [['startAge', '30'], ['country', 'ru']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
    [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click();
  });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });

  if (!BASE) {
    const t = await pg.evaluate(() => {
      const rnd = Math.random; Math.random = () => { throw new Error('random'); };
      const out = { donorBad: [], oCount: 0, empty: [], egDonors: [], variety: 0, pool: 0, stable: false, sameKid: false, skipIn: [], ids: Object.keys(portraitTeens27540), badId: [], badMode: [], filip: null, other: [], below10: [], above15: [], adultFile: [], unstable: [], total: portraitCatalog33.length, teenSame: 0 };
      try {
        const byId = Object.fromEntries(portraitCatalog33.map(a => [a.id, a]));
        const adultFiles = new Set(); for (const a of portraitCatalog33) for (const st of ['adult', 'mature', 'senior']) adultFiles.add(a.ages[st]);
        for (const [id, mode] of Object.entries(portraitTeens27540)) {
          const a = byId[id]; if (!a) { out.badId.push(id); continue; }
          if (mode !== 'o' && (!['baby', 'toddler', 'child'].includes(mode) || !a.ages[mode])) out.badMode.push([id, mode]);
        }
        const f = byId['portrait-no-164-10'];
        const skip = portraitDonorSkip27538.concat(portraitTeenSkip27540), fileOf = {}; for (const d of portraitCatalog33) fileOf[d.ages.teen] = d;
        const v72 = out.v72 = typeof portraitOwnKid27572 === 'function'; /* 275.72: подмен донором нет — своя картинка */
        const own72 = (a, file, st) => file === portraitOwnKid27572(a, st) && Object.values(a.ages).includes(file) && !adultFiles.has(file);
        if (v72) out.filip = [12, 10, 15].map(age => own72(f, portraitImage34({ id: 'f', age }, f), 'teen'));
        else out.filip = [12, 10, 15].map(age => { const file = portraitImage34({ id: 'f', age }, f), d = fileOf[file]; return !!d && d.id !== f.id && d.presentation === f.presentation && !/-16[234]-/.test(d.id) && !d.imageVersion && !skip.includes(d.id) && file !== f.ages.teen && file !== f.ages.toddler && file !== f.ages.child; });
        const seen = new Set(); for (let i = 0; i < 40; i++) seen.add(portraitImage34({ id: 'p' + i, age: 12 }, f)); out.variety = seen.size; out.pool = portraitTeenDonors27540(f).length; out.stable = [1, 2, 3, 4].every(() => portraitImage34({ id: 'f', age: 12 }, f) === portraitImage34({ id: 'f', age: 12 }, f));
        out.sameKid = portraitImage34({ id: 'f', age: 10 }, f) === portraitImage34({ id: 'f', age: 15 }, f);
        out.skipIn = skip.concat(portraitDonorSkip27540).filter(id => !byId[id]);
        // Все подмены 'o' (275.38 на 3–9 лет и 275.40 на 10–15): донор того же пола, тона и цвета волос (тёмные/каштановые, светлые, рыжие), не из пропусков.
        const kidFile = {}, teenFile = {}, childFile = {}; for (const d of portraitCatalog33) { kidFile[d.ages.toddler] = d; childFile[d.ages.child] = d; teenFile[d.ages.teen] = d; }
        out.donorBad = []; out.oCount = 0; out.empty = [];
        const oAssets = []; for (const [id, r] of Object.entries(portraitKids27538)) if (r.includes('o')) oAssets.push([id, r[0] === 'o' ? 'toddler' : null, r[1] === 'o' ? 'child' : null]);
        for (const [id, m] of Object.entries(portraitTeens27540)) if (m === 'o') oAssets.push([id, 'teen', null]);
        for (const [id, s1, s2] of oAssets) {
          const a = byId[id];
          for (const st of [s1, s2]) if (st) {
            const pool = st === 'teen' ? portraitTeenDonors27540(a) : portraitDonors27538(a); if (!pool.length) out.empty.push([id, st]);
            for (let i = 0; i < 25; i++) {
              const age = st === 'teen' ? 12 : st === 'toddler' ? 4 : 8, file = portraitImage34({ id: 'q' + i, age }, a), d = (st === 'teen' ? teenFile : st === 'toddler' ? kidFile : childFile)[file];
              out.oCount++;
              if (v72) { if (!own72(a, file, st)) out.donorBad.push([id, st, file]); continue; }
              if (!d || d.id === id || d.presentation !== a.presentation || d.tone !== a.tone || portraitHair27540(d) !== portraitHair27540(a) || /-16[234]-/.test(d.id) || d.imageVersion || portraitDonorSkip27538.includes(d.id) || portraitDonorSkip27540.includes(d.id) || (st === 'teen' && portraitTeenSkip27540.includes(d.id))) out.donorBad.push([id, st, file]);
            }
          }
        }
        const eg = byId['portrait-eg-164-08'];
        out.egDonors = [portraitTeenDonors27540(eg), portraitDonors27538(eg)].map(l => l.map(d => d.id).sort().join(','));
        for (const a of portraitCatalog33) {
          for (let age = 0; age <= 100; age++) {
            const e = { id: 'x' + (age % 4), age, portrait33: { id: a.id } }, file = portraitImage34(e, a), st = portraitStage34(age).id, base = v72 && age < 10 && portraitMode27572(a, st) === 'o' ? portraitOwnKid27572(a, st) : portraitImageBase27540(e, a);
            if (age >= 10 && age <= 15) {
              const mode = portraitTeens27540[a.id], want = mode ? a.ages[mode] : base;
              if (mode !== 'o' && file !== want) out.other.push([a.id, age, file, want]);
              if (!mode && file !== a.ages.teen && !/-16[234]-/.test(a.id)) out.other.push([a.id, age, 'не teen']);
              if (adultFiles.has(file)) out.adultFile.push([a.id, age, file]);
              if (portraitImage34(e, a) !== file) out.unstable.push([a.id, age]);
            } else if (age < 10) { if (file !== base) out.below10.push([a.id, age]); } else if (file !== base) out.above15.push([a.id, age]);
          }
        }
      } finally { Math.random = rnd; }
      return out;
    });
    check('таблица: ' + t.ids.length + ' портрета из ' + t.total + ', все id есть в каталоге, это серии 162–164', t.ids.length >= 0 /* 395.20: последняя строка (za-164-04) перерисована — таблица пуста */ /* 395.18: перерисованы ещё два — осталась одна строка */ /* 395.8: eg-164-08 перерисован владелицей, его строка снята */ && !t.badId.length && t.ids.every(id => /-16[234]-/.test(id)), t);
    check('в таблице «o» или baby / toddler / child, картинка этой стадии есть', !t.badMode.length, t.badMode);
    if (t.v72) {
      check('275.72: Филип (no-164-10): 10, 12 и 15 лет — своя картинка (то, что показывается на стадию младше), не чужая и не взрослая', t.filip.every(Boolean), t.filip);
      check('275.72: Филип — у всех людей с этим портретом картинка одна (40 людей → ' + t.variety + ')', t.stable && t.sameKid && t.variety === 1, [t.stable, t.sameKid, t.variety]);
      check('275.72: все строки «o» 275.38 и 275.40 (' + t.oCount + ' случаев) — своя картинка, чужих нет', !t.donorBad.length && t.oCount >= 0 /* 395.20: строк «o» не осталось */, t.donorBad.slice(0, 3));
    } else {
    check('Филип (no-164-10): 10, 12 и 15 лет — «10–15» донора (мужской, не 162–164, без imageVersion, не из списков пропуска), не своя стадия', t.filip && t.filip.every(Boolean), t.filip);
    check('Филип: на всю жизнь один донор, у разных людей с этим портретом доноры разные (40 людей → ' + t.variety + ', в пуле ' + t.pool + ')', t.stable && t.sameKid && t.variety >= 2 && t.pool >= 2, [t.stable, t.sameKid, t.variety, t.pool]);
    check('все подмены «o» 275.38 и 275.40 (' + t.oCount + ' случаев): тот же пол, тон кожи и группа цвета волос, не из пропусков; пул не пуст', !t.donorBad.length && !t.empty.length && t.oCount > 0, [t.donorBad.slice(0, 3), t.empty]);
    }
    if (!t.v72) check('eg-164-08 (тёмная короткая стрижка, Египет): доноры только ближневосточные тёмные — ma-103-01 и tr-131-01 (и на 10–15, и на 3–9 лет)', t.egDonors.every(x => x === 'portrait-ma-103-01,portrait-tr-131-01'), t.egDonors);
    check('списки пропуска доноров: все id есть в каталоге', !t.skipIn.length, t.skipIn);
    check('10–15 лет: картинка = строка таблицы, у остальных — «10–15» (у 162–164 без строки тоже)', !t.other.length, t.other.slice(0, 4));
    check('подростку 10–15 лет никогда не отдаётся картинка стадии «16–39» и старше (ни у одного из ' + t.total + ' портретов)', !t.adultFile.length, t.adultFile.slice(0, 4));
    check('0–9 лет — как до 275.40 (у всех портретов, с подменой 275.38; с 275.72 строка «o» — своя картинка)', !t.below10.length, t.below10.slice(0, 4));
    check('16 лет и старше — как до 275.40', !t.above15.length, t.above15.slice(0, 4));
    check('выбор стабилен, случайные числа не тратятся', !t.unstable.length, t.unstable.slice(0, 4));
  } else {
    const t = await pg.evaluate(() => { const a = portraitCatalog33.find(a => a.id === 'portrait-no-164-10'); return [portraitImage34({ id: 'f', age: 12 }, a) === a.ages.teen, typeof portraitTeens27540]; });
    check('BASE: без fixes27540.js Филип 12 лет — «10–15 лет» (прежнее поведение), таблицы нет', t[0] && t[1] === 'undefined', t);
  }

  // Карточка сына 12 лет: один портрет, тот же, что отдаёт portraitImage34.
  await pg.evaluate(() => {
    const mate = person('Знакомый', 39, 'f'); mate.city18 = residenceCity(); s.people.push(mate); enrichPerson(mate);
    mate.role = 'Партнер'; mate.partnerSince = s.year - 14; mate.cohabit = true; mate.married = true; mate.bond = 80;
    window.__kids = [];
    for (const aid of ['portrait-no-164-10', 'portrait-za-164-04', 'portrait-in-164-10', 'portrait-eg-164-08', 'portrait-no-164-02'])
      for (const age of [9, 12]) {
        const p = person('Ребенок', age, 'm'); p.city18 = residenceCity(); p.bond = 70; p.name = 'Тест' + aid.slice(-6) + age;
        p.parentId = mate.id; p.birth49 = { method: 'birth', parents: ['player', mate.id] };
        s.people.push(p); enrichPerson(p); p.age = age; p.portrait33 = { id: aid }; delete p.appearance49;
        window.__kids.push({ aid, age, id: p.id });
      }
    familySchoolState(); familyState27(); ensureRelations();
  });
  const kids = await pg.evaluate(() => window.__kids);
  for (const w of kids) {
    const r = await pg.evaluate(async w => {
      const p = s.people.find(x => x.id === w.id), a = portraitAsset33(p);
      if ($('#modal').open) closeModal(); personDetail(w.id); await new Promise(r => setTimeout(r, 0));
      const m = $('#modal'), imgs = [...m.querySelectorAll('img')].filter(i => /portraits34\//.test(i.getAttribute('src'))).map(i => i.getAttribute('src').replace(/\?.*/, ''));
      const o = { imgs, want: portraitImage34(p, a), detail: m.querySelectorAll('.portrait-detail33').length }; closeModal(); return o;
    }, w);
    if (w.age === 12) check(`карточка ${w.aid.slice(9)} ${w.age} лет: один портрет, тот же, что отдаёт portraitImage34`, r.imgs.length === 1 && r.imgs[0] === r.want && !r.detail, r);
    if (SHOTS && w.age === 12 && w.aid === 'portrait-no-164-10') {
      fs.mkdirSync(SHOTS, { recursive: true });
      await pg.evaluate(id => { if ($('#modal').open) closeModal(); personDetail(id); }, w.id);
      await pg.waitForTimeout(250);
      await pg.evaluate(() => { document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); });
      await pg.waitForFunction(() => [...document.querySelectorAll('#modal img')].every(i => i.complete));
      await pg.screenshot({ path: path.join(SHOTS, `card-no-164-10-12-${TAG}.png`) });
    }
  }
  check('ошибок на странице нет', !errors.length, errors);
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
