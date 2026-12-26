// Проверки сборки 511 «Штатное место творца» (staff511-data.js, staff511.js).
//   node tools/verify511_staff.js · INF=off — без индекса · BASE=1 — без файлов 511: проверки нового поведения падают.
//  0. Подключение, кэш, build414, order_check, text_audit, без Math.random и верхних let/var.
//  1. Под webdriver без window.__staff511On — s побайтово как без файлов (иллюстратор в студии, 24 мес.).
//  2. Сезон: начинается, роль, сдача — строка недели в последний месяц, итог — company18 и запись.
//  3. Свой проект: шанс на кнопке = исход; следующий сезон — свой. Конфликт со своим творчеством и договор.
//  4. Декрет и отпуск — сезон ждёт; окно и отрисовка не пишут в s.
//  5. По проверке: в отпуске сдачи нет; заказ 47 — тоже своё творчество; рядовой сезон — без записи; тексты.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const { page: page0 } = require('./lib/creative509');
const CACHE = '317.381', FLAG = '__staff511On', FILES = ['staff511-data.js', 'staff511.js'];
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="staff511(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const page = (b, o = {}) => page0(b, Object.assign({ seed: 511, FLAG, INDEX, INDEXB }, o));
// Работа иллюстратором в студии (как после startJob16) и заведение компании company18.
const HIRE = () => {
  s.job = { title: 'Иллюстратор', employer: 'Студия «Карандаш»', professionId: 'illustrator', salary: Math.round(c().wage), tenure: 0, format: 'office', workplace: { country: s.country, city: residenceCity(), area: s.housing.area } };
  s.workHours = 40; s.skill = Math.max(s.skill || 0, 60);
  try { company18(); } catch (e) {}
  if ($('#modal').open) closeModal(); s.pending = [];
  return s.job?.professionId;
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без staff511*' : 'код: staff511*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('staff511-data.js'), j = order.indexOf('staff511.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('media510.js') && ORD.tail(order, j, f), '0. staff511*.js — после media510, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || FILES.every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), CACHE) && V.dv(INDEX0, CACHE), '0. кэш не меньше ' + CACHE);
      check(BASE || (+((D('launch414-data.js').match(/build414=\{name:'(\d+)'/)||[])[1]||0) >= 511) && /\['511','Штатное место творца'/.test(D('ui453-data.js')), '0. build414 не меньше 511 и строка «Что нового»');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'staff511-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'staff511-data\.js'/.test(ta), '0. text_audit: staff511-data.js');
      const code = BASE ? '' : D('staff511.js');
      check(BASE || !/Math\.random\s*\(/.test(code.replace(/\/\/.*$/gm, '')) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
      check(BASE || /staff511/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-511.txt')) && /(Текущая сборка —|до неё) 511 «Штатное место творца»/.test(D('docs/CLAUDE-full.md')), '0. CLAUDE.md (511 в цепочке сборок) и CHANGES-511.txt');
    }
    if (want(1)) {
      const run = async base => {
        const X = await page(browser, { on: false, base });
        const r = await ev(X.pg, `(()=>{__adult();s.cash=c().cost*5;const p=(${HIRE})();for(let i=0;i<24;i++)__month();return SNAP();})()`);
        await X.ctx.close(); return r;
      };
      const a = await run(true), b = await run(false);
      check(typeof a === 'string' && a === b, '1. без флага s побайтово как без файлов (24 мес.)', [String(a).slice(0, 200), String(b).slice(0, 200)]);
    }
    if (want(2) || want(3) || want(4) || want(5)) {
      const X = await page(browser, {}); const pg = X.pg;
      const hired = await ev(pg, `(()=>{__adult();s.cash=c().cost*5;return (${HIRE})();})()`);
      check(hired === 'illustrator', '2. иллюстратор в студии', hired);
      if (want(2)) {
        const r = await ev(pg, () => {
          const out = {};
          const lines0 = JSON.stringify(lines27514().inc.map(x => [x.id, Math.round(x.v)]));
          __month(); __month();
          const z = s.staff511; out.cur = z?.cur ? { title: z.cur.title, role: z.cur.role, end: z.cur.end, t0: z.cur.t0 } : null;
          const item = actionCatalog24().find(x => x.id === 'staff511'); out.item = !!item && item.reason === '';
          while (s.clock.ticks + 1 < s.staff511.cur.end - 2) __month();
          out.weekBefore = week276().lines.some(l => l.key === 'staff511');
          __month();
          out.weekCrunch = week276().lines.find(l => l.key === 'staff511')?.hours || 0;
          const co = s.job.company18, p0 = co.performance, m0 = co.manager, title = s.staff511.cur.title, h = s.log[0];
          while (s.staff511.cur && s.clock.ticks < s.staff511.cur.end) __month();
          out.past = s.staff511.past.length; out.v = s.staff511.past[0]?.v;
          out.dp = s.job.company18.performance - p0;
          out.recs = s.log.slice(0, 30).map(e => e.title).filter(t => t.includes(title));
          out.lines = JSON.stringify(lines27514().inc.map(x => [x.id, Math.round(x.v)])) === lines0;
          return out;
        });
        check(r.cur && r.cur.title && ['lead', 'part'].includes(r.cur.role) && r.cur.end - r.cur.t0 === 6 && r.item, '2. сезон начался: проект, роль, полгода; пункт «Найти действие»', r);
        check(!r.weekBefore && r.weekCrunch === 6, '2. сдача — строка недели 276 только в последний месяц', r);
        check(r.past === 1 && r.recs.length >= 2 && Number.isFinite(r.v), '2. итог сезона — запись, результат', r);
      }
      if (want(3)) {
        const r = await ev(pg, () => {
          const out = {};
          __month();
          const z = s.staff511, c = z.cur; out.has = !!c;
          const p = ownP511(), key = '511|own|' + z.emp + '|' + c.t0, ok = h2752(key) < p;
          staffMenu511(); out.btn = __opts().find(x => /^Попросить свой проект/i.test(x.t))?.t; closeModal();
          askOwn511(ok); if ($('#modal').open) closeModal();
          out.ok = ok; out.want = z.want; out.askWhy = askWhy511();
          while (s.staff511.cur && s.clock.ticks < s.staff511.cur.end) __month();
          __month();
          out.role = s.staff511.cur?.role;
          // Конфликт: своё творчество в начале сезона.
          s.hobbies.music = { sessions: 20, interest: 80 };
          if (typeof startAlbum509 === 'function') { window.__album509On = 1; startAlbum509('single', 4); if ($('#modal').open) closeModal(); }
          else s.creative27 = Object.assign(s.creative27 || {}, { projects: [{ id: 'x', status: 'active', title: 'Т' }] });
          out.busy = ownBusy511();
          while (s.staff511.cur && s.clock.ticks < s.staff511.cur.end) __month();
          if (s.album509?.cur) s.album509.cur.st = 'work';
          __month();
          out.conf = !!s.staff511.cur?.conf;
          const dk = '511|deal|' + s.staff511.emp + '|' + s.clock.ticks, dp = dealP511(), dok = h2752(dk) < dp;
          deal511(dok); if ($('#modal').open) closeModal();
          out.dok = dok; out.deal = s.staff511.deal > s.clock.ticks; out.conf2 = !!s.staff511.cur?.conf;
          return out;
        });
        check(r.has && r.btn && r.want === (r.ok ? 'own' : null) && /просили/.test(r.askWhy), '3. «Попросить свой проект»: шанс на кнопке = исход, второй раз — нельзя', r);
        check(!r.ok || r.role === 'own', '3. согласились — следующий сезон свой', r);
        check(r.busy && r.conf, '3. своё творчество в начале сезона — руководитель замечает', r);
        check(r.dok ? r.deal && !r.conf2 : !r.deal && r.conf2, '3. договор о своём творчестве: да — на год, конфликт снят', r);
      }
      if (want(4)) {
        const r = await ev(pg, () => {
          const end0 = s.staff511.cur?.end;
          const keep = window.leaveNow302; window.leaveNow302 = () => true;
          __month(); __month();
          window.leaveNow302 = keep;
          const end1 = s.staff511.cur?.end;
          const a = SNAP(); staffMenu511(); closeModal(); render(); const b = SNAP();
          return { end0, end1, same: a === b, d: a === b ? [] : __diff(a, b) };
        });
        check(r.end1 === r.end0 + 2, '4. в отпуске сезон ждёт', r);
        check(r.same, '4. окно и отрисовка не пишут в s', r.d);
      }
      if (want(5)) {
        // 511 по проверке: сдача не в отпуске; своё — и дело творческой работы 47; рядовой сезон «в команде» — без записи.
        const r = await ev(pg, () => {
          const out = {}, c = s.staff511.cur || (() => { __month(); return s.staff511.cur; })();
          const T = s.clock.ticks; c.end = T + 2;
          out.crunch = hours511(T + 1);
          const keep = window.leaveNow302; window.leaveNow302 = () => true;
          out.crunchLeave = hours511(T + 1);
          window.leaveNow302 = keep;
          const al = s.album509, md = s.media510, cr = s.creative27;
          s.album509 = null; s.media510 = null; s.creative27 = Object.assign({}, cr || {}, { projects: [] });
          out.busy0 = ownBusy511();
          s.clock.tasks.push({ id: 'cw511', kind: 'creativeWork47', label: 'Заказ', state: 'active' });
          out.busy1 = ownBusy511();
          s.clock.tasks = s.clock.tasks.filter(t => t.id !== 'cw511');
          s.album509 = al; s.media510 = md; s.creative27 = cr;
          const h = s.log[0];
          rec511('Новый сезон · «Проверка»', 'текст', 'staff511q'); out.quiet = s.log[0] === h;
          rec511('Новый сезон · «Проверка-2»', 'текст'); out.loud = s.log[0] !== h && s.log[0].title === 'Новый сезон · «Проверка-2»';
          out.own = fill511(T511.startRec[1], { T: 'X', P: T511.placeP.studio, R: T511.roleRec.own });
          out.orch = fill511(T511.goodRec[1], { T: 'Новогодний концерт', V: T511.verb.orchestra });
          // Конфликт, который тянется с прошлого сезона, — без новой записи «Своё и работа»; новый — с записью.
          const z = s.staff511, keepCur = z.cur, keepPast = z.past.slice(), keepN = z.n;
          s.clock.tasks.push({ id: 'cw511b', kind: 'creativeWork47', label: 'Заказ', state: 'active' });
          const dealKeep = z.deal; z.deal = -1;
          z.past.push({ title: 'П', t0: 0, end: 1, role: 'part', v: 50, conf: true, emp: z.emp }); z.cur = null;
          let h2 = s.log[0]; newSeason511(z, s.clock.ticks); out.confOld = __new(h2).filter(e => e.title === 'Своё и работа').length;
          z.past.push({ title: 'П2', t0: 0, end: 1, role: 'part', v: 50, conf: false, emp: z.emp }); z.cur = null;
          h2 = s.log[0]; newSeason511(z, s.clock.ticks); out.confNew = __new(h2).filter(e => e.title === 'Своё и работа').length;
          s.clock.tasks = s.clock.tasks.filter(t => t.id !== 'cw511b'); z.cur = keepCur; z.past = keepPast; z.n = keepN; z.deal = dealKeep;
          return out;
        });
        check(r.crunch === 6 && r.crunchLeave === 0, '5. сдача — 6 ч, в отпуске — нет', r);
        check(r.busy0 === false && r.busy1 === true, '5. своё творчество — и заказ 47 в работе (creativeWork47)', r);
        check(r.quiet && r.loud, '5. рядовой сезон «в команде» — рутина, без записи; обычная запись — есть', r);
        check(/Вы ведёте свой проект\.$/.test(r.own) && /отыграли, и отыграли хорошо/.test(r.orch), '5. тексты: «ведёте свой проект», у оркестра — «отыграли»', r);
        check(r.confOld === 0 && r.confNew === 1, '5. «Своё и работа» — только когда конфликт новый, не каждый сезон', r);
      }
      check(!X.errors.length, '2–5. без ошибок страницы', X.errors);
      await X.ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
