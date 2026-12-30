// 275.72: подмены «o» (донор) сняты fixes27572.js — строка «o» проверяется как своя картинка (стадия младше), без донора.
// Проверки сборки 275.38 (fixes27538.js): детские картинки серий 162–164 по id, а не «0–2» на всю серию.
//   node tools/verify27538_portraits.js        BASE=1 — без fixes27538.js (видно, что ловит старое поведение 275.20)
//   SHOTS=папка — снимки карточки ребёнка серий 162–164 на 2, 4, 7, 9, 11 лет (SHOTS_TAG=before|after, по умолчанию по режиму)
// Что проверяется:
// • в таблице portraitKids27538 ровно те 35 id, что в каталоге серий 162–164 (по одному на портрет);
// • картинка = строка таблицы: «toddler»/«child»/«baby» — своя стадия, «o» — картинка той же стадии у донора
//   (не из серий 162–164, тот же пол, без imageVersion, не из списка «похожи на подростка»); на 6–9 лет никогда «0–2»;
// • выбор стабилен (повторные вызовы, соседние возрасты той же стадии), зависит от человека, пол донора совпадает;
// • 0–2, 10+ и все портреты других серий — как раньше; у портрета без строки в таблице — прежнее правило 275.20;
// • карточка ребёнка 3, 6, 9 лет: один портрет, он же, что отдаёт portraitImage34; ошибок на странице нет.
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
    /* 275.49: fixes27549*.js (таблица по возрасту после полного осмотра) здесь не грузится — проверка своего слоя; 275.49 — verify27549_portraits.js */ const body = rel === 'offline-game.js' ? '' : rel === 'index.html' ? INDEX.replace(BASE ? /<script src="fixes27538\.js[^"]*"><\/script>|<script src="fixes27540\.js[^"]*"><\/script>|<script src="fixes27549(-data)?\.js[^"]*"><\/script>/g : /<script src="fixes27540\.js[^"]*"><\/script>|<script src="fixes27549(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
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

  // 1. Таблица и правило.
  if (!BASE) {
    const t = await pg.evaluate(() => {
      const old = portraitCatalog33.filter(a => portraitOlderArt27520.test(a.id)), ids = Object.keys(portraitKids27538);
      const out = { old: old.length, ids: ids.length, missing: old.filter(a => !portraitKids27538[a.id]).map(a => a.id), extra: ids.filter(id => !old.find(a => a.id === id)), badMode: [], bad: [], baby69: [], donorBad: [], unstable: [], other: [], modes: { baby3: 0, own3: 0, o3: 0, child6: 0, toddler6: 0, o6: 0 }, tone: 0, oTotal: 0, donorSet: new Set() };
      const skip = portraitDonorSkip27538;
      for (const a of old) {
        const row = portraitKids27538[a.id]; if (!row) continue;
        if (!['toddler', 'baby', 'o'].includes(row[0]) || !['child', 'toddler', 'o'].includes(row[1])) out.badMode.push(a.id);
        for (let age = 0; age <= 100; age++) {
          const st = portraitStage34(age).id, e = { id: 'kid' + (age % 3), age, portrait33: { id: a.id } }, file = portraitImage34(e, a);
          let want;
          if (st === 'toddler' || st === 'child') {
            const mode = st === 'toddler' ? row[0] : row[1];
            if (mode !== 'o') {
              want = a.ages[mode];
              if (st === 'toddler') out.modes[mode === 'toddler' ? 'own3' : 'baby3']++; else out.modes[mode === 'child' ? 'child6' : 'toddler6']++;
            } else if (typeof portraitOwnKid27572 === 'function') {
              /* 275.72: подмен донором нет — своя картинка: то, что портрет показывает на стадию младше (здесь — без таблицы 275.49) */
              out.o72 = (out.o72 || 0) + 1;
              if (file !== portraitOwnKid27572(a, st) || !Object.values(a.ages).includes(file)) out.donorBad.push([a.id, age, file]);
              st === 'toddler' ? out.modes.o3++ : out.modes.o6++;
              want = file;
            } else {
              const d = portraitCatalog33.find(x => x.ages[st] === file && x.id !== a.id);
              if (!d || portraitOlderArt27520.test(d.id) || d.imageVersion || skip.includes(d.id) || d.presentation !== a.presentation) out.donorBad.push([a.id, age, file]);
              else { out.oTotal++; if (d.tone === a.tone) out.tone++; out.donorSet.add(d.id); }
              st === 'toddler' ? out.modes.o3++ : out.modes.o6++;
              want = file;
              for (let k = 0; k < 4; k++) if (portraitImage34(e, a) !== file) out.unstable.push([a.id, age]);
            }
            if (st === 'child' && file === a.ages.baby && !(out.o72 && mode === 'o')) out.baby69.push([a.id, age]);
          } else want = portraitImageBase27538(e, a);
          if (file !== want) out.bad.push([a.id, age, file, want]);
          if (age < 3 && file !== a.ages.baby) out.bad.push([a.id, age, 'не baby', file]);
          if (age >= 10 && file !== a.ages[st]) out.bad.push([a.id, age, 'не своя', file]);
        }
      }
      // Остальные серии — как раньше.
      for (const a of portraitCatalog33) if (!portraitOlderArt27520.test(a.id)) for (let age = 0; age <= 100; age += 1) { const e = { id: 'x', age, portrait33: { id: a.id } }; if (portraitImage34(e, a) !== a.ages[portraitStage34(age).id]) out.other.push([a.id, age]); }
      // Разные люди с одним портретом получают разных доноров (хотя бы иногда), один человек — всегда одного.
      const oRow = a => portraitKids27538[a.id] && portraitKids27538[a.id][1] === 'o', o = portraitCatalog33.find(a => oRow(a) && /eg-164-07/.test(a.id)) || portraitCatalog33.find(oRow) || old[0]; /* 395.20: строк «o» не осталось (последние — у перерисованных in-164-04, no-164-02) — берётся первый портрет серии */ /* 395.13: eg-164-07 перерисован в 395.12 — строки «o» у него нет, берётся первый портрет со строкой «o» */
      const seen = new Set(); for (let i = 0; i < 40; i++) seen.add(portraitImage34({ id: 'p' + i, age: 8 }, o));
      out.variety = seen.size;
      // Портрет серии без строки таблицы — прежнее правило 275.20 («0–2» на 3–9).
      const fake = { ...old[0], id: 'portrait-eg-164-99', ages: { ...old[0].ages } };
      out.noRow = portraitImage34({ age: 4 }, fake) === fake.ages.baby && portraitImage34({ age: 8 }, fake) === fake.ages.baby && portraitImage34({ age: 12 }, fake) === fake.ages.teen;
      out.v72 = typeof portraitOwnKid27572 === 'function';
      out.oRows = ids.filter(id => portraitKids27538[id] && portraitKids27538[id].includes('o')).length;
      /* 395.20: настоящих строк «o» не осталось (все такие портреты перерисованы) — путь «o» проверяется на временной строке */
      out.synth = []; out.synthCases = 0;
      if (out.v72) {
        const a = old[0], keep = portraitKids27538[a.id];
        for (const row of [['o', 'o'], ['baby', 'o'], ['o', 'child']]) {
          portraitKids27538[a.id] = row;
          for (let age = 3; age <= 9; age++) {
            const st = portraitStage34(age).id, want = st === 'child' && row[1] === 'child' ? a.ages.child : a.ages.baby;
            for (let i = 0; i < 40; i++) { const f = portraitImage34({ id: 'p' + i, age, portrait33: { id: a.id } }, a); out.synthCases++; if (f !== want) { out.synth.push([row, age, f]); break; } }
          }
        }
        if (keep) portraitKids27538[a.id] = keep; else delete portraitKids27538[a.id];
      }
      out.donorSet = out.donorSet.size; out.pool = portraitDonors27538(o).length;
      return out;
    });
    check('в каталоге 35 портретов серий 162–164, в таблице 35 id, без лишних и пропущенных', t.old === 35 && t.ids === 35 && !t.missing.length && !t.extra.length, t);
    check('в таблице только допустимые значения', !t.badMode.length, t.badMode);
    check('картинка = строка таблицы у всех 35 портретов и возрастов 0–100; 0–2 — baby, 10+ — своя стадия', !t.bad.length, t.bad.slice(0, 4));
    check('на 6–9 лет серии 162–164 никогда не «0–2 года»', !t.baby69.length, t.baby69.slice(0, 4));
    if (t.v72) {
      check('275.72: строка «o» — своя картинка (то, что портрет показывает на стадию младше), чужих нет (настоящих случаев ' + (t.o72 || 0) + ', на временной строке ' + t.synthCases + ')', !t.donorBad.length && ((t.o72 || 0) > 0) === (t.oRows > 0) && !t.synth.length && t.synthCases === 840, [t.oRows, t.o72, t.synth.slice(0, 4), t.donorBad.slice(0, 4)]);
      check('275.72: у всех людей с одним портретом картинка одна (' + t.variety + ')', t.variety === 1, t.variety);
    } else {
    check('подмена: донор найден, не из 162–164, без imageVersion, не из списка «похожи на подростка», тот же пол (' + t.oTotal + ' случаев)', !t.donorBad.length && t.oTotal > 0, t.donorBad.slice(0, 4));
    check('подмена стабильна: повторные вызовы дают тот же файл', !t.unstable.length, t.unstable.slice(0, 4));
    check('у разных людей с одним портретом доноры разные (40 людей → ' + t.variety + ' вариантов), в пуле не меньше трёх', t.variety >= 2 && t.pool >= 3, [t.variety, t.pool]);
    check('донор в основном тот же тон кожи (' + t.tone + ' из ' + t.oTotal + ')', t.tone / t.oTotal >= 0.5, [t.tone, t.oTotal]);
    }
    check('портреты остальных серий — стадия по возрасту, как раньше', !t.other.length, t.other.slice(0, 4));
    check('портрет серии без строки в таблице — прежнее правило 275.20', t.noRow);
    console.log('     режимы (по возрастам 3–9 × 35 портретов): 3–5 своя «3–5» ' + t.modes.own3 + ', «0–2» ' + t.modes.baby3 + ', подмена ' + t.modes.o3 + '; 6–9 своя «6–9» ' + t.modes.child6 + ', своя «3–5» ' + t.modes.toddler6 + ', подмена ' + t.modes.o6 + '; доноров задействовано ' + t.donorSet);
  } else {
    const t = await pg.evaluate(() => { const a = portraitCatalog33.find(a => a.id === 'portrait-eg-164-07'); return [portraitImage34({ age: 9 }, a) === a.ages.baby, typeof portraitKids27538]; });
    check('BASE: без fixes27538.js ребёнок 9 лет серии 164 — «0–2 года» (прежнее поведение), таблицы нет', t[0] && t[1] === 'undefined', t);
  }

  // 2. Карточка ребёнка: один портрет, тот же, что отдаёт portraitImage34.
  await pg.evaluate(() => {
    const mate = person('Знакомый', 39, 'm'); mate.city18 = residenceCity(); s.people.push(mate); enrichPerson(mate);
    mate.role = 'Партнер'; mate.partnerSince = s.year - 6; mate.cohabit = true; mate.married = true; mate.bond = 80;
    window.__kids = [];
    for (const aid of ['portrait-eg-164-07', 'portrait-eg-164-01', 'portrait-za-164-04', 'portrait-tr-163-04'])
      for (const age of [2, 3, 4, 6, 7, 9, 11]) {
        const p = person('Ребенок', age, 'f'); p.city18 = residenceCity(); p.bond = 70; p.name = 'Тест' + aid.slice(-6) + age;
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
    if (w.age === 3 || w.age === 6 || w.age === 9 || w.age === 4) check(`карточка ${w.aid.slice(9)} ${w.age} лет: один портрет, тот же, что отдаёт portraitImage34`, r.imgs.length === 1 && r.imgs[0] === r.want && !r.detail, r);
  }

  // 3. Снимки карточки ребёнка «было/стало».
  if (SHOTS) {
    fs.mkdirSync(SHOTS, { recursive: true });
    for (const w of kids) {
      if (![2, 4, 7, 9, 11].includes(w.age)) continue;
      await pg.evaluate(id => { if ($('#modal').open) closeModal(); personDetail(id); }, w.id);
      await pg.waitForTimeout(250);
      await pg.evaluate(() => { document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); });
      await pg.waitForFunction(() => [...document.querySelectorAll('#modal img')].every(i => i.complete));
      await pg.screenshot({ path: path.join(SHOTS, `card-${w.aid.slice(9)}-${w.age}-${TAG}.png`) });
    }
  }
  check('ошибок на странице нет', !errors.length, errors);
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
