// Стенд ворот профессий (сборка 290, заготовка для шага 2 «Профессии»): герой с дипломом каждого направления и каждой
// ступени (и без диплома) во всех 25 странах — какие профессии открыты сейчас: jobEligibility16 вакансии в этой
// стране без причин отказа. Навык 100 во всех направлениях, все языки C2, 30 лет, гражданин страны, диплом получен в
// этой стране (так допуск по своему диплому — homeLicenses2756 — как в игре). Так видны только ворота диплома и допуска.
// Ещё герои «по специальности» (spec:<id>|<ступень>) — диплом программы этой специальности (program46): правила 290 их
// почти не различают (кроме музейного педагога), шаг 2 будет различать.
// Игра раздаётся с диска, сервер не нужен:
//   node tools/prof290_gates.js [файл.json]     — снимок (по умолчанию печатает сводку; с файлом — пишет снимок)
//   BASE=1 — без prof290-data.js и prof290.js (и с файлами выпуска до 290 из git: REF290, по умолчанию 4d95e7c — выпуск с 286 и 287)
//   NOSPEC=1 — без героев по специальности (быстрее)
//   V295=1 — ещё герои сборки 295: новый диплом (v295:<специальность>|<ступень>) и пройденный курс (course:<профессия>);
//            у них — только ворота диплома и курса (экзамен на допуск после нового диплома стенд не сдаёт)
// Снимок «до» шага 2 — docs/prof290/gates-before.json (этой сборкой). Шаг 2 сравнивает с ним свой снимок.
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
// Файлы до 290, которые 290 правит (BASE отдаёт их из git).
const OLD_FILES = ['index.html', 'display269.js'];
const REF = process.env.REF290 || '4d95e7c'; /* выпуск 275.46/286/287, с которым слита сборка 290 */
const git = f => { try { return execSync('git -C ' + JSON.stringify(ROOT) + ' show ' + REF + ':' + f, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } };

// Страница игры: state.base — файлы до 290 (переключается на лету, перезагрузкой).
async function openGame(browser, { base = false, seed = 2900 } = {}) {
  const old = Object.fromEntries(OLD_FILES.map(f => [f, git(f)]));
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const state = { base };
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': /css/.test(u.pathname + u.search) ? 'text/css' : 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (state.base) {
      if (old[rel] != null) body = old[rel];
      if (rel === 'index.html') body = String(body).replace(/<script src="prof290(-data)?\.js[^"]*"><\/script>/g, '');
      /* 369: файлы игры — нынешние, а index.html выпуска до 290 не знает реестра стран 356/357 (countriesOf, countryHidden357…),
         без которого нынешние game.js и др. падают («countryHidden357 is not defined»). Реестр — первым скриптом, как в игре. */
      if (rel === 'index.html' && !/countries-registry\.js/.test(String(body))) body = String(body).replace(/<script /, '<script src="countries-registry.js"></script><script ');
    }
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&typeof prog16==='function'");
  return { pg, ctx, errors, state };
}

