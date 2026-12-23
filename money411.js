'use strict';
// 411 «Деньги: хвосты» (числа и тексты — money411-data.js). Хвосты денег, отложенные в 344 и 382; у прогноза — правило
// «прогноз = факт».
// 1. Прогноз видит решения героя 382. Развилка с деньгами, на которую вы не ответили к сроку, решается героем в начале
//    хода месяца (char382 month382). Прогноз 27514 до 411 видел прежнее; теперь в месяц решения — то, что герой, скорее
//    всего, выберет (pick382 — чистая функция, с деньгами к началу того месяца прогноза): оффер работы (jobOffer —
//    «да» в месяц срока, выход — в следующий: с этого месяца прогноза s.job — работа вакансии, как поставит
//    startJob16), принятое место (jobStart), день рождения своего ребёнка 361 (строка с ценой выбора; подарок при
//    401 — только пометка: сумму решает auto401), просьба в долг 344 (строка «Деньги в долг»), брак — пометка (свадьба
//    359 — позже, своими правилами). Варианты — те же подписи, что в окне (собраны без окна, только чтение).
// 2. Мелочи прогноза 344: а) годовая прибавка родни family27 (ambition > .5, 12%, ×1,07) — бросок h2752 по человеку и
//    тику (familyMonth27 под обёрткой не тратит на неё Math.random), прогноз денег родителей и опекуна
//    (parentCredit27563, hostCredit27567) знает её заранее; б) «Уход за родными» при нехватке денег: aging58 платит в
//    начале месяца (familyBeginMonth54), не хватило — договорённость на паузе (275.61 «всегда оплачивать» — ждёт денег);
//    строка прогноза — то же решение по деньгам к началу месяца.
// 3. Траты родителей на ребёнка мимо карманных (payExpense23): взнос секции героя (clubs19) и запланированная смена
//    лагеря 307 — в прогнозе их денег (fcPocket67 через pocketAfter67): карманные и «деньги к 18» видят их.
// 4. Помощь со счётом (housing42 requestAid42) и сюжет «друг просит» (stories 'loan') — через одну проверку 344
//    loanWhy344 (доверие, живёте вместе, прежний долг, запас): помощь — только из свободных денег кошелька сверх запаса;
//    в сюжете деньги уходят другу в кошелёк и возвращаются из его кошелька (без денег из ниоткуда).
// 5. ОАЭ: выходное пособие экспатам (3.17): негражданину ОАЭ при конце работы у работодателя ОАЭ после года — по закону
//    (money411Cfg.eos.ae), разовой выплатой в месяц конца работы: строка «Выходное пособие · …» во внешних lines27514 и в
//    прогнозе (конец работы — contractEnds27530 со всеми обёртками, конец по возрасту — at27514, новая работа — 1),
//    зачисление — внутри lifestyleBase282.monthlyFinance (до образа жизни 282, как 344), запись «Истории».
// Под navigator.webdriver без window.__money411On всё новое выключено (s побайтово). Отрисовка не пишет, Math.random
// игры не тратится, верхних let/var нет (проба 351). Продолжение 274 снимает s.money411.

const B411 = {};
for (const k of ['at27514', 'lines27514', 'forecast27514', 'advanceMonth', 'startJob16', 'familyMonth27', 'parentCredit27563', 'hostCredit27567', 'pocketAfter67',
 'requestAid42', 'housingPerson42', 'resolvePending', 'chooseStory', 'narrativeMonth', 'start', 'transformLife274'])
 B411[k] = typeof window[k] === 'function' ? window[k] : null;
const C411 = money411Cfg, T411 = money411T;
// Память страницы (не s): ctx — текущий расчёт at27514, fc — текущий прогноз, memo — выборы героя по развилкам.
const Z411 = { inM: 0, ctx: null, fc: null, memo: null, kid: null, story: null };

