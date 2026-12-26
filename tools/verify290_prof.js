// Проверки сборки 290 «Профессии, шаг 1: данные» (prof290-data.js, prof290.js, display269.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify290_prof.js
// BASE=1 — без prof290-data.js и prof290.js и с display269.js до 290 (git, REF290): видно, какие проверки ловят прежнее.
// Что проверяется:
// • подключение: prof290-data.js сразу перед prof290.js, оба в хвосте (после всех файлов 275.x/283/277.2, перед
//   bootstrap61.js; соседние сборки между ними не мешают), ?v=290, offline-assets.json, кэш 290+; данные совпадают с
//   источником (tools/prof290_build.py --check); словарь: 111 специальностей 12 направлений, у заведения до 8 на
//   направление, все профессии игры есть в словаре, страновых профессий 70 основных, пути по странам — на все 25;
//   сопоставление без «специальностей для счёта» (prof290_build.py --audit: примеры из проверки 290);
// • программ специальностей нет (решение по проверке 290): programs16 — тот же, что в выпуске, байт в байт и в том же
//   порядке (и при открытии с героем в другой стране), прежние вузы и подготовка «своего города» 279.1.4 — те же; пул
//   учёбы близких (autonomy55) по 25 странам — как в выпуске;
// • старое сохранение (сделано до 290: учёба, заявка, диплом): после обновления страницы те же программы, заявка получает
//   ответ и принимается, учёба доходит до диплома с тем же названием, бюджет с той же платой; ни одной ошибки;
// • правила допуска не изменились: снимок ворот (tools/prof290_gates.js — герой с дипломом каждого направления и ступени
//   во всех 25 странах) совпадает с прежним, кроме правок A, и с docs/prof290/gates-before.json;
// • правки A: один «Оператор кино и телевидения» (Видеооператор — алиас: работа из сохранения находится, вакансий, выбора
//   у близких и строки каталога нет), ё («Ремёсла и производство», «Монтажёр»), порог 15 тестировщику игр и ассистенту
//   оператора, мягче ворота преподавателю университета, исследователю, ассистенту исследования, музейному педагогу,
//   допуск у профессии без диплома (license16 подаёт, диплом сам не даёт, окно без «Ваш диплом»); алиас без вырезания из
//   professions16 (замена вакансии и внутренние вакансии — вакансией основной профессии, одна на отдел; orgRoster271
//   всегда видит полный список); кнопка «Где получить диплом» у мягких ворот — ступень ворот в направлении диплома героя;
// • показ у прежних программ: карточка и «Подробнее» — «Специальность» и «Кого обычно выпускает» (только профессии игры)
//   у общей программы («Медицина» → «Лечебное дело») и у трека («Кино и телевидение»).
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execSync } = require('child_process');
const { chromium } = require('playwright');
const G = require('./prof290_gates.js');
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
// 346: профессии пачек шага 4 (prof346-data.js) — новые; их открытие в снимке ворот и в конце professions16 — не правка 290/295.
const NEW346 = (() => { const out = new Set(); for (const f of ['prof346-data.js', 'prof368-data.js' /* 368: вторая пачка */, 'prof371-data.js' /* 371: третья */, 'prof440-data.js' /* 440: сервис */, 'prof441-data.js' /* 441: рабочие */, 'prof488-data.js' /* 488: силовые */, 'prof489-data.js' /* 489: транспорт */, 'prof490-data.js' /* 490: право и бизнес */, 'prof491-data.js' /* 491 */, 'prof492-data.js' /* 492 */, 'sport474-data.js' /* 474: спортсмен */]) { try { const t = fs.readFileSync(path.join(ROOT, f), 'utf8'); for (const m of t.matchAll(/^ \['([a-z0-9]+)',/gm)) out.add(m[1]); } catch (e) {} } return out; })();
const hash = x => crypto.createHash('sha1').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 12);

