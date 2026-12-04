// Проверки сборки 275.65 (fixes27565.js, fixes27565-data.js): противоречивые черты.
// Без сервера:  node tools/verify27565_traits.js   (BASE=1 — index.html без fixes27565*.js: проверки на запрет, сочетание и выбор падают).
// DUMP=1 — печатает таблицу пар и тексты сочетаний (для CHANGES и владелицы).
// • список пар: всё, что двигает один ключ traitFx2772 в разные стороны, и смысловые пары — в запрете; у каждой пары есть сочетание;
// • итог trait2772 для пары: общий ключ с противоположными знаками гасится (отклонение итога меньше большего из двух);
// • новые люди (2000 генераций characterData43): ни одной несочетаемой пары, ни одного броска Math.random, у кого в main пары не было — те же черты;
// • последовательность бросков игры = main на трёх жизнях (старт + месяцы): число бросков и черты героя те же, если у героя в main пары не было;
// • экран: сочетание у героя (обоих полов), чипы, «Только подписи», до 16 лет, третья черта рядом, карточка человека (открытые/скрытые черты);
// • выбор при старте: вторая серая с причиной «Не сочетается с «…»», имена по полу, снятие выбора возвращает кнопку;
// • отрисовка ничего не пишет в s; хранимые черты не меняются.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', DUMP = process.env.DUMP === '1';
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); };