// ---------- Общее ----------
function lab411() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__money411On; } catch (e) { return true; } }
function on411() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && lab411(); }
function t411() { return s?.clock?.ticks ?? 0; }
function h411(k) { return typeof h2752 === 'function' ? h2752('411|' + k) : .5; }
function fin411(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function money411(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function fx411(a, b) { try { if (!a || !b || a === b) return 1; const v = fxRate86(a, b); return Number.isFinite(v) && v > 0 ? v : 1; } catch (e) { return 1; } }
function low411(t) { t = String(t || ''); return t.charAt(0).toLowerCase() + t.slice(1); }
function fill411(t, o = {}) { return String(t ?? '').replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] != null ? String(o[k]) : m); }
function living411(id) { try { return typeof living === 'function' ? living(id) : (s.people || []).find(p => p && p.id === id && p.alive !== false) || null; } catch (e) { return null; } }
function given411(p) { if (!p) return ''; try { const n = typeof given27536 === 'function' ? given27536(p) : ''; if (n) return n; } catch (e) {} return String(p.name || '').split(' ')[0] || ''; }
function quiet411() { return typeof quiet282 !== 'undefined' && quiet282 > 0; }
function rd411() { return s?.money411 || null; }
function st411() { const z = s.money411 ??= { v: 411, eos: {}, last: null }; z.eos ??= {}; return z; }
function ym411(m) {
 m = Math.max(0, Math.round(fin411(m)));
 const y = Math.floor(m / 12), r = m % 12, Y = T411.ym, w = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? Y.y1 : a >= 2 && a <= 4 && (b < 12 || b > 14) ? Y.y2 : Y.y5; };
 return [y ? y + ' ' + w(y) : '', r ? r + ' ' + Y.m : ''].filter(Boolean).join(' ') || '0 ' + Y.m;
}
// Записи 411 идут в шлюз 277 со своим источником (правило director277-data.js {fn:'money411'}).
function rec411(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('money411');
 try { log(title, text, 'Финансы', false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('money411'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}

// ======================= 1. Прогноз видит решения героя 382 =======================
function pickOn411() {
 try { return on411() && typeof on382 === 'function' && on382() && typeof pick382 === 'function' && typeof K382 === 'object' && !(typeof D382 === 'object' && D382.dec); } catch (e) { return false; }
}
const PK411 = new Set(C411.pick.kinds);
// Развилки «Ожидают ответа» с деньгами и последний тик, когда герой решит (как month382: due382, не раньше снимка 382).
// Подпись того, от чего зависит список (без чтения состояния, которое заводят): тик, записи, статусы откликов, просьба в
// долг, предложения людей, уровень 325. Совпала — список тот же (кэш страницы, отрисовка «Финансов» не пересчитывает).
function sig411() {
 const a = (s.path16?.jobApplications || []).map(x => x && x.id + ':' + x.status + ':' + x.expires).join(','),
  r = s.money344?.req, q = (s.initiatives68?.offers || []).filter(o => o && o.status === 'offered').map(o => o.id).join(',');
 let lv = ''; try { lv = typeof lv382 === 'function' ? lv382() : ''; } catch (e) { lv = ''; }
 return [t411(), s.log?.length, s.pending?.length, a, r ? r.id + ':' + r.st + ':' + r.until : '', q, lv, s.char382?.t0].join('|');
}
function predItems411() {
 const fc = Z411.fc, T = t411();
 if (fc && fc.items && fc.items.T === T) return fc.items.L;
 const sig = sig411(), C = Z411.itc;
 if (C && C.s === s && C.sig === sig) { if (fc) fc.items = { T, L: C.L }; return C.L; }
 const L = [];
 if (pickOn411()) {
  let items = []; try { items = decisionItems24() || []; } catch (e) { items = []; }
  const t0 = Number.isFinite(s.char382?.t0) ? s.char382.t0 : T;
  for (const it of items) {
   if (!it?.ref || it.ref.kind === 'b361') continue;   /* дни рождения детей — по календарю (kidList361), и будущие */
   let K = null; try { K = kindOf382(it); } catch (e) { K = null; }
   if (!K || !PK411.has(K.key)) continue;
   let d = null; try { d = due382(it, K); } catch (e) { d = null; }
   if (d == null || d < t0) continue;
   L.push({ it, K, d: Math.max(d, T) });
  }
 }
 if (fc) fc.items = { T, L };
 Z411.itc = { s, sig, L };
 return L;
}
function vOpt411(labels) { return labels.map((label, i) => ({ i, label: String(label), hint: '', dis: false })); }
// Варианты окна развилки — те же подписи, что на экране (только чтение).
function opts411(P) {
 const k = P.K.key;
 if (k === 'jobOffer') return vOpt411(['Принять оффер', 'Отказаться']);
 if (k === 'jobStart') return vOpt411(['Выйти на работу']);
 if (k === 'marry') return vOpt411(['Согласиться', 'Подождать · год', 'Не сейчас']);
 if (k === 'loan') {
  const q = typeof reqOpen344 === 'function' ? reqOpen344() : null, p = q && typeof person344 === 'function' ? person344(q.pid) : null;
  if (!q || !p || String(q.id) !== String(P.it.ref.id)) return [];
  const W = T344.req, half = nice344(q.amt / 2);
  const w1 = loanWhy344('player', p, q.amt), w2 = loanWhy344('player', p, half), w3 = fin411(s.cash) + .001 < q.amt ? T344.why.heroMoney : '';
  const o = [
   { label: fill344(W.lend, { S: money344(q.amt) }), dis: !!w1, v: q.amt },
   { label: fill344(W.lendHalf, { S: money344(half) }), dis: !!w2, v: half },
   { label: fill344(W.gift, { S: money344(q.amt) }), dis: !!w3, v: q.amt },
   { label: W.no, dis: false, v: 0 }
  ];
  return o.map((x, i) => ({ i, label: x.label, hint: '', dis: x.dis, v: x.v }));
 }
 return [];
}
// Выбор героя на тике d с деньгами cash (как в начале того месяца): ticks и s.cash — на время вызова.
function choose411(K, it, opts, d, cash) {
 if (!opts?.length) return null;
 const x = s.clock, t0 = x.ticks, c0 = s.cash;
 try { x.ticks = d; if (Number.isFinite(cash)) s.cash = cash; return pick382(K, it, opts); }
 catch (e) { console.error(e); return null; }
 finally { x.ticks = t0; s.cash = c0; }
}
// Работа, на которую герой выйдет: как startJob16 (trajectory16) и employment28 — поля, которые читают строки «Финансов».
// Пройдёт ли startJob16 на тике d (только чтение; функции, которые заводят состояние, не зовутся): декрет (family54),
// языковая программа (53), часы по праву работать (employment28), неделя (time276 — окно «Неделя не сходится»).
function startOk411(v, d) {
 try {
  if ((s.family54?.leaves || []).some(l => l && l.person === 'player' && l.status === 'active' && fin411(l.ends) > d)) return false;
  if ((s.languageStays53?.trips || []).some(t => t && ['visa', 'ready', 'away'].includes(t.status))) return false;
  if (typeof workCheck28 === 'function' && workCheck28(v).length) return false;
  if (typeof week276 === 'function' && typeof gateNumbers276 === 'function' && typeof workHoursNow276 === 'function') {
   const h = fin411(v.hours28, 40) || 40, road = fin411(typeof commuteFor16 === 'function' ? commuteFor16(v) : 0) * 10 / 60 * Math.min(1, h / 40), L = week276();
   const add = h + road - fin411(workHoursNow276(L));
   if (add > 0 && !gateNumbers276(L, { label: '', hours: add, area: 'work', skip: { work: true } }).fits) return false;
  }
  return true;
 } catch (e) { return false; }
}
function fakeJob411(v) {
 const h = fin411(v.hours28, 40) || 40, full = fin411(v.fullHours28, 40) || 40;
 return { title: v.title, employer: v.employer, professionId: v.profession, salary: v.salary, tenure: 0, format: v.format, language: v.language,
  allowedCountries: v.allowedCountries, workplace: { country: v.country, city: v.city, area: v.area }, hours28: h, fullHours28: full, fraction28: h / full, pred411: 1,
  /* заглушка организации: company18() у работы без неё заводит организацию (id16 и Math.random) */
  company18: { id: 'pred411', name: v.employer || '', size: 'medium', field: null, finance: 70, manager: 55, performance: Math.round(fin411(s.skill, 50)), months: 0, grade: 1, maxGrade: 5, budget: fin411(v.salary) * .25, review: {}, history: [], offers: [] } };
}
function memo411(T) {
 const m = Z411.memo;
 if (m && m.T === T && m.s === s) return m;
 return Z411.memo = { T, s, pick: {}, chain: {}, job: null };
}
function note411(t, text) {
 const fc = Z411.fc; if (!fc) return;
 const L = fc.notes[t] ??= [];
 if (!L.includes(text)) L.push(text);
}
// Решения месяца прогноза k (тик решения d = T + k − 1): строки строки этого месяца — в ctx.lines, пометки — в прогноз.
function predictRow411(ctx) {
 if (!pickOn411()) return;
 const d = ctx.T + ctx.k - 1, M = memo411(ctx.T), cash = ctx.cash, rowT = ctx.T + ctx.k;
 // Развилки из «Ожидают ответа».
 for (const P of ctx.items) {
  if (P.d !== d) continue;
  const key = P.it.ref.kind + ':' + P.it.ref.id;
  let opts = [];
  { const x = s.clock, tk = x.ticks, c0 = s.cash; try { x.ticks = d; if (Number.isFinite(cash)) s.cash = cash; opts = opts411(P); } catch (e) { opts = []; } finally { x.ticks = tk; s.cash = c0; } }
  const p = choose411(P.K, P.it, opts, d, cash);
  M.pick[key] = { k: ctx.k, p };
  if (!p) continue;
  if (P.K.key === 'jobOffer') {
   const v = P.it.q?.vacancy, J = v?.title || '';
   if (p.grp === 'yes' && v) { if (startOk411(v, d + 1)) M.chain[key] = { d: d + 1, it: P.it, v }; }
   else note411(rowT, fill411(T411.note.jobNo, { J }));
  } else if (P.K.key === 'jobStart') {
   const v = P.it.q?.vacancy;
   if (p.grp === 'yes' && v && startOk411(v, d)) { M.job = { k: ctx.k, v }; note411(rowT, fill411(T411.note.job, { J: v.title || '', X: money411(fin411(v.salary) / 12) })); }
  } else if (P.K.key === 'loan') {
   const o = opts.find(x => x.i === p.i), N = given411(typeof person344 === 'function' ? person344(rd344()?.req?.pid) : null);
   if (o && o.v > 0) ctx.lines.push({ id: 'pick411', label: fill411(T411.line.loan, { N }), v: o.v, note: fill411(T411.line.loanNote, { O: clean382(p.label) }) });
   // Одолжили — первый платёж придёт в тот же месяц (344: hold344 на следующий тик после займа), по плану planFor344.
   if (o && o.v > 0 && (o.i === 0 || o.i === 1)) {
    try {
     const q = rd344()?.req, pp = person344(q.pid), Pl = planFor344(pp, q.id + (o.i === 1 ? 'h' : ''), o.v, q.n);
     const pay = Pl?.plan?.[0] === '1' ? Math.min(o.v / q.n, o.v) : 0;
     if (pay >= .5) ctx.lines.push({ io: 'inc', id: 'pick411r', label: fill344(T344.line, { N: pp }), v: pay, note: '' });
    } catch (e) { console.error(e); }
   }
   note411(rowT, fill411(T411.note.loan, { N, O: clean382(p.label) }));
  } else if (P.K.key === 'marry') {
   const N = given411(person382(P.it));
   note411(rowT, fill411(p.grp === 'yes' ? T411.note.marry : p.grp === 'later' ? T411.note.marryLater : T411.note.marryNo, { N }));
  }
 }
 // Оффер, принятый героем: выход на работу — на следующем тике (развилка jobStart того же пункта).
 for (const [key, c] of Object.entries(M.chain)) {
  if (c.d !== d) continue;
  const it = { ...c.it, q: { ...c.it.q, status: 'accepted' } };
  const p = choose411(K382.jobStart, it, opts411({ K: K382.jobStart, it }), d, cash);
  if (p && p.grp === 'yes' && startOk411(c.v, d)) { M.job = { k: ctx.k, v: c.v }; note411(rowT, fill411(T411.note.job, { J: c.v.title || '', X: money411(fin411(c.v.salary) / 12) })); }
  delete M.chain[key];
 }
 // Дни рождения своих детей 361: пункт появляется в свой месяц и решается в нём же.
 try {
  if (typeof kidList361 === 'function' && K382.birthday) {
   const z = typeof rd361 === 'function' ? rd361() : null, t0 = Number.isFinite(s.char382?.t0) ? s.char382.t0 : ctx.T;
   const x = s.clock, tk = x.ticks, c0 = s.cash;
   let list = [];
   try { x.ticks = d; if (Number.isFinite(cash)) s.cash = cash; list = d >= t0 ? kidList361(d).filter(e => !z?.kd?.[e.key]) : []; }
   finally { x.ticks = tk; s.cash = c0; }
   for (const e of list) {
    const it = { ref: { kind: 'b361', id: e.key }, q: { person: e.p.id, kind: 'b361', status: 'offered' }, title: '', expires: d + 1 };
    let raw = [];
    try { x.ticks = d; if (Number.isFinite(cash)) s.cash = cash; raw = kidOpts361(e) || []; } finally { x.ticks = tk; s.cash = c0; }
    const opts = raw.map((o, i) => ({ i, label: o.label, hint: o.hint || '', dis: !!o.why, how: o.how, v: fin411(o.v) }));
    const p = choose411(K382.birthday, it, opts, d, cash);
    if (!p) continue;
    const o = opts.find(x => x.i === p.i), N = given411(e.p), O = clean382(p.label);
    const gift = (o?.how === 'gift' || o?.how === 'parcel') && typeof on401 === 'function' && on401();
    if (o && o.v > 0 && !gift) ctx.lines.push({ id: 'pick411', label: fill411(T411.line.bday, { N }), v: o.v, note: fill411(T411.line.bdayNote, { O }) });
    note411(rowT, fill411(gift ? T411.note.bdayGift : T411.note.bday, { N, O }));
   }
  }
 } catch (e) { console.error(e); }
}

// ======================= 2б. «Уход за родными» при нехватке денег =======================
// aging58 платит в начале месяца (familyBeginMonth54, до дохода): денег к началу месяца меньше, чем стоит помощник, —
// оплаты нет, договорённость на паузе (без 275.61 — до вашего решения; «всегда оплачивать» — ждёт денег).
function elderFix411(out, ctx) {
 const e = (out || []).find(x => x.id === 'elder'); if (!e) return;
 let cash = fin411(ctx.cash, fin411(s.cash)) - fin411(ctx.spent);
 const st = Z411.fc ? (Z411.fc.eld ??= {}) : {};
 let cut = 0;
 const names = [];
 for (const p of s.people || []) {
  if (!p || p.alive === false) continue;
  const pay = p.elder27561?.mode === 'pay';
  let fee = 0;
  if (pay) { try { fee = typeof payFee27561 === 'function' ? fin411(payFee27561(p)) : 0; } catch (err) { fee = 0; } }
  else {
   const c = p.aging58?.care;
   if (c?.mode === 'servicePlayer' && c.status === 'active') try { fee = typeof careEnds27578 === 'function' && careEnds27578(p) ? 0 : fin411(localAmount16(c.fee, c.country)); } catch (err) { fee = 0; }
  }
  if (!(fee >= .5)) continue;
  if (!pay && st[p.id] != null && st[p.id] < ctx.k) { cut += fee; continue; }
  if (cash + 1e-6 >= fee) cash -= fee;
  else { cut += fee; names.push(given411(p)); if (!pay && st[p.id] == null) st[p.id] = ctx.k; }
 }
 if (cut >= .5) {
  e.v = Math.max(0, fin411(e.v) - cut);
  e.note = [e.note, T411.line.elderCut].filter(Boolean).join(' · ');
  if (e.v < .5) out.splice(out.indexOf(e), 1);
  for (const N of names) note411(ctx.T + ctx.k, fill411(T411.note.elder, { N }));
 }
}

// ======================= 5. ОАЭ: выходное пособие =======================
function aeCit411() { try { return typeof aeCitizen388 === 'function' ? aeCitizen388() : (s.citizenships || []).includes('ae'); } catch (e) { return false; } }
function empCc411(j) { try { const c = typeof emp336 === 'function' ? emp336(j) : null; if (c) return c; } catch (e) {} return j?.workplace?.country || null; }
// Право на пособие — по стране работодателя (emp336: удалённая работа на работодателя из ОАЭ — тоже) и гражданству героя.
function eosLaw411(j) {
 if (!j || !s || s.age < 18 || j.pred411) return null;
 const cc = empCc411(j);
 if (!cc || !C411.eos[cc]) return null;
 if (cc === 'ae' && aeCit411()) return null;
 return cc;
}
// Начало работы: отметка t411 (ставит startJob16 под обёрткой или первый ход); без неё — по стажу (как поставит ход).
function start411(j, T) { return Number.isFinite(j?.t411) ? j.t411 : fin411(T, t411()) - 12 * fin411(j?.tenure); }
// Работа как место, а не должность: ключ — начало и работодатель на день начала (повышение, перевод, ступень ниже 302,
// стажёр → самостоятельный 305/321, грейд — та же работа; job — тот же объект s.job).
function eosKey411(j, T) {
 if (j?.k411) return j.k411;
 return start411(j, T) + '|' + String(j?.employer || j?.company18?.name || j?.title || '');
}
// Сумма в валюте зарплаты (страна места работы: у удалённой работы — страна жительства, 336) по закону страны работодателя.
function eosAmt411(law, months, salary) {
 const R = C411.eos[law]; if (!R || months < R.min) return 0;
 const y = months / 12, basic = fin411(salary) / 12 * R.basic;
 const days = R.first * Math.min(y, R.years) + R.after * Math.max(0, y - R.years);
 return Math.max(0, Math.min(basic / 30 * days, basic * R.capMonths));
}
// Снимок работы (только если пособие положено): ключ, закон, валюта, зарплата, начало, кто платит, должность.
function eosSnap411(j, T) {
 const law = eosLaw411(j); if (!law) return null;
 const emp = String(j.employer || j.company18?.name || '');
 const q = j.contract45, fx = q && q.type === 'fixed' && Number.isFinite(q.until) ? q.until : null;   /* 428: конец срочного договора */
 return { k: eosKey411(j, T), law, cur: j.workplace?.country || s.country, sal: fin411(j.salary), t0: start411(j, T), emp, job: String(j.title || ''), fx };
}
// 428: стаж к выплате в месяц t: срочный договор, кончившийся к месяцу t, — по месяц конца включительно (договор на 12 мес. —
// 12, а не 11); иначе — по прошлый месяц (месяц t без зарплаты этой работы).
function eosMonths411(S, t) { return Number.isFinite(S?.fx) && S.fx <= t ? S.fx - S.t0 : t - 1 - S.t0; }
function eosPaid411(k) { return !!rd411()?.eos?.[k]; }
function eosSame411(S, j, T) { return !!j && !j.pred411 && eosKey411(j, T) === S.k; }
function eosLabel411(S) { return S.emp ? fill411(T411.line.eos, { E: S.emp }) : fill411(T411.line.eosJob, { J: S.job }); }
// Строка «Выходное пособие» месяца прогноза k (тик t — первый месяц без этой работы и без её зарплаты; стаж — по t − 1).
function eosLine411(L, ctx) {
 if (!(s.age >= 18)) return;
 const t = ctx.T + ctx.k, fc = Z411.fc, pres = fc ? (fc.pres ??= {}) : {};
 const real = ctx.job, present = !!s.job && s.job === real && !(typeof contractEnds27530 === 'function' && contractEnds27530());
 pres[t] = present;
 const add = S => {
  const months = eosMonths411(S, t), v = eosAmt411(S.law, months, S.sal) * fx411(S.cur, s.country);
  if (!(v >= .5)) return;
  L.inc.push({ id: 'eos411', label: eosLabel411(S), v, note: fill411(T411.line.eosNote, { Y: ym411(months) }) });
  note411(t, fill411(T411.note.eos, { X: money411(v) }));
 };
 // Работа ушла между ходами (клик, переезд кнопкой): снимок конца прошлого хода — в ближайший месяц.
 const last = rd411()?.last;
 if (ctx.k === 1 && last && !eosPaid411(last.k) && !eosSame411(last, real, ctx.T)) add(last);
 if (!real || present) return;
 const S = eosSnap411(real, ctx.T); if (!S || eosPaid411(S.k)) return;
 if (last && last.k === S.k) S.sal = last.sal;
 if (ctx.k > 1 && pres[t - 1] === false) return;   /* уже в прошлом месяце прогноза */
 /* 428: зарплата — та, что будет к концу месяца t − 1 (индексация 294 и прибавка за стаж 421 до конца работы), как
    снимок, по которому платит месяц; конец срочного договора — стаж честно, по месяц конца включительно. */
 if (ctx.k > 1 && ctx.j0) S.sal = salAt411(ctx.j0, t - 1);
 add(S);
}
// 428: зарплата работы на тике t тем же правилом, что месяц (salarySim294, потом tenSim421); j — снимок полей работы.
function salAt411(j0, t) {
 try {
  const j = { ...j0 };
  if (typeof salarySim294 === 'function') { const r = salarySim294(j, t); if (Number.isFinite(r?.sal)) { j.salary = r.sal; if (r.tag) j.idx294 = r.tag; } }
  if (typeof tenSim421 === 'function') { const r = tenSim421(j, t); if (Number.isFinite(r?.sal)) j.salary = r.sal; }
  return fin411(j.salary);
 } catch (e) { return fin411(j0?.salary); }
}

function eosPay411(S, months) {
 const z = st411();
 if (!S || eosPaid411(S.k)) return;
 z.eos[S.k] = t411();
 const keys = Object.keys(z.eos); if (keys.length > 24) delete z.eos[keys[0]];
 const v = eosAmt411(S.law, months, S.sal) * fx411(S.cur, s.country);
 if (!(v >= .5)) return;
 s.cash += v; s.clock.income = fin411(s.clock.income) + v;
 if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance += v;
 const [h, x] = S.emp ? T411.rec.eos : T411.rec.eosJob;
 rec411(fill411(h, { E: S.emp, J: S.job }), fill411(x, { E: S.emp, J: S.job, X: money411(v), Y: ym411(months) }));
}
// Месяц, внутри lifestyleBase282.monthlyFinance (до образа жизни 282): работа ушла до месяца денег (между ходами — снимок
// конца прошлого хода; в начале этого хода — снимок начала хода: новая работа 382, увольнение 353) или кончается в этом
// месяце (contractEnds27530) — месяц без её зарплаты, стаж — до прошлого месяца.
function eosMonth411() {
 const z = rd411(); if (!(s.age >= 18)) return;
 const T = t411();
 for (const S of [z?.last, Z411.pre]) if (S && !eosSame411(S, s.job, T - 1)) eosPay411(S, eosMonths411(S, T));
 if (s.job && typeof contractEnds27530 === 'function' && contractEnds27530()) {
  const S = eosSnap411(s.job, T - 1);
  if (S) { if (z?.last && z.last.k === S.k) S.sal = z.last.sal; eosPay411(S, eosMonths411(S, T)); /* 428: срочный договор — по месяц конца */ }
 }
}
// Конец хода: работа кончилась внутри хода, после денег месяца (сокращение 18, банкротство 334, переезд делом, потеря права
// работать) — этот месяц ещё оплачен, стаж — по нынешний.
function eosAfter411() {
 const S = Z411.pre, T = t411();
 if (!S || eosSame411(S, s.job, T)) return null;
 /* 428: работа кончилась по возрасту в день рождения (rollYear внутри хода, после денег месяца) — пособие в следующем
    месяце, как его ставит прогноз (eosLine411: первый месяц без работы); стаж тот же (по этот месяц). */
 if (ageEnd411(T)) return S;
 eosPay411(S, T - S.t0);
 return null;
}
// 428: конец работы по возрасту в этом ходе — запись 283 «retired283» этого тика.
function ageEnd411(T) {
 try {
  const E = s.path16?.experience?.employment || []; const e = E[E.length - 1];
  if (e && e.end === T && e.reason === 'retired283') return true;
  const end = typeof workEndAge283 === 'function' ? workEndAge283() : 67, a0 = Z411.age0;
  return !s.job && Number.isFinite(a0) && a0 < end && s.age >= end;
 } catch (e) { return false; }
}

// ======================= at27514, строки, прогноз =======================
if (B411.at27514) at27514 = function (k, fn, cash, ...rest) {
 if (Z411.ctx) { const prev = Z411.ctx; Z411.ctx = null; try { return B411.at27514.call(this, k, fn, cash, ...rest); } finally { Z411.ctx = prev; } }
 if (!on411() || Z411.inM || quiet411() || typeof fn !== 'function' || !(k >= 1))
  return B411.at27514.call(this, k, fn, cash, ...rest);
 const T = t411(), real = s.job;
 /* 428: поля работы до подмен внутри расчёта месяца (withSteps294) — от них зарплата к концу работы. */
 const j0 = real ? { ...real } : null;
 let items = [];
 try { items = predItems411(); } catch (e) { items = []; }
 const wrapped = function (...a) {
  const ctx = { T, k, cash: Number.isFinite(at27514Cash) ? at27514Cash : fin411(s.cash), items, lines: [], job: real, j0 };
  const keepJob = s.job, keepH = s.workHours, prev = Z411.ctx;
  try {
   try { predictRow411(ctx); } catch (e) { console.error(e); }
   // Решение героя — в начале хода месяца (до процентов по вкладу, образа жизни, оплаты ухода): месяц считает деньги
   // уже после траты.
   ctx.spent = ctx.lines.reduce((n, l) => n + (l.io === 'inc' ? 0 : fin411(l.v)), 0);
   const M = Z411.memo;
   if (M && M.T === T && M.s === s && M.job && k >= M.job.k && s.job === real) { s.job = fakeJob411(M.job.v); s.workHours = s.job.hours28; }
   Z411.ctx = ctx;
   return fn.apply(this, a);
  } finally { Z411.ctx = prev; s.job = keepJob; s.workHours = keepH; }
 };
 return B411.at27514.call(this, k, wrapped, cash, ...rest);
};
// Решение героя — в начале хода месяца: проценты по вкладу (294), траты из вложений (378), нуждаемость (283) и долг дела
// личными деньгами (275.92) месяц считает уже после траты. Решения, которые приняты до неё (оплата завещания 275.82,
// свадьба 359, свои планы 385), видят прежний остаток — at27514Cash не меняется.
function post411(fn) {
 return function (...a) {
  const c = Z411.ctx;
  if (!c || !(fin411(c.spent) > 0)) return fn.apply(this, a);
  const keep = at27514Cash;
  at27514Cash = (Number.isFinite(keep) ? keep : fin411(s.cash)) - c.spent;
  try { return fn.apply(this, a); } finally { at27514Cash = keep; }
 };
}
for (const k of ['depCash294', 'cashStart378', 'needy283', 'cash92']) if (typeof window[k] === 'function') window[k] = post411(window[k]);
function lines411(L) {
 try {
  const ctx = Z411.ctx;
  if (!L || !ctx || !on411() || !Array.isArray(L.out)) return L;
  if (!L.minor) {
   for (const l of ctx.lines) (l.io === 'inc' ? L.inc : L.out).push({ id: l.id, label: l.label, v: l.v, note: l.note || '' });
   eosLine411(L, ctx);
  }
 } catch (e) { console.error(e); }
 return L;
}
// Строки прочих расходов (их видят и строки «Финансов», и образ жизни 282 как обязательные) — уход за родными без паузы.
if (typeof extras27514 === 'function') { const be = extras27514; extras27514 = function (...a) { const out = be.apply(this, a); try { if (Z411.ctx && on411() && Array.isArray(out)) elderFix411(out, Z411.ctx); } catch (e) { console.error(e); } return out; }; }
if (B411.lines27514) lines27514 = function (...a) { return lines411(B411.lines27514.apply(this, a)); };
if (B411.forecast27514) forecast27514 = function (...a) {
 if (!on411() || Z411.inM || quiet411()) return B411.forecast27514.apply(this, a);
 const prev = Z411.fc;
 Z411.fc = { notes: {}, items: null, eld: {}, pres: {} };
 Z411.memo = null;
 let out;
 try {
  out = B411.forecast27514.apply(this, a);
  for (const row of out || []) for (const n of Z411.fc.notes[row.tick] || []) if (!row.notes.includes(n)) row.notes.push(n);
 } finally { Z411.fc = prev; }
 return out;
};

// ======================= Месяц =======================
if (B411.advanceMonth) advanceMonth = function (...a) {
 if (!on411()) return B411.advanceMonth.apply(this, a);
 // Отметка начала работы и её ключ (5): у работы без них — по стажу, до хода месяца (так их видит и прогноз). Снимок
 // работы в начале хода: если она кончится внутри хода (до денег месяца или после), пособие — по нему.
 try { mark411(s.job, t411()); Z411.pre = eosSnap411(s.job, t411()); Z411.age0 = s.age; } catch (e) { Z411.pre = null; }
 let out; Z411.inM++; Z411.memo = null; Z411.itc = null;
 try { out = B411.advanceMonth.apply(this, a); } finally { Z411.inM--; }
 try {
  if (on411() && !s.dead) {
   const D = eosAfter411();
   const z = st411(), T = t411();
   mark411(s.job, T);
   /* 428: отложенное пособие (конец по возрасту) ждёт в снимке конца хода — его заплатит следующий месяц (eosMonth411)
      со стажем T − S.t0, как прогноз (eosLine411, k = 1). */
   z.last = D || eosSnap411(s.job, T);
  }
 } catch (e) { console.error(e); }
 Z411.pre = null;
 return out;
};
function mark411(j, T) {
 if (!j || j.pred411) return;
 if (!Number.isFinite(j.t411)) j.t411 = T - 12 * fin411(j.tenure);
 if (!j.k411) j.k411 = eosKey411(j, T);
}
const lsb411 = typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function';
if (lsb411) {
 const bm = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { const out = bm.apply(this, a); try { if (on411() && Z411.inM) eosMonth411(); } catch (e) { console.error(e); } return out; };
}
if (B411.startJob16) startJob16 = function (...a) {
 const before = s?.job;
 const out = B411.startJob16.apply(this, a);
 try { if (on411() && s.job && s.job !== before && !Number.isFinite(s.job.t411)) mark411(s.job, t411()); } catch (e) {}
 return out;
};

// ======================= 2а. Прибавка родни family27 =======================
function raise411(p, R) { return fin411(p?.bio27?.ambition) > C411.raise.amb && h411('raise|' + p.id + '|' + R) < C411.raise.p; }
if (B411.familyMonth27) familyMonth27 = function (...a) {
 if (!on411() || !s?.clock || t411() % 12 !== 0 || (s.family27 && s.family27.last >= t411())) return B411.familyMonth27.apply(this, a);
 const T = t411(), held = [];
 for (const p of s.people || []) {
  const b = p?.bio27;
  if (!b || p.alive === false || !(p.age >= 18) || !b.job || !(fin411(b.ambition) > C411.raise.amb)) continue;
  try { if (typeof kin27 === 'function' && !kin27(p)) continue; } catch (e) { continue; }
  held.push([p, b, b.ambition, b.job]); b.ambition = 0;
 }
 let out;
 try { out = B411.familyMonth27.apply(this, a); }
 finally {
  for (const [p, b, amb, job] of held) {
   b.ambition = amb;
   if (b.job === job && raise411(p, T)) {
    job.incomeRatio *= C411.raise.k;
    try { if (typeof noteKin27 === 'function') noteKin27(p, 'Повышение оплаты труда на 7%.'); } catch (e) {}
   }
  }
 }
 return out;
};
// Прогноз: месяц t после прибавки на тике R (f.last < R < t, R кратно 12) — уже с новой оплатой.
function raiseMul411(p, t) {
 const b = p?.bio27; if (!b?.job || !(fin411(b.ambition) > C411.raise.amb)) return 1;
 const last = fin411(s.family27?.last, t411());
 let m = 1;
 for (let R = Math.floor(last / 12) * 12 + 12; R < t; R += 12) if (R > last && raise411(p, R)) m *= C411.raise.k;
 return m;
}
function withRaise411(p, t, fn) {
 const b = p?.bio27, m = on411() && !Z411.inM ? raiseMul411(p, t) : 1;
 if (m === 1) return fn();
 const keep = b.job.incomeRatio; b.job.incomeRatio = keep * m;
 try { return fn(); } finally { b.job.incomeRatio = keep; }
}
if (B411.parentCredit27563) parentCredit27563 = function (p, ...a) { return withRaise411(p, t411(), () => B411.parentCredit27563.call(this, p, ...a)); };
if (B411.hostCredit27567) hostCredit27567 = function (p, cash, t, ...a) { return withRaise411(p, Number.isFinite(t) ? t : t411(), () => B411.hostCredit27567.call(this, p, cash, t, ...a)); };

// ======================= 3. Траты родителей на героя-ребёнка мимо карманных =======================
// Смена лагеря 307, решённая родителями (s.camps307.hero.plans): деньги — в первый месяц на тике отъезда и позже
// (heroBegin307 в начале месяца, до дохода родителей). Взносы секций героя (clubCharges19 — после дохода родителей,
// до карманных). Оба — payExpense23: по порядку взрослых (expenseParts23).
function campDue411(t) {
 if (!(s.age < 18)) return 0;
 try { if (typeof heroParents307 === 'function' && !heroParents307().length) return 0; } catch (e) { return 0; }
 const T = Z411.ctx ? Z411.ctx.T : t411() - 1;
 return (s.camps307?.hero?.plans || []).filter(pl => pl && pl.status === 'planned' && t === Math.max(fin411(pl.dep), T + 1)).reduce((n, pl) => n + fin411(pl.fee), 0);
}
function clubList411(t) {
 if (!(s.age < 18)) return [];
 const out = [], off = Z411.fc ? (Z411.fc.cp ??= {}) : {};
 for (const m of s.clubs19?.memberships || []) {
  try {
   if (m.status !== 'active' || m.lastPaid === t || off[m.id]) continue;
   if (typeof clubParticipation245 === 'function' && !clubParticipation245(m)) continue;
   if (typeof clubAge23 === 'function' && !clubAge23(m.type)) continue;
   if (!clubLocal19(m) || !clubLanguage19(m)) continue;
   const v = fin411(clubFee19(m)); if (v > 0) out.push({ id: m.id, v });
  } catch (e) {}
 }
 return out;
}
if (B411.pocketAfter67) pocketAfter67 = function (p, cash, t, ...a) {
 if (!on411() || Z411.inM || !s || !(s.age < 18)) return B411.pocketAfter67.call(this, p, cash, t, ...a);
 try {
  const adults = typeof pocketAdults67 === 'function' ? pocketAdults67() : [];
  if (p && p === adults[0]) {
   // Как expenseParts23: платёж — целиком из денег взрослых по порядку, не хватило всем вместе — не платится (смена
   // отменяется, секция встаёт на паузу — и в следующих месяцах прогноза).
   let camp = campDue411(t), club = 0;
   const before = adults.map(q => Math.max(0, fin411(pocketCash67(q, t))) * fx411(q.country, s.country));
   if (camp > 0 && before.reduce((n, v) => n + v, 0) + 1e-6 < camp) camp = 0;
   const by = {};
   { let left = camp; adults.forEach((q, i) => { const n = Math.min(left, before[i]); left -= n; by[q.id] = n; }); }
   const L = clubList411(t);
   if (L.length) {
    let left = adults.reduce((n, q) => n + Math.max(0, fin411(B411.pocketAfter67.call(this, q, Math.max(0, fin411(pocketCash67(q, t)) - fin411(by[q.id]) / fx411(q.country, s.country)), t, ...a))) * fx411(q.country, s.country), 0);
    for (const m of L) { if (left + 1e-6 >= m.v) { club += m.v; left -= m.v; } else if (Z411.fc) (Z411.fc.cp ??= {})[m.id] = 1; }
   }
   Z411.kid = { t, by, club };
  }
  const K = Z411.kid;
  if (!K || K.t !== t || !p) return B411.pocketAfter67.call(this, p, cash, t, ...a);
  const fx = fx411(p.country, s.country);
  let c0 = fin411(cash);
  { const take = fin411(K.by?.[p.id]); if (take > 0) c0 -= take / fx; }
  let v = B411.pocketAfter67.call(this, p, c0, t, ...a);
  if (K.club > 0) { const take = Math.min(K.club, Math.max(0, fin411(v)) * fx); K.club -= take; v = fin411(v) - take / fx; }
  return v;
 } catch (e) { console.error(e); return B411.pocketAfter67.call(this, p, cash, t, ...a); }
};

// ======================= 4. Помощь со счётом и сюжет «друг просит» — через 344 =======================
function why344_411(from, to, amt) { try { return typeof loanWhy344 === 'function' ? loanWhy344(from, to, amt) : ''; } catch (e) { return ''; } }
function on344_411() { try { return typeof loanWhy344 === 'function' && typeof freeOf344 === 'function' && (typeof on344 !== 'function' || on344()); } catch (e) { return false; } }
if (B411.requestAid42) requestAid42 = function (personId, kind, target = null, ...a) {
 if (!on411() || !on344_411() || !['gift', 'loan'].includes(kind)) return B411.requestAid42.call(this, personId, kind, target, ...a);
 const p = living411(personId);
 if (!p || !(s.age >= 18) || !(p.age >= 18)) return B411.requestAid42.call(this, personId, kind, target, ...a);
 try { const ex = (s.housing42?.offers || []).find(q => q.personId === personId && q.kind === kind && q.status === 'offered'); if (ex) return B411.requestAid42.call(this, personId, kind, target, ...a); } catch (e) {}
 const why = why344_411(p, 'player', 0);
 if (why) { try { if (typeof toast === 'function') toast(fill411(T411.aid.why, { W: low411(fill344(why, { N: p })) })); } catch (e) {} return null; }
 // Деньги — только сверх запаса 344 (freeOf344): прежняя формула считает «бюджет» от свободных денег.
 const free = Math.max(0, fin411(freeOf344(p))), keep = parentAvailable17;
 parentAvailable17 = function (q, ...r) { const v = keep.call(this, q, ...r); return q === p ? Math.min(v, free) : v; };
 try { return B411.requestAid42.call(this, personId, kind, target, ...a); } finally { parentAvailable17 = keep; }
};
// Кнопки окна «Обсудить помощь · Имя»: серые с причиной 344.
if (B411.housingPerson42) housingPerson42 = function (id, ...a) {
 if (!on411() || !on344_411()) return B411.housingPerson42.call(this, id, ...a);
 const p = living411(id), w = p ? why344_411(p, 'player', 0) : '';
 if (!w) return B411.housingPerson42.call(this, id, ...a);
 const old = show;
 const tmp = function (title, text, opts, ...more) {
  show = old;
  try { if (Array.isArray(opts)) opts = opts.map(o => o && /^Попросить (помочь со счётом|взаймы)/.test(String(o.label)) ? { ...o, disabled: true, why: fill344(w, { N: p }), hint: fill344(w, { N: p }) } : o); } catch (e) {}
  return old.call(this, title, text, opts, ...more);
 };
 show = tmp;
 try { return B411.housingPerson42.call(this, id, ...a); } finally { if (show === tmp) show = old; }
};
function storyLoan411() { const a = s?.stories?.active; return a && a.type === 'loan' ? a : null; }
if (B411.resolvePending) resolvePending = function (...a) {
 const q = s?.pending?.[0], A = storyLoan411();
 if (!on411() || !on344_411() || q?.type !== 'lifeStory' || !A || A.phase !== 0 || q.storyId !== A.id) return B411.resolvePending.apply(this, a);
 const p = living411(A.personId), amt = typeof storyAmount === 'function' ? storyAmount(A) : 0, w = p ? why344_411('player', p, amt) : '';
 if (!w) return B411.resolvePending.apply(this, a);
 const old = show;
 const tmp = function (title, text, opts, ...more) {
  show = old;
  try { if (Array.isArray(opts)) opts = opts.map(o => o && /^Одолжить /.test(String(o.label)) ? { ...o, disabled: true, why: fill344(w, { N: p }), hint: fill344(w, { N: p }) } : o); } catch (e) {}
  return old.call(this, title, text, opts, ...more);
 };
 show = tmp;
 try { return B411.resolvePending.apply(this, a); } finally { if (show === tmp) show = old; }
};
if (B411.chooseStory) chooseStory = function (route, ...a) {
 const A = storyLoan411();
 if (!on411() || !on344_411() || !A || A.phase !== 0 || route !== 'lend') return B411.chooseStory.call(this, route, ...a);
 const p = living411(A.personId), amt = typeof storyAmount === 'function' ? storyAmount(A) : 0;
 const w = p ? why344_411('player', p, amt) : '';
 if (w) { try { toast(fill411(T411.story.why, { W: low411(fill344(w, { N: p })) })); } catch (e) {} try { resolvePending(); } catch (e) {} return; }
 const c0 = fin411(s.cash);
 const out = B411.chooseStory.call(this, route, ...a);
 try {
  const spent = c0 - fin411(s.cash);
  if (p && A.route === 'lend' && A.phase === 1 && spent > .5) { p.privateCash = fin411(p.privateCash) + spent * fx411(s.country, p.country); A.give411 = spent; }
 } catch (e) { console.error(e); }
 return out;
};
// Возврат: из кошелька друга (не хватает на всё — «половина»; не хватает и на неё — сколько есть).
if (B411.narrativeMonth) narrativeMonth = function (...a) {
 const A = storyLoan411();
 if (!on411() || !A || A.phase !== 3 || A.route === 'forgive' || !(A.give411 > 0)) return B411.narrativeMonth.apply(this, a);
 const p = living411(A.personId);
 if (!p) return B411.narrativeMonth.apply(this, a);
 const amt = typeof storyAmount === 'function' ? storyAmount(A) : 0, W = typeof parentAvailable17 === 'function' ? fin411(parentAvailable17(p)) : 0;
 const n = s.stories, due = !(s.pending?.length || s.clock.ticks < A.due || s.clock.ticks - fin411(n?.lastBeat, -99) < 3);
 if (!due) return B411.narrativeMonth.apply(this, a);
 if (A.outcome && W + 1e-6 < amt) A.outcome = false;
 const c0 = fin411(s.cash), head = s.log?.[0];
 const out = B411.narrativeMonth.apply(this, a);
 try {
  const got = fin411(s.cash) - c0;
  if (got > .5 && s.stories?.active !== A) {
   const take = Math.min(got, W);
   p.privateCash = Math.max(0, fin411(p.privateCash) - take * fx411(s.country, p.country));
   if (take + .5 < got) {
    s.cash -= got - take;
    const e = s.log?.[0];
    if (e && e !== head && typeof e.text === 'string') e.text = fill411(T411.story.little, { N: given411(p), X: money411(take) });
   }
  }
 } catch (e) { console.error(e); }
 return out;
};

// ======================= Новая жизнь и продолжение 274 =======================
if (B411.start) start = function (...a) {
 const out = B411.start.apply(this, a);
 try { if (lab411() && s && !s.dead) s.money411 = { v: 411, eos: {}, last: null }; } catch (e) { console.error(e); }
 return out;
};
if (B411.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B411.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.money411) delete F.money411; if (F?.job && F !== O) { delete F.job.t411; delete F.job.k411; } } catch (e) { console.error(e); }
 return out;
};
