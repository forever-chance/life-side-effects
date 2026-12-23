// Стенд сборки 352 «Продолжения событий»: как часто приходят события каталога 245–249 и своего дела 254/330 и сколько
// продолжений 352 из них выходит. Жизни с 18 лет до MAX (70), игрок — tools/harness.js (случайные действия, доля ACT),
// плюс «отвечающий»: каждое событие каталога и дела в «Ожидают ответа» открывается и получает случайный ответ (иначе
// большинство событий истекает без ответа и продолжений почти нет). Игра раздаётся с диска, сервер не нужен.
//   node tools/followups352_bench.js N [до возраста=70] [доля действий=0.2] [зерно=7] [параллельно=2]
//   POLICY=full — работа 40 ч с 18, своё дело каталога 253 своей страны с 30 («сам»), партнёр с 27, дети в 30 и 33
//   (по умолчанию random — только harness). CC=de,ru — страны по кругу. OUT=файл.json — сырые данные; SUMMARY=файл.json —
//   только отчёт по сохранённым данным. NOANS=1 — без «отвечающего» (как играет случайный игрок). PHOTO=1 (с POLICY=full) —
//   с 20 лет увлечение «Фотография» (5 занятий): открывает цепочку E0040 → E0036, E0039.
// Что считает: событий каталога на 100 лет взрослой жизни (по id), событий дела на 100 лет с делом (по виду), сколько из
// них получило ответ; продолжений 352 — взведено, выдано (по сценам), не выдано (по причинам), запреты и «сироты».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +process.argv[2] || 4, MAX = +process.argv[3] || 70, ACT = +(process.argv[4] || .2), SEED = +process.argv[5] || 7, PAR = +process.argv[6] || 2;
const POLICY = process.env.POLICY || 'random';
const HARNESS = fs.readFileSync(path.join(__dirname, 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(');
const CC = (process.env.CC || 'de,ru,es,nl,br,jp,us,fr').split(',');

function instr() {
  const C = window.__C352 = { cat: {}, catAns: {}, adult: 0, bizM: 0 };
  const o1 = catalogOffer245;
  catalogOffer245 = function (ev) { const q = o1.apply(this, arguments); if (q) C.cat[ev] = (C.cat[ev] || 0) + 1; return q; };
  const o2 = catalogChoice245;
  catalogChoice245 = function (id) { const q = (s.catalog245?.events || []).find(x => x.id === id); const r = o2.apply(this, arguments); if (r && q) C.catAns[q.event] = (C.catAns[q.event] || 0) + 1; return r; };
  window.__ans352 = () => {
    if (window.__noAns) return;
    let items = []; try { items = decisionItems24(); } catch (e) {}
    for (const it of items) {
      const k = it.ref?.kind; if (k !== 'catalog245' && k !== 'business254') continue;
      try { openDecision24(k, it.ref.id); } catch (e) {}
      let g = 0;
      while (document.querySelector('#modal').open && g++ < 6) {
        const btns = [...document.querySelectorAll('#modal .options button:not([disabled])')];
        if (!btns.length) { closeModal(); break; }
        const conf = btns.find(b => /^Подтвердить/.test(b.textContent.trim())), rest = btns.filter(b => !/^Назад|^Закрыть/.test(b.textContent.trim()));
        const b = conf || rest[Math.floor(Math.random() * rest.length)] || btns[0];
        try { b.click(); } catch (e) { closeModal(); break; }
      }
      if (document.querySelector('#modal').open) closeModal();
    }
  };
}
const POL = `(()=>{if(s.dead||s.age<18)return;const run=typeof forceRun276==='function'?forceRun276:f=>f();
  if(s.age<65&&!s.job&&window.__wTick!==s.clock.ticks){window.__wTick=s.clock.ticks;const p=professions16.find(p=>p.id==='accountant')||professions16[0];
    s.job={title:p.title,employer:'Контора',professionId:p.id,salary:c().wage,tenure:0,format:'far',language:(country16[s.country]||[])[0],allowedCountries:[s.country],
      workplace:{country:s.country,city:residenceCity(),area:s.housing?.area},hours28:40,fullHours28:40,fraction28:1};s.workHours=40;s.hoursJob=s.job.title;}
  if(s.age>=30&&s.age<65&&typeof startEnterprise152==='function'){
    let b=ownedEnterprises168().find(b=>b.id===window.__bId);
    if(!b&&window.__bTick!==s.clock.ticks){window.__bTick=s.clock.ticks;
      const list=businessCatalog253.filter(x=>enterpriseAvailable253(x.id)&&(businessEvents254||[]).some(e=>e.businesses.includes(x.id)));
      const x=list[(window.__bIdx||0)%Math.max(1,list.length)];
      if(x){const q=enterpriseQuote152(x.type,x.id);s.cash+=q.fee+q.reserve+1000;
        if(run(()=>startEnterprise152(x.type,x.name,x.id,null,s.enterprise152?.status==='active')))window.__bId=s.enterprise152.id;b=ownedEnterprises168().find(b=>b.id===window.__bId);}}
    if(b){if(b.mode263!=='self')run(()=>setBusinessMode263(b.id,'self'));const h=b.history?.at(-1);if(h&&b.cash<3*h.costs)b.cash+=6*h.costs;}}
  if(window.__photo&&s.age>=20){const hk=window.__hobby425||'photo';if(!s.hobbies?.[hk]){s.hobbies??={};s.hobbies[hk]={interest:80,sessions:5,skill:20};}}
  const P=s.people.find(p=>p.alive&&p.role==='Партнер');
  if(!P&&s.age>=27&&s.age<60&&!window.__famP){window.__famP=1;const p=person('Партнер',s.age+1,s.gender==='f'?'m':'f');p.bond=80;p.memories.push('начали встречаться');s.people.push(p);}
  const P2=s.people.find(p=>p.alive&&p.role==='Партнер'),f=s.familyLife;
  if(P2&&f&&!f.birth&&(s.age===30||s.age===33)&&window.__famKid!==s.age){window.__famKid=s.age;f.birth={due:s.clock.ticks+1,method:'birth',parentId:P2.id};}})()`;

async function life(browser, i) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const seed = SEED * 1000 + i;
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let d = 1764000000000 + seed; Date.now = () => d++; window.__fu352On = 1; }, seed);
  if (process.env.FLAGS) await ctx.addInitScript(v => { for (const k of v.split(',')) if (k) window[k] = 1; }, process.env.FLAGS); /* 425: FLAGS=__fix425On */
  if (process.env.HOBBY) await ctx.addInitScript(v => { window.__hobby425 = v; }, process.env.HOBBY); /* 425: HOBBY=garden — вместо фотографии */
  if (process.env.PHOTO === '1') await ctx.addInitScript(() => { window.__photo = 1; });
  if (process.env.NOANS === '1') await ctx.addInitScript(() => { window.__noAns = 1; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const cc = CC[i % CC.length];
  await pg.evaluate(cc => { for (const [k, v] of [['startAge', '18'], ['country', cc]]) { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } } }, cc);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} for (let k = 1; k < 20000; k++) { clearInterval(k); } });
  await pg.evaluate(HARNESS);
  await pg.evaluate(instr);
  await pg.evaluate(i => { window.__bIdx = i * 7; }, i);
  const t0 = Date.now(); let st = { age: 0, dead: false }; const issues = [];
  while (!st.dead && st.age < MAX && Date.now() - t0 < 50 * 60e3) {
    st = await pg.evaluate(([pol, act]) => {
      let n = 0; const a0 = s.age;
      while (!s.dead && s.age === a0 && n++ < 400) {
        if (pol) eval(pol);
        if (s.clock.ticks !== window.__lt) { window.__lt = s.clock.ticks; if (s.age >= 18) __C352.adult++; if (typeof ownedEnterprises168 === 'function' && ownedEnterprises168().length) __C352.bizM++; }
        __ans352(); __H.run(1, act); __ans352();
      }
      return { age: s.age, dead: s.dead };
    }, [POLICY === 'full' ? POL : '', ACT]);
    const d = await pg.evaluate(() => __H.dump().issues.filter(x => ['exception', 'nonfinite', 'pending-drop', 'year-roll'].includes(x.kind)).map(x => x.kind + ': ' + String(x.detail).slice(0, 200)));
    for (const x of d) if (issues.length < 6) issues.push(x);
  }
  const res = await pg.evaluate(() => {
    const C = window.__C352, z = s.fu352 || {};
    const biz = {}, bizAns = {}, bizEv = {};
    const all = [s.enterprise152, ...(s.otherEnterprises168 || [])].filter(Boolean);
    for (const b of [...new Set(all)]) for (const q of b.cases254?.cases || []) {
      const e = businessIndex254[q.event], k = e?.kind || '?';
      biz[k] = (biz[k] || 0) + 1; bizEv[q.event] = (bizEv[q.event] || 0) + 1;
      if (q.choiceIndex != null || q.manager277c) bizAns[k] = (bizAns[k] || 0) + 1;
    }
    return { cat: C.cat, catAns: C.catAns, adult: C.adult, bizM: C.bizM, biz, bizAns, nEv: Object.keys(bizEv).length, fu: z.n || null, sc: z.sc || {}, arm: (z.arm || []).length, err: window.__err352 || null };
  });
  await ctx.close();
  return { i, cc, ...res, errors: [...errors.slice(0, 5), ...issues], end: st, secs: Math.round((Date.now() - t0) / 1000) };
}