async function open(browser, { base = BASE, seed = 27565, start = true, viewport = { width: 390, height: 800 }, freeze = false } = {}) {
  const ctx = await browser.newContext({ viewport });
  if (freeze) await ctx.addInitScript(() => { const t0 = 1.7e12; Date.now = () => t0; }); /* зерно жизни (visualSeed33) берёт Date.now — без этого две жизни не сравнить */
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(seed => {
    let a = seed >>> 0; window.__rc = 0;
    Math.random = function () { window.__rc++; a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && base ? INDEX.replace(/<script src="fixes27565[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  if (start) {
    await pg.evaluate(() => { for (const [k, v] of [['startAge', '30'], ['country', 'ru']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); });
    await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    await pg.evaluate(() => {
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) { }
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
      try { localStorage.clear(); } catch (e) { }
      s.age = 30; window.save = function () { }; if (typeof flushSave264 === 'function') window.flushSave264 = function () { };
      s.ui05.panel = 'left'; render();
    });
  }
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 1–2. Пары и итог ----------
  {
    const { pg, ctx, errors } = await open(browser);
    const r = await pg.evaluate(() => {
      const C = characterCatalog43, F = traitFx2772, K = traitKeys2772, nm = Object.fromEntries(C.map(x => [x.id, x.name]));
      const list = [...opposedTraits43, ...opposedNew2772, ...(typeof opposedMore27565 !== 'undefined' ? opposedMore27565 : [])];
      const key = (a, b) => [a, b].sort().join('|');
      const inList = new Set(list.map(([a, b]) => key(a, b)));
      const ids = C.map(x => x.id), conflicts = [];
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
        const a = ids[i], b = ids[j], ks = [];
        for (const k of Object.keys(F[a])) if (k in F[b]) {
          const va = F[a][k], vb = F[b][k], mul = K[k].type === 'mul';
          if (mul ? (va - 1) * (vb - 1) < 0 : va * vb < 0) {
            const net = mul ? va * vb : va + vb, dev = Math.abs(net - (mul ? 1 : 0)), big = Math.max(Math.abs(va - (mul ? 1 : 0)), Math.abs(vb - (mul ? 1 : 0)));
            ks.push({ k, va, vb, net: Math.round(net * 1000) / 1000, ratio: big ? dev / big : 0 });
          }
        }
        if (ks.length) conflicts.push({ a, b, na: nm[a], nb: nm[b], ks, listed: inList.has(key(a, b)) });
      }
      // итог trait2772 для пары — через настоящую функцию на фальшивом человеке
      const p = { character43: { ids: [] } }, saveS = s.traits2772;
      const net = conflicts.map(c => { p.character43.ids = [c.a, c.b]; const a1 = traitIds2772(p); return c.ks.map(k => trait2772(p, k.k)); });
      const dup = list.length - inList.size;
      const bad = list.filter(([a, b]) => !nm[a] || !nm[b] || a === b);
      const miss = list.filter(([a, b]) => typeof mixOf27565 !== 'function' || !mixOf27565(a, b)).filter(([a, b]) => !opposedTraits43.some(([x, y]) => key(x, y) === key(a, b)));
      return { conflicts, net, total: list.length, dup, bad, miss: miss.map(p => p.join('+')), has3305: inList.has(key('trait-33', 'trait-05')), more: typeof opposedMore27565 !== 'undefined' ? opposedMore27565.length : 0,
        names: nm, mixCount: typeof mixPairs27565 !== 'undefined' ? mixPairs27565.length : 0, list };
    });
    check('пара «Рассудительный + Импульсивный» (trait-33 + trait-05) в запрете', r.has3305);
    check('все пары каталога, где один ключ traitFx2772 идёт в разные стороны, есть в запрете (' + r.conflicts.length + ' шт.)', r.conflicts.every(c => c.listed), r.conflicts.filter(c => !c.listed).map(c => c.a + '+' + c.b));
    check('в запрете нет дублей и неизвестных id (' + r.total + ' пар всего, из них 275.65 — ' + r.more + ')', r.dup === 0 && r.bad.length === 0, [r.dup, r.bad]);
    check('у каждой пары 275.65 и 277.2 есть текст сочетания (' + r.mixCount + ' строк)', r.miss.length === 0 && r.mixCount >= 32, r.miss);
    // итог: общий ключ гасится — отклонение итога меньше большего из двух отдельных
    check('итог пары по общему ключу меньше большего из двух отклонений (ключ гасится)', r.conflicts.every(c => c.ks.every(k => k.ratio < 0.8)), r.conflicts.filter(c => c.ks.some(k => k.ratio >= 0.8)));
    if (DUMP) {
      console.log('\nПАРЫ (из них по эффектам):');
      for (const c of r.conflicts) console.log(`  ${c.a.slice(6)}+${c.b.slice(6)} ${c.na} + ${c.nb}: ` + c.ks.map(k => `${k.k} ${k.va}/${k.vb} → ${k.net} (${Math.round(k.ratio * 100)}% от большего)`).join('; '));
      console.log('\nВСЕ ПАРЫ ЗАПРЕТА:');
      for (const [a, b] of r.list) console.log(`  ${a.slice(6)}+${b.slice(6)} ${r.names[a]} + ${r.names[b]}`);
    }
    check('1: ошибок на странице нет', errors.length === 0, errors);
    await ctx.close();
  }

  // ---------- 3. Новые люди и броски ----------
  const gen = async base => {
    const { pg, ctx, errors } = await open(browser, { base });
    const r = await pg.evaluate(() => {
      s.visualSeed33 = 'seed27565';
      const list = [...opposedTraits43, ...opposedNew2772, ...(typeof opposedMore27565 !== 'undefined' ? opposedMore27565 : [])];
      const pairsIn = ids => list.filter(([a, b]) => ids.includes(a) && ids.includes(b));
      const out = [], rc0 = window.__rc;
      for (let i = 0; i < 2000; i++) {
        const p = { id: 'g' + i, name: 'Тест' + i + ' Имя' + (i * 7919 % 1013), gender: i % 2 ? 'f' : 'm', age: 20 + i % 50, alive: true };
        characterData43(p); out.push(p.character43.ids.slice());
      }
      return { out, calls: window.__rc - rc0, pairs: out.filter(ids => pairsIn(ids).length).length, list };
    });
    await ctx.close();
    return { ...r, errors };
  };
  const mine = await gen(BASE), main = await gen(true);
  check('новые люди: 2000 генераций — ни одной несочетаемой пары (в main таких ' + main.pairs + ')', mine.pairs === 0, mine.pairs);
  check('новые люди: characterData43 не тратит случайные числа (' + mine.calls + ' бросков; main ' + main.calls + ')', mine.calls === 0 && main.calls === 0, [mine.calls, main.calls]);
  {
    const pairsIn = ids => mine.list.filter(([a, b]) => ids.includes(a) && ids.includes(b)).length;
    let same = 0, diff = 0, badSame = 0;
    for (let i = 0; i < 2000; i++) {
      const a = mine.out[i], b = main.out[i], eq = JSON.stringify(a) === JSON.stringify(b);
      if (eq) same++; else { diff++; if (!pairsIn(b)) badSame++; }
    }
    check('у кого в main пары не было — черты те же (' + same + ' совпало, ' + diff + ' пересчитано из-за пары)', badSame === 0, badSame);
    check('счёт у людей с 2–3 чертами: у всех 2–3 черты', mine.out.every(ids => ids.length >= 2 && ids.length <= 3), mine.out.filter(ids => ids.length < 2 || ids.length > 3).length);
  }

  // ---------- 4. Броски игры = main на трёх жизнях ----------
  for (const seed of [3, 11, 27565]) {
    const run = async base => {
      const { pg, ctx, errors } = await open(browser, { base, seed, start: false, freeze: true });
      const r = await pg.evaluate(async () => {
        for (const [k, v] of [['startAge', '30'], ['country', 'ru']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
        const rc0 = window.__rc; [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click();
        await new Promise(r => setTimeout(r, 200));
        const afterStart = window.__rc - rc0;
        const ids = s.character43?.ids?.slice();
        const list = [...opposedTraits43, ...opposedNew2772, ...(typeof opposedMore27565 !== 'undefined' ? opposedMore27565 : [])];
        return { afterStart, ids, pair: list.some(([a, b]) => ids.includes(a) && ids.includes(b)) };
      });
      await ctx.close(); return { ...r, errors };
    };
    const a = await run(BASE), b = await run(true);
    check('жизнь seed ' + seed + ': число бросков при старте то же, что в main (' + a.afterStart + ' / ' + b.afterStart + '), черты героя ' + (a.ids || []).join(','), a.afterStart === b.afterStart && (b.pair || JSON.stringify(a.ids) === JSON.stringify(b.ids)), [a, b]);
  }

  // ---------- 5. Экран ----------
  {
    const { pg, ctx, errors } = await open(browser);
    const R = await pg.evaluate(() => {
      const out = {};
      const rowsOf = () => { const b = document.querySelector('details.traits27542-box'); return b ? [...b.querySelectorAll('dl.biography > div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]) : []; };
      const chipsOf = () => [...document.querySelectorAll('[data-panel="left"] .character43 .trait-tags43')].slice(0, 1).flatMap(d => [...d.querySelectorAll('span')]).map(x => [x.textContent, x.title || '']);
      const setHero = (ids, gender, age) => { s.gender = gender; s.age = age; s.character43.ids = ids; s.character43.quote = null; if (typeof rotateCharacterQuote43 === 'function') rotateCharacterQuote43(s); render(); };
      for (const g of ['f', 'm']) {
        setHero(['trait-33', 'trait-05'], g, 30); out['hero33_05_' + g] = { rows: rowsOf().slice(0, 3), chips: chipsOf(), labels: characterLabels43(s) };
      }
      setHero(['trait-05', 'trait-01', 'trait-33'], 'f', 30); out.three = { rows: rowsOf().slice(0, 4), chips: chipsOf() };
      setHero(['trait-33', 'trait-05'], 'f', 10); out.kid = { rows: rowsOf().slice(0, 3), adult: typeof adultTraitText27544 !== 'undefined' ? adultTraitText27544 : '' };
      setHero(['trait-33', 'trait-05'], 'f', 30);
      s.traits2772.on = false; render(); out.off = { rows: rowsOf().slice(0, 2), chips: chipsOf(), offCard: traitLines2772.offCard }; s.traits2772.on = true; render();
      // сочетания всех пар по обоим полам
      out.all = (typeof mixPairs27565 === 'undefined' ? [] : mixPairs27565).map(r => ({ a: r.a, b: r.b, m: mixLabel27565(r, 'm'), f: mixLabel27565(r, 'f'), text: r.text }));
      // отрисовка не пишет в s
      const snap = JSON.stringify(s);
      for (let i = 0; i < 3; i++) { render(); profile05(); heroTraitsHTML2772(); characterHTML43(s); }
      out.noWrite = JSON.stringify(s) === snap;
      out.idsKept = JSON.stringify(s.character43.ids) === JSON.stringify(['trait-33', 'trait-05']);
      // карточка человека
      const mk = (id, ids, extra) => { const p = Object.assign({ id, name: 'Мария Тест', gender: 'f', age: 33, alive: true, role: 'Друг', bond: 60, inner: { trust: 60 }, character43: { ids, quote: { traitId: ids[0], index: 0, text: 'Реплика.' }, nextAge: 99, rotations: 0, history: [] } }, extra); return p; };
      const pp = mk('p65a', ['trait-33', 'trait-05'], { traitsOpen2772: 1 });
      const secs = personSections42(pp), find = l => secs.flatMap(x => x.rows || []).find(r => r.label === l);
      out.person = { row: find('Характер')?.value, mix: find('Сочетание черт')?.value, html: characterHTML43(pp) };
      const pc = mk('p65b', ['trait-05', 'trait-33'], { traitsOpen2772: 1, gender: 'm' });
      out.personM = { row: personSections42(pc).flatMap(x => x.rows || []).find(r => r.label === 'Характер')?.value };
      const ph = mk('p65c', ['trait-33', 'trait-05'], { role: 'Знакомый', bond: 5, traitsOpen2772: 0, inner: { trust: 5 } });
      out.hidden = { open: traitsOpen2772(ph), html: characterHTML43(ph), row: personSections42(ph).flatMap(x => x.rows || []).find(r => r.label === 'Характер')?.value, mix: personSections42(ph).flatMap(x => x.rows || []).find(r => r.label === 'Сочетание черт')?.value };
      const pn = mk('p65d', ['trait-33', 'trait-01'], { traitsOpen2772: 1 });
      out.plain = { html: characterHTML43(pn), mix: personSections42(pn).flatMap(x => x.rows || []).find(r => r.label === 'Сочетание черт')?.value };
      const snap2 = JSON.stringify(pp); personSections42(pp); characterHTML43(pp); out.personNoWrite = JSON.stringify(pp) === snap2;
      // пара 277.2 из старого сохранения
      const po = mk('p65e', ['trait-45', 'trait-03'], { traitsOpen2772: 1 }); out.old = { row: personSections42(po).flatMap(x => x.rows || []).find(r => r.label === 'Характер')?.value };
      return out;
    });
    const f = R.hero33_05_f, m = R.hero33_05_m;
    check('герой (ж): строка «Рассудительная, но импульсивная» с фразой про итог, без отдельной «Импульсивная»',
      f.rows[0] && f.rows[0][0] === 'Рассудительная, но импульсивная' && f.rows[0][1] === 'В тяжёлое время то получается удержаться от сигареты и бокала, то нет.' && !f.rows.some(r => /^Импульсивная$|^Рассудительная$/.test(r[0])), f.rows);
    check('герой (м): «Рассудительный, но импульсивный»', m.rows[0] && m.rows[0][0] === 'Рассудительный, но импульсивный' && m.rows[0][1] === f.rows[0][1], m.rows);
    check('герой: в строках сразу после пары идут ценности (пара заняла одну строку, не две)', f.rows[1] && f.rows[1][0] === 'Ценности', f.rows);
    check('чипы героя: один чип с сочетанием, подсказка — фраза', f.chips.length === 1 && f.chips[0][0] === 'Рассудительная, но импульсивная' && f.chips[0][1] === f.rows[0][1], f.chips);
    check('три черты (пара + третья): пара одной строкой на месте первой из двух (хранение 05, 01, 33), третья отдельно', R.three.rows[0][0] === 'Рассудительная, но импульсивная' && R.three.rows[1][0] === 'Амбициозная' && R.three.rows[2][0] === 'Ценности', R.three.rows);
    check('три черты: чипы — «Амбициозная» и сочетание', R.three.chips.length === 2 && R.three.chips[0][0] === 'Рассудительная, но импульсивная' && R.three.chips[1][0] === 'Амбициозная', R.three.chips);
    check('герой до 16 лет: у сочетания «Скажется во взрослой жизни.»', R.kid.rows[0][0] === 'Рассудительная, но импульсивная' && R.kid.rows[0][1] === R.kid.adult, R.kid);
    check('«Только подписи»: подпись-сочетание, текст offCard, подсказки у чипа нет', R.off.rows[0][0] === 'Рассудительная, но импульсивная' && R.off.rows[0][1] === R.off.offCard && R.off.chips[0][1] === '', R.off);
    check('все ' + R.all.length + ' сочетаний: обе подписи по полу, с заглавной, «, но», без двойных пробелов и «ый, но …ая» вперемешку', R.all.length >= 32 && R.all.every(x => /^[А-ЯЁ]/.test(x.m) && /^[А-ЯЁ]/.test(x.f) && x.m.includes(', но ') && x.f.includes(', но ') && !/  /.test(x.m + x.f) && x.m !== x.f && !/[A-Za-z]/.test(x.m + x.f + x.text) && /[.!]$/.test(x.text) && !/\bвы\b|\bты\b/i.test(x.text)), R.all.filter(x => !(x.m !== x.f)).map(x => x.a));
    check('карточка человека: «Характер» — «Рассудительная, но импульсивная», строка «Сочетание черт» с фразой', R.person.row === 'Рассудительная, но импульсивная' && R.person.mix === f.rows[0][1], R.person);
    check('карточка человека: чипы — один с сочетанием', /<span class="trait-mix27565"[^>]*>Рассудительная, но импульсивная<\/span>/.test(R.person.html) && !/<span>Импульсивная<\/span>/.test(R.person.html), R.person.html);
    check('карточка человека (м), порядок черт в хранении обратный: подпись по таблице — «Рассудительный, но импульсивный»', R.personM.row === 'Рассудительный, но импульсивный', R.personM);
    check('скрытые черты нового знакомого: сочетания нет, видна одна черта', R.hidden.open.length === 1 && !R.hidden.mix && R.hidden.row === 'Рассудительная', R.hidden);
    check('человек без пары: чипы и строки как были', !/trait-mix27565/.test(R.plain.html) && !R.plain.mix, R.plain);
    check('пара 277.2 из старого сохранения (Домосед + Авантюрный) показывается сочетанием', R.old.row === 'Домоседка, но авантюрная' || R.old.row === 'Авантюрная, но домоседка' || /но/.test(R.old.row || ''), R.old);
    check('отрисовка ничего не пишет в s (герой), хранимые черты не меняются', R.noWrite && R.idsKept);
    check('отрисовка ничего не пишет в данные человека', R.personNoWrite);
    check('5: ошибок на странице нет', errors.length === 0, errors);
    if (DUMP) { console.log('\nСОЧЕТАНИЯ:'); for (const x of R.all) console.log(`  ${x.m} / ${x.f}: ${x.text}`); }
    await ctx.close();
  }

  // ---------- 6. Выбор при старте ----------
  {
    const { pg, ctx, errors } = await open(browser, { start: false });
    await pg.waitForSelector('.traits-pick2772');
    const state = () => pg.evaluate(() => {
      const box = document.querySelector('.traits-pick2772');
      return [...box.querySelectorAll('input')].map(i => ({ v: i.value, dis: i.disabled, chk: i.checked, why: i.closest('label').querySelector('.tp-why27565')?.textContent || '', title: i.closest('label').title || '' }));
    });
    const click = async id => { await pg.evaluate(id => { const i = document.querySelector('.traits-pick2772 input[value="' + id + '"]'); i.click(); }, id); await pg.waitForTimeout(40); };
    await click('trait-33');
    let st = await state(); const o = st.find(x => x.v === 'trait-05');
    check('выбрано «Рассудительный» → «Импульсивный» серый с причиной «Не сочетается с «Рассудительный»»', o.dis && o.why === 'Не сочетается с «Рассудительный»' && o.title === o.why, o);
    check('несвязанная черта остаётся доступной и без причины', st.find(x => x.v === 'trait-11') && !st.find(x => x.v === 'trait-11').dis && !st.find(x => x.v === 'trait-11').why);
    check('все несочетаемые с «Рассудительным» (из запрета) серые с причиной', await pg.evaluate(() => { const bad = []; for (const [a, b] of [...opposedTraits43, ...opposedNew2772, ...(typeof opposedMore27565 !== 'undefined' ? opposedMore27565 : [])]) { const o = a === 'trait-33' ? b : b === 'trait-33' ? a : null; if (!o) continue; const l = document.querySelector('.traits-pick2772 input[value="' + o + '"]'); if (!l.disabled || !l.closest('label').querySelector('.tp-why27565')) bad.push(o); } return bad.length === 0 ? true : bad.join(','); }));
    // пол: имена в причине по полу
    await pg.evaluate(() => { const g = document.getElementById('gender'); g.value = 'f'; g.dispatchEvent(new Event('change', { bubbles: true })); });
    await pg.waitForTimeout(80);
    st = await state(); const of = st.find(x => x.v === 'trait-05');
    check('сменили пол на женский → «Не сочетается с «Рассудительная»»', of.why === 'Не сочетается с «Рассудительная»', of);
    await click('trait-33');
    st = await state();
    check('сняли выбор → «Импульсивный» снова доступен, причина и подсказка ушли', st.find(x => x.v === 'trait-05') && !st.find(x => x.v === 'trait-05').dis && !st.find(x => x.v === 'trait-05').why && !st.find(x => x.v === 'trait-05').title, st.find(x => x.v === 'trait-05'));
    await click('trait-05'); st = await state();
    check('выбрана сначала «Импульсивная» → «Рассудительная» серая с причиной', st.find(x => x.v === 'trait-33').dis && /Не сочетается с «Импульсивная»/.test(st.find(x => x.v === 'trait-33').why), st.find(x => x.v === 'trait-33'));
    await click('trait-11'); await click('trait-20'); st = await state();
    const maxed = st.filter(x => x.dis && !x.chk && !x.why).length;
    check('три черты выбрано: остальные серые по пределу — без причины «Не сочетается» (как было)', maxed > 20 && st.filter(x => x.chk).length === 3, maxed);
    // принуждённый выбор двух несочетаемых → вторая не берётся
    await pg.evaluate(() => { window.__traits2772Force = ['trait-33', 'trait-05', 'trait-11']; });
    await pg.evaluate(() => { for (const [k, v] of [['startAge', '30'], ['country', 'ru']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); });
    await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    const ids = await pg.evaluate(() => s.character43.ids);
    check('старт с принуждёнными 33+05+11: пара не берётся (черты ' + ids.join(',') + ')', ids.includes('trait-33') && !ids.includes('trait-05') && ids.includes('trait-11'), ids);
    check('6: ошибок на странице нет', errors.length === 0, errors);
    await ctx.close();
  }

  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
