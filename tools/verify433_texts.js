// Сборка 433 «Тексты: хвосты»: две строки без ё; падежи в сюжетах старого пула (catalog-data189.js); фамилии из
// таблиц частот — только из пулов; поле «Фамилия» на экране новой жизни; новые правила tools/text_audit.py.
//   node tools/verify433_texts.js          — всё
//   BASE=1 node tools/verify433_texts.js   — файлы сборки берутся из REF (до 433): должно падать
//   STATIC=1 — только проверки без браузера
//   REF=коммит (по умолчанию 49829741)
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm');
const { execFileSync, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..'), REF = process.env.REF || '49829741', BASE = process.env.BASE === '1';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra && !ok ? ' — ' + String(extra).slice(0, 500) : '')); };
const fromRef = rel => { try { return execFileSync('git', ['-C', ROOT, 'show', REF + ':' + rel], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } };
const CHANGED = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', REF]).toString().split('\n').filter(Boolean);
// Файл «проверяемой» игры: в BASE=1 — из REF.
const read = (rel, ref = BASE) => ref && (CHANGED.includes(rel) || rel === 'fixes433.js') ? fromRef(rel) : (fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel)) : null);
const text = (rel, ref) => String(read(rel, ref) ?? '');
const stories = src => JSON.parse(src.match(/const storyEntries189=(\[.*?\]\]\]);/s)[1]);
const freqData = src => { const c = {}; vm.createContext(c); vm.runInContext(src + ';this.d=namesFreq271Data', c); return c.d; };
const namesData = src => { const c = {}; vm.createContext(c); vm.runInContext(src + ';this.d=names271Data', c); return c.d; };
const norm = x => String(x).toLowerCase().replace(/ё/g, 'е').replace(/[-‐–]/g, ' ').replace(/\s+/g, ' ').trim();

