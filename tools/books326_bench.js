// 326: сколько приносит книга — по странам, качеству, репутации и способу выпуска. Без сервера:
//   node tools/books326_bench.js            — таблица: медиана и 90-й процентиль дохода за 15 лет в годовых зарплатах страны
//   CC=ru,de node tools/books326_bench.js   — только эти страны;  OLD=1 — ещё прежняя формула (до 326, только договор)
// Книга строится как в игре: аудитория = бросок рынка·80 + репутация·0,1 + качество·0,1, критика = качество·0,65 + бросок·35
// (creative27.js), броски — сетка 10×3. Дальше — те же функции books326.js месяц за месяцем: договор, хвост, издания,
// переводы, экранизация (опцион принимается). Самиздат — за вычетом взноса c().cost·0,08.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const ALL = ['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];
const CC = process.env.CC ? process.env.CC.split(',') : ALL;
(async () => {
  const browser = await chromium.launch(), ctx = await browser.newContext();
  if (process.env.INF === 'off') await ctx.addInitScript(() => { window.__inf294Off = true; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  await pg.evaluate(() => { if (!document.querySelector('#country')) intro(); });
  await pg.click('text=Родиться'); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  const rows = await pg.evaluate(([CC, OLD]) => {
    if ($('#modal').open) closeModal(); s.pending = []; s.age = 35; s.clock.running = false;
    const keepLog = log; log = () => {};
    const out = [];
    const q = a => { a = a.slice().sort((x, y) => x - y); return [a[Math.floor(a.length * .5)], a[Math.floor(a.length * .9)]]; };
    try {
      for (const cc of CC) {
        s.country = cc; const W = countries[cc].wage, fee = countries[cc].cost * .08;
        for (const route of ['pub', 'self']) for (const Q of [40, 60, 80]) for (const rep of [1, 1.6, 2.4]) {
          (s.reputation262 ??= {}).literature = { value: rep, last: 0, awards: {} };
          const view = rep27View326(), res = [], old = [];
          for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) {
            const mr = .05 + i * .1, cr = .15 + j * .35, T0 = 1000 + i * 3 + j;
            const aud = Math.round(mr * 80 + view * .1 + Q * .1), crit = Math.round(Math.max(0, Math.min(100, Q * .65 + cr * 35)));
            const p = { id: 'bench326-' + cc + route + Q + rep + i + j, type: 'book', title: 'Проба', genre: 'Роман', scale: 12, progress: 12, hours: 4, status: 'published', route: route === 'self' ? 'self' : 'publisher',
              quality: Q, released: T0, critics: crit, audience: aud, payments: [], paidMonths: 0, income: 0, history: [], contract: { months: 24, total: 0, country: cc } };
            s.creative27.projects.push(p);
            onPublish326(p, T0);
            let inc = 0;
            for (let t = T0 + 1; t <= T0 + 180; t++) {
              s.clock.ticks = t;
              if (p.paidMonths < 24) { inc += p.contract.total / 24; p.paidMonths++; }
              eventsBook326(p, t); if (p.film326?.st === 'offer') filmAnswer326(p.id, true); paySegs326(p, t);
            }
            inc += p.income; s.creative27.projects.pop();
            res.push((inc - (route === 'self' ? fee : 0)) / W);
            old.push((W * (.005 + Math.pow(Math.min(100, Math.round(mr * 80 + 0 * .1 + Q * .1)) / 100, 4) * .8) * (route === 'self' ? 1 : .6) - (route === 'self' ? fee : 0)) / W);
          }
          out.push({ cc, route, Q, rep, now: q(res), old: q(old), max: Math.max(...res) });
        }
      }
    } finally { log = keepLog; }
    return out;
  }, [CC, process.env.OLD === '1']);
  const f = x => (x >= 0 ? ' ' : '') + x.toFixed(3);
  console.log('Доход книги за 15 лет — доля годовой зарплаты страны: медиана / 90-й процентиль / лучшая' + (process.env.OLD === '1' ? ' · прежняя формула (медиана / 90-й)' : ''));
  for (const r of rows) console.log([r.cc, r.route.padEnd(4), 'q' + r.Q, 'rep ' + r.rep.toFixed(1), f(r.now[0]), f(r.now[1]), f(r.max), process.env.OLD === '1' ? '| ' + f(r.old[0]) + ' ' + f(r.old[1]) : ''].join('  '));
  // Сводка по всем странам.
  const agg = {}; for (const r of rows) { const k = r.route + ' q' + r.Q + ' rep' + r.rep.toFixed(1); (agg[k] ??= []).push(r.now[0]); }
  console.log('\nСводка: медиана по странам (мин … макс)');
  for (const [k, v] of Object.entries(agg)) console.log(k.padEnd(18), Math.min(...v).toFixed(3), '…', Math.max(...v).toFixed(3));
  await browser.close();
})();
