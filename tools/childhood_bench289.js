// Стенд сборки 289 «Детство»: сколько проб, привычек, беременностей и побегов на 100 подростков 16–17 лет.
//   node tools/childhood_bench289.js [жизней на страну=30] [страны=ru,de,us,br,eg,jp]
// Жизнь начинается с 18 лет и переводится в 16 (родители и бабушка в городе, черты — как выдала игра), у 40% —
// подростковая пара; 24 месяца хода, окна отвечаются по зерну: в сценах «Попробовать» 45%, «Отказаться» 35%,
// «Сделать вид» 20%; в остальных окнах — случайный доступный вариант. Шлюз 277b работает как в игре (темп «обычно»).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +(process.argv[2] || 30), CC = (process.argv[3] || 'ru,de,us,br,eg,jp').split(',');

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const rows = [];
  for (const cc of CC) {
    const agg = { cc, n: 0, hiEver: 0, tmax: 0, strict: 0, parents: 0, windows: 0, conflictWin: 0, scenes: 0, triedAny: 0, triedDrink: 0, triedSmoke: 0, habit: 0, found: 0, partner: 0, preg: 0, pregPartner: 0, run: 0, thrown: 0, grandma: 0, kidWin: 0, why: {} };
    for (let i = 0; i < N; i++) {
      const r = await pg.evaluate(([cc, seed]) => {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', cc); set('startAge', '18'); set('gender', seed % 2 ? 'f' : 'm'); set('name', '');
        const rng = seeded269(seed); Math.random = rng;
        start();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal();
        s.pending = []; s.clock.running = false; s.clock.speed = 1; pulse = function () {};
        const mk = (role, age, g) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.age = age; p.alive = true; p.gender = g; p.bond = 60; return p; };
        const d = 16 - s.age; s.age = 16; s.birthYear = s.year - 16; s.job = null; s.cash = 50;
        for (const p of s.people) p.age = Math.max(0, p.age + d);
        s.people = s.people.filter(p => !['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Партнер'].includes(p.role));
        const m = mk('Мать', 44, 'f'); mk('Отец', 46, 'm'); mk('Бабушка', 70, 'f'); mk('Друг', 16, rng() < .5 ? 'f' : 'm');
        try { activateHome(); } catch (e) {}
        Object.assign(s.housing, { mode: 'parents', occupant: m.id, city: residenceCity(), active: true, propertyId: null });
        const partner = rng() < .4;
        if (partner) { const P = mk('Партнер', 16 + Math.floor(rng() * 2), s.gender === 'f' ? 'm' : 'f'); P.teenPair54 = { started: s.clock.ticks, ages: [16, P.age] }; P.cohabit = false; }
        delete s.child289;
        const pickTry = () => { const x = rng(); return x < .45 ? 0 : x < .8 ? 1 : 2; };
        let hiEver = false, tmax = 0;
        for (let k = 0; k < 24 && !s.dead && s.age < 18; k++) {
          if ($('#modal').open) closeModal(); s.clock.running = false; s.illness = null;
          advanceMonth();
          try { for (const P of parents289()) { tmax = Math.max(tmax, tension289(P)); if (longHigh289(P)) hiEver = true; } } catch (e) {}
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
          for (let j = 0; j < 12 && $('#modal').open; j++) {
            const bs = [...document.querySelectorAll('#modal .options button')].filter(b => !b.disabled && !b.hidden && !b.closest('.foot273'));
            if (!bs.length) { closeModal(); break; }
            const q = s.pending[0];
            const b = q?.type === 'try289' ? bs[Math.min(bs.length - 1, pickTry())] : bs[Math.floor(rng() * bs.length)];
            b.click();
          }
          s.pending = s.pending.filter(q => /289$/.test(String(q?.type || '')));
          if ($('#modal').open) closeModal();
        }
        const st = s.child289?.st || {}, h = habits78();
        return { scenes: st.scenes || 0, drink: !!s.child289?.tries?.drink?.n, smoke: !!s.child289?.tries?.smoke?.n, habit: Math.max(h.smoke?.strength || 0, h.drink?.strength || 0) >= 3,
          found: st.found || 0, partner, preg: st.preg || 0, run: st.run || 0, thrown: st.thrown || 0, grandma: st.grandma || 0, why: st.why || {}, hiEver, tmax, types: (() => { try { return parents289().map(parentType289); } catch (e) { return []; } })(), pregWin: (s.child289?.preg ? 1 : 0), err: window.__err289 || '' };
      }, [cc, 28900 + i * 7 + cc.charCodeAt(0)]);
      agg.n++; agg.scenes += r.scenes; agg.triedAny += (r.drink || r.smoke) ? 1 : 0; agg.triedDrink += r.drink ? 1 : 0; agg.triedSmoke += r.smoke ? 1 : 0;
      agg.habit += r.habit ? 1 : 0; agg.found += r.found ? 1 : 0; agg.partner += r.partner ? 1 : 0; agg.preg += r.preg ? 1 : 0; agg.pregPartner += r.preg && r.partner ? 1 : 0;
      agg.run += r.run ? 1 : 0; for (const [k, v] of Object.entries(r.why || {})) agg.why[k] = (agg.why[k] || 0) + v; agg.thrown += r.thrown ? 1 : 0; agg.grandma += r.grandma ? 1 : 0;
      agg.hiEver += r.hiEver ? 1 : 0; agg.tmax += r.tmax; agg.parents += r.types.length; agg.strict += r.types.filter(x => x === 'strict').length;
      const w = Object.values(r.why || {}).reduce((a, b) => a + b, 0); agg.windows += w ? 1 : 0; agg.conflictWin += (r.why?.conflict || 0) + (r.why?.ultimatum || 0) ? 1 : 0;
      if (r.err) errors.push(r.err);
    }
    rows.push(agg);
    const pc = x => (100 * x / agg.n).toFixed(0);
    console.log(`${cc}: ${agg.n} подростков · сцен ${(agg.scenes / agg.n).toFixed(1)} на подростка · пробовали ${pc(agg.triedAny)} (алкоголь ${pc(agg.triedDrink)}, курение ${pc(agg.triedSmoke)}) · привычка к 18 ${pc(agg.habit)} · родители узнали ${pc(agg.found)} · беременность ${agg.preg} (в парах ${agg.pregPartner} из ${agg.partner}) · побег/выгон ${agg.run} (выгнали ${agg.thrown}, у бабушки ${agg.grandma}; поводы ${JSON.stringify(agg.why)}) · окно «Дальше так нельзя» ${pc(agg.windows)} на 100 (долгий конфликт/ультиматум ${pc(agg.conflictWin)}) · долго высокое напряжение ${pc(agg.hiEver)} · пик напряжения ${(agg.tmax / agg.n).toFixed(0)} · строгих родителей ${(100 * agg.strict / Math.max(1, agg.parents)).toFixed(0)}%`);
  }
  console.log('ошибок страницы:', errors.length, errors.slice(0, 3));
  await browser.close();
})();
