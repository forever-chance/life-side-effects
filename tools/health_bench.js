// Стенд сборки 284 «Здоровье и страховки»: сколько уходит на здоровье в год по странам — у работающего, безработного и
// пенсионера. Без сервера:  node tools/health_bench.js [ЛЕТ=10] [СТРАНЫ=nl,us,ru,de,uk,in,br,jp]
// Жизнь идёт обычным ходом месяцев (болезни — по игре, со своим зерном); заболел — лечится «по страховке» (первая
// главная кнопка окна болезни). Деньги на счёте поддерживаются (не меньше года расходов), чтобы долг не путал цифры,
// кроме строки «США без страховки, денег мало». Пишет: полис в год, лечение в год, недополучено на больничном в год,
// всё — в деньгах страны и в процентах средней годовой зарплаты (economy97).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const YEARS = +(process.argv[2] || 10);
const LIST = (process.argv[3] || 'nl,us,ru,de,uk,in,br,jp').split(',');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

(async () => {
  const browser = await chromium.launch();
  const rows = [];
  for (const cc of LIST) for (const who of ['work', 'idle', 'retired', ...(cc === 'us' ? ['usPoor'] : [])]) {
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
    await ctx.route('**/*', r => {
      const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort();
      const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.join(ROOT, rel);
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
    });
    const pg = await ctx.newPage();
    await pg.goto('http://game.local/index.html');
    await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
    await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, cc);
    await pg.evaluate(() => { Math.random = seeded269(2840); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); });
    await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    const r = await pg.evaluate(({ who, YEARS }) => {
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      const close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
      close(); s.clock.running = false; window.save = () => {}; if (typeof flushSave264 === 'function') window.flushSave264 = () => {};
      for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } window.setInterval = () => 0;
      const age = who === 'retired' ? 70 : 35;
      s.age = age; s.birthYear = s.year - age; for (const p of s.people) if (p.alive) p.age += age - 18;
      s.job = who === 'work' ? generateJob() : null; if (s.job) { s.job.salary = Math.round(c().wage); s.workHours = 40; }
      activateHome(); moveHome('rent', residenceCity(), 'center'); close();
      const keep = who === 'usPoor' ? c().cost * .02 : c().cost;
      s.cash = keep; delete s.health284; st284();
      const W = 12 * S284(s.country), sum = { prem: 0, care: 0, sick: 0, ill: 0, debt: 0 }, cov = cover284();
      let y0 = s.year;
      for (let m = 0; m < YEARS * 12; m++) {
        if (who !== 'usPoor' && s.cash < keep) s.cash = keep;
        if (s.illness && !s.illness.treated) { try { const w = illnessWindow284(s.illness); const o = w.opts.find(o => !o.disabled && !/^Работать/.test(o.label)); if (o) o.fn(); } catch (e) {} }
        close(); advanceMonth(); close(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } close(); }
        if (s.dead) break;
        if (s.illness && s.lastIllnessTick === s.clock.ticks) sum.ill++;
        if (who === 'work' && !s.job) { s.job = generateJob(); s.job.salary = Math.round(c().wage); s.workHours = 40; }
      }
      for (const y of Object.values(s.health284.tally || {})) { sum.prem += y.prem || 0; sum.care += y.care || 0; sum.sick += y.sick || 0; }
      // tally хранит последние 4 года — для 10 лет считаем по счетам и строкам заново: годовое среднее по тому, что есть.
      const yrs = Math.min(YEARS, Object.keys(s.health284.tally || {}).length) || 1;
      sum.debt = s.debts.filter(d => d.billKind32 === 'medical284').reduce((n, d) => n + d.balance, 0);
      return { cc: s.country, who, by: cov.by + (cov.plan ? '/' + cov.plan : ''), W, yrs, prem: sum.prem / yrs, care: sum.care / yrs, sick: sum.sick / yrs, ill: sum.ill / YEARS, debt: sum.debt, dead: !!s.dead };
    }, { who, YEARS });
    rows.push(r); await ctx.close();
    const p = v => (v / r.W * 100).toFixed(1) + '%';
    console.log([r.cc, r.who.padEnd(7), r.by.padEnd(16), 'полис ' + Math.round(r.prem) + ' (' + p(r.prem) + ')', 'лечение ' + Math.round(r.care) + ' (' + p(r.care) + ')', 'больничный −' + Math.round(r.sick) + ' (' + p(r.sick) + ')', 'итого ' + p(r.prem + r.care + r.sick), 'болезней/год ' + r.ill.toFixed(2), r.debt ? 'долг ' + Math.round(r.debt) : ''].join(' | '));
  }
  await browser.close();
})();