function helpers() {
  window.__close = () => { if ($('#modal').open) closeModal(); };
  window.__month = (n = 1) => {
    for (let i = 0; i < n && !s.dead; i++) {
      let guard = 0;
      while ((s.pending.length || s.clock.yearDue || $('#modal').open) && guard++ < 40) {
        if ($('#modal').open) { closeModal(); continue; }
        if (s.pending.length) { const q = s.pending[0]; try { resolvePending(); } catch (e) {} if ($('#modal').open) closeModal(); if (s.pending[0] === q) s.pending.shift(); continue; }
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
      }
      if (!s.dead) advanceMonth();
    }
    __close();
  };
  window.__langs = () => { const x = path16(); for (const k of Object.keys(lang16)) x.languages[k] = 6; };
  window.__adult = () => { s.age = Math.max(s.age, 30); s.skill = 80; s.cash = Math.max(s.cash, 5e6); __langs(); };
  window.__nan = () => { const bad = []; const walk = (o, p, d) => { if (d > 6 || !o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk({ cash: s.cash, mood: s.mood, health: s.health, clock: s.clock, path: s.path16 }, 's', 0); return bad; };
  window.__dip = (field, level, extra = {}) => ({ id: 'dip290-' + field + level + (extra.program46 || ''), field, level, country: s.country, year: s.year, title: 'Проверка', university: 'Проверка', grade: 80, quality: 80, employment: 80, program46: null, ...extra });
  window.__vac = (id, cc = s.country) => ({ id: 'v290-' + id, profession: id, title: profession16(id)?.title || id, country: cc, city: cities[cc][0], area: 'center', format: 'near', language: country16[cc][0], allowedCountries: [cc], salary: 1, expires: s.clock.ticks + 6 });
}

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 0. Подключение и данные ----------
    {
      const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('prof290-data.js'), j = order.indexOf('prof290.js');
      const after = ['unis2791.js', 'windows273.js', 'study2733.js', 'fixes2756.js', 'fixes27537.js', 'time276.js', 'gate277b.js', 'pensions283.js', 'prefs2772.js', 'fixes27544.js'].filter(f => order.includes(f));
      check(d >= 0 && j === d + 1 && j < order.indexOf('bootstrap61.js') && after.every(f => order.indexOf(f) < d), 'index.html: prof290-data.js сразу перед prof290.js, после ' + after.join(', ') + ', перед bootstrap61.js', order.slice(Math.max(0, d - 3), j + 3));
      /* 295: prof290-data.js пересобран (match.json byUni — магистратура библиотечного дела) — ?v=295 */
      check(/prof290-data\.js\?v=(29[05]|34[6-9]|3[5-9]\d|[45]\d\d)(\.\d+)?"/ /* 369: и точечные (366.1); 441: и 4xx */.test(INDEX) && require('./lib/ver454').fv(INDEX, 'prof290.js', 290) && require('./lib/ver454').fv(INDEX, 'display269.js', 275) /* 541: не меньше своего номера */, 'index.html: prof290-data.js (с 295 — ?v=295), prof290.js и display269.js с ?v=290 (с 275.63 — display269.js ?v=275.63)');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(['prof290-data.js', 'prof290.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), 'offline-assets.json: оба файла, одна строка, по алфавиту, без перевода строки');
      check(/'life-offline-(29\d|[3-9]\d\d)[.\da-z]*'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8').split('\n')[2] || ''), 'офлайн: кэш 290 или новее');
      let built = '';
      try { built = execSync('python3 ' + JSON.stringify(path.join(ROOT, 'tools/prof290_build.py')) + ' --check', { encoding: 'utf8' }); } catch (e) { built = String(e.stdout || e.message); }
      check(/^совпадает/m.test(built), 'prof290-data.js и docs/prof290/mapping.md собраны из источника (prof290_build.py --check)', built.trim());
      let audit = '';
      try { audit = execSync('python3 ' + JSON.stringify(path.join(ROOT, 'tools/prof290_build.py')) + ' --audit', { encoding: 'utf8' }); } catch (e) { audit = String(e.stdout || e.message); }
      check(/нелепостей сопоставления: 0/.test(audit), 'сопоставление: сверх базы — только из названий, подготовки и минимума профильного вида, там, где название попало в направление (мода, «Дорчол», «Ватерверг», ca-n33, eg-n18/26, br-n16, «программная и ИТ-инженерия», «реставрация мебели»)', audit.trim().slice(-1200));
      for (const f of ['prof290.js', 'prof290-data.js']) check(!/\(\?<[=!]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f + ': без lookbehind (Safari до 16.4)');
    }

    // ---------- 1. Страница, словарь, id программ ----------
    const o = await G.openGame(browser, { base: BASE });
    const B = await G.openGame(browser, { base: true });
    await o.pg.evaluate(helpers); await B.pg.evaluate(helpers);
    const progInfo = pg => pg.evaluate(() => ({
      n: programs16.length,
      list: programs16.map(p => JSON.stringify(p)),
      retired: typeof retiredPrograms2791 !== 'undefined' ? retiredPrograms2791.map(p => JSON.stringify(p)) : [],
      alias: typeof aliasPrograms27914 !== 'undefined' ? aliasPrograms27914.map(p => JSON.stringify(p)) : [],
      profs: professions16.map(p => p.id)
    }));
    const now = await progInfo(o.pg), was = await progInfo(B.pg);
    if (!BASE) {
      check(now.n === was.n && hash(now.list) === hash(was.list), 'programs16 — тот же, что в выпуске: ' + was.n + ' программ байт в байт и в том же порядке (программ специальностей нет)', { now: now.n, was: was.n });
      check(now.list.every(t => !/"spec290"|-s290-/.test(t)), 'ни одной программы «-s290-» и spec290');
      check(hash(now.retired) === hash(was.retired) && hash(now.alias) === hash(was.alias), 'программы прежних вузов (' + was.retired.length + ') и «своего города» 279.1.4 (' + was.alias.length + ') — те же');
      /* 346: новые профессии пачек шага 4 — только в конце */
      const tail346 = now.profs.slice(was.profs.length);
      check(JSON.stringify(now.profs.slice(0, was.profs.length)) === JSON.stringify(was.profs) && tail346.every(id => NEW346.has(id)), 'professions16: те же профессии в том же порядке (зарплаты вакансий от номера не сдвигаются); новые шага 4 — в конце');
      // пул учёбы близких (autonomy55: программы страны, сертификат/колледж/бакалавриат, без предметов учителя)
      const pool = pg => pg.evaluate(L => L /* 358: готовые страны (реестр инструментов) */.map(cc => cc + ':' + programs16.filter(q => q.country === cc && ['certificate', 'vocational', 'bachelor'].includes(q.level) && !q.subject26).map(q => q.id).join(',')), require('./lib/countries').ALL.slice());
      const pn = await pool(o.pg), pw = await pool(B.pg);
      check(hash(pn) === hash(pw), 'пул учёбы близких (autonomy55) во всех 25 странах — как в выпуске', pn.filter((x, i) => x !== pw[i]).map(x => x.slice(0, 60)).slice(0, 3));
      note('программ: ' + now.n + ' (как в выпуске)');
    }
    const dict = await o.pg.evaluate(NEWC /* 365: новые страны (не из 25 исходных) — из реестра инструментов */ => {
      if (typeof prof290Data === 'undefined') return null;
      const D = prof290Data, specs = Object.values(D.specs), inGame = new Set(D.inGame);
      const per = {}; for (const [uid, m] of Object.entries(D.unis)) for (const [f, l] of Object.entries(m)) { const n = l.split(' ').length; per[f] = per[f] || [9, 0]; per[f][0] = Math.min(per[f][0], n); per[f][1] = Math.max(per[f][1], n); }
      const unisMissing = unis2791.filter(u => !D.unis[u.id]).length;
      const missingProf = professions16.filter(p => !D.profs[p.id] && !D.aliases[p.id]).map(p => p.id);
      const later = Object.entries(D.profs).filter(([id, p]) => p.later && professions16.some(q => q.id === id)).map(([id]) => id);
      const paths = Object.entries(D.paths).filter(([id, m]) => Object.keys(m).filter(c => !NEWC.includes(c)).length !== 25 /* 358: kz — строки Д1 у части профессий; 365: любые новые страны */ || Object.values(m).some(v => !['В', 'С', 'Н'].includes(v.conf))).map(([id]) => id);
      const transport = Object.values(D.profs).filter(p => p.f === 'transport' || p.f === 'security').length;
      return { n111: specs.filter(s => inGame.has(s.f)).length, per, unisMissing, missingProf, later, paths, countryA: D.country.filter(r => r.tier === 'A').length, countryCC: new Set(D.country.map(r => r.cc)).size, transport, profs: Object.keys(D.profs).length, priest: D.country.some(r => /священ/i.test(r.title)) };
    }, require('./lib/countries').NEW);
    if (!BASE) {
      check(dict && dict.n111 === 119 /* 371: +3; 488: +5 */, 'словарь: 119 специальностей 12 направлений', dict && dict.n111);
      check(dict && Object.values(dict.per).every(([a, b]) => a >= 1 && b <= 8) && dict.unisMissing === 0, 'у каждого заведения набор специальностей, до 8 на направление', dict && [dict.per, dict.unisMissing]);
      check(dict && !dict.missingProf.length && !dict.later.length, 'все профессии игры есть в словаре (кроме алиаса), «появится позже» — только у профессий, которых в игре нет', dict && [dict.missingProf, dict.later]);
      check(dict && dict.countryA >= 70 && dict.countryCC >= 25 /* 360: +2 основных у kz */ && !dict.priest, 'страновые профессии: не меньше 70 основных, все страны, без священнослужителя', dict && [dict.countryA, dict.countryCC]);
      check(dict && dict.transport === 10 /* 488: «Безопасность» (5) разложена по направлениям игры */ && !dict.paths.length, '«Транспорт» — 10 профессий данными; пути по странам — на все 25, уверенность В/С/Н', dict && [dict.transport, dict.paths]);
      note('профессий в словаре: ' + (dict && dict.profs));
    }

    // ---------- 2. При открытии с героем в другой стране — programs16 как в выпуске ----------
    if (!BASE) {
      await G.born(o.pg, 'es');
      await o.pg.evaluate(async () => { /* 369: без localStorage.clear() — с 275 запись жизни поверх стёртой считается чужой («вкладка больше не может обновить сохранение») и не пишется */ save(); if (typeof flushSave264 === 'function') flushSave264(); if (typeof store304 !== 'undefined' && store304.idle) await store304.idle(); /* 369: с 304 запись в IndexedDB — дождаться базы до обновления */ });
      await o.pg.reload(); await o.pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&typeof prog16==='function'"); await o.pg.evaluate(helpers);
      /* 294: плата за учёбу — геттер с индексом цен года героя; сравнивается сам список (id, порядок, поля) — плата без индекса */
      const again = await o.pg.evaluate(() => { const was0 = window.__inf294Off; window.__inf294Off = true; try { return programs16.map(p => JSON.stringify(p)); } finally { window.__inf294Off = was0; } });
      check(again.length === was.n && hash(again) === hash(was.list), 'открытие игры с героем в Испании: programs16 тот же, что в выпуске', [again.length, was.n]);
    }

    // ---------- 3. Старое сохранение: учёба, заявка, диплом ----------
    {
      // Сохранение делается на файлах до 290, потом страница обновляется на нынешних (тот же браузерный контекст).
      const S = await G.openGame(browser, { base: true, seed: 29003 });
      await S.pg.evaluate(helpers);
      await G.born(S.pg, 'it', 29003);
      const made = await S.pg.evaluate(() => {
        __adult(); s.age = 22;
        const x = path16(), city = residenceCity();
        const here = programs16.filter(p => p.country === s.country && p.city === city && !p.occupation68 && !p.track45 && !p.subject26 && !p.english2791 && !p.copy27911);
        const st = here.find(p => p.level === 'bachelor' && p.field !== 'medicine') || here[0];
        const ap = programs16.find(p => p.country === s.country && p.level === 'master' && p.field === st.field && p.university !== st.university && !p.english2791 && !p.copy27911);
        x.diplomas.push({ id: 'dip-old290', field: st.field, level: 'bachelor', subject26: null, track45: null, program46: st.id, profileSchema46: 1, title: levels16.bachelor + ' · ' + programName26(st), university: uni16(st).name, country: st.country, year: s.year - 1, grade: 70, quality: st.quality, employment: st.employment });
        // учёба на программе st (как startStudy16 после принятого предложения)
        x.applications.push({ id: 'app-st290', program: st.id, status: 'accepted', probability: .9, roll: 0, submitted: s.clock.ticks - 3, scholarship: null });
        const r = studyStart16('app-st290', 'self');
        if (x.study) x.study.progress = Math.max(0, (prog16(st.id).months || 36) - 2);
        apply16(ap.id); const a = x.applications.find(a => a.program === ap.id); if (a) a.roll = 0;
        s.pending = []; __close(); save(); if (typeof flushSave264 === 'function') flushSave264();
        return { st: st.id, ap: ap.id, stJSON: JSON.stringify(prog16(st.id)), apJSON: JSON.stringify(prog16(ap.id)), study: !!x.study, app: a && a.status, fee: Math.round(monthlyBudget().cost || 0), title: levels16.bachelor + ' · ' + programName26(st) };
      });
      check(made.study && made.app === 'submitted', 'сохранение до 290: учёба идёт, заявка подана', made);
      S.state.base = BASE; // обновление страницы на нынешних файлах
      await S.pg.reload(); await S.pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&typeof prog16==='function'"); await S.pg.evaluate(helpers);
      const after = await S.pg.evaluate(m => {
        const x = path16(), out = {};
        out.same = JSON.stringify(prog16(m.st)) === m.stJSON && JSON.stringify(prog16(m.ap)) === m.apJSON;
        out.study = x.study && x.study.program; out.app = (x.applications.find(a => a.program === m.ap) || {}).status;
        out.fee = Math.round(monthlyBudget().cost || 0);
        for (let i = 0; i < 6 && x.study; i++) __month(1);
        out.dip = x.diplomas.filter(d => d.program46 === m.st).map(d => [d.title, d.field, d.level]);
        const a = x.applications.find(a => a.program === m.ap); out.app2 = a && a.status;
        if (a && a.status === 'offered') { acceptStudy16(a.id); out.app3 = a.status; }
        out.nan = __nan();
        return out;
      }, made);
      check(after.same && after.study === made.st && after.app === 'submitted', 'после обновления на 290: те же программы учёбы и заявки', after);
      check(after.fee === made.fee, 'бюджет после обновления — та же плата', [after.fee, made.fee]);
      check(after.dip.length >= 1 && after.dip.some(d => d[0] === made.title), 'учёба доходит до диплома с прежним названием', [after.dip, made.title]);
      check(after.app2 === 'offered' && after.app3 === 'accepted', 'заявка получает ответ и принимается', [after.app2, after.app3]);
      check(!after.nan.length && !S.errors.length, 'без NaN и ошибок в консоли', [after.nan, S.errors.slice(0, 3)]);
      await S.ctx.close();
    }

    // ---------- 4. Ворота: снимок равен прежнему, кроме правок A, и docs/prof290/gates-before.json ----------
    {
      await G.born(o.pg, 'nl'); await G.born(B.pg, 'nl');
      const t0 = Date.now();
      const snapNow = await G.snapshot(o.pg, !BASE), snapWas = await G.snapshot(B.pg, false);
      note('снимок ворот: ' + Math.round((Date.now() - t0) / 1000) + ' с');
      const d = G.diff(snapWas, snapNow), soft = new Set(['lecturer', 'researcher', 'researchassistant', 'museumeducator']);
      const closed = Object.entries(d).filter(([, v]) => v.closed.length), opened = Object.entries(d).flatMap(([k, v]) => v.opened.map(o => k + ':' + o));
      /* 295: смягчения шага 2 (prof295.js): автомеханик, повар, пекарь с улицы, госслужба — бакалавр любого направления */
      /* 295 после проверки: при homeDiplomaLicense295 (диплом своей страны даёт допуск сам) — ещё медсестра с дипломом колледжа (ru us jp de) */
      const has295 = fs.existsSync(path.join(ROOT, 'prof295.js')), home295 = has295 && /"homeDiplomaLicense295":true/.test(fs.readFileSync(path.join(ROOT, 'prof295-data.js'), 'utf8'));
      const loosen295 = has295 ? new Set(['mechanic16', 'cook16', 'baker', 'civil', ...(home295 ? ['nurse'] : [])]) : new Set();
      const other = opened.filter(k => !require('./lib/countries').ORIG25.includes(k.split('/')[1]) ? false /* 376: страны сверх исходных 25 (kz, ke, ar) в снимке «до 290» не было — их пути не «правки A» */ : true).filter(k => !soft.has(k.split(':')[1].split('/')[0]) && !loosen295.has(k.split(':')[1].split('/')[0]) && !NEW346.has(k.split(':')[1].split('/')[0]));
      check(!closed.length, 'ни одна профессия не закрылась ни у одного героя ни в одной стране', closed.slice(0, 3));
      check(!other.length, 'открылось только по правкам A (преподаватель университета, исследователь, ассистент исследования, музейный педагог)', other.slice(0, 6));
      const open = (snap, hero, id) => { const h = snap.heroes[hero]; return h && (h.all.includes(id) ? 25 : (h.some[id] || []).length); };
      check(open(snapNow, 'arts|master', 'lecturer') === 25 && !open(snapWas, 'arts|master', 'lecturer'), 'магистр искусства — преподаватель университета во всех 25 странах (было закрыто)', [open(snapNow, 'arts|master', 'lecturer'), open(snapWas, 'arts|master', 'lecturer')]);
      check(open(snapNow, 'computing|phd', 'researcher') === 25 && open(snapNow, 'medicine|bachelor', 'researchassistant') === 25 && !open(snapNow, 'business|phd', 'researcher'), 'исследователь — PhD информатики, ассистент — бакалавр медицины; PhD экономики — нет');
      if (!BASE) {
        check(open(snapNow, 'spec:arthistory|bachelor', 'museumeducator') === 25 && !snapNow.heroes['spec:history|bachelor'] && !open(snapNow, 'arts|bachelor', 'museumeducator'), 'музейный педагог — диплом программы «История искусств и музеология» (подготовка реставратора), общий диплом искусства — нет; программ «Археология и история» шаг 1 не строит', [open(snapNow, 'spec:arthistory|bachelor', 'museumeducator'), Object.keys(snapNow.heroes).filter(k => k.startsWith('spec:')).join(' ')]);
        const file = path.join(ROOT, 'docs/prof290/gates-before.json');
        const saved = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
        /* 295: снимок «до» шага 2 — разница только в смягчениях 295, ничего не закрылось (verify295_prof.js) */
        const d295 = saved ? G.diff(saved, snapNow) : {};
        const newCC = new Set(require('./lib/countries').NEW); /* 369: снимок «до» шага 2 — 25 исходных стран; готовые новые (kz с 360) в нём открываются как «новое» — не в счёт */
        const only295 = Object.values(d295).every(v => !v.closed.length && v.opened.every(x => loosen295.has(x.split('/')[0]) || NEW346.has(x.split('/')[0]) || newCC.has(x.split('/')[1])));
        const profsNow = (snapNow.professions || []).filter(x => !NEW346.has(typeof x === 'string' ? x : x && x.id));
        const same = saved && (JSON.stringify(saved.heroes) === JSON.stringify(snapNow.heroes) || (loosen295.size || NEW346.size) && only295) && JSON.stringify(saved.professions) === JSON.stringify(profsNow);
        check(same, 'снимок ворот совпадает с docs/prof290/gates-before.json (снимок «до» шага 2)', saved ? Object.keys(G.diff(saved, snapNow)).slice(0, 5) : 'нет файла');
        if (process.env.WRITE_GATES === '1') { snapNow.build = '290'; fs.writeFileSync(file, G.toFile(snapNow)); note('записан ' + file); }
      }
    }

    // ---------- 5. Правки A ----------
    {
      const a = await o.pg.evaluate(() => {
        __adult(); const x = path16(), out = {};
        out.titles = professions16.map(p => p.title).filter(t => t === 'Оператор кино и телевидения').length;
        out.aliasFound = !!profession16('cameraoperator');
        const seen = new Set();
        /* 305: доска — выборка (board305.k); здесь проверяется весь рынок направления */ const k305 = typeof board305 !== 'undefined' ? board305.k : null; if (k305) board305.k = 1e9;
        try { for (const cc of ['ru', 'us', 'de', 'jp', 'br']) { Object.assign(x.view, { country: cc, field: 'arts', format: 'near', page: 0 }); x.marketKey = null; makeVacancies16(); for (const v of x.vacancies) seen.add(v.profession); } } finally { if (k305) board305.k = k305; }
        out.vacAlias = seen.has('cameraoperator'); out.vacMain = seen.has('cameraOperator');
        const v0 = x.vacancies[0]; let picks = 0, mains = 0, shrink = 0, titles = 0;
        // orgRoster271 во время замены видит полный список профессий (кэш работодателей не зависит от порядка вызовов)
        const n16 = professions16.length, roster = typeof orgRoster271 === 'function' ? orgRoster271 : null;
        if (roster) orgRoster271 = function (...a) { if (professions16.length !== n16) shrink++; return roster.apply(this, a); };
        try {
          if (v0) for (let i = 0; i < 300; i++) { const v = x.vacancies[0]; replaceVacancy23(v); const q = x.vacancies[0]; if (q.profession === 'cameraoperator') picks++; if (q.profession === 'cameraOperator') mains++; if (/Видеооператор/.test(q.title)) titles++; if (professions16.length !== n16) shrink++; }
        } finally { if (roster) orgRoster271 = roster; }
        out.replaceAlias = picks; out.replaceMain = mains; out.shrink = shrink; out.replaceTitles = titles;
        // внутренние вакансии: в отделе роли «Видеооператор» и «Оператор кино и телевидения» — одна вакансия
        try {
          const keepJob = s.job;
          s.job = { title: 'Монтажёр', professionId: 'editor', salary: 30000, employer: 'Проверка 290', workplace: { country: s.country, city: residenceCity(), area: 'center' }, tenure: 1, format: 'near', language: country16[s.country][0] };
          const co = company18(); co.size = 'large'; co.finance = 80; co.vacancyTick21 = undefined;
          co.departments21 = [{ id: co.id + '-department-arts', name: fields16.arts.name, field: 'arts', roles: ['cameraoperator', 'cameraOperator'], levels: [1, 5], transfer: true, availability: 1 }];
          const list = internalVacancies18();
          out.internal = list.map(v => v.profession + ':' + v.title);
          s.job = keepJob;
        } catch (e) { out.internalErr = String(e); }
        out.rows = typeof professionRows180 === 'function' ? /Видеооператор/.test(professionRows180('')) : null;
        out.rowsMain = typeof professionRows180 === 'function' ? /Оператор кино и телевидения/.test(professionRows180('')) : null;
        try { trainingMenu68('cameraoperator', s.country); out.menu = /Видеооператор/.test($('#modal').innerHTML); out.menuOk = !!$('#modal').open; __close(); } catch (e) { out.menuErr = String(e); }
        out.npc = typeof npcEligible27 === 'function' ? npcEligible27({ bio27: { education: [] } }, profession16('cameraoperator')) : null;
        // работа «Видеооператор» из сохранения: вакансия и проверка находятся
        const r = jobEligibility16(__vac('cameraoperator')); out.aliasJob = Array.isArray(r.why);
        out.minSkill = ['gameqa', 'camera'].map(id => profession16(id).minSkill);
        out.yo = [yoText269('Ремесла и производство'), yoText269('Монтажер, Звукорежиссер'), yoText269('мастер своего ремесла')];
        out.field = yoText269(fields16.trade.name);
        // мягче ворота: тексты причин и строка окна вакансии
        x.diplomas = [__dip('arts', 'bachelor')]; s.country = s.country;
        out.lecturerWhy = jobEligibility16(__vac('lecturer')).why.filter(w => /диплом/.test(w));
        x.diplomas = [__dip('arts', 'master')];
        out.lecturerOk = !jobEligibility16(__vac('lecturer')).why.some(w => /диплом/.test(w));
        const d = jobDetailData20(__vac('lecturer')); out.lecturerRow = d.sections.flatMap(g => g.rows).find(r => r.label === 'Обязательное образование');
        // кнопка «Где получить диплом»: ступень ворот в направлении, где у героя диплом ступенью ниже
        const fix = (id, dips, w) => { x.diplomas = dips; if (typeof jobNeed273 !== 'function') return null; const p = profession16(id), r = jobNeed273(w, __vac(id), p); if (!r || !r.fix) return null; const keep = { ...x.view }; try { r.fix.fn(); } catch (e) {} const to = [x.view.field, x.view.level]; Object.assign(x.view, keep); __close(); return [r.fix.hint, ...to]; };
        out.fixLecturer = fix('lecturer', [__dip('arts', 'bachelor')], 'Обязателен диплом: Магистратура · любое направление');
        out.fixResearcher = fix('researcher', [__dip('computing', 'master')], 'Обязателен диплом: ' + levels16.phd + ' · естественные науки, информатика, инженерия или медицина');
        out.fixNone = fix('lecturer', [], 'Обязателен диплом: Магистратура · любое направление');
        out.names = [fields16.arts.name, fields16.computing.name, fields16[profession16('lecturer').field].name, levels16.master, levels16.phd, profession16('lecturer').field];
        // музейный педагог: диплом программы со специальностью «История искусств и музеология» (подготовка реставратора)
        const sp = p => typeof specialty290 === 'function' ? specialty290(p) : null, ah = programs16.find(p => p.country === s.country && sp(p) === 'arthistory' && p.level === 'bachelor') || programs16.find(p => sp(p) === 'arthistory');
        x.diplomas = [__dip(ah ? ah.field : 'arts', ah ? ah.level : 'bachelor', { program46: ah && ah.id })];
        out.museum = [ah && ah.id, ah && ah.level, jobEligibility16(__vac('museumeducator')).why.filter(w => /диплом/.test(w))];
        x.diplomas = [];
        return out;
      });
      check(a.titles === 1 && a.aliasFound && a.aliasJob, '«Оператор кино и телевидения» в списке профессий один; «Видеооператор» из сохранения находится', a);
      check(!a.vacAlias && a.vacMain && a.replaceAlias === 0 && a.replaceTitles === 0, 'вакансий «Видеооператор» нет (5 стран, 300 замен), «Оператор кино и телевидения» есть', [a.vacAlias, a.vacMain, a.replaceAlias, a.replaceTitles, a.replaceMain]);
      check(a.shrink === 0, 'professions16 не вырезается на время замены вакансии (orgRoster271 видит полный список)', a.shrink);
      check(!a.internalErr && a.internal && a.internal.length === 1 && a.internal[0] === 'cameraOperator:Оператор кино и телевидения', 'внутренние вакансии: роли «Видеооператор» и «Оператор кино и телевидения» в отделе — одна вакансия', [a.internal, a.internalErr]);
      check(a.rows === false && a.rowsMain === true && a.menu === false && a.menuOk && a.npc === false, 'каталог профессий и «Где учиться» — без «Видеооператора», близкие его не выбирают', [a.rows, a.rowsMain, a.menu, a.menuErr, a.npc]);
      check(JSON.stringify(a.minSkill) === '[15,15]', 'порог подготовки 15: тестировщик игр, ассистент оператора', a.minSkill);
      check(a.yo[0] === 'Ремёсла и производство' && a.yo[1] === 'Монтажёр, Звукорежиссёр' && a.yo[2] === 'мастер своего ремесла' && a.field === 'Ремёсла и производство', 'ё: «Ремёсла и производство», «Монтажёр», «Звукорежиссёр»; «своего ремесла» не трогается', [a.yo, a.field]);
      check(JSON.stringify(a.lecturerWhy) === JSON.stringify(['Обязателен диплом: Магистратура · любое направление']) && a.lecturerOk && a.lecturerRow && a.lecturerRow.ok === true, 'преподаватель университета: «Магистратура · любое направление»; магистр искусства проходит, строка окна — выполнено', [a.lecturerWhy, a.lecturerOk, a.lecturerRow]);

      check(!BASE ? a.fixLecturer && a.fixLecturer[0] === a.names[3] + ' · ' + a.names[0] && a.fixLecturer[1] === 'arts' && a.fixLecturer[2] === 'master' : true, 'кнопка «Где получить диплом» у преподавателя университета с бакалавриатом искусства — магистратура искусства', [a.fixLecturer, a.names]);
      check(!BASE ? a.fixResearcher && a.fixResearcher[1] === 'computing' && a.fixResearcher[2] === 'phd' && a.fixNone && a.fixNone[1] === a.names[5] : true, 'исследователь с магистратурой информатики — аспирантура информатики; без диплома — направление профессии', [a.fixResearcher, a.fixNone]);
      check(!BASE ? a.museum[0] && a.museum[2].length === 0 : true, 'музейный педагог: диплом программы «История искусств и музеология» (по program46) проходит ворота', a.museum);

      // допуск у профессии без обязательного диплома (такой в игре пока нет — проверочная)
      const lic = await o.pg.evaluate(() => {
        const x = path16(), out = {};
        if (!professions16.some(p => p.id === 'test290')) professions16.push({ id: 'test290', title: 'Проверочная профессия', field: 'service', required: null, salary: 1, competition: .3, remote: false, license: true, minSkill: 10, language: 3, growth: 1.4 });
        x.diplomas = [__dip('service', 'vocational')]; x.licenses = []; delete x.retry['license-test290-' + s.country];
        out.before = jobEligibility16(__vac('test290')).why;
        const n = s.clock.tasks.length; license16('test290', s.country);
        out.task = s.clock.tasks.length > n && s.clock.tasks.at(-1).kind === 'pathLicense';
        out.auto = x.licenses.includes('test290:' + s.country);
        s.clock.tasks = s.clock.tasks.filter(t => t.profession !== 'test290'); delete x.retry['license-test290-' + s.country];
        try { licenseMenu2756('test290', s.country); const m = $('#modal'); out.text = m.textContent; out.diplomaRow = [...m.querySelectorAll('dt')].some(e => /Ваш диплом/.test(e.textContent)); __close(); } catch (e) { out.err = String(e); }
        professions16.splice(professions16.findIndex(p => p.id === 'test290'), 1); x.diplomas = [];
        return out;
      });
      check(lic.task && !lic.auto, 'допуск без диплома: license16 подаёт документы, свой диплом допуск сам не даёт', lic);
      check(!lic.err && /нужен допуск/.test(lic.text || '') && !/подтверждают/.test(lic.text || '') && lic.diplomaRow === false, 'окно допуска без диплома: «нужен допуск», без строки «Ваш диплом»', [lic.err, (lic.text || '').slice(0, 300), lic.diplomaRow]);
    }

    // ---------- 6. Показ у прежних программ: специальность и «Кого обычно выпускает» ----------
    if (!BASE) {
      const v = await o.pg.evaluate(() => {
        __adult(); const out = {};
        const med = programs16.find(p => p.country === s.country && p.field === 'medicine' && p.level === 'bachelor' && !p.occupation68 && !p.english2791 && !p.copy27911);
        const film = programs16.find(p => p.country === s.country && p.track45 === 'cinema' && p.level === 'bachelor' && !p.english2791 && !p.copy27911);
        out.names = [programName26(med), film && programName26(film)];
        out.spec = [specialty290(med), film && specialty290(film)];
        const text = id => { programDetails16(id); const t = $('#modal').textContent; __close(); return t; };
        out.medText = text(med.id); out.filmText = film ? text(film.id) : '';
        const dd = programDetailData20(med); out.section = dd.sections.find(g => g.title === 'Специальность');
        out.budget = Object.values(monthlyBudget()).filter(n => typeof n === 'number').every(Number.isFinite);
        return out;
      });
      check(v.names[0] === 'Медицина' && v.spec[0] === 'genmed' && (!v.names[1] || v.spec[1] === 'film'), 'названия программ прежние: «Медицина» (специальность «Лечебное дело»), трек кино — «Кино и телевидение»', [v.names, v.spec]);
      check(/Лечебное дело/.test(v.medText) && /Кого обычно выпускает: врач, хирург|Кого обычно выпускает[^.]*врач/i.test(v.medText), 'карточка «Медицины»: «Специальность: Лечебное дело», «Кого обычно выпускает: врач, хирург…»', v.medText.slice(0, 600));
      check(!v.filmText || /Кино и телевидение/.test(v.filmText), 'карточка трека кино: «Специальность: Кино и телевидение»', v.filmText.slice(0, 400));
      check(v.section && v.section.rows.some(r => r.label === 'Специальность' && r.value === 'Лечебное дело') && v.section.rows.some(r => r.label === 'Кого обычно выпускает' && /^Врач, хирург/.test(r.value)), '«Подробнее»: раздел «Специальность» (Лечебное дело; Врач, хирург…)', v.section);
      check(v.budget, 'бюджет без NaN');
    }
    check(!o.errors.length, 'ни одной ошибки в консоли', o.errors.slice(0, 5));
    await o.ctx.close(); await B.ctx.close();
  } finally { await browser.close(); }
  console.log((fail ? 'FAIL' : 'OK') + ' · ' + pass + ' ok, ' + fail + ' fail' + (BASE ? ' (BASE)' : ''));
  process.exitCode = fail ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
