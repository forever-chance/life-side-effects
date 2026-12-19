'use strict';
// 379 «Возрастные переломы» (числа и тексты — turn379-data.js, окна очереди — turn379-win.js). Замер 19.12: середина жизни
// пустеет — после 40 записей и разных заголовков вдвое меньше, чем в 18–29. Перелом — момент, когда жизнь поворачивает:
// окно с выбором (карточка 273, через шлюз 277b, класс «ответ»), каждый вариант ведёт в уже существующее окно или ставит
// цель 296. Новой экономики нет.
//   t30  «Тридцать: пора определяться» — 29–33, нет пары, работы или своего жилья;
//   t40  «Сорок: то ли это» — 38–46, давно на одном месте, нет работы, дни одинаковые (смысл 281.1) или цели не сбылись;
//   nest «Пустое гнездо» — последний ребёнок съехал (303) не раньше 9 месяцев назад;
//   par  «Родители стареют» — родителю 75+, нужна помощь в быту (aging58) или идёт болезнь (parentHealth143);
//   hp   «Звонок от здоровья» — выгорание 281.1, болезнь 281 позади, сильная привычка или здоровье ниже 50 (дважды за жизнь);
//   t50  «Пятьдесят: что останется» — 49–56;
//   ret  «Скоро пенсия» — за 1–3 года до пенсионного возраста страны (283), работа есть.
// Условия сложились — по шансу месяца (× черты 277.2 × темп) ставится план, через 1–3 месяца приходит окно; до него —
// мысль-предвестник 277.1 (источник turn379, кнопка «Подумать об этом» открывает окно сразу). Между переломами 3–4 года,
// за жизнь не больше пяти, каждый вид — один раз (здоровье — дважды). Лимиты — при показе окна; отложенное шлюзом окно
// проверяет повод при показе. Выбор — запись (класс «важное», ключ по виду), фраза в «Итогах года», факт финала 309,
// запись журнала 306 (честного «что было бы» нет — развилки в финале нет).
// Деньги — только прежними окнами по кнопке; случайные числа игры не тратятся (h2752); отрисовка и окна не пишут; старое
// сохранение — первый месяц только снимок; продолжение 274 — заново. Под navigator.webdriver без window.__turn379On всё
// выключено.

const B379 = {};
for (const k of ['autonomousMonth', 'transformLife274', 'candidateList2771', 'still2771', 'acts2771', 'facts309', 'forkView309'])
 B379[k] = typeof window[k] === 'function' ? window[k] : null;
const C379 = turn379Cfg, T379 = turn379T;

