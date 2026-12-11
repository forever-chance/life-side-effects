// Стенд сборки 335 «Рождаемость людей»: настоящие жизни героини с 18 лет до MAX (по умолчанию 80), смерть героини
// выключена (deathChance258 = 0), окна — случайной доступной кнопкой по зерну, время — advanceMonth/rollYear.
// Героине с 22 до 32 лет добавляются KIDS детей (по умолчанию 6) — её взрослые дети и их семьи и есть то, что меряем:
// люди, родившиеся в игре и дожившие до 45, — доля бездетных к 45, среднее детей к 45, возраст при первом ребёнке;
// у героини в 70 — живые дети, внуки, кандидаты на продолжение 274 младше 50 (и кто они).
//   node tools/fertility335_bench.js [жизней на страну=2] [страны=de,nl,es,it,ru,us,jp,kr,in,eg,br] [до возраста=80]
//   BASE=1 — index.html без fertility335*.js (как до 335); INF=off — без индекса 294; OUT=файл.json — сырые данные;
//   PAR=3 — страниц параллельно; KIDS=6; SEED=1; NEWS333=rand|life — «Будущее» 333 (без него под webdriver — как в жизни).
//   OLD=64 — старое сохранение: 335 включается только в 64 года героини (её детям 32–42), как у живой жизни владелицы.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +(process.argv[2] || 2);
const CC = (process.argv[3] || 'de,nl,es,it,ru,us,jp,kr,in,eg,br').split(',');
const MAX = +(process.argv[4] || 80);
const PAR = +(process.env.PAR || 3);
const KIDS = +(process.env.KIDS || 6);
const SEED = +(process.env.SEED || 1);
const BASE = process.env.BASE === '1';
const OLD = +(process.env.OLD || 0);
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fertility335(-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;

async function page(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(old => { if (old) window.__fert335Hold = old; }, OLD);
  if (process.env.NEWS333) await ctx.addInitScript(v => { window.__news333Def = v; }, process.env.NEWS333); /* 333: NEWS333=rand|life */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, ctx, errors };
}

async function life(pg, cc, seed) {
  await pg.evaluate(([cc, seed, KIDS]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', cc); set('startAge', '18'); set('gender', 'f'); set('name', ''); set('background', 'mid');
    window.__rng = seeded269(seed); Math.random = window.__rng;
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.speed = 1; pulse = function () {};
    deathChance258 = () => 0;
    const plan = []; for (let i = 0; i < KIDS; i++) plan.push(22 + Math.round(i * 10 / Math.max(1, KIDS - 1)));
    window.__F = { t0: s.clock.ticks, plan, kids: [], err: '', at70: null };
  }, [cc, seed, KIDS]);
  const t0 = Date.now();
  for (let chunk = 0; chunk < 400; chunk++) {
    const st = await pg.evaluate(([MAX]) => {
      const F = window.__F, rng = window.__rng;
      for (let k = 0; k < 24 && !s.dead && s.age < MAX; k++) {
        if ($('#modal').open) closeModal(); s.clock.running = false;
        const age0 = s.age;
        try { advanceMonth(); } catch (e) { F.err = F.err || String(e.stack || e).slice(0, 300); }
        if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; F.err = F.err || String(e.stack || e).slice(0, 300); } }
        for (let j = 0; j < 12 && $('#modal').open; j++) {
          const bs = [...document.querySelectorAll('#modal .options button')].filter(b => !b.disabled && !b.hidden && !b.closest('.foot273'));
          if (!bs.length) { closeModal(); break; }
          try { bs[Math.floor(rng() * bs.length)].click(); } catch (e) {}
        }
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.age !== age0) {
          while (F.plan.length && s.age >= F.plan[0]) {
            F.plan.shift();
            const p = person('Ребенок', 0, rng() < .5 ? 'f' : 'm', s.country);
            p.bond = 75; p.birth49 = { method: 'birth', parents: ['player'] };
            if (typeof childBirthIdentity166 === 'function') try { childBirthIdentity166(p, [s]); } catch (e) {}
            s.people.push(p); enrichPerson(p); F.kids.push(p.id);
          }
          if (s.age === 70) F.at70 = window.__snap70();
        }
      }
      return { dead: s.dead, age: s.age };
    }, [MAX]);
    if (st.dead || st.age >= MAX || Date.now() - t0 > 2400e3) break;
  }
  return pg.evaluate(() => window.__final());
}

