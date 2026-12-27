// Проверки сборки 275.20 (fixes27520.js): портрет по возрасту. Игра раздаётся с диска, сервер не нужен:
//   node tools/verify27520_portraits.js          BASE=1 — без fixes27520.js (видно, что ловит старое поведение)
//   SHOTS=папка — снимок карточки трёхлетки 390×844 до и после.
// Что проверяется:
// • у каждого портрета каталога (193) и каждого возраста 0–100 картинка — стадии возраста; у серий 162–164 стадии «3–5» и
//   «6–9» нарисованы взрослыми, поэтому им отдаётся картинка «0–2 года»; ребёнку до 10 никогда не достаётся teen/adult/…;
// • нет нужной стадии — ближайшая младшая, не взрослая для ребёнка;
// • в карточке человека и карточке ребёнка (возрасты 0,2,3,5,6,9,10,15,16,39,40,59,60,85) ровно один <img> портрета,
//   нужной стадии, без второго «portrait-detail33»; то же в списке «Люди» (npcCard) и в древе (treeCard90);
// • у картинок портретов нет «обрезков» соседних ячеек у краёв (см. tools/portrait_scrap27520.py — проверка файлов).
// • ошибок на странице нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '';
const AGES = [0, 2, 3, 5, 6, 9, 10, 15, 16, 39, 40, 59, 60, 85];
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    /* 275.49: fixes27549*.js (таблица по возрасту после полного осмотра) здесь не грузится — проверка своего слоя; 275.49 — verify27549_portraits.js */ const body = rel === 'offline-game.js' ? '' : rel === 'index.html' ? INDEX.replace(BASE ? /<script src="fixes27520\.js[^"]*"><\/script>|<script src="fixes27538\.js[^"]*"><\/script>|<script src="fixes27540\.js[^"]*"><\/script>|<script src="fixes27549(-data)?\.js[^"]*"><\/script>/g : /<script src="fixes27538\.js[^"]*"><\/script>|<script src="fixes27540\.js[^"]*"><\/script>|<script src="fixes27549(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f); // 275.38: fixes27538.js (правило по id вместо «0–2» на 3–9) здесь не грузится — это проверка правила 275.20; для 275.38 — verify27538_portraits.js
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

  // 1. Таблица: все портреты × возрасты 0–100.
  const t = await pg.evaluate(() => {
    const out = { assets: portraitCatalog33.length, complete: portraitCatalog33.filter(portraitComplete34).length, bad: [], older: 0, olderBad: [], childAdult: [] };
    const order = portraitStages34.map(x => x.id);
    for (const a of portraitCatalog33) {
      const old = /^portrait-[a-z]+-16[234]-/.test(a.id); if (old) out.older++;
      for (let age = 0; age <= 100; age++) {
        const e = { age, portrait33: { id: a.id } }, file = portraitImage34(e, a), st = portraitStage34(age).id;
        let want = a.ages[st];
        if (old && (st === 'toddler' || st === 'child')) want = a.ages.baby;
        if (file !== want) { out.bad.push([a.id, age, file, want]); continue; }
        const used = order.find(id => a.ages[id] === file);
        if (age < 10 && !['baby', 'toddler', 'child'].includes(used) && out.childAdult.length < 5) out.childAdult.push([a.id, age, used]);
        if (old && age >= 3 && age < 10 && file !== a.ages.baby) out.olderBad.push([a.id, age]);
      }
    }
    // Нет нужной стадии: у копии без «toddler» и «child» трёхлетний получает «baby», а не «teen» и «adult».
    const a0 = portraitCatalog33.find(a => !/^portrait-[a-z]+-16[234]-/.test(a.id)), cut = { ...a0, ages: { ...a0.ages } };
    delete cut.ages.toddler; delete cut.ages.child;
    out.fb3 = portraitImage34({ age: 3 }, cut) === a0.ages.baby; out.fb7 = portraitImage34({ age: 7 }, cut) === a0.ages.baby;
    out.fbNone = portraitImage34({ age: 7 }, { id: 'x', ages: {} });
    return out;
  });
  check('в каталоге 193 портрета (184 прежних + 9 серии 300 с 275.50–275.57), все со всеми стадиями', t.assets === 354 && t.complete === 354 /* 395.21: +64 серии 300 */ /* 395.20: +48 серии 300 */ /* 395.18: +28 серии 300 */ /* 395.15: +no-300-1-30 */ /* 395.13: +au-300-1-29 */ /* 395.12: +5 серии 300 */ /* 395.11: +7 серии 300; 395.8: +portrait-ru-300-1-10, +portrait-eg-300-1-11; 395.9: +5 серии 300 */, [t.assets, t.complete]); // 275.50: было 184, +4 серии 300
  check('серий 162–164 — 35', t.older === 35, t.older);
  check('картинка = стадия возраста у всех портретов и возрастов 0–100 (серии 162–164 до 10 лет — «0–2 года»)', !t.bad.length, t.bad.slice(0, 4));
  check('до 10 лет никому не достаётся картинка подростка, взрослого или старше', !t.childAdult.length, t.childAdult);
  check('нет стадии — ближайшая младшая (3 года и 7 лет → «0–2 года»), без картинок — null', t.fb3 && t.fb7 && t.fbNone === null, [t.fb3, t.fb7, t.fbNone]);

  // 2. Люди всех возрастов в окнах: две серии — «старая» (162–164) и обычная.
  await pg.evaluate(AGES => {
    const mate = person('Знакомый', 39, 'm'); mate.city18 = residenceCity(); s.people.push(mate); enrichPerson(mate);
    mate.role = 'Партнер'; mate.partnerSince = s.year - 6; mate.cohabit = true; mate.married = true; mate.bond = 80;
    window.__people = [];
    for (const [series, asset] of [['old', portraitCatalog33.find(a => /^portrait-eg-164-07$/.test(a.id))], ['new', portraitCatalog33.find(a => a.id === 'portrait-1-01')]])
      for (const age of AGES) {
        const adult = age >= 18, p = person(adult ? 'Знакомый' : 'Ребенок', age, 'f');
        p.city18 = residenceCity(); p.bond = 70; p.name = 'Тест' + series + age;
        if (!adult) { p.parentId = mate.id; p.birth49 = { method: 'birth', parents: ['player', mate.id] }; }
        s.people.push(p); enrichPerson(p); p.age = age;
        p.portrait33 = { id: asset.id }; delete p.appearance49;
        window.__people.push({ series, age, id: p.id, asset: asset.id });
      }
    familySchoolState(); familyState27(); ensureRelations();
    window.__shot = (file) => {};
  }, AGES);
  const people = await pg.evaluate(() => window.__people);
  for (const w of people) {
    const r = await pg.evaluate(async ([fn, w]) => {
      const p = s.people.find(x => x.id === w.id), a = portraitAsset33(p), stage = portraitStage34(p.age).id;
      if ($('#modal').open) closeModal(); window[fn](w.id); await new Promise(r => setTimeout(r, 0));
      const m = $('#modal'), imgs = [...m.querySelectorAll('img')].filter(i => /portraits34\//.test(i.getAttribute('src'))).map(i => i.getAttribute('src').replace(/\?.*/, ''));
      const o = { open: m.open, imgs, detail: m.querySelectorAll('.portrait-detail33').length, buttons: m.querySelectorAll('.portrait-button33').length, wantFile: portraitImage34(p, a), stage, inSub: !!m.querySelector('.sub273 .pic2731'), age: p.age };
      closeModal();
      o.card = npcCard(p); return o;
    }, [w.age < 18 && w.age >= 0 && w.age >= 0 ? 'personDetail' : 'personDetail', w]);
    const label = `${w.series} ${w.age} лет · карточка человека`;
    check(label + ': ровно один портрет, нужной стадии, без второго', r.imgs.length === 1 && r.imgs[0] === r.wantFile && !r.detail && r.buttons === 1, r);
    check(label + ': стадия — ' + r.stage + ', файл ' + r.stage + '.webp' + (w.series === 'old' && w.age >= 3 && w.age < 10 ? ' (серия 164 → baby)' : ''), (w.series === 'old' && ['toddler', 'child'].includes(r.stage)) ? /\/baby\.webp$/.test(r.imgs[0] || '') : new RegExp('/' + r.stage + '\\.webp$').test(r.imgs[0] || ''), r.imgs);
    check(label + ': портрет рядом с именем (sub273), не отдельным блоком', r.inSub, r);
    const c = (r.card.match(/<img /g) || []).length;
    check(`${w.series} ${w.age} лет · список «Люди»: один портрет нужной стадии`, c === 1 && r.card.includes(r.wantFile), [c]);
    if (w.age < 18) {
      const k = await pg.evaluate(async w => {
        const p = s.people.find(x => x.id === w.id), a = portraitAsset33(p);
        if ($('#modal').open) closeModal(); childOverview55(w.id); await new Promise(r => setTimeout(r, 0));
        const m = $('#modal'), imgs = [...m.querySelectorAll('img')].filter(i => /portraits34\//.test(i.getAttribute('src'))).map(i => i.getAttribute('src').replace(/\?.*/, ''));
        const o = { imgs, want: portraitImage34(p, a), detail: m.querySelectorAll('.portrait-detail33').length, title: m.querySelector('h2')?.textContent };
        closeModal(); return o;
      }, w);
      check(`${w.series} ${w.age} лет · карточка ребёнка: не больше одного портрета, нужной стадии`, k.imgs.length <= 1 && (!k.imgs.length || k.imgs[0] === k.want) && !k.detail, k);
    }
  }
  // Древо: карточка узла.
  const tree = await pg.evaluate(() => {
    const g = treeGraph90(), out = [];
    for (const w of window.__people) { if (!g.people.has(w.id)) continue; const html = treeCard90(g, w.id, { x: 0, y: 0 }); const p = s.people.find(x => x.id === w.id); out.push([w.series, w.age, (html.match(/<img /g) || []).length, html.includes(portraitImage34(p, portraitAsset33(p)))]); }
    return out;
  });
  check('древо: у каждого узла один портрет нужной стадии (' + tree.length + ' узлов)', tree.length > 0 && tree.every(x => x[2] === 1 && x[3]), tree.filter(x => x[2] !== 1 || !x[3]).slice(0, 4));
  // Игрок и досье: «профиль» — один портрет.
  const me = await pg.evaluate(() => { const out = []; for (const age of [3, 6, 20, 70]) { s.age = age; const h = profile05(); out.push([age, (h.match(/<img /g) || []).length, h.includes(portraitImage34(s, portraitAsset33(s)))]); } return out; });
  check('игрок: в профиле один портрет нужной стадии', me.every(x => x[1] === 1 && x[2]), me);

  // 3. Снимок карточки трёхлетки.
  if (SHOTS) {
    fs.mkdirSync(SHOTS, { recursive: true });
    for (const series of ['old']) {
      const w = people.find(x => x.series === series && x.age === 3);
      await pg.evaluate(id => { if ($('#modal').open) closeModal(); personDetail(id); }, w.id);
      await pg.waitForTimeout(500);
      await pg.evaluate(() => { document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; }); });
      await pg.waitForTimeout(300);
      await pg.screenshot({ path: path.join(SHOTS, 'card3-' + (BASE ? 'before' : 'after') + '.png') });
    }
  }
  // 4. Файлы: обрезков соседних ячеек у картинок нет (нужны python3 и Pillow; без них проверка пропускается).
  const py = require('child_process').spawnSync('python3', [path.join(__dirname, 'portrait_scrap27520.py'), '--check'], { encoding: 'utf8' });
  if (py.error || /ModuleNotFoundError/.test(py.stderr || '')) console.log('     (проверка файлов пропущена: нет python3 или Pillow)');
  else check('в portraits34 нет обрезков соседних ячеек', py.status === 0, py.stdout.slice(-400));
  const vers = await pg.evaluate(() => portraitCatalog33.filter(a => portraitCut27520.includes(a.id) && (a.imageVersion === '275.20' || a.imageVersion === '275.72' || a.imageVersion === '392' || a.imageVersion === '3958' || a.imageVersion === '3959' || a.imageVersion === '39511' || a.imageVersion === '39512' || a.imageVersion === '39513' || a.imageVersion === '39514' || a.imageVersion === '39515' || a.imageVersion === '39516' || a.imageVersion === '39517' || a.imageVersion === '39518' || a.imageVersion === '39520')).length); /* 395.8: перерисованные ещё раз — версия 3958 */ /* 275.72: у 4 из них файл ещё раз вычищен — версия 275.72; 392: eg-164-02 перерисован владелицей — версия 392 */
  check('у 21 портрета с исправленными файлами новая версия адреса картинки', BASE || vers === 21, vers);
  check('ошибок на странице нет', !errors.length, errors);
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