// ---------- Общее ----------
function on379() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__turn379On; } catch (e) { return true; } }
function t379() { return s?.clock?.ticks ?? 0; }
function h379(k) { return typeof h2752 === 'function' ? h2752('379|' + k) : .5; }
function fin379(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function pick379(list, k) { return Array.isArray(list) && list.length ? list[Math.floor(h379(k) * list.length) % list.length] : (list || ''); }
function given379(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
function plural379(n, a, b, c) { return typeof plural273 === 'function' ? plural273(n, a, b, c) : c; }
function yrs379(n) { n = Math.max(1, Math.round(n)); return n + ' ' + plural379(n, 'год', 'года', 'лет'); }
function span379(m) { m = Math.max(1, Math.round(m)); if (m >= 12) { const y = Math.round(m / 12); return yrs379(y); } return m + ' мес.'; }
function cap379(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
// [м|ж] — герой; {м|ж} — человек (g); {X} — подстановки.
function fill379(text, o = {}, g) {
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => g === 'f' ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function rd379() { return s?.turn379 || null; }
function st379() {
 const z = s.turn379 ??= { v: 379, init: null, mt: null, n: 0, last: null, done: {}, plan: null, hist: [] };
 z.done ??= {}; z.hist ??= [];
 return z;
}
function freq379() { try { return typeof freq277 === 'function' ? freq277('turn379') : 1; } catch (e) { return 1; } }
function tr379(key) { try { return typeof trait2772 === 'function' ? fin379(trait2772(s, key), 1) : 1; } catch (e) { return 1; } }
function tone379() {
 const d = tr379('turn.dark') > 1, l = tr379('turn.light') > 1;
 return d && !l ? 'dark' : l && !d ? 'light' : 'plain';
}
// Окно 379 в очереди или у шлюза.
function waitsRe379(re) { return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || ''))); }
function turnWaits379() { return !!s && waitsRe379(/^turn379$/); }
// Окна семьи и судьбы (289…342, 278.1, удары 334, болезнь 281, перерыв 337): перелом их ждёт, и они ждут перелом.
const famRe379 = /(289|291|298|300|303|307|311|324|334|337|338|339|342|359|361|363)$|^(kid|move)2781$|^dx281$/;
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || (on379() && turnWaits379()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}
function rec379(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('turn379');
 try { log(title, text, 'Жизнь', true); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('turn379'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function mood379(d) { if (!d) return; s.mood = typeof clamp === 'function' ? clamp(fin379(s.mood, 50) + d) : Math.max(0, Math.min(100, fin379(s.mood, 50) + d)); }
function jailedHero379() { try { return typeof courtCustody94 === 'function' && !!courtCustody94(); } catch (e) { return false; } }
function adult379() { return !!(s && !s.dead && s.clock && fin379(s.age) >= C379.minAge && !jailedHero379()); }
function parentOf379(p) { return T379.roles[p?.role] || { R: given379(p), r: given379(p), D: given379(p), A: given379(p), I: given379(p) }; }

// ---------- Условия: только чтение того, что игра хранит ----------
function partner379() { try { return typeof currentPartner === 'function' ? currentPartner() || null : null; } catch (e) { return null; } }
function noHome379() { const m = s.housing?.mode; return ['parents', 'host', 'unstable42'].includes(m) || s.housing?.active === false; }
function failedGoals379() { return (s.goals296?.closed || []).filter(g => g && ['failed', 'dropped'].includes(g.status)).length; }
function meaning379() { try { return typeof meaning2811 === 'function' ? fin379(meaning2811()) : 1; } catch (e) { return 1; } }
function ownKid379(p) { try { return !!p && p.alive !== false && !p.step363 && typeof ownChild53 === 'function' && ownChild53(p); } catch (e) { return false; } }
// Дети дома: несовершеннолетние в вашем городе (не у второго родителя, не у бабушки) и взрослые, которые по плану 303 ещё
// живут с вами.
function kidsHome379() {
 const K = s.parents303?.kids || {}, city = s.housing?.city;
 return (s.people || []).filter(p => {
  if (!ownKid379(p)) return false;
  if (fin379(p.age) >= 18) { const r = K[p.id]; return !!r && r.out == null && r.plan != null; }
  try { if (typeof with27581 === 'function' && with27581(p)) return false; } catch (e) {}
  try { if (typeof awayLong289 === 'function' && awayLong289(p)) return false; } catch (e) {}
  return p.country === s.country && (!p.city18 || !city || p.city18 === city);
 });
}
// Последний ребёнок, съехавший по плану 303 (out — месяц съезда).
function lastLeft379() {
 const K = s.parents303?.kids || {};
 let best = null;
 for (const p of s.people || []) { const r = K[p?.id]; if (ownKid379(p) && r && typeof r.out === 'number' && (!best || r.out > best.t)) best = { p, t: r.out }; }
 return best;
}
function parents379() { return (s.people || []).filter(p => p && p.alive !== false && ['Мать', 'Отец'].includes(p.role) && p.custody145?.status !== 'serving'); }
function livesWithMe379(p) { try { if (typeof homeWith303 === 'function' && homeWith303(p)) return true; } catch (e) {} return s.housing?.occupant === p.id; }
function far379(p) { return p.country !== s.country || !!(p.city18 && s.housing?.city && p.city18 !== s.housing.city); }
function habit379() {
 for (const k of ['smoke', 'drink']) { const h = s.habits78?.[k]; if (h && fin379(h.strength) >= 3 && h.mode !== 'pause') return k; }
 return null;
}
function burn379() { try { return typeof burnOn2811 === 'function' && !!burnOn2811(); } catch (e) { return false; } }
function ill379() {
 const last = (s.ill281?.hist || []).at?.(-1);
 return !!last && ['remit', 'cured', 'chronic'].includes(last.out) && t379() - fin379(last.t) <= C379.kinds.hp.ill;
}
function capital379() {
 let v = fin379(s.cash);
 try { if (s.invest378 && typeof value378 === 'function') v += fin379(value378()); } catch (e) {}
 return v;
}
function retLeft379() {
 try { if (typeof heroRetire283 !== 'function' || typeof heroAgeM283 !== 'function') return null; return Math.round(heroRetire283() * 12) - heroAgeM283(); } catch (e) { return null; }
}
function retired379() { try { return typeof retired283 === 'function' && !!retired283(); } catch (e) { return !!s.pension283?.ret; } }
function inAge379(k) { const a = C379.kinds[k]?.age; return !a || fin379(s.age) >= a[0] && fin379(s.age) <= a[1]; }
// Повод перелома: null — нет, иначе {why:[…], p, …} — данные окна.
function cond379(k) {
 if (!adult379()) return null;
 const K = C379.kinds[k] || {};
 switch (k) {
  case 't30': {
   if (!inAge379(k)) return null;
   const why = [];
   if (!partner379()) why.push('pair');
   if (!s.job && !retired379()) why.push('job');
   if (noHome379()) why.push('home');
   return why.length ? { why } : null;
  }
  case 't40': {
   if (!inAge379(k)) return null;
   const why = [];
   if (s.job && fin379(s.job.tenure) >= K.tenure) why.push('long');
   if (!s.job && !retired379()) why.push('nojob');
   if (meaning379() <= 0) why.push('flat');
   if (failedGoals379() >= K.goals) why.push('goals');
   return why.length ? { why, tenure: fin379(s.job?.tenure) } : null;
  }
  case 'nest': {
   if (!inAge379(k) || kidsHome379().length) return null;
   const L = lastLeft379();
   if (!L || t379() - L.t > K.fresh || t379() < L.t || L.p.alive === false) return null;
   return { why: [], p: L.p };
  }
  case 'par': {
   if (!inAge379(k)) return null;
   const P = parents379().filter(p => fin379(p.age) >= K.pAge && !livesWithMe379(p) && (fin379(p.aging58?.need) > 0 || p.parentHealth143?.status === 'active'))
    .sort((a, b) => fin379(b.age) - fin379(a.age))[0];
   return P ? { why: [], p: P, far: far379(P) } : null;
  }
  case 'hp': {
   if (!inAge379(k)) return null;
   try { if (typeof sickNow92 === 'function' && sickNow92()) return null; } catch (e) {}
   const why = [];
   if (burn379()) why.push('burn');
   const hk = fin379(s.age) >= 40 ? habit379() : null;
   if (hk) why.push(hk);
   if (ill379()) why.push('ill');
   if (fin379(s.health, 100) < K.health && fin379(s.age) >= K.hAge) why.push('low');
   return why.length ? { why, habit: hk } : null;
  }
  case 't50': return inAge379(k) ? { why: [] } : null;
  case 'ret': {
   if (!s.job || s.job.suspended28 || retired379()) return null;
   const m = retLeft379(); if (m == null || m > K.before[0] || m < K.before[1]) return null;
   return { why: [], left: m };
  }
 }
 return null;
}
// Вид ещё можно показать (один раз; здоровье — n раз через gap).
function kindOpen379(z, k, t) {
 const d = z.done?.[k] || [], K = C379.kinds[k] || {};
 if (k === 'hp') return d.length < (K.n || 1) && (!d.length || t - d[d.length - 1] >= (K.gap || 0));
 return !d.length;
}
function gapOf379() { const g = C379.gap; return g[0] + Math.floor(h379('gap|' + (s?.visualSeed33 || '')) * (g[1] - g[0] + 1)); }
function room379(z, t) { return fin379(z.n) < C379.max && (z.last == null || t - z.last >= gapOf379()); }

// ---------- Окно ----------
function whyText379(k, d) {
 const W = T379.why[k]; if (!W || !d?.why?.length) return '';
 return d.why.map(w => fill379(W[w] || '', { Y: yrs379(d.tenure || 1) })).filter(Boolean).join(k === 'hp' ? '; ' : ', ');
}
function tok379(k, d) {
 const o = { W: whyText379(k, d) };
 const p = d?.p || null;
 if (k === 'nest' && p) o.N = given379(p);
 if (k === 'par' && p) { Object.assign(o, parentOf379(p)); o.N = given379(p); o.C = String(p.city18 || countries[p.country]?.name || ''); o.F = fill379(d.far ? T379.far : T379.near, {}, p.gender); }
 if (k === 'hp' && d?.habit) o.H = T379.hQuit[d.habit];
 if (k === 'ret') o.Y = span379(d?.left || 24);
 const P = partner379(); if (P) o.P = given379(P);
 return o;
}
function goal379(key, kind, ctx) {
 try { return typeof setGoal296 === 'function' ? !!setGoal296(key, kind, ctx || {}) : false; } catch (e) { console.error(e); return false; }
}
function launch379(id) { try { if (typeof launch2771 === 'function') launch2771(id); } catch (e) { console.error(e); } }
function fnOk379(n) { return typeof window[n] === 'function'; }
// Варианты: id, подсказка, что открыть. Последний — «оставить как есть».
function vars379(k, d) {
 const P = partner379(), out = [], add = (id, go, o = {}) => out.push({ id, go, ...o });
 switch (k) {
  case 't30':
   if (d.why.includes('pair')) add('love', () => { goal379('love', 'love'); launch379('romance'); }, { goal: 1 });
   if (d.why.includes('home')) add('home', () => { goal379('home', 'home', { op: 'rent' }); if (fnOk379('housingSearch41')) housingSearch41('rent'); }, { goal: 1 });
   add('work', () => { goal379('work', 'work'); launch379('vacancies58'); }, { goal: 1 });
   break;
  case 't40':
   add('prof', () => { goal379('work', 'work'); launch379(typeof why2771 === 'function' && !why2771('admission58') ? 'admission58' : 'vacancies58'); }, { goal: 1 });
   add('own', () => { if (fnOk379('practiceMenu343')) practiceMenu343(); else launch379('enterprise152'); });
   add('year', () => { goal379('travel', 'travel'); if (s.job && fnOk379('leaveMenu302')) leaveMenu302(); else launch379('travel52'); }, { goal: 1 });
   break;
  case 'nest':
   if (P) add('pair', () => { goal379('travel', 'travel'); if (fnOk379('meetingsMenu53')) meetingsMenu53(P.id); }, { goal: 1 });
   add('hobby', () => { goal379('hobby', 'hobby'); launch379('clubs'); }, { goal: 1 });
   if (fnOk379('volMenu348') && out.length < 3) add('vol', () => volMenu348());
   if (out.length < 3 && ['own', 'rent'].includes(s.housing?.mode)) add('small', () => { goal379('home', 'home', { op: s.housing.mode === 'own' ? 'buy' : 'rent' }); if (fnOk379('housingSearch41')) housingSearch41(s.housing.mode === 'own' ? 'buy' : 'rent'); }, { goal: 1 });
   break;
  case 'par': {
   const p = d.p;
   if (d.far && fnOk379('moveOptions68')) add('move', () => moveOptions68('family', p.id));
   add('see', () => {
    if (typeof mirror342Cfg !== 'undefined') goal379('see342:' + p.id, 'see342', { pid: p.id, name: p.name, n: 0, need: mirror342Cfg.see.need });
    if (fnOk379('meetingsMenu53')) meetingsMenu53(p.id);
   }, { goal: typeof mirror342Cfg !== 'undefined' ? 1 : 0 });
   if (!d.far && fnOk379('elderMenu58')) add('help', () => elderMenu58(p.id));
   break;
  }
  case 'hp':
   if (d.habit) add('quit', () => { goal379('quit:' + d.habit, 'quit', { habit: d.habit }); if (fnOk379('habitDetail78')) habitDetail78(d.habit); }, { goal: 1 });
   if (d.why.includes('burn') && fnOk379('burnMenu2811')) add('burn', () => burnMenu2811());
   else if (s.job && fnOk379('hoursMenu')) add('less', () => hoursMenu());
   if (out.length < 3) add('body', () => { goal379('hobby', 'hobby'); launch379('clubs'); }, { goal: 1 });
   break;
  case 't50':
   // Мечта — всегда; деньги лежат (на счёте год расходов, вложений нет) — вложения 378; есть дети, завещания нет —
   // завещание 275.82; остальное место — наставничество.
   add('dream', () => { goal379('travel', 'travel'); launch379('travel52'); }, { goal: 1 });
   if (fnOk379('investMenu378') && (typeof on378 !== 'function' || on378()) && fin379(s.cash) >= fin379(countries[s.country]?.cost) && !(capital379() - fin379(s.cash) > 0) /* 380: s.invest378.val — объект {v, cc, t}, Number(…) — NaN: «вложений нет» было всегда; теперь — по value378 */) add('money', () => investMenu378());
   if (fnOk379('willMenu27582') && !s.will27582 && (s.people || []).some(p => ownKid379(p))) add('will', () => willMenu27582());
   if (out.length < 3 && fnOk379('mentoringMenu194')) add('teach', () => mentoringMenu194());
   if (out.length < 3 && fnOk379('willMenu27582') && !out.some(v => v.id === 'will')) add('will', () => willMenu27582());
   break;
  case 'ret': {
   if (fnOk379('pensionMenu283')) {
    const y = capital379() / Math.max(1, fin379(countries[s.country]?.cost, 1));
    add('early', () => pensionMenu283(), { hint: y >= C379.early.years ? fill379(T379.earlyRich, { Y: yrs379(Math.floor(y)) }) : T379.earlyPoor });
   }
   if (fnOk379('practiceMenu343') && (typeof on343 !== 'function' || on343())) add('side', () => practiceMenu343());
   if (fnOk379('volMenu348') && out.length < 3) add('vol', () => volMenu348());
   break;
  }
 }
 add('keep', null, { keep: 1 });
 return out;
}
// Решение: запись, настроение, журнал 306 — потом прежнее окно.
function decide379(k, d, v, all) {
 const z = st379(), t = t379(), o = tok379(k, d), g = d?.p?.gender;
 const e = { k, c: v.id, a: fin379(s.age), t, h0: fin379(s.workHours, 40), pid: d?.p?.id || null };
 { const E = C379.echo; e.at = t + E[0] + Math.floor(h379('echo|' + k + '|' + t) * (E[1] - E[0] + 1)); }
 try { e.ped0 = fin379(s.mentoring194?.pedagogy); } catch (er) {}
 z.hist.push(e);
 z.hist = z.hist.slice(-12);
 mood379(v.keep ? C379.mood.keep : C379.mood.act);
 rec379(T379.rec[k], fill379(T379.out[k]?.[v.id] || '', o, g));
 try {
  if (typeof put306 === 'function') put306('turn379', { k: 'turn379|' + k + '|' + t, pick: { k, c: v.id }, alt: all.filter(x => x.id !== v.id).map(x => ({ k, c: x.id })), who: d?.p ? [d.p.id] : [], w: C379.w306, by: 'player' });
 } catch (e) { console.error(e); }
 const g0 = new Set((s.goals296?.list || []).map(g => g.key));
 if (v.go) { try { v.go(); } catch (er) { window.__err379 = String(er && er.stack || er); console.error(er); } }
 const g1 = (s.goals296?.list || []).find(g => !g0.has(g.key) && g.t === t);
 if (g1) e.g = g1.id;
}
function build379(k, d) {
 const o = tok379(k, d), g = d?.p?.gender, tone = tone379();
 const TT = T379.text[k] || {}, list = TT[tone]?.length ? TT[tone] : TT.plain;
 const text = cap379(fill379(pick379(list, 'text|' + k + '|' + fin379(rd379()?.n) + '|' + (s.visualSeed33 || '')), o, g));
 const vs = vars379(k, d);
 const opts = vs.map(v => {
  const O = T379.opt[k]?.[v.id] || { l: v.id, h: '' };
  return { label: fill379(O.l, o, g), hint: v.hint || fill379(O.h, o, g), noTry351: true, id379: v.id, fn: () => decide379(k, d, v, vs) };
 });
 return { title: fill379(T379.head[k], o, g), text, opts, rows: [] };
}
function show379(v) {
 const vis = v.opts.filter(o => !o.hidden).map(o => o.label);
 const keep = v.opts.find(o => o.id379 === 'keep')?.label;
 if (typeof nextCard273 !== 'undefined' && vis.length) {
  nextCard273 = { kind: 'turn379', area: 'Жизнь', build: () => ({ rows: v.rows || [], need: [], more: [], main: vis.filter(l => l !== keep), foot: keep ? [keep] : [], text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
// Показ: лимиты ставятся здесь (окно, закрытое «×» и открытое снова, попытку не тратит).
function shown379(z, k, t) {
 z.n = fin379(z.n) + 1; z.last = t;
 (z.done[k] ??= []).push(t);
 z.plan = null;
}
function openWin379(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !on379()) return skip();
 let d = null;
 try { d = cond379(q.k); } catch (e) { console.error(e); d = null; }
 const z = st379(), t = t379();
 // Окно, отложенное шлюзом, проверяет повод при показе; вид, уже показанный (мыслью), не повторяется.
 if (!d || q.shown379 == null && !kindOpen379(z, q.k, t)) { if (z.plan?.k === q.k) z.plan = null; return skip(); }
 if (q.shown379 == null) { q.shown379 = t; shown379(z, q.k, t); }
 const v = build379(q.k, d);
 const opts = v.opts.map(o => ({ ...o, fn: () => { if (s.pending[0] !== q) return; s.pending.shift(); o.fn(); } }));
 return show379({ ...v, opts });
}
// Кнопка мысли: окно сразу, без очереди.
function openNow379(k) {
 if (!s || s.dead || !on379()) return false;
 const z = st379(), t = t379(), d = cond379(k);
 if (!d || !kindOpen379(z, k, t)) return false;
 s.pending = (s.pending || []).filter(q => q?.type !== 'turn379');
 try { const g = s.director277?.g; if (g?.held) g.held = g.held.filter(h => h?.q?.type !== 'turn379'); } catch (e) {}
 shown379(z, k, t);
 show379(build379(k, d));
 return true;
}

// ---------- Месяц ----------
function snapPlan379(z, t) {
 for (const k of C379.order) {
  if (!kindOpen379(z, k, t)) continue;
  const d = cond379(k); if (!d) continue;
  const p = fin379(C379.p[k]) * tr379('turn.often') * tr379('turn.rare') * freq379();
  if (h379('roll|' + k + '|' + t) >= Math.min(.9, p)) continue;
  const L = C379.lead;
  z.plan = { k, t, at: t + L[0] + Math.floor(h379('lead|' + k + '|' + t) * (L[1] - L[0] + 1)) };
  return true;
 }
 return false;
}
// ---------- «Год спустя»: что вышло из выбора ----------
function goalOut379(id) {
 const g = s.goals296; if (!g || !id) return null;
 const x = (g.list || []).find(q => q.id === id) || (g.closed || []).find(q => q.id === id);
 return x ? x.status : null;
}
function outcome379(e) {
 if (e.c === 'keep') return 'keep';
 if (e.g) return goalOut379(e.g) === 'done' ? 'yes' : 'no';
 const P = e.pid ? (s.people || []).find(p => p.id === e.pid && p.alive !== false) : null;
 let ok = false;
 try {
  switch (e.c) {
   case 'own': case 'side': ok = !!s.practice343?.cur || typeof ownedEnterprises168 === 'function' && ownedEnterprises168().length > 0; break;
   case 'vol': ok = !!s.vol348?.cur || fin379(s.vol348?.mo) > 0; break;
   case 'move': ok = !!P && P.country === s.country && !!P.city18 && P.city18 === s.housing?.city; break;
   case 'help': ok = !!P && P.aging58?.care?.status === 'active'; break;
   case 'less': ok = !s.job || fin379(s.workHours, 40) < fin379(e.h0, 40); break;
   case 'burn': ok = !burn379(); break;
   case 'teach': ok = fin379(s.mentoring194?.pedagogy) > fin379(e.ped0); break;
   case 'money': ok = !!s.invest378 && typeof value378 === 'function' && fin379(value378()) > 0; break;
   case 'will': ok = !!s.will27582; break;
   case 'early': ok = retired379(); break;
   case 'see': ok = goalOut379(e.g) === 'done'; break;
  }
 } catch (er) { ok = false; }
 return ok ? 'yes' : 'no';
}
function echoMonth379(z, t) {
 const e = (z.hist || []).find(x => x && x.at != null && x.ok == null && t >= x.at);
 if (!e) return false;
 if (t - e.at > C379.echoRetry) { e.ok = -1; return false; }
 const P = e.pid ? (s.people || []).find(p => p.id === e.pid) : null;
 const how = outcome379(e), R = P ? parentOf379(P) : {};
 const text = cap379(fill379(T379.echo[e.k]?.[how] || '', { X: T379.short[e.k]?.[e.c] || '', R: R.R, r: R.r }, P?.gender));
 if (!text) { e.ok = -1; return false; }
 if (rec379(fill379(T379.echoRec, { X: T379.echoKind[e.k] || '' }), text)) { e.ok = t; e.how = how; }
 return true;
}
function month379() {
 if (!s || s.dead || !s.clock || !on379()) return;
 if (fin379(s.age) < C379.minAge - 1) return;
 const z = st379(), t = t379();
 if (z.mt === t) return;
 z.mt = t;
 // Мягкий вход: первый месяц (новая жизнь, старое сохранение, продолжение 274) — только снимок.
 if (z.init == null) { z.init = t; return; }
 if (!adult379()) return;
 try { echoMonth379(z, t); } catch (e) { console.error(e); }
 const P = z.plan;
 if (P) {
  // Повод ушёл или вид уже показан — план снимается.
  if (!kindOpen379(z, P.k, t) || !cond379(P.k) || t - P.at > C379.stale) { z.plan = null; return; }
  if (t < P.at || P.q != null && turnWaits379()) return;
  if ((s.pending || []).length || waitsRe379(famRe379)) return;
  P.q = t;
  s.pending.push({ type: 'turn379', k: P.k, t });
  return;
 }
 if (!room379(z, t) || turnWaits379()) return;
 snapPlan379(z, t);
}
if (B379.autonomousMonth) autonomousMonth = function (...a) {
 const out = B379.autonomousMonth.apply(this, a);
 try { month379(); } catch (e) { window.__err379 = String(e && e.stack || e); console.error(e); }
 return out;
};

// ---------- Мысль-предвестник 277.1 ----------
function thoughtCands379() {
 const out = [];
 if (!on379() || !s || s.dead) return out;
 const z = rd379(), P = z?.plan;
 if (!P || !kindOpen379(z, P.k, t379())) return out;
 const d = cond379(P.k); if (!d) return out;
 const o = tok379(P.k, d), g = d.p?.gender, list = T379.th[P.k] || [];
 if (!list.length) return out;
 out.push({ src: 'turn379', key: 'turn379:' + P.k, w: C379.w, make: () => ({ k: P.k, text: fill379(pick379(list, 'th|' + P.k + '|' + P.t), o, g) }) });
 return out;
}
if (B379.candidateList2771) candidateList2771 = function (...a) {
 const out = B379.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thoughtCands379()); } catch (e) { console.error(e); }
 return out;
};
if (B379.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'turn379') return B379.still2771.call(this, cur, ...a);
 try { const z = rd379(); return !!(z?.plan && z.plan.k === cur.k && kindOpen379(z, cur.k, t379()) && cond379(cur.k)); } catch (e) { return false; }
};
if (B379.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'turn379') return B379.acts2771.call(this, cur, ...a);
 return [{ label: T379.thBtn, fn: () => { try { if (typeof answered27536 === 'function') answered27536(cur); } catch (e) {} openNow379(cur.k); } }];
};

// ---------- Черты 277.2 ----------
if (typeof traitKeys2772 === 'object' && typeof traitFx2772 === 'object') {
 for (const [k, v] of Object.entries(turn379Traits)) {
  traitKeys2772[k] ??= { type: v.type, lim: v.lim };
  for (const [id, x] of Object.entries(v.fx)) (traitFx2772[id] ??= {})[k] = x;
 }
}

// ---------- Финал 309 ----------
if (B379.facts309) facts309 = function (L, ...a) {
 const out = B379.facts309.call(this, L, ...a);
 try {
  const H = L?.H, hist = H?.turn379?.hist;
  if (!Array.isArray(hist) || hist.length < 2 || L.child || !Array.isArray(out)) return out;
  const parts = hist.slice(0, 5).map(x => fill379(T379.factAt, { A: x.a, X: T379.short[x.k]?.[x.c] || '' })).filter(x => !/— $/.test(x));
  if (parts.length < 2) return out;
  const text = fill379(T379.fact, { L: parts.join(', ') });
  out.push({ k: 'turn379', v: hist.length, score: Math.round((.8 + Math.min(1.2, hist.length * .25)) * 100) / 100, text: typeof f309cap === 'function' ? f309cap(text) : text });
  out.sort((x, y) => y.score - x.score || String(x.k).localeCompare(String(y.k)));
 } catch (e) { console.error(e); }
 return out;
};
// Честного «что было бы» у перелома нет: развилки в финале нет (только факт).
if (B379.forkView309) forkView309 = function (L, r, ...a) {
 if (r?.kind === 'turn379') return null;
 return B379.forkView309.call(this, L, r, ...a);
};

// ---------- Продолжение 274: переломы прежнего героя новому не переходят ----------
if (B379.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B379.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.turn379) delete F.turn379; } catch (e) { console.error(e); }
 return out;
};
