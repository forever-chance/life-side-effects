// 576: лёгкий стенд редких окон детства — N жизней с рождения до 18 лет (без отрисовки, без флагов сборок: окна 289, 300, 307
// флагов не имеют). Считает, сколько раз окна правда встали в очередь (тип в s.pending или у шлюза после месяца), и как часто
// случались их поводы: смерть родителя до 18, родитель под стражей, опека бабушки, лагерь героя, подростковая пара.
//   node tools/diversity/stand576.js [N=30] [страны=ru,de,us,br,in,za,mx,jp] [seed0=5760]
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { chromium } = require('playwright');
const det = require('../det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +(process.argv[2] || 30), CCS = (process.argv[3] || 'ru,de,us,br,in,za,mx,jp').split(','), S0 = +(process.argv[4] || 5760);
(async () => {
  const browser = await chromium.launch();
  const tot = { lives: 0, types: {}, lifeWith: {}, parentDead: 0, parentJail: 0, grandCare: 0, heroCamp: 0, teenPair: 0, adoptSib: 0 };
  for (let i = 0; i < N; i++) {
    const seed = S0 + i, cc = CCS[i % CCS.length], gender = i % 2 ? 'm' : 'f';
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort(); const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html'; const f = path.join(ROOT, rel); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } }); });
    await det.install(ctx, { seed });
    const pg = await ctx.newPage();
    await pg.goto('http://game.local/index.html');
    await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
    await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
    await pg.evaluate(([cc, g]) => { const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; set('country', cc); set('startAge', '0'); set('gender', g); set('name', ''); }, [cc, gender]);
    await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
    await pg.evaluate(() => { start(); try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} if ($('#modal').open) closeModal(); });
    await det.afterBirth(pg);
    const r = await pg.evaluate(() => {
      window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
      const types = {}, re = /(289|300|307|315|27585)$/;
      const note = () => { for (const q of [...(s.pending || []), ...((s.director277?.g?.held || []).map(h => h.q))]) { const t = String(q?.type || ''); if (re.test(t) && !q.__s576) { q.__s576 = 1; types[t] = (types[t] || 0) + 1; } } };
      const ev = { parentDead: 0, parentJail: 0, grandCare: 0, heroCamp: 0, teenPair: 0, adoptSib: 0 };
      let guard = 0;
      while (!s.dead && s.age < 18 && guard++ < 260) {
        s.clock.running = false; if ($('#modal').open) closeModal();
        try { advanceMonth(); } catch (e) {}
        if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
        note();
        // окна открываем и закрываем последним вариантом (как пассивный игрок) — так шлюз и лимиты живут
        for (let k = 0; k < 6 && (s.pending || []).length; k++) { try { resolvePending(); } catch (e) {} const b = [...document.querySelectorAll('#modal button')].filter(b => !b.disabled && /choose\(/.test(b.getAttribute('onclick') || '')); if (b.length) { try { b[b.length - 1].click(); } catch (e) {} } else if ($('#modal').open) closeModal(); note(); }
        if ($('#modal').open) closeModal();
        if ((s.people || []).some(p => ['Мать', 'Отец'].includes(p.role) && p.alive === false)) ev.parentDead = 1;
        if (s.custody145 && JSON.stringify(s.custody145).includes('"active"')) ev.parentJail = 1;
        if (s.care136 && s.care136.kind && s.care136.kind !== 'parent') ev.grandCare = 1;
        if ((s.camps307?.hero?.plans || []).some(p => p.status === 'away' || p.status === 'completed')) ev.heroCamp = 1;
        try { const P = currentPartner(); if (P && s.age >= 15) ev.teenPair = 1; } catch (e) {}
        if ((s.people || []).some(p => p.adopted49 && p.role !== 'Ребенок')) ev.adoptSib = 1;
      }
      return { types, ev, age: s.age };
    }).catch(e => ({ error: String(e).slice(0, 300) }));
    await ctx.close();
    tot.lives++;
    if (r.error) { console.log(cc, seed, r.error); continue; }
    for (const [k, v] of Object.entries(r.types)) { tot.types[k] = (tot.types[k] || 0) + v; tot.lifeWith[k] = (tot.lifeWith[k] || 0) + 1; }
    for (const k of Object.keys(r.ev)) tot[k] += r.ev[k];
    console.log(cc, seed, gender, 'возраст', r.age, JSON.stringify(r.types), JSON.stringify(r.ev));
  }
  await browser.close();
  console.log('ИТОГ', JSON.stringify(tot));
})();
