// Стенд сборки 316 «Романтика: шансы и отказы»: доля героев, у которых была пара к 25/30/40 и которые в паре в 30/40,
// по странам — с 316 и без неё (BASE: index.html без romance316*.js), те же зёрна. Игра раздаётся с диска, сервер не нужен.
// Игрок — tools/harness.js (случайные действия, доля ACT) и одна «романтическая» политика для обоих вариантов (__P316):
// без пары с 18 лет каждый месяц с вероятностью TRY ищет — включает поиск, зовёт на свидание кандидатов и знакомых,
// предлагает встречаться, когда можно; с парой — через 2 года раз в месяц с вероятностью WED делает предложение;
// инициативы партнёра (свидание, встречаться, съехаться, брак) принимает, «обсудить расставание» — через раз.
//   node tools/romance316_lives.js N [до возраста=40] [доля действий=0.1] [зерно=7] [параллельно=2]
//   BASE=1 — только без 316; ONLY=1 — только с 316; CC=es,jp — страны по кругу; TRY=0.35; WED=0.08; OUT=файл.json; SUMMARY=файл.json.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +process.argv[2] || 6, MAX = +process.argv[3] || 40, ACT = +(process.argv[4] || .1), SEED = +process.argv[5] || 7, PAR = +process.argv[6] || 2;
const HARNESS = fs.readFileSync(path.join(__dirname, 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(');
const CC = (process.env.CC || 'nl,rs,ru,us,br,jp,fr,es,de,uk,ca,kr,cn,mx,it,au,tr,za,th,no,in,id,eg,ma,pl').split(',');
const TRY = +(process.env.TRY || .35), WED = +(process.env.WED || .08);

function policy([TRY, WED]) {
  const quiet = fn => { const t = toast; toast = () => {}; try { return fn(); } catch (e) { (window.__P316e ??= []).push(String(e.message).slice(0, 160)); } finally { toast = t; } };
  const click = re => { const b = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(x => re.test((x.firstChild?.textContent || '').trim())); if (b) { b.click(); return true; } return false; };
  const closeAll = () => { let g = 0; while (document.querySelector('#modal').open && g++ < 5) { if (!click(/^(Понятно|Оставить свою|Взять фамилию|Сохранить|Как было)/)) closeModal(); } };
  window.__S316 = { ever: false, n: 0, at: {}, asks: 0, wedAsks: 0, ids: new Set() };
  window.__P316 = () => {
    if (!s || s.dead || s.age < 18) return;
    const S = window.__S316, P = currentPartner();
    // Инициативы людей (social68): принять романтические, «расстаться» — через раз.
    try {
      for (const q of (initiatives68().offers || []).filter(q => q.status === 'offered')) {
        if (['date', 'pair', 'cohabit', 'marry'].includes(q.kind)) quiet(() => respondInitiative68(q.id, true));
        else if (['divorce', 'breakup'].includes(q.kind)) quiet(() => respondInitiative68(q.id, Math.random() < .5));
      }
    } catch (e) {}
    closeAll();
    if (P) {
      if (!P.married && s.year - (P.partnerSince ?? s.year) >= 2 && Math.random() < WED && !s.people.some(x => x.alive && x.married)) {
        S.wedAsks++;
        quiet(() => marriageDialog(P.id));
        if (!click(/^Сделать предложение$/)) closeModal();
        closeAll();
      }
      return;
    }
    if (Math.random() >= TRY) return;
    const r = romanceState18(); r.search = true; r.format = 'relationship';
    // Знакомые: предложить встречаться, если можно; иначе — свидание.
    const contacts = s.people.filter(p => p.alive && typeof relationshipContact63 === 'function' && relationshipContact63(p) && compatible(p));
    for (const p of contacts) {
      if (!relationshipReasons63(p).length) {
        S.asks++;
        quiet(() => proposeRelationship18(p.id));
        if (!click(/^Предложить встречаться$/)) closeModal();
        closeAll();
        if (currentPartner()) return;
      }
    }
    const busy = id => s.clock.tasks.some(t => ['meeting53', 'romanceDate18'].includes(t.kind) && [t.person53, t.candidateId].includes(id) && !['cancelled', 'completed'].includes(t.state));
    const dates = contacts.filter(p => !busy(p.id) && !meetingWhy53(p, 'dateWalk').length).slice(0, 2);
    for (const p of dates) quiet(() => planMeeting53(p.id, 'dateWalk'));
    for (const p of (r.pool || []).filter(p => p.expires18 >= s.clock.ticks && romanceEligible18(p) && !busy(p.id)).slice(0, 2)) quiet(() => startDate18(p.id, 'dateWalk'));
    closeAll();
  };
  window.__T316 = () => {
    const S = window.__S316, P = currentPartner();
    if (P) { if (!S.ids.has(P.id)) { S.ids.add(P.id); S.n++; } S.ever = true; }
    S.at[s.age] = { pair: !!P, wed: !!(P && P.married), ever: S.ever, n: S.n, cc: s.country };
  };
}

async function life(browser, i, off) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const seed = SEED * 1000 + i;
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let now = 1.7e12; Date.now = () => (now += 7); }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (off && rel === 'index.html') body = String(body).replace(/<script src="romance316(-data)?\.js[^"]*"><\/script>/g, '');
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const cc = CC[i % CC.length];
  await pg.evaluate(cc => { for (const [k, v] of [['startAge', '18'], ['country', cc]]) { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } } }, cc);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
  await pg.evaluate(HARNESS);
  await pg.evaluate(policy, [TRY, WED]);
  let st = { age: 0, dead: false };
  const t0 = Date.now();
  for (let k = 0; k < 4000 && !st.dead && st.age < MAX && Date.now() - t0 < 1800e3; k++) {
    await pg.evaluate(() => { try { __P316(); } catch (e) { (window.__P316e ??= []).push(String(e.message).slice(0, 160)); } });
    st = await pg.evaluate(`__H.run(3,${ACT})`);
    await pg.evaluate(() => { __H.dump(); __T316(); });
  }
  const res = await pg.evaluate(() => ({ at: __S316.at, asks: __S316.asks, wedAsks: __S316.wedAsks, n: __S316.n, perr: (window.__P316e || []).slice(0, 5),
    ans: (s.log || []).filter(e => /^(Не торопиться|Останемся друзьями|Свадьба подождёт|Ответ — нет|Вы решили быть вместе|Теперь в браке|Вы расстались|Брак завершен)/.test(e.title)).map(e => e.title.split(' · ')[0]) }));
  await ctx.close();
  return { i, cc, off, ...res, errors: errors.slice(0, 5), end: st };
}