function statics() {
  console.log('— 1. Две строки без ё');
  const ch = text('chapter.js'), gm = text('game.js'), ev = text('events.js');
  check(ch.includes('всё равно берётся за проект') && ch.includes('партнёр всё равно начнёт проект'), 'chapter.js: «всё равно берётся за проект»');
  check(gm.includes('всё равно уезжает') && gm.includes('всё равно принимает ребёнок'), 'game.js: «всё равно уезжает»');
  check(![ch, gm, ev].some(t => /[Вв]се (равно|ещё|еще)|берется/.test(t)), 'chapter.js, game.js, events.js: нет «все равно», «все ещё», «берется»');

  console.log('— 2. Сюжеты старого пула (catalog-data189.js)');
  const old = stories(String(fromRef('catalog-data189.js'))), now = stories(text('catalog-data189.js'));
  check(old.length === now.length && old.every((r, i) => JSON.stringify([...r.slice(0, 4), r[5]]) === JSON.stringify([...now[i].slice(0, 4), now[i][5]])),
    'номера, жанры, форматы и названия не тронуты', 'различаются');
  const bad = now.filter(r => /по всему [а-яё ]*(ого|его) |получает работу мечты, но [а-яё]+(ую|юю) |но (коробку|кассету|папку|пачку) [^.]*напоминает|заставляет [^.]* слышать|^История [а-яё]+(ка|ца|ха|ша) складывается|^Всю биографию [а-яё]+(ка|ца|ха|ша) |^После исчезновения [а-яё]+(ка|ца|ха|ша) остаётся|дракона [а-яё]+(ка|ца|ха|ша) нанимают|[Вв] заброшенном курорте|[Вв] заброшенный курорт|свадьбы, и находит|эта находка связывает/.test(r[4]));
  check(bad.length === 0, 'нет падежных ошибок шаблонов', bad.length + ': ' + (bad[0]?.[4] || ''));
  const gender = now.filter(r => /получает (неизвестную рукопись|пачку неотправленных открыток|записную книжку без имён|медную табличку|опись потерянного багажа) с инструкцией никому его/.test(r[4])
    || /наследство (коробку|записную|деревянную|кассету|неизвестную)[^.]*продать его/.test(r[4]));
  check(gender.length === 0, 'местоимение по роду вещи (её, а не его)', gender[0]?.[4] || '');
  check(now.filter((r, i) => r[4] !== old[i][4]).length === 143, 'изменено 143 сюжета', String(now.filter((r, i) => r[4] !== old[i][4]).length));

  console.log('— 3. Фамилии из таблиц частот — только из пулов');
  const F = freqData(text('names271-freq-data.js')), P = namesData(text('names271-data.js'));
  const dead = [];
  for (const [cc, d] of Object.entries(F.countries)) {
    const pool = new Set((P.countries[cc]?.surnames || []).map(norm));
    // Женская форма (Зайцева) — та же фамилия пула: в ru, pl, kz пул хранит мужскую.
    const forms = k => [k, k.replace(/(ов|ев|ин)а$/, '$1'), k.replace(/(ск|цк)ая$/, '$1ий')];
    for (const list of Object.values(d.s || {})) for (const n of list.split('|')) if (!forms(norm(n)).some(x => pool.has(x))) dead.push(cc + ':' + n);
  }
  check(dead.length === 0, 'каждая фамилия из частот есть в пуле страны', dead.length + ': ' + dead.slice(0, 8).join(', '));
  // Веса фамилий пулов — как были: убраны только лишние строки.
  const Fo = freqData(String(fromRef('names271-freq-data.js'))), tiers = d => { const m = new Map(); for (const [t, l] of Object.entries(d?.s || {})) for (const n of l.split('|')) m.set(norm(n), t); return m; };
  const diff = [];
  for (const cc of Object.keys(Fo.countries)) {
    const a = tiers(Fo.countries[cc]), b = tiers(F.countries[cc]);
    for (const n of P.countries[cc]?.surnames || []) if (a.get(norm(n)) !== b.get(norm(n))) diff.push(cc + ' ' + n);
    for (const k of ['f', 'm', 'pairs', 'doubles']) if (JSON.stringify(Fo.countries[cc][k]) !== JSON.stringify(F.countries[cc]?.[k])) diff.push(cc + ' ' + k);
  }
  check(diff.length === 0 && JSON.stringify(F.shares) === JSON.stringify(Fo.shares), 'веса фамилий пулов, имена, пары и доли — как были', diff.slice(0, 6).join(', '));

  console.log('— 5. Новые правила text_audit');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'v433-'));
  fs.mkdirSync(path.join(dir, 'tools'));
  fs.writeFileSync(path.join(dir, 'tools', 'text_audit.py'), text('tools/text_audit.py'));
  fs.writeFileSync(path.join(dir, 'index.html'), '');
  fs.writeFileSync(path.join(dir, 'x.js'), [
    "a('Он все равно придёт.');",
    "a('Позвоните: комната у '+kinLabel2757(p));",
    "a('{N} наконец вернулся домой.');",
  ].join('\n'));
  fs.writeFileSync(path.join(dir, 'y-data.js'), "a('Ищут по всему степного посёлка.');a('Мечта, но деревянную шкатулку напоминает.');");
  const out = spawnSync('python3', [path.join(dir, 'tools', 'text_audit.py')], { encoding: 'utf8' }).stdout || '';
  const n = rule => Number((out.split('\n').find(l => l.startsWith(rule + ':')) || '').match(/: (\d+)/)?.[1] ?? -1);
  check(n('«все» вместо «всё» в сочетании') === 1, 'правило: «все равно»', out.slice(-600));
  check(n('роль в именительном после предлога') === 1, 'правило: склонение из переменных (роль после предлога)');
  check(n('род после {N} в длинной фразе') === 1, 'правило: род после {N} в длинной фразе');
  check(n('падеж в шаблоне') === 2, 'правило: падежи в шаблонах, и в *-data.js');
  fs.rmSync(dir, { recursive: true, force: true });
  if (!BASE) {
    const real = spawnSync('python3', [path.join(ROOT, 'tools', 'text_audit.py')], { encoding: 'utf8' }).stdout || '';
    const m = rule => (real.split('\n').find(l => l.startsWith(rule + ':')) || '').match(/: (\d+)/)?.[1];
    check(m('падеж в шаблоне') === '0' && m('«все» вместо «всё» в сочетании') === '0', 'в игре по новым правилам падежей и «все равно» — 0', real.slice(-900));
  }
}