const PAGE_FNS = () => {
  window.__born = p => p.bio27 && Number.isFinite(p.bio27.born) ? p.bio27.born : s.clock.ticks - (p.age || 0) * 12;
  window.__snap70 = () => {
    const g = kinGraph274(s), out = { kids: 0, grand: 0, great: 0, cand: [], candU50: 0 };
    for (const p of s.people) {
      if (!p.alive) continue;
      const rel = kinRelation274(g, 'player', p.id);
      if (!rel) continue;
      if (rel.kind === 'blood' && rel.u === 0 && rel.d === 1) out.kids++;
      if (rel.kind === 'blood' && rel.u === 0 && rel.d === 2) out.grand++;
      if (rel.kind === 'blood' && rel.u === 0 && rel.d === 3) out.great++;
      const ok = rel.kind === 'blood' || rel.kind === 'partner' && rel.status !== 'former' || window.__inlaw335 && window.__inlaw335(rel, p);
      if (ok) { out.cand.push([rel.label, p.age]); if (p.age < 50) out.candU50++; }
    }
    if (typeof continueCandidatesFresh274 === 'function') {
      const d = s.dead; s.dead = true;
      try { const L = continueCandidatesFresh274(); out.list = L.map(x => [x.label, x.age, x.rel.kind]); out.listU50 = L.filter(x => x.age < 50 && x.age >= 18).length; } catch (e) { out.listErr = String(e).slice(0, 200); }
      s.dead = d;
    }
    return out;
  };
  window.__final = () => {
    const F = window.__F, t0 = F.t0, people = [];
    for (const p of s.people) {
      if (!p.bio27) continue;
      const born = window.__born(p), age = p.alive ? p.age : (p.deathAge ?? p.age);
      const inGame = born >= t0 - 1;
      const young = !inGame && p.age - (s.clock.ticks - t0) / 12 <= 22; // был не старше 22 в начале
      if (!inGame && !young) continue;
      const kids = (p.bio27.children || []).map(id => s.people.find(q => q.id === id)).filter(Boolean);
      const ages = kids.map(k => (window.__born(k) - born) / 12).filter(a => a >= 0).sort((a, b) => a - b);
      const kind = (p.bio27.parents || []).includes('player') ? 'hero' : /Племян/.test(p.role) ? 'neph' : /Брат|Сестра/.test(p.role) ? 'sib' : /Партнёр близкого/.test(p.role) ? 'mate' : 'other';
      const unions = (s.family27?.unions || []).filter(u => u.a === p.id || u.b === p.id);
      const firstUnion = unions.length ? Math.min(...unions.map(u => (u.since ?? s.clock.ticks))) : null;
      people.push({ g: p.gender, inGame, kind, age: Math.round(age * 10) / 10, alive: !!p.alive, kids: ages.map(a => Math.round(a * 10) / 10), adopted: kids.filter(k => k.bio27?.adopted).length,
        union: firstUnion == null ? null : Math.round((firstUnion - born) / 12 * 10) / 10, unions: unions.length, wish: p.bio27.childrenWish, pk: typeof prefs2772 === 'function' ? (() => { try { return prefs2772(p).kids; } catch (e) { return 'err'; } })() : null,
        partnerNow: !!(p.agency55 && p.agency55.partner), cc: p.country,
        u: unions.map(u => ({ st: u.status, since: Math.round(((u.since ?? 0) - born) / 12), f: u.f335 ? { t: u.f335.t, tr: u.f335.tries, stop: u.f335.stop || 0, next: Math.round((u.f335.next - born) / 12) } : null, ga: !!u.generation58, other: (() => { const o = s.people.find(q => q.id === (u.a === p.id ? u.b : u.a)); return o ? { g: o.gender, alive: !!o.alive, role: o.role } : null; })() })) });
    }
    return { people, at70: F.at70, err: F.err, heroAge: s.age, year: s.year };
  };
};

function stats(list) {
  const n = list.length; if (!n) return null;
  const k45 = list.map(p => p.kids.filter(a => a < 45).length);
  const less = k45.filter(x => x === 0).length / n;
  const mean = k45.reduce((a, b) => a + b, 0) / n;
  const firsts = list.map(p => p.kids.filter(a => a < 45)[0]).filter(x => x != null);
  const first = firsts.length ? firsts.reduce((a, b) => a + b, 0) / firsts.length : null;
  const un = list.filter(p => p.union != null && p.union < 45).length / n;
  return { n, less, mean, first, un };
}
const f1 = x => x == null ? '—' : x.toFixed(1), f2 = x => x == null ? '—' : x.toFixed(2), pc = x => x == null ? '—' : Math.round(x * 100) + '%';

