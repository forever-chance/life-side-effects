// Проверка 275.16.1: открыть страницу с сохранённой жизнью, у которой есть работа, — без ошибок страницы.
// Было (275.16): saves.js восстанавливает жизнь и рисует экран раньше jobs270.js, где жили jobTitle27516/jobHours27516,
// — «jobTitle27516 is not defined» десятки раз при каждом открытии. Стало: помощники в game.js.
// Без сервера: node tools/verify275161_load.js   (BASE=1 — помощники как в 275.16: в jobs270.js).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + JSON.stringify(extra) : '')); };

function baseFiles() {
  // 275.16: помощники в jobs270.js, в game.js их нет.
  const g = fs.readFileSync(path.join(ROOT, 'game.js'), 'utf8'), j = fs.readFileSync(path.join(ROOT, 'jobs270.js'), 'utf8');
  const a = g.indexOf('/* 275.16 (перенесено'), b = g.indexOf("const $=s=>");
  const block = g.slice(a, b);
  return { game: g.slice(0, a) + g.slice(b), jobs: j.replace(/\/\* 275\.16\.1: TAIL27516[^\n]*\n/, block) };
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || ''); /* 304: STORE=off — сохранения в localStorage, как до 304 */
  const alt = BASE ? baseFiles() : null;
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (alt && rel === 'game.js') body = alt.game;
    if (alt && rel === 'jobs270.js') body = alt.jobs;
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { for (const [k, v] of [['startAge', '18'], ['country', 'ca']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } });
  await pg.evaluate(() => { Math.random = seeded269(275161); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  const hired = await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    const close = () => { if ($('#modal').open) closeModal(); };
    const month = n => { for (let i = 0; i < n && !s.dead; i++) { let g = 0; while ((s.pending.length || s.clock.yearDue || $('#modal').open) && g++ < 40) { if ($('#modal').open) { closeModal(); continue; } if (s.pending.length) { const q = s.pending[0]; try { resolvePending(); } catch (e) {} close(); if (s.pending[0] === q) s.pending.shift(); continue; } if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } } } if (!s.dead) advanceMonth(); } close(); };
    close(); s.pending = []; s.clock.running = false;
    s.age = Math.max(s.age, 30); s.skill = 80; s.cash = Math.max(s.cash, 5e6);
    const x = path16(), home = s.country; for (const k of Object.keys(lang16)) x.languages[k] = 6;
    x.experience.skills.service = 80;
    Object.assign(x.view, { country: home, field: 'service', format: 'near', page: 0 });
    x.marketKey = null; makeVacancies16();
    const v = x.vacancies.find(v => !jobEligibility16(v).why.length && v.country === home);
    if (!v) return null;
    applyJob16(v.id); const a = x.jobApplications.at(-1); a.roll = 0; a.interviewRoll = 0;
    for (let i = 0; i < 4 && a.status === 'submitted'; i++) month(1);
    interview16(a.id); for (let i = 0; i < 4 && a.status === 'interviewing'; i++) month(1);
    acceptJob16(a.id); startJob16(a.id);
    s.job && (s.job.title += ' · 30 ч/нед.');
    month(2); save(); if (typeof flushSave264 === 'function') flushSave264();
    return s.job?.title || null;
  });
  check(!!hired, 'жизнь с работой сохранена', hired);
  const before = errors.length;
  await pg.reload();
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&typeof bootstrap61!=='undefined'||typeof s!=='undefined'&&s&&s.clock", null, { timeout: 30000 }).catch(() => {});
  await pg.waitForTimeout(1500);
  const after = errors.slice(before);
  const job = await pg.evaluate(() => typeof s !== 'undefined' && s && s.job ? s.job.title : null);
  check(job === hired, 'после открытия страницы — та же жизнь и та же работа', { job, hired });
  check(!after.some(e => /jobTitle27516|jobHours27516|TAIL27516/.test(e)), 'нет «jobTitle27516 is not defined» при открытии', after.slice(0, 3));
  check(!after.length, 'при открытии страницы нет ошибок', after.slice(0, 3));
  const shown = await pg.evaluate(() => document.body.innerText.includes('30 ч/нед.'));
  check(!shown, 'хвост « · 30 ч/нед.» не виден на экране после открытия');
  await browser.close();
  console.log(`${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