const errors = [];
async function open(browser, ref, size = { width: 1280, height: 900 }) {
  const ctx = await browser.newContext({ viewport: size });
  await det.install(ctx, { seed: 433 });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const body = rel === 'offline-game.js' ? '' : read(rel, ref);
    if (body == null) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(rel)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, ctx };
}
async function born(pg, cfg) {
  await pg.evaluate(() => { if (!document.querySelector('#country')) intro(); });
  await pg.evaluate(cfg => {
    for (const [k, v] of Object.entries({ startAge: '0', familyOrigin17: 'local', familyHousehold131: 'both', gender: 'f', orientation: 'hetero', background: 'mid', ...cfg })) {
      const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, cfg);
  // Рождение и остановка часов — одним вызовом: под нагрузкой между двумя часы успевали провести месяц (мигало).
  // Отложенное сохранение 264 (таймер 0,4 с) — тем же вызовом: сохранение при первой записи заводит path16().specialty46,
  // и успевал ли таймер до первого месяца, зависело от нагрузки — порядок полей и сравнение жизней мигали.
  await pg.evaluate(([sd, v]) => { window.__detBirth(sd, v); start(); window.__detAfter(); flushSave264(); }, [cfg.seed || 7, det.T0]);
  return pg.evaluate(() => {
    const par = r => s.people.find(p => p.role === r);
    const pick = p => p ? { name: p.name, surname: p.surname, given: p.givenName166 } : null;
    return { name: s.name, surname: s.surname, mom: pick(par('Мать')), dad: pick(par('Отец')), country: s.country, gender: s.gender,
      sibs: s.people.filter(p => ['Брат', 'Сестра'].includes(p.role)).map(p => ({ surname: p.surname, gender: p.gender })) };
  });
}
// Ход 24 месяцев: тот же выбор первого варианта у окон; сравнение всего s.
async function months(pg, n) {
  return pg.evaluate(n => {
    for (let i = 0; i < n && !s.dead; i++) {
      for (let k = 0; k < 20 && (s.pending.length || $('#modal').open); k++) {
        if ($('#modal').open) { const b = $('#modal').querySelector('button[onclick^="choose("]'); if (b) b.click(); else closeModal(); } else resolvePending();
      }
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      advanceMonth();
    }
    return JSON.stringify(s, (k, v) => ['portrait33', 'appearance49', 'visual49', 'savedAt', 'saveId'].includes(k) ? undefined : v);
  }, n);
}

(async () => {
  statics();
  if (process.env.STATIC === '1') { console.log(`\n${pass} ok, ${fail} FAIL`); process.exit(fail ? 1 : 0); }
  const browser = await chromium.launch();
  try {
    console.log('— 4. Поле «Фамилия» на экране новой жизни');
    const A = await open(browser, BASE);
    const has = await A.pg.evaluate(() => { const f = document.getElementById('surname433'), nm = document.getElementById('name'); return !!f && !!nm && !!(nm.compareDocumentPosition(f) & 4); });
    check(has, 'поле «Фамилия» стоит после «Имени»');
    if (has) {
      const eg = await A.pg.evaluate(() => { const c = document.getElementById('country'), f = document.getElementById('surname433'), set = v => { c.value = v; c.dispatchEvent(new Event('change', { bubbles: true })); return [f.disabled, f.placeholder]; }; return [set('eg'), set('ru')]; });
      check(eg[0][0] === true && /Египт/.test(eg[0][1]) && eg[1][0] === false, 'в Египте поле выключено с объяснением, в других странах работает', JSON.stringify(eg));
      const plaque = await A.pg.evaluate(() => {
        const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event(id === 'country' ? 'change' : 'input', { bubbles: true })); };
        set('country', 'ru'); set('name', 'Мила'); set('surname433', 'Орлова');
        return document.querySelector('.nm39313')?.textContent || '';
      });
      check(/Мила Орлова/.test(plaque), 'ярлык рядом с картинкой показывает имя и фамилию', plaque);
      const row = await A.pg.evaluate(() => { const a = document.getElementById('name').getBoundingClientRect(), b = document.getElementById('surname433').getBoundingClientRect(); return [a.top, b.top, a.right, b.left, b.width]; });
      check(Math.abs(row[0] - row[1]) < 8 && row[3] >= row[2] - 2 && row[4] > 120, 'на широком экране имя и фамилия — одной строкой', JSON.stringify(row));
      const ru = await born(A.pg, { country: 'ru', name: '', surname433: 'Петрова', gender: 'f' });
      check(ru.surname === 'Петрова' && ru.dad?.surname === 'Петров' && ru.sibs.every(x => x.surname === (x.gender === 'f' ? 'Петрова' : 'Петров')),
        'Россия, дочь «Петрова»: у отца — Петров, у братьев и сестёр по полу', JSON.stringify(ru));
      check(ru.name && !/Петров/.test(ru.name), 'имя выбрал случай, фамилия отдельно', ru.name);
      await A.pg.reload(); await A.pg.waitForFunction("typeof start==='function'");
      const ru2 = await born(A.pg, { country: 'ru', name: 'Анна Мария', surname433: 'Соколов', gender: 'm' });
      check(ru2.name === 'Анна Мария' && ru2.surname === 'Соколов' && ru2.dad?.surname === 'Соколов' && ru2.mom?.surname === 'Соколова',
        'имя из двух слов — целиком личное; мать — Соколова', JSON.stringify(ru2));
      const full = await born(A.pg, { country: 'ru', name: 'Анна Петрова', surname433: 'Петрова', gender: 'f' });
      check(full.name === 'Анна' && full.surname === 'Петрова', '«Анна Петрова» и та же фамилия в поле — без повтора', JSON.stringify(full));
      const es = await born(A.pg, { country: 'es', name: 'Лусия', surname433: 'Гарсия', gender: 'f' });
      check(es.name === 'Лусия' && es.dad?.surname.split(' ')[0] === 'Гарсия' && es.surname.split(' ')[0] === 'Гарсия' && es.surname.split(' ').length === 2,
        'Испания, одна фамилия: это фамилия отца, ваша — из двух', JSON.stringify(es));
      const jp = await born(A.pg, { country: 'jp', name: 'Юи', surname433: 'Мори', gender: 'f' });
      check(jp.surname === 'Мори' && jp.mom?.surname === 'Мори' && jp.dad?.surname === 'Мори', 'Япония: общая семейная фамилия', JSON.stringify(jp));
      const de = await born(A.pg, { country: 'de', name: '', surname433: 'Фон дер Лейен', gender: 'm' });
      check(de.surname === 'Фон дер Лейен' && de.dad?.surname === 'Фон дер Лейен', 'фамилия из нескольких слов — целиком', JSON.stringify(de));
      const egL = await born(A.pg, { country: 'eg', name: '', surname433: 'Петров', gender: 'm' });
      check(!/Петров/.test(egL.surname + ' ' + egL.dad?.surname), 'Египет: поле не действует', JSON.stringify(egL));
    } else fail += 9;
    await A.ctx.close();

    // Пустое поле — жизнь та же, что до 433 (кроме новой ё в записях).
    console.log('— пустая фамилия: жизнь как до сборки');
    const yo = j => j.replace(/все равно/g, 'всё равно').replace(/берется/g, 'берётся').replace(/все ещё/g, 'всё ещё');
    for (const [cc, gender] of [['ru', 'f'], ['us', 'm'], ['fr', 'f'], ['th', 'm']]) {
      const run = async ref => { const B = await open(browser, ref); await born(B.pg, { country: cc, name: '', gender }); const j = await months(B.pg, 24); await B.ctx.close(); return j; };
      const before = await run(true), after = await run(false);
      let at = 0; const x = yo(before), y = yo(after); while (at < x.length && x[at] === y[at]) at++;
      check(x === y, cc + ': рождение и 24 месяца — без отличий', x.slice(at - 120, at + 80) + ' ≠ ' + y.slice(at - 120, at + 80));
    }

    // Телефон: поле помещается, кнопка «Родиться» на месте.
    const M = await open(browser, BASE, { width: 390, height: 844 });
    const mob = await M.pg.evaluate(() => {
      const f = document.getElementById('surname433'), go = [...document.querySelectorAll('button')].find(b => /^start\(/.test(b.getAttribute('onclick') || ''));
      const r = f?.getBoundingClientRect();
      return { ok: !!r && r.width > 250 && r.right <= 390, go: !!go, wide: document.documentElement.scrollWidth };
    });
    check(mob.ok && mob.go && mob.wide <= 390, 'телефон: поле во всю ширину, без прокрутки вбок', JSON.stringify(mob));
    if (process.env.SHOTS) await M.pg.screenshot({ path: path.join(process.env.SHOTS, '433-phone.png'), fullPage: true });
    await M.ctx.close();
    if (process.env.SHOTS) { const W = await open(browser, BASE, { width: 1440, height: 900 }); await W.pg.screenshot({ path: path.join(process.env.SHOTS, '433-wide.png'), fullPage: true }); await W.ctx.close(); }
    check(errors.length === 0, 'без ошибок страницы', errors.slice(0, 3).join(' | '));
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