function summary(out) {
  const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '—';
  for (const off of [true, false]) {
    const rs = out.filter(r => r.off === off && r.at); if (!rs.length) continue;
    const row = (rs2) => {
      const get = (r, a) => r.at[a];
      const m = (a, f) => { const xs = rs2.filter(r => get(r, a)); return [xs.filter(r => f(get(r, a))).length, xs.length]; };
      const e25 = m(25, y => y.ever), e30 = m(30, y => y.ever), p30 = m(30, y => y.pair), w30 = m(30, y => y.wed), e40 = m(40, y => y.ever), p40 = m(40, y => y.pair), w40 = m(40, y => y.wed);
      return 'была пара к 25 ' + pct(...e25) + ' · к 30 ' + pct(...e30) + ' · в паре в 30 ' + pct(...p30) + ' (в браке ' + pct(...w30) + ') · была к 40 ' + pct(...e40) + ' · в паре в 40 ' + pct(...p40) + ' (в браке ' + pct(...w40) + ') · n=' + rs2.length;
    };
    console.log((off ? 'БЕЗ 316 ' : 'С 316   ') + row(rs));
    const ans = {}; for (const r of rs) for (const a of r.ans || []) ans[a] = (ans[a] || 0) + 1;
    console.log('   записи: ' + Object.entries(ans).map(([k, v]) => k + ' ' + v).join(', ') + ' · партнёров на жизнь ' + (rs.reduce((n, r) => n + (r.n || 0), 0) / rs.length).toFixed(2) + ' · предложений встречаться ' + rs.reduce((n, r) => n + (r.asks || 0), 0) + ' · брака ' + rs.reduce((n, r) => n + (r.wedAsks || 0), 0) + ' · ошибок ' + rs.reduce((n, r) => n + (r.errors || []).length + (r.perr || []).length, 0));
    const by = {}; for (const r of rs) (by[r.cc] ??= []).push(r);
    console.log('   по странам (была пара к 30 / в паре в 30 / в паре в 40): ' + Object.entries(by).map(([k, v]) => { const a30 = v.filter(r => r.at[30]), a40 = v.filter(r => r.at[40]); return k + ' ' + pct(a30.filter(r => r.at[30].ever).length, a30.length) + '/' + pct(a30.filter(r => r.at[30].pair).length, a30.length) + '/' + pct(a40.filter(r => r.at[40].pair).length, a40.length); }).join(', '));
  }
}

if (process.env.SUMMARY) { summary(JSON.parse(fs.readFileSync(path.resolve(process.env.SUMMARY), 'utf8'))); process.exit(0); }
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const runs = [];
  for (let i = 0; i < N; i++) { if (process.env.ONLY !== '1') runs.push([i, true]); if (process.env.BASE !== '1') runs.push([i, false]); }
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (next < runs.length) { const [i, b] = runs[next++]; const t = Date.now(); const r = await life(browser, i, b).catch(e => ({ i, off: b, fatal: String(e).slice(0, 300) })); out.push(r); if (process.env.OUT) fs.writeFileSync(path.resolve(process.env.OUT), JSON.stringify(out)); const a = r.at || {}; console.log((b ? 'без 316 ' : 'с 316   ') + i + ' ' + (r.cc || '') + ' до ' + (r.end ? r.end.age : '?') + ' · пара к 30 ' + (a[30] ? (a[30].ever ? 'да' : 'нет') : '—') + ' · ' + Math.round((Date.now() - t) / 1000) + ' с' + (r.fatal ? ' ОШИБКА ' + r.fatal : '') + (r.errors && r.errors.length ? ' ошибки: ' + r.errors.join(' | ') : '') + (r.perr && r.perr.length ? ' политика: ' + r.perr.join(' | ') : '')); } }));
  await browser.close();
  summary(out);
})().catch(e => { console.error(e); process.exit(1); });