// Новая жизнь (18 лет) в стране cc, без окон, без сохранения.
async function born(pg, cc = 'nl', seed = 2900) {
  await pg.evaluate(cc => { if (typeof intro === 'function' && !document.getElementById('country')) intro(); for (const [k, v] of [['startAge', '18'], ['country', cc]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, cc);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
  });
}

// Снимок в странице: { countries, professions, heroes: { 'field|level' | 'none' | 'spec:id|level': { all: [...], some: { id: [cc] } } } }.
function snapshotInPage(withSpecs, withV295) {
  if (withSpecs && typeof withSpecs === 'object') { withV295 = withSpecs.withV295; withSpecs = withSpecs.withSpecs; }
  const keep = { country: s.country, citizenship: s.citizenship, citizenships: s.citizenships, age: s.age, skill: s.skill, prof305: s.prof305 };
  /* 305: стенд сравнивает ворота дипломов; стаж в профессии (только в жизнях, начатых с 305) — не про диплом */
  delete s.prof305;
  const x = path16(), keepX = { diplomas: x.diplomas, licenses: x.licenses, languages: x.languages, skills: x.experience.skills, from: x.licenseFrom2756 };
  const ccs = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */, profs = professions16.map(p => p.id), fields = Object.keys(fields16);
  const levels = ['certificate', 'vocational', 'bachelor', 'master', 'phd'];
  const heroes = [['none', null]];
  for (const f of fields) for (const l of levels) heroes.push([f + '|' + l, { field: f, level: l }]);
  if (withSpecs && typeof specialty290 === 'function' && typeof prof290Data !== 'undefined') {
    const first = new Map();
    for (const p of programs16) { const id = specialty290(p); if (!id) continue; const k = id + '|' + p.level; if (!first.has(k)) first.set(k, p); }
    for (const [k, p] of [...first].sort((a, b) => a[0].localeCompare(b[0]))) if (p.level !== 'certificate') heroes.push(['spec:' + k, { field: p.field, level: p.level, program46: p.id }]);
  }
  // 295: герои с новым дипломом (v295:<специальность>|<ступень>) и с пройденным курсом (course:<профессия>). У них
  // считаются только ворота диплома и курса — без допуска (после нового диплома допуск — экзамен, его в стенде нет).
  if (withV295 && typeof prof295Data !== 'undefined' && typeof graduates290 === 'function') {
    const L = { C: 'vocational', B: 'bachelor', M: 'master', P: 'phd' };
    for (const [id, sp] of Object.entries(prof290Data.specs)) { if (!graduates290(id).length) continue; for (const ch of String(sp.l || '')) if (L[ch]) heroes.push(['v295:' + id + '|' + L[ch], { field: sp.f, level: L[ch], v295: 1, spec295: id }]); }
    for (const id of profs) { const p = profession16(id); if (p && p.required && (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.some(cc => typeof entry295 === 'function' && entry295(id, cc)?.course)) heroes.push(['course:' + id, null, id]); }
    // После проверки 295: диплом 295 без специальности (общая программа, где выбора нет; так писались заявки до
    // проверки) — общий диплом направления: v295gen:<направление>|<ступень> сравнивается с героем <направление>|<ступень>.
    for (const f of fields) for (const l of levels) if (l !== 'certificate') heroes.push(['v295gen:' + f + '|' + l, { field: f, level: l, v295: 1, spec295: null }]);
  }
  const out = { countries: ccs, professions: profs, heroes: {} };
  try {
    s.age = 30; s.skill = 100;
    x.languages = Object.fromEntries(Object.keys(lang16).map(k => [k, 6]));
    x.experience.skills = Object.fromEntries(fields.map(f => [f, 100]));
    for (const [key, d, course] of heroes) {
      const open = new Map(profs.map(id => [id, []]));
      const fresh = key.startsWith('v295:') || key.startsWith('course:');
      x.courses295 = course ? [course] : [];
      for (const cc of ccs) {
        s.country = cc; s.citizenship = cc; s.citizenships = [cc];
        x.diplomas = d ? [{ id: 'gate290', field: d.field, level: d.level, country: cc, year: s.year, title: 'Стенд', university: 'Стенд', program46: d.program46 || null, grade: 80, quality: 80, employment: 80, ...(d.v295 ? { v295: 1, spec295: d.spec295 } : {}) }] : [];
        x.licenses = []; x.licenseFrom2756 = {};
        const city = cities[cc][0], lang = country16[cc][0];
        for (const id of profs) {
          const v = { id: 'gate290-' + id, profession: id, title: id, country: cc, city, area: 'center', format: 'near', language: lang, allowedCountries: [cc], salary: 1, expires: s.clock.ticks + 6 };
          let r; try { r = jobEligibility16(v); } catch (e) { r = { why: ['ошибка: ' + e.message] }; }
          const why = fresh && typeof licenseWhy2756 !== 'undefined' ? r.why.filter(w => w !== licenseWhy2756 && !/^После (диплома|курса) — /.test(w)) : r.why;
          if (!why.length) open.get(id).push(cc);
        }
      }
      const all = [], some = {};
      for (const [id, list] of open) { if (list.length === ccs.length) all.push(id); else if (list.length) some[id] = list; }
      out.heroes[key] = { all, some };
    }
  } finally {
    delete x.courses295; Object.assign(s, keep); if (keep.prof305 === undefined) delete s.prof305; x.diplomas = keepX.diplomas; x.licenses = keepX.licenses; x.languages = keepX.languages; x.experience.skills = keepX.skills; x.licenseFrom2756 = keepX.from;
  }
  return out;
}

async function snapshot(pg, withSpecs = true, withV295 = false) { return pg.evaluate(snapshotInPage, { withSpecs, withV295 }); }

// Разница двух снимков: { hero: { opened: [id/cc…], closed: […] } }.
function diff(a, b) {
  const out = {};
  for (const [key, h] of Object.entries(b.heroes)) {
    const was = a.heroes[key]; if (!was) continue;
    const set = (x, ccs) => { const m = new Set(); for (const id of x.all) for (const cc of ccs) m.add(id + '/' + cc); for (const [id, l] of Object.entries(x.some)) for (const cc of l) m.add(id + '/' + cc); return m; };
    const A = set(was, a.countries), B = set(h, b.countries);
    const opened = [...B].filter(k => !A.has(k)), closed = [...A].filter(k => !B.has(k));
    if (opened.length || closed.length) out[key] = { opened, closed };
  }
  return out;
}

// Файл снимка: по герою в строке (так diff в git читается).
function toFile(snap) {
  const head = { build: snap.build, about: 'Снимок ворот профессий (tools/prof290_gates.js): у героя — какие профессии открыты во всех 25 странах (all) и где только в части стран (some: страны).', countries: snap.countries, professions: snap.professions };
  const lines = Object.entries(snap.heroes).map(([k, h]) => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(h));
  return '{\n' + Object.entries(head).map(([k, v]) => ' ' + JSON.stringify(k) + ': ' + JSON.stringify(v) + ',').join('\n') + '\n "heroes": {\n' + lines.join(',\n') + '\n }\n}\n';
}

module.exports = { openGame, born, snapshot, snapshotInPage, diff, toFile, OLD_FILES, REF };

if (require.main === module) {
  (async () => {
    const { chromium } = require('playwright');
    const browser = await chromium.launch();
    try {
      const o = await openGame(browser, { base: process.env.BASE === '1' });
      await born(o.pg, 'nl');
      const t0 = Date.now();
      const snap = await snapshot(o.pg, process.env.NOSPEC !== '1', process.env.V295 === '1');
      snap.build = process.env.BASE === '1' ? 'до 290' : process.env.V295 === '1' ? '295' : '290';
      const file = process.argv[2];
      if (file) fs.writeFileSync(path.resolve(file), toFile(snap));
      const heroes = Object.keys(snap.heroes).length;
      console.log('героев ' + heroes + ', стран ' + snap.countries.length + ', профессий ' + snap.professions.length + ', ' + Math.round((Date.now() - t0) / 1000) + ' с' + (file ? ' → ' + file : ''));
      for (const [k, h] of Object.entries(snap.heroes)) if (!k.startsWith('spec:') && (!k.includes(':') || process.env.V295 === '1')) console.log(k.padEnd(24) + ' везде ' + String(h.all.length).padStart(3) + (Object.keys(h.some).length ? ' · не везде: ' + Object.entries(h.some).map(([id, l]) => id + ' (' + l.length + ')').join(', ') : ''));
      if (o.errors.length) { console.log('ошибки страницы: ' + o.errors.slice(0, 5).join(' | ')); process.exitCode = 1; }
    } finally { await browser.close(); }
  })().catch(e => { console.error(e); process.exit(1); });
}