function summary(out) {
  const by = {};
  for (const r of out) (by[r.cc] ??= []).push(r);
  console.log('Люди, родившиеся в игре и дожившие до 45 (все, у кого есть bio27), и дети героини отдельно:');
  console.log('страна | n | бездетных к 45 | детей к 45 | возраст 1-го (женщины / мужчины) | пара к 45 || дети героини: n | бездетных | детей | 1-й || в 70: детей | внуков | правнуков | кандидатов <50 (список 274 <50)');
  const tot = { all: [], hero: [], k70: [], g70: [], c70: [], l70: [] };
  for (const cc of Object.keys(by)) {
    const rs = by[cc], all = [], hero = [];
    for (const r of rs) for (const p of r.people || []) { if (p.age < 45) continue; if (p.inGame || true) all.push(p); if (p.kind === 'hero') hero.push(p); }
    const a = stats(all.filter(p => p.inGame)), h = stats(hero), aF = stats(all.filter(p => p.inGame && p.g === 'f')), aM = stats(all.filter(p => p.inGame && p.g === 'm'));
    const z = rs.map(r => r.at70).filter(Boolean), av = f => z.length ? z.reduce((n, x) => n + f(x), 0) / z.length : null;
    tot.all.push(...all.filter(p => p.inGame)); tot.hero.push(...hero); for (const x of z) { tot.k70.push(x.kids); tot.g70.push(x.grand); tot.c70.push(x.candU50); tot.l70.push(x.listU50 ?? 0); }
    console.log([cc, a?.n ?? 0, pc(a?.less), f2(a?.mean), f1(a?.first) + ' (' + f1(aF?.first) + ' / ' + f1(aM?.first) + ')', pc(a?.un), '|', h?.n ?? 0, pc(h?.less), f2(h?.mean), f1(h?.first), '|', f1(av(x => x.kids)), f1(av(x => x.grand)), f1(av(x => x.great)), f1(av(x => x.candU50)) + ' (' + f1(av(x => x.listU50 ?? 0)) + ')'].join(' '));
  }
  const a = stats(tot.all), h = stats(tot.hero), aF = stats(tot.all.filter(p => p.g === 'f')), aM = stats(tot.all.filter(p => p.g === 'm')), av = v => v.length ? v.reduce((x, y) => x + y, 0) / v.length : null;
  console.log(['ВСЕ', a?.n ?? 0, pc(a?.less), f2(a?.mean), f1(a?.first) + ' (' + f1(aF?.first) + ' / ' + f1(aM?.first) + ')', pc(a?.un), '|', h?.n ?? 0, pc(h?.less), f2(h?.mean), f1(h?.first), '|', f1(av(tot.k70)), f1(av(tot.g70)), '-', f1(av(tot.c70)) + ' (' + f1(av(tot.l70)) + ')'].join(' '));
  const errs = out.filter(r => r.err || (r.errors || []).length);
  if (errs.length) console.log('ошибки:', errs.map(r => r.cc + ': ' + (r.err || r.errors[0])).slice(0, 6).join(' | '));
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  const jobs = []; for (const cc of CC) for (let i = 0; i < N; i++) jobs.push({ cc, seed: SEED * 1000 + i * 37 + CC.indexOf(cc) * 101 });
  const out = [];
  const pages = [];
  for (let i = 0; i < Math.min(PAR, jobs.length); i++) { const P = await page(browser); await P.pg.evaluate(PAGE_FNS); pages.push(P); }
  let next = 0;
  await Promise.all(pages.map(async P => {
    while (next < jobs.length) {
      const j = jobs[next++], t = Date.now();
      let r;
      try { r = await life(P.pg, j.cc, j.seed); } catch (e) { r = { err: String(e).slice(0, 300), people: [] }; }
      r.cc = j.cc; r.seed = j.seed; r.errors = P.errors.splice(0); r.secs = Math.round((Date.now() - t) / 1000);
      out.push(r);
      console.error(j.cc, j.seed, r.secs + 's', 'people', (r.people || []).length, r.err ? 'ERR ' + r.err : '');
    }
  }));
  await browser.close();
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out));
  summary(out);
})();
