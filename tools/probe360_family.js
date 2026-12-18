// 360: проба «семья из 4 на двух средних зарплатах» (294.3): герой — средняя зарплата города, партнёр, двое детей,
// самое дешёвое съёмное жильё; остаток месяца к расходам (строки «Финансов» без образа жизни 282).
//   CC=de,ru,kz NU=0.9 node tools/probe360_family.js     (NU — подставить nu у kz)
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const CCS = (process.env.CC || 'de,ru,kz').split(','), SEEDS = +(process.env.SEEDS || 3);
const src = fs.readFileSync(path.join(__dirname, 'verify27514_budget.js'), 'utf8'), i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
const FAMILY = src.slice(i0, i1) + '\n};';
(async () => {
  const browser = await chromium.launch();
  for (const cc of CCS) {
    const res = [];
    for (let k = 0; k < SEEDS; k++) {
      const ctx = await browser.newContext();
      await ctx.addInitScript(nu => { window.__countries357All = true; if (nu) window.__nu360 = +nu; }, process.env.NU || '');
      await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort(); const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html'; const f = path.join(ROOT, rel); if (rel === 'offline-game.js' || !fs.existsSync(f)) return r.fulfill({ status: 200, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'text/plain' } }); });
      await det.install(ctx, { seed: 360 + k });
      const pg = await ctx.newPage();
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      const r = await pg.evaluate(([cc, FAMILY, k]) => {
        if (window.__nu360 && typeof inflation2943 !== 'undefined' && inflation2943.rows.kz) inflation2943.rows.kz.nu = window.__nu360;
        try { localStorage.clear(); } catch (e) {}
        s = null; intro(); document.getElementById('country').value = cc; document.getElementById('startAge').value = '18';
        if (window.__detBirth) __detBirth(360 + k); start(); if (window.__detAfter) __detAfter();
        try { if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        window.save = () => true; window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
        (0, eval)(FAMILY); window.__seed = 360 + k;
        const city = residenceCity(), cw = economyCity97(cc, city)?.salary;
        __family({ salary: 1, nanny: 0, kid8: true, kids: [[4, 'f']], club: false, loan: false, mortgage: false, study: false, pet: false, car: false, partner: true });
        // самое дешёвое съёмное жильё в городе
        let rentInfo = ''; try { const m = market41('rent', 'flat', city); const all = m.listings.filter(q => validListing41(q, 'rent')); const q = all.sort((a, b) => (a.rent || a.monthly || 0) - (b.rent || b.monthly || 0))[0]; rentInfo = all.length + ' ' + JSON.stringify(Object.keys(q || {})).slice(0, 200); const before = s.housing.listing41?.id; if (q) { const ok = rentHouse41(q, true); rentInfo += ' ok=' + ok + ' ' + before + '→' + s.housing.listing41?.id; } __close(); } catch (e) { rentInfo += ' ERR ' + e.message; }
        const L = (typeof lifestyleBase282 !== 'undefined' ? lifestyleBase282.lines27514 : lines27514)();
        const inc = L.inc.reduce((n, x) => n + x.v, 0), out = L.out.reduce((n, x) => n + x.v, 0);
        return { cc, city, wage: Math.round(s.job.salary / 12), cw: cw && Math.round(cw), inc: Math.round(inc), out: Math.round(out), r: (inc - out) / out, rentInfo, rows: L.out.map(x => x.label + ' ' + Math.round(x.v)).join('; '), incr: L.inc.map(x => x.label + ' ' + Math.round(x.v)).join('; ') };
      }, [cc, FAMILY, k]).catch(e => ({ cc, error: e.message }));
      res.push(r); await ctx.close();
    }
    const ok = res.filter(r => !r.error);
    console.log(cc, 'остаток', (ok.reduce((n, r) => n + r.r, 0) / ok.length * 100).toFixed(1) + '%', JSON.stringify(res[0]).slice(0, 700));
  }
  await browser.close();
})();
