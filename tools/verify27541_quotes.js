// Проверки сборки 275.41 «Реплики черт по возрасту» (fixes27541-data.js, fixes27541.js).
//   node tools/verify27541_quotes.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27541*.js: падают проверки возраста (взрослая реплика видна у ребёнка), данные не загружены.
// Что проверяется:
// • у каждой черты каталога (47 id, с «Любит животных» 277.2) есть по две детские (6–12) и по две подростковые (13–15)
//   реплики; все в «ёлочках», без латиницы и без взрослых тем (алкоголь, работа, ипотека, секс), без прошедшего
//   времени от первого лица (род героя неизвестен), не совпадают со взрослыми и друг с другом;
// • возраст: 5 — реплики нет (в карточке «Люди», у героя и в «Вся карточка»), 6 и 12 — детская, 13 и 15 — подростковая,
//   16 и 30 — прежняя хранимая; на всех чертах каталога;
// • выбор детерминирован (две отрисовки — одно и то же, пока возраст в своей группе), случайные числа игры не тратятся;
// • хранимое p.character43 (ids, quote, rotations, history, nextAge) показом не меняется; ребёнок без rotations/quote
//   (старое сохранение) — без ошибок и NaN; ребёнок, у которого срок смены реплики наступил, получает хранимую
//   взрослую реплику как прежде, а показывает детскую;
// • карточка человека (npcCard, в т. ч. компактная), «Вся карточка» (personSections42), «Мой герой» (profile05).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27541(?:-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { for (const [k, v] of [['startAge', '18'], ['country', 'ru']]) { const e = document.getElementById(k); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); } catch (e) {} if ($('#modal').open) closeModal(); });

  // 1. Данные.
  const D = await pg.evaluate(() => ({
    loaded: typeof childQuotes27541 !== 'undefined',
    ids: characterCatalog43.map(r => r.id),
    adult: Object.fromEntries(characterCatalog43.map(r => [r.id, r.quotes])),
    kids: typeof childQuotes27541 !== 'undefined' ? childQuotes27541 : {}
  }));
  const FIRST_PAST = /(^|[^А-Яа-яЁё])я\s+(?:[а-яё]+\s+)?[а-яё]+(?:л|ла|лся|лась)(?![а-яё])/i;
  // Разметка рода {муж|жен}: kids — мужская форма (так показывается человеку с gender 'm' и без пола), kidsF — женская.
  const expand = (raw, g) => Object.fromEntries(Object.entries(raw).map(([id, k]) => [id, Object.fromEntries(Object.entries(k).map(([b, l]) => [b, l.map(x => x.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => g === 'f' ? f : m))]))]));
  D.raw = D.kids; D.kids = expand(D.raw, 'm'); D.kidsF = expand(D.raw, 'f');
  D.kidsAll = Object.fromEntries(Object.keys(D.kids).map(id => [id, Object.fromEntries(Object.keys(D.kids[id]).map(b => [b, [...D.kids[id][b], ...D.kidsF[id][b]]]))]));
  const GENDERED = /(^|[^А-Яа-яЁё])(сам|рад|должен|уверен|согласен|главным|лучший|жадный|занят|прав|виноват)(?![А-Яа-яЁё])/i;
  let nMark = 0;
  for (const id of D.ids) for (const b of ['kid', 'teen']) (D.raw[id]?.[b] || []).forEach((r, i) => {
    const m = D.kids[id][b][i], f = D.kidsF[id][b][i], marked = r !== m || r !== f;
    if (marked) nMark++;
    if (/[{}|]/.test(m) || /[{}|]/.test(f)) check(false, id + '/' + b + ': разметка рода раскрыта до конца', r);
    if (marked && m === f) check(false, id + '/' + b + ': у реплики с разметкой формы различаются', r);
    if (!marked && GENDERED.test(r)) check(false, id + '/' + b + ': слово с родом без разметки', r);
    if (FIRST_PAST.test(f)) check(false, id + '/' + b + ': прошедшее время от первого лица (ж)', f);
  });
  check(nMark >= 6, 'реплик с разметкой рода', nMark);
  check(D.loaded, 'данные fixes27541-data.js загружены');
  check(D.ids.length === 47, 'в каталоге 47 черт (46 + «Любит животных»)', D.ids.length);
  const BAD = /(алкогол|вино|пиво|коньяк|водк|шампанск|работ|ипотек|секс|бар\b|зарплат|уволь|увольн|кредит|налог|сигарет|курит|развод|брак\b|свидани|смерт|умер|погиб|труп)/i;
  const LAT = /[A-Za-z]/;
  const all = new Set(); let dup = 0;
  for (const id of D.ids) {
    const k = D.kids[id];
    check(!!k && Array.isArray(k.kid) && k.kid.length === 2 && Array.isArray(k.teen) && k.teen.length === 2, id + ': по две реплики kid и teen', k);
    for (const [band, list] of Object.entries(k || {})) for (const t of list) {
      const ok = /^«[^«»]+»$/.test(t) && !LAT.test(t) && !BAD.test(t) && !FIRST_PAST.test(t) && !D.adult[id].includes(t) && t.length <= 110;
      if (!ok) check(false, id + '/' + band + ': форма и темы', t);
      if (all.has(t)) dup++; all.add(t);
    }
    check((k?.kid || []).every(t => !(k.teen || []).includes(t)), id + ': kid и teen разные');
  }
  check(dup === 0, 'реплики не повторяются между чертами', dup);
  check(!Object.keys(D.kids).some(id => !D.ids.includes(id)), 'нет реплик для несуществующих черт');

  // 2. Возраст на всех чертах.
  const R = await pg.evaluate(() => {
    const out = [], calls = { n: 0 }, realRandom = Math.random;
    let counting = false; Math.random = () => { if (counting) calls.n++; return realRandom(); };
    const text = html => { const m = html.match(/<blockquote>([^<]*)<\/blockquote>/); return m ? m[1].replace(/&quot;/g, '"') : null; };
    const unesc = t => { const d = document.createElement('div'); d.innerHTML = t; return d.textContent; };
    for (const r of characterCatalog43) {
      for (const age of [3, 5, 6, 12, 13, 15, 16, 17, 30]) {
        const p = person('Сын', age, 'm'); s.people.push(p); enrichPerson(p);
        p.age = age;
        p.character43 = { ids: [r.id], quote: { traitId: r.id, index: 0, text: characterCatalog43.find(x => x.id === r.id).quotes[0] }, nextAge: 99, rotations: 1, history: [] };
        const before = JSON.stringify(p.character43);
        counting = true;
        const html1 = characterHTML43(p), html2 = characterHTML43(p);
        const card = npcCard(p), cardC = npcCard(p, true);
        const sec = personSections42(p).find(x => x.title === 'Характерная реплика');
        counting = false;
        out.push({
          id: r.id, age, q1: text(html1) && unesc(text(html1)), q2: text(html2) && unesc(text(html2)),
          card: text(card) && unesc(text(card)), cardC: text(cardC) && unesc(text(cardC)), tags: html1.includes('trait-tags43'),
          sec: sec ? sec.rows.map(x => x.value).join('|') : null, changed: JSON.stringify(p.character43) !== before, adult: p.character43.quote.text
        });
        s.people.splice(s.people.indexOf(p), 1);
      }
    }
    Math.random = realRandom;
    return { out, randoms: calls.n };
  });
  let bad = [];
  const band = a => a < 6 ? 'none' : a < 13 ? 'kid' : a < 16 ? 'teen' : 'adult';
  for (const x of R.out) {
    const b = band(x.age), k = D.kids[x.id] || {};
    let ok;
    if (b === 'none') ok = x.q1 === null && x.card === null && x.cardC === null && x.sec === null && x.tags;
    else if (b === 'adult') ok = x.q1 === x.adult && x.card === x.adult && x.sec === x.adult;
    else ok = (k[b] || []).includes(x.q1) && x.q1 === x.q2 && x.card === x.q1 && x.cardC === x.q1 && x.sec === x.q1;
    if (!ok) bad.push([x.id, x.age, b, x.q1, x.card, x.sec]);
  }
  check(bad.length === 0, 'возраст: 3 и 5 — нет, 6/12 — детская, 13/15 — подростковая, 16/17/30 — прежняя (все черты)', bad.slice(0, 4));
  check(R.out.every(x => !x.changed), 'хранимое character43 показом не меняется');
  check(R.randoms === 0, 'случайные числа игры не тратятся', R.randoms);

  // 3. Конкретные случаи: сохранённая реплика Харизматичного (жалоба), смена, старое сохранение, герой.
  const G = await pg.evaluate(() => {
    const t = html => (html.match(/<blockquote>([^<]*)<\/blockquote>/) || [])[1] || '';
    const mk = (age, g, id, qi) => { const p = person('Дочь', age, g); s.people.push(p); enrichPerson(p); p.age = age; p.gender = g; p.character43 = { ids: [id], quote: { traitId: id, index: 0, text: characterCatalog43.find(x => x.id === id).quotes[0] }, nextAge: 99, rotations: qi, history: [] }; return p; };
    const out = { girlAll: [] };
    // перебираем rotations, чтобы увидеть обе реплики каждой группы
    for (const qi of [0, 1, 2, 3, 4, 5]) {
      const g12 = mk(12, 'f', 'trait-17', qi), b12 = mk(12, 'm', 'trait-17', qi), g14 = mk(14, 'f', 'trait-17', qi), b14 = mk(14, 'm', 'trait-17', qi);
      out['girlKid' + qi] = t(characterHTML43(g12)); out['boyKid' + qi] = t(characterHTML43(b12)); out['girlTeen' + qi] = t(characterHTML43(g14)); out['boyTeen' + qi] = t(characterHTML43(b14));
    }
    out.girlKid = [0, 1, 2, 3, 4, 5].map(i => out['girlKid' + i]).join(' ¦ '); out.boyKid = [0, 1, 2, 3, 4, 5].map(i => out['boyKid' + i]).join(' ¦ ');
    out.girlTeen = [0, 1, 2, 3, 4, 5].map(i => out['girlTeen' + i]).join(' ¦ '); out.boyTeen = [0, 1, 2, 3, 4, 5].map(i => out['boyTeen' + i]).join(' ¦ ');
    for (const id of characterCatalog43.map(r => r.id)) for (const age of [8, 14]) for (const qi of [0, 1, 2, 3]) out.girlAll.push(t(characterHTML43(mk(age, 'f', id, qi))));
    // герой-девочка
    const keep = { age: s.age, gender: s.gender, ch: JSON.stringify(s.character43) };
    s.gender = 'f'; s.age = 12; s.character43 = { ids: ['trait-17'], quote: { traitId: 'trait-17', index: 0, text: 'x' }, nextAge: 99, rotations: 0, history: [] };
    out.hero = t(profile05());
    // человек без пола
    const np = mk(12, 'f', 'trait-17', 0); delete np.gender; out.noGender = t(characterHTML43(np));
    s.age = keep.age; s.gender = keep.gender; s.character43 = JSON.parse(keep.ch);
    return out;
  });
  const C = await pg.evaluate(() => {
    const res = {};
    const mk = (age, ids, quote, extra = {}) => { const p = person('Сын', age, 'm'); s.people.push(p); enrichPerson(p); p.age = age; p.character43 = { ids, quote, nextAge: 99, rotations: 1, history: [], ...extra }; return p; };
    const q = id => ({ traitId: id, index: 0, text: characterCatalog43.find(x => x.id === id).quotes[0] });
    const t = html => (html.match(/<blockquote>([^<]*)<\/blockquote>/) || [])[1] || null;
    const p12 = mk(12, ['trait-13', 'trait-12'], q('trait-13'));
    res.complaint = t(npcCard(p12));
    res.complaintAdult = q('trait-13').text;
    res.sameAcross = [6, 7, 8, 9, 10, 11, 12].map(a => { p12.age = a; return t(characterHTML43(p12)); });
    // Старое сохранение: нет rotations и quote.
    const old = mk(10, ['trait-01'], null); delete old.character43.rotations;
    try { res.old = t(characterHTML43(old)); res.oldSec = personSections42(old).find(x => x.title === 'Характерная реплика')?.rows[0].value; } catch (e) { res.oldErr = String(e); }
    // Срок смены реплики наступил у 12-летнего: хранимая реплика меняется как прежде (взрослая), показана детская.
    const due = mk(12, ['trait-05', 'trait-06'], q('trait-05'), { nextAge: 10 });
    const storedBefore = due.character43.quote.text;
    res.due = t(characterHTML43(due)); res.dueStored = due.character43.quote.text; res.dueRot = due.character43.rotations; res.dueMoved = due.character43.quote.text !== storedBefore || due.character43.rotations === 2;
    // Те же дети взрослеют: тот же человек в 16 — хранимая взрослая.
    due.age = 16; res.dueGrown = t(characterHTML43(due)); res.dueGrownStored = due.character43.quote.text;
    // Мёртвый ребёнок и возраст без числа: без ошибок.
    const dead = mk(8, ['trait-02'], q('trait-02')); dead.alive = false; res.dead = t(characterHTML43(dead));
    const noAge = mk(8, ['trait-02'], q('trait-02')); delete noAge.age; res.noAge = t(characterHTML43(noAge)); res.noAgeAdult = q('trait-02').text;
    // Герой: 12 лет и 5 лет.
    const keepAge = s.age, keepQ = JSON.stringify(s.character43);
    s.age = 12; res.hero12 = t(profile05()); s.age = 5; res.hero5 = t(profile05()); res.hero5tags = profile05().includes('trait-tags43');
    res.heroSame = JSON.stringify(s.character43) === keepQ;
    s.age = 40; res.hero40 = t(profile05()); res.heroStored = s.character43.quote.text; /* 275.65: у героини реплика из adultQuotes27553 показывается женской формой (275.53) */ if (typeof adultQuotes27553 !== 'undefined' && adultQuotes27553[res.heroStored]) res.heroStored = gender27541(adultQuotes27553[res.heroStored], s);
    s.age = keepAge;
    // Вся страница «Люди» с детьми разных возрастов: без ошибок и без «undefined»/«NaN» в тексте реплик.
    s.people.push(...[4, 7, 14].map(a => mk(a, ['trait-12', 'trait-13'], q('trait-13'))));
    try { render(); res.render = document.body.innerHTML.includes('NaN') ? 'NaN' : 'ok'; } catch (e) { res.render = String(e); }
    return res;
  });
  check(C.complaint !== C.complaintAdult && C.complaint && ((D.kids['trait-13'] || {}).kid || []).includes(C.complaint), 'жалоба: 12 лет, «Харизматичный» — не «платить за ужин»', C.complaint);
  check(new Set(C.sameAcross).size === 1, 'реплика ребёнка 6–12 одна и та же, пока хранимая не сменилась', C.sameAcross);
  check(!C.oldErr && ((D.kids['trait-01'] || {}).kid || []).includes(C.old) && C.old === C.oldSec, 'старое сохранение без rotations и quote: детская реплика, без ошибок', { old: C.old, sec: C.oldSec, err: C.oldErr });
  check([...((D.kids['trait-05'] || {}).kid || []), ...((D.kids['trait-06'] || {}).kid || [])].includes(C.due) && C.dueRot === 2 && C.dueMoved, 'смена хранимой реплики у ребёнка идёт как прежде, показ детский', { due: C.due, dueStored: C.dueStored, dueRot: C.dueRot, dueMoved: C.dueMoved });
  check(C.dueGrown === C.dueGrownStored, 'в 16 лет — хранимая реплика', { g: C.dueGrown, s: C.dueGrownStored });
  check(((D.kids['trait-02'] || {}).kid || []).includes(C.dead), 'умерший ребёнок — детская по возрасту', C.dead);
  check(C.noAge === C.noAgeAdult, 'возраст не число — прежняя реплика', { a: C.noAge, b: C.noAgeAdult });
  check(C.hero12 && (Object.values(D.kidsAll).flatMap(k => k.kid)).includes(C.hero12) && C.hero5 === null && C.hero5tags && C.hero40 === C.heroStored && C.heroSame, 'герой: 12 лет — детская, 5 — нет, 40 — прежняя; хранимое цело', { hero12: C.hero12, hero5: C.hero5, tags: C.hero5tags, hero40: C.hero40, stored: C.heroStored, same: C.heroSame });
  check(/ сама[ !]/.test(' ' + G.girlKid + ' ') && !/ сам[ !]/.test(' ' + G.girlKid + ' ') && /(^|[^а-я])сам[ !]/i.test(G.boyKid), 'девочка 12 лет, «Независимый» — «сама»; мальчик — «сам»', G);
  check(/сама/.test(G.girlTeen) && !/(^|[^а-я])сам(?![а-я])/.test(G.girlTeen) && /(^|[^а-я])сам(?![а-я])/.test(G.boyTeen), 'девочка 14 лет, «Независимый» — «сама»; мальчик — «сам»', G);
  check(G.girlAll.length > 0 && G.girlAll.every(x => x && !/[{}|]/.test(x)), 'на экране нет разметки рода (все черты, 8 и 14 лет, девочка)', G.girlAll.filter(x => !x || /[{}|]/.test(x)).slice(0, 3));
  check(/сама/.test(G.hero) && !/(^|[^а-я])сам(?![а-я])/i.test(G.hero), 'герой-девочка 12 лет, «Независимый» — «сама»', G.hero);
  check(/(^|[^а-я])сам(?![а-я])/i.test(G.noGender) && !/сама/.test(G.noGender), 'человек без пола — мужская форма', G.noGender);
  check(C.render === 'ok', 'экран с детьми разных возрастов отрисовывается без ошибок и NaN', C.render);
  check(errors.length === 0, 'ошибок на странице нет', errors.slice(0, 3));

  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
