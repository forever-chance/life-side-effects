// node lives.js OUT.jsonl ROOT PLANFILE FROM TO
// Прогон жизней с политиками игрока и годовыми снимками (деньги, доход, семья, здоровье) + помесячный ряд.
const fs = require('fs'), path = require('path');
const { chromium, startLife } = require('./common.js');
const [OUT, ROOT, PLAN, FROM = '0', TO = '999'] = process.argv.slice(2);
const MAX_AGE = +(process.env.MAX_AGE || 80);
const HARNESS = fs.readFileSync(path.resolve(__dirname, '..', 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(').replace(/const t = document\.querySelector\('#app'\)\.innerText;[\s\S]*?dom-bad-token[^\n]*\n/, '');
const plan = JSON.parse(fs.readFileSync(PLAN, 'utf8'));

const INSTR = () => {
  window.__R = { logs: [], months: [] };
  const base = log;
  log = function (title, text, tag = '', major = false, ...r) {
    const head = s.log[0]; const out = base.call(this, title, text, tag, major, ...r);
    if (window.__R.logs.length < 6000) window.__R.logs.push([s.age, String(title).slice(0, 70), String(tag || '').slice(0, 20), s.log[0] !== head ? 1 : 0, String(text || '').slice(0, 90)]);
    return out;
  };
  const am = advanceMonth;
  advanceMonth = function (...a) {
    const out = am.apply(this, a);
    try {
      const debt = estateDebts58('player', s.country).reduce((n, d) => n + d.amount, 0);
      const props = (s.properties || []).reduce((n, p) => n + propertyValue(p), 0);
      window.__R.months.push([s.clock.ticks, s.age, Math.round(s.cash), Math.round(props - debt), s.job ? Math.round(s.job.salary || 0) : 0, s.illness ? 1 : 0, currentPartner() ? 1 : 0, Math.round(s.health), s.country,
        Math.round(c().cost / 12), s.job ? (s.job.rank27524 ?? -1) : -2, typeof ownedEnterprises168 === 'function' ? ownedEnterprises168().filter(b => b.status === 'active').length : 0]);
    } catch (e) { }
    return out;
  };
};

const SNAP = () => {
  const safe = (f, d = null) => { try { return f(); } catch (e) { return d; } };
  const fx = safe(() => fxRate86(s.country, 'nl'), 1);
  const debt = safe(() => estateDebts58('player', s.country).reduce((n, d) => n + d.amount, 0), 0);
  const props = safe(() => (s.properties || []).reduce((n, p) => n + propertyValue(p), 0), 0);
  const biz = safe(() => ownedEnterprises168().filter(b => b.status === 'active').reduce((n, b) => n + (b.cash || 0), 0), 0);
  const nw = s.cash + props - debt + biz;
  const mexp = c().cost / 12;
  const L = safe(() => lines27514(), null);
  const lines = L ? { inc: Object.fromEntries(L.inc.map(x => [x.id + ':' + x.label.slice(0, 30), Math.round(x.v)])), out: Object.fromEntries(L.out.map(x => [x.id + ':' + x.label.slice(0, 30), Math.round(x.v)])) } : null;
  const x = safe(() => path16(), null);
  const alive = s.people.filter(p => p.alive);
  const kids = alive.filter(p => /^(Ребенок|Сын|Дочь)$/.test(p.role || ''));
  const par = s.people.filter(p => /^(Мать|Отец)$/.test(p.role || ''));
  const P = currentPartner();
  return {
    age: s.age, year: s.year, country: s.country, city: safe(() => residenceCity()), cash: Math.round(s.cash), props: Math.round(props), debt: Math.round(debt), biz: Math.round(biz),
    nw: Math.round(nw), nwEUR: Math.round(nw * fx), mexp: Math.round(mexp), nwM: +(nw / mexp).toFixed(1), fx,
    lines, job: s.job ? { t: s.job.title, sal: Math.round(s.job.salary || 0), prof: s.job.professionId || null, rank: s.job.rank27524 ?? null, h: s.workHours || null, emp: String(s.job.employer || '').slice(0, 40) } : null,
    wage: c().wage, dipl: x ? x.diplomas.map(d => d.level + ':' + d.field) : [], study: !!(x && x.study) || !!s.study,
    health: Math.round(s.health), mood: Math.round(s.mood), ill: s.illness ? (s.illness.name || s.illness.id || 1) : 0, chronic: safe(() => (s.health25?.conditions || []).length, 0),
    partner: P ? { role: P.role, married: !!(P.married || P.spouse || /Супруг|Муж|Жена/.test(P.kin274 || '')), cohabit: !!P.cohabit, bond: P.bond } : null,
    kids: kids.length, kidsTotal: s.people.filter(p => /^(Ребенок|Сын|Дочь)$/.test(p.role || '')).length,
    close: alive.filter(p => (p.bond || 0) >= 60).length, known: alive.length,
    parentsAlive: par.filter(p => p.alive).length, parentsN: par.length, sibs: alive.filter(p => /^(Брат|Сестра)$/.test(p.role || '')).length,
    housing: s.housing && s.housing.mode, bg: s.background, rep: safe(() => Object.values(s.reputation262 || {}).reduce((n, r) => n + (r.value || 0), 0), 0),
    biz_n: safe(() => ownedEnterprises168().filter(b => b.status === 'active').length, 0), dead: !!s.dead,
    care: safe(() => s.family17?.care136?.kind || (s.family17?.separation132 ? 'separated' : null), null), allowance: safe(() => s.age < 18 ? Math.round(schoolAllowance() / (c().cost / 12) * 100) / 100 : null, null), grades: safe(() => Math.round(s.school?.grades ?? -1), null), clubs: safe(() => (s.clubs19?.memberships || []).filter(m => m.status === 'active').length, 0), mood: Math.round(s.mood), skill: Math.round(s.skill), parCash: safe(() => Math.round(parents17().reduce((n, p) => n + parentAvailable17(p), 0) / (c().cost / 12)), null),
    flags: safe(() => ({ crim: !!(s.underworld92 || s.organization93), prison: !!(s.prison || s.jail || s.flags?.prison) }), null)
  };
};

const PREF = `window.__pref=re=>{const m=document.querySelector('#modal');if(!m||!m.open)return false;const b=[...m.querySelectorAll('.options button:not([disabled])')].find(b=>re.test(b.textContent));if(b){try{b.click()}catch(e){}return true}return false};`;
const RUN = `const run=typeof forceRun276==='function'?forceRun276:f=>f();`;

const CAREER = `(()=>{if(s.dead||s.age<16)return;${RUN}const x=path16();
  __pref(/Принять|Повышени|Согласиться|Взять|Пойти на|Начать/);
  const busy=(x.study&&x.study.status!=='paused')||s.studyTrack;
  for(const a of x.applications){if(a.status==='offered')acceptStudy16(a.id);if(a.status==='accepted'&&!busy)for(const pay of ['family','loan','self']){run(()=>studyStart16(a.id,pay));if(path16().study||s.study)break;}}
  if(s.age>=17&&s.age<=24&&!busy&&!hasDiploma16(null,'bachelor')&&window.__cT!==s.clock.ticks&&!x.applications.some(a=>['submitted','offered','accepted','enrolled'].includes(a.status))){window.__cT=s.clock.ticks;
    const good=['computing','medicine','law','engineering','business'];
    const ps=programs16.filter(p=>p.country===s.country&&p.level==='bachelor'&&!p.retired2791&&p.city===residenceCity()&&good.includes(p.field)).map(p=>[p,admission16(p)]).filter(([p,r])=>!r.why.length).sort((a,b)=>b[1].probability-a[1].probability);
    if(ps[0])run(()=>apply16(ps[0][0].id));}
  if(s.age<18||busy||s.age>=64)return;
  for(const a of x.jobApplications){if(a.status==='interview')run(()=>interview16(a.id));if(a.status==='offered'&&a.vacancy.salary>(s.job?.salary||0))acceptJob16(a.id);if(a.status==='accepted')run(()=>startJob16(a.id));}
  if(window.__jT!==s.clock.ticks&&s.clock.ticks%2===0&&!x.jobApplications.some(a=>['submitted','interview','interviewing','offered','accepted'].includes(a.status))){window.__jT=s.clock.ticks;
    const f=(x.diplomas.find(d=>d.level!=='certificate')||{}).field||window.__cField||(window.__cField=['business','computing','trade','service'][Math.floor(Math.random()*4)]);
    x.view.field=f;x.view.country=s.country;x.view.format='near';makeVacancies16();
    const cand=x.vacancies.filter(v=>v.country===s.country&&(v.fraction28||1)===1&&!jobEligibility16(v).why.length&&v.salary>(s.job?.salary||0)*1.1).sort((a,b)=>b.salary-a.salary);
    if(cand[0])run(()=>applyJob16(cand[0].id));}})()`;

const FAMILY = `(()=>{if(s.dead||s.age<20)return;${RUN}const x=path16();
  __pref(/Предложить отношения|Съехаться|Пожениться|Сделать предложение|Попробовать в этом месяце|Попробовать|Согласиться|Принять/);
  if(s.age<64&&!(x.study&&x.study.status!=='paused')){
    for(const a of x.jobApplications){if(a.status==='interview')run(()=>interview16(a.id));if(a.status==='offered'&&!s.job)acceptJob16(a.id);if(a.status==='accepted')run(()=>startJob16(a.id));}
    if(!s.job&&window.__jT!==s.clock.ticks&&s.clock.ticks%3===0&&!x.jobApplications.some(a=>['submitted','interview','interviewing','offered','accepted'].includes(a.status))){window.__jT=s.clock.ticks;
      const f=(x.diplomas.find(d=>d.level!=='certificate')||{}).field||'service';x.view.field=f;x.view.country=s.country;x.view.format='near';makeVacancies16();
      const cand=x.vacancies.filter(v=>v.country===s.country&&(v.fraction28||1)<=.75&&!jobEligibility16(v).why.length).sort((a,b)=>b.salary-a.salary);
      if(cand[0])run(()=>applyJob16(cand[0].id));}}
  if(s.age>50)return;
  const p=currentPartner();
  if(!p){const r=romanceState18();if(!r.search){r.search=true;refreshRomance18();}
    if(window.__fT!==s.clock.ticks){window.__fT=s.clock.ticks;if(s.clock.ticks%3===0)refreshRomance18();
      const known=s.people.filter(q=>q.alive&&q.romance18&&romanceEligible18(q));
      const m=known.find(q=>q.romance18.mutual&&q.romance18.dates>=2);
      if(m){run(()=>proposeRelationship18(m.id));__pref(/Предложить отношения/);}
      else if(!s.clock.tasks.some(t=>['romanceDate18','date'].includes(t.kind))){
        const q=known.filter(q=>s.clock.ticks>=(q.romance18.after||0)).sort((a,b)=>b.romance18.dates-a.romance18.dates)[0]||r.pool.find(q=>romanceEligible18(q)&&q.expires18>=s.clock.ticks&&s.clock.ticks>=(q.romance18?.after||0));
        if(q)run(()=>startDate18(q.id));}}}
  else{const kids=s.people.filter(q=>q.alive&&/^(Ребенок|Сын|Дочь)$/.test(q.role||'')).length;
    if(s.age<43&&kids<3&&!s.flags.childPending&&window.__fT!==s.clock.ticks&&s.clock.ticks%2===0){window.__fT=s.clock.ticks;run(()=>planChild(p,1,'birth'));__pref(/Попробовать в этом месяце|Попробовать|Начать|Да/);}}})()`;

const CREATIVE_TRACK = 'finearts';
const CREATIVE = `(()=>{if(s.dead||s.age<18||typeof creative47!=='function')return;const x=creative47(),tick=s.clock.ticks;
  for(const a of x.applications)if(a.status==='offered'&&tick<a.until&&creativeTasks47().length<3)(typeof forceRun276==='function'?forceRun276:f=>f())(()=>acceptCreative47(a.id));
  if(creativeTasks47().length||s.clock.tasks.some(t=>t.kind==='creativeReview47'&&!['completed','cancelled'].includes(t.state)))return;
  const offers=creativeMarket47('${CREATIVE_TRACK}').filter(o=>!x.applications.some(a=>a.offer.id===o.id)&&!creativeCheck47(o).why.length)
    .sort((a,b)=>(b.level184||1)-(a.level184||1)||b.fee-a.fee);
  if(offers[0])applyCreative47(offers[0].id);else sampleWork47('${CREATIVE_TRACK}');})()`;

const POL = { random: ['', .25], passive: ['', .02], career: [CAREER, .10], family: [FAMILY, .15], creative: [CREATIVE, .05] };

async function life(browser, cfg) {
  const t0 = Date.now();
  const res = { cfg, years: [] };
  let ctx;
  try {
    const st = await startLife(browser, cfg.root, cfg.start, cfg.id);
    ctx = st.ctx; const pg = st.pg; res.errors = st.errors;
    await pg.evaluate(HARNESS);
    await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
    await pg.evaluate(INSTR);
    await pg.evaluate(PREF);
    res.start = await pg.evaluate(() => ({ country: s.country, gender: s.gender, bg: s.background, age: s.age, origin: s.familyOrigin17 || null }));
    res.years.push(await pg.evaluate(SNAP));
    let age = res.start.age;
    const [hook, act] = POL[cfg.policy];
    while (true) {
      const st2 = await pg.evaluate(([hook, act]) => {
        let n = 0; const a0 = s.age;
        while (!s.dead && s.age === a0 && n++ < 400) { if (hook) { try { eval(hook); } catch (e) { window.__hookErr = String(e).slice(0, 200); } } __H.run(1, act); }
        __H.texts = []; __H.actions = [];
        return { age: s.age, dead: s.dead };
      }, [hook, act]);
      if (st2.age !== age || st2.dead) { res.years.push(await pg.evaluate(SNAP)); age = st2.age; }
      if (st2.dead || st2.age >= MAX_AGE) break;
      if (Date.now() - t0 > 50 * 60e3) { res.timeout = true; break; }
    }
    const R = await pg.evaluate(() => ({ logs: window.__R.logs, months: window.__R.months, hookErr: window.__hookErr || null, cause: s.deathCause2758 || null, ending: s.ending || null,
      issues: __H.issues.slice(0, 8).map(i => i.kind + ': ' + String(i.detail).slice(0, 100)) }));
    Object.assign(res, R);
  } catch (e) { res.fatal = String(e).slice(0, 500); }
  res.secs = Math.round((Date.now() - t0) / 1000);
  if (ctx) await ctx.close().catch(() => {});
  const last = res.years[res.years.length - 1] || {};
  console.log(cfg.id, cfg.policy, JSON.stringify(cfg.start), '->', last.age, last.dead ? 'dead' : '', 'nwM=' + last.nwM, res.secs + 's', res.fatal || '', res.hookErr || '');
  return res;
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  const done = new Set(fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).cfg.id) : []);
  for (const cfg of plan.slice(+FROM, +TO)) {
    if (done.has(cfg.id)) continue;
    cfg.root = cfg.base ? path.resolve(__dirname, 'base') : ROOT;
    const res = await life(browser, cfg);
    fs.appendFileSync(OUT, JSON.stringify(res) + '\n');
  }
  await browser.close();
})();