function summary(out) {
  const rs = out.filter(r => r.cat);
  const add = (acc, o) => { for (const [k, v] of Object.entries(o || {})) acc[k] = (acc[k] || 0) + v; return acc; };
  const adultY = rs.reduce((n, r) => n + r.adult, 0) / 12, bizY = rs.reduce((n, r) => n + r.bizM, 0) / 12;
  const cat = rs.reduce((a, r) => add(a, r.cat), {}), catAns = rs.reduce((a, r) => add(a, r.catAns), {});
  const biz = rs.reduce((a, r) => add(a, r.biz), {}), bizAns = rs.reduce((a, r) => add(a, r.bizAns), {}), sc = rs.reduce((a, r) => add(a, r.sc), {});
  const fu = rs.reduce((a, r) => { if (r.fu) { for (const k of ['arm', 'done', 'deny', 'orph', 'none']) a[k] = (a[k] || 0) + (r.fu[k] || 0); a.void = add(a.void || {}, r.fu.void); } return a; }, {});
  const per = (v, y) => y ? (100 * v / y).toFixed(1) : '—';
  console.log(`жизней ${rs.length} (политика ${POLICY}), взрослых лет ${adultY.toFixed(0)}, лет со своим делом ${bizY.toFixed(0)}`);
  const ids = ['E0001', 'E0003', 'E0009', 'E0015', 'E0020', 'E0031', 'E0033', 'E0034', 'E0036', 'E0037', 'E0038', 'E0039', 'E0040', 'E0052', 'E0057', 'E0081', 'E0091', 'E0092', 'E0095', 'E0096', 'E0098'];
  console.log('\nКаталог: событие — пришло (на 100 взрослых лет) · ответили');
  for (const id of ids) console.log(`  ${id}  ${String(cat[id] || 0).padStart(4)} (${per(cat[id] || 0, adultY)})  · ${catAns[id] || 0}`);
  console.log('\nСвоё дело: вид — пришло (на 100 лет с делом) · ответили');
  for (const [k, v] of Object.entries(biz).sort((a, b) => b[1] - a[1])) console.log(`  ${k.padEnd(12)} ${String(v).padStart(4)} (${per(v, bizY)}) · ${bizAns[k] || 0}`);
  console.log(`\nПродолжения 352: взведено ${fu.arm || 0}, выдано ${fu.done || 0} (${per(fu.done || 0, adultY)} на 100 взрослых лет), запрет ${fu.deny || 0}, «сирот» ${fu.orph || 0}, без сцены ${fu.none || 0}`);
  console.log('  не выдано: ' + Object.entries(fu.void || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
  console.log('  выдано по сценам: ' + Object.entries(sc).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
  const errs = rs.flatMap(r => r.errors || []).concat(rs.filter(r => r.err).map(r => 'err352: ' + r.err));
  console.log(`\nошибок ${errs.length}` + (errs.length ? ': ' + errs.slice(0, 5).join(' | ') : ''));
}

if (process.env.SUMMARY) { summary(JSON.parse(fs.readFileSync(path.resolve(process.env.SUMMARY), 'utf8'))); process.exit(0); }
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const out = []; let next = 0;
  await Promise.all(Array.from({ length: PAR }, async () => {
    while (next < N) {
      const i = next++;
      const r = await life(browser, i).catch(e => ({ i, fatal: String(e).slice(0, 300) }));
      out.push(r);
      console.error(`жизнь ${i} ${r.cc || ''}: до ${r.end?.age ?? '?'}${r.end?.dead ? '†' : ''}, ${r.secs ?? '?'} с${r.fatal ? ', сбой: ' + r.fatal : ''}`);
    }
  }));
  await browser.close();
  if (process.env.OUT) fs.writeFileSync(path.resolve(process.env.OUT), JSON.stringify(out));
  summary(out);
})().catch(e => { console.error(e); process.exit(1); });
