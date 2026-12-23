'use strict';
// 437 «Культурный шок и адаптация» (просьба владелицы: «если кореец переедет в Норвегию, он будет шокирован?»).
// Раньше шок 332 был одинаковым для любой пары стран. Теперь:
//   1. Расстояние между странами — одна чистая cdist437(откуда, куда, герой?) 0…1: разница норм по осям 383
//      (norm383 обеих стран на год), язык (тот же, второй язык работы там, одна семья, письмо; с героем — что он знает:
//      path16().languages и родные), регион реестра (ближние пары 364 — рядом), климат (climateCountry2772).
//   2. Шкала адаптации 0–100 — adapt437() (только чтение): старт от расстояния, дальше растёт с месяцами (язык страны,
//      местные друзья и партнёр, работа или учёба; одиночество — вниз). Пишет её только месяц (s.cult437.ar).
//      Видна в «Жизнь в стране» 391 и «Путь к гражданству» 332. Шок 332 (настроение в первые месяцы) у переездов после
//      437 — по силе и длине от расстояния (переезды до 437 — по-прежнему). Слагаемое обычного уровня настроения
//      (moodBase27545) — пока не освоились; в «Почему настроение такое» 351 — своей строкой.
//   3. Сцены столкновения — по самой разошедшейся оси взглядов (переработки, старшие, вера, деньги, доверие) и страновые
//      (корпоративный ужин в Корее, письмо из ведомства в Германии, свет по расписанию в ЮАР): окно через шлюз (класс
//      «ответ»), «подстроиться» / «остаться собой» / «объяснить по-своему · N%» (число = исход, h2752). Ось героя 383
//      сдвигается к стране и адаптация растёт — только в месяце (s.cult437.pend).
//   4. Сезоны — зимняя просадка и летний подъём настроения по климату города (cityGeo288: январь и июль; южное
//      полушарие — со сдвигом): слагаемое обычного уровня ±1,5 (за год ровно ноль) и ±1 в два-три крайних месяца
//      поровну; зимой — мысль 277.1 с кнопкой «Поездки».
// Денег нет, прогноз не тронут. Под navigator.webdriver ход жизни меняется только с window.__cult437On.
// Отрисовка и окна не пишут в s (кроме ответа кнопкой); случайные числа игры не тратятся (h2752); верхних let/var нет.

const B437 = {};
for (const k of ['autonomousMonth', 'month332', 'moodBase27545', 'moodParts351', 'facts391', 'pathRows332', 'candidateList2771', 'still2771', 'acts2771', 'transformLife274'])
 B437[k] = typeof window[k] === 'function' ? window[k] : null;
const C437 = cfg437, X437 = T437;
const M437 = { mute: false };

// ---------- Общее ----------
function on437() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__cult437On; } catch (e) { return true; } }
function live437() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on437(); }
function t437() { return s?.clock?.ticks ?? 0; }
function h437(k) { return typeof h2752 === 'function' ? h2752('437|' + k) : .5; }
function fin437(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl437(v, a, b) { return Math.max(a, Math.min(b, v)); }
function r437(v, n = 100) { return Math.round(v * n) / n; }
function cap437(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
function cname437(cc) { try { return countries?.[cc]?.name || cc; } catch (e) { return cc; } }
function fill437(text, o = {}) {
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}

// ---------- 1. Расстояние между странами ----------
function lang437(cc) { try { return (typeof country16 !== 'undefined' && country16[cc]?.[0]) || countryRegistry356?.meta?.[cc]?.lang || null; } catch (e) { return null; } }
function alts437(cc) {
 const out = [];
 try { if (typeof workAlt27912 !== 'undefined' && workAlt27912[cc]) out.push(workAlt27912[cc]); } catch (e) {}
 try { if (typeof native357 !== 'undefined' && native357[cc]?.alt) out.push(native357[cc].alt); } catch (e) {}
 return out;
}
function script437(cc) { try { return countryRegistry356?.meta?.[cc]?.script || null; } catch (e) { return null; } }
function langPair437(from, to) {
 const L = C437.lang, a = lang437(from), b = lang437(to);
 if (!a || !b) return 1;
 if (a === b) return 0;
 if (alts437(to).includes(a)) return L.alt;
 const f = C437.lfam;
 if (f[a] && f[a] === f[b]) return L.fam;
 if (script437(from) && script437(from) === script437(to)) return L.script;
 return 1;
}
// Что знает герой: родные языки и уровни (path16().languages — тот же объект; уровни ведёт 434, здесь только чтение).
function heroLv437(l) {
 if (!l || !s?.path16) return 0;
 if ((s.path16.native || []).includes(l)) return 9;
 return Math.floor(fin437(s.path16.languages?.[l]));
}
function langHero437(to) {
 const L = C437.lang, b = lang437(to);
 let v = 1;
 const lv = heroLv437(b);
 if (lv >= L.heroFluent) v = L.heroNative; else if (lv >= L.heroGood) v = L.heroGoodD;
 for (const a of alts437(to)) if (heroLv437(a) >= L.heroGood) v = Math.min(v, L.heroAltD);
 return v;
}
function region437(cc) { try { return countryRegistry356?.meta?.[cc]?.region || null; } catch (e) { return null; } }
function regPair437(from, to) {
 const a = region437(from), b = region437(to);
 try { if (typeof near364 !== 'undefined' && near364.some(p => p.includes(from) && p.includes(to))) return 0; } catch (e) {}
 if (!a || !b) return 1;
 if (a === b) return 0;
 const B = C437.reg.blocks;
 if (B[a] && B[a] === B[b]) return C437.reg.west;
 return 1;
}
function climPair437(from, to) {
 const g = typeof climateCountry2772 !== 'undefined' ? climateCountry2772 : {}, C = C437.clim;
 const a = C[g[from]], b = C[g[to]];
 if (a == null || b == null) return .5;
 return Math.abs(a - b) / 3;
}
function norms437(cc, y) {
 const o = {};
 for (const a of (typeof view383Cfg === 'object' ? view383Cfg.axes : [])) o[a] = typeof norm383 === 'function' ? fin437(norm383(cc, a, y)) : 0;
 return o;
}
function axPair437(from, to, y) {
 if (typeof gap383 !== 'function') return .5;
 return Math.min(1, gap383(norms437(from, y), norms437(to, y)) / C437.axFull);
}
// Части и итог. hero — учесть языки героя (знает язык страны — ближе).
function cparts437(from, to, hero = false) {
 const y = fin437(s?.year, 2026), W = C437.w;
 if (!from || !to || from === to) return { ax: 0, lang: 0, reg: 0, clim: 0, d: 0 };
 const ax = axPair437(from, to, y);
 let lang = langPair437(from, to);
 if (hero && s) lang = Math.min(lang, langHero437(to));
 const reg = regPair437(from, to), clim = climPair437(from, to);
 return { ax: r437(ax), lang: r437(lang), reg: r437(reg), clim: r437(clim), d: r437(cl437(W.ax * ax + W.lang * lang + W.reg * reg + W.clim * clim, 0, 1)) };
}
function cdist437(from, to, hero = false) { return cparts437(from, to, hero).d; }

// ---------- 2. Шкала адаптации ----------
// Нынешний переезд: страна, где живёте сейчас, не страна рождения (arrival332 — начало непрерывного проживания).
function cur437() {
 if (!s || typeof arrival332 !== 'function') return null;
 let a = null; try { a = arrival332(); } catch (e) { a = null; }
 if (!a || !a.from || a.cc === s.birthCountry) return null;
 return { cc: a.cc, from: a.from, t: a.t, k: a.cc + ':' + a.t };
}
function lived437(a) { try { return typeof livedBefore332 === 'function' ? fin437(livedBefore332(a.cc, a.t)) : 0; } catch (e) { return 0; } }
function start437(a, d) {
 const A = C437.adapt, L = lived437(a);
 let v = A.start - A.k * d + (L >= A.lived ? A.livedBonus : 0);
 // Возвращение туда, где уже прожили годы: не ниже 40 + полмесяца за каждый прожитый месяц.
 if (L >= A.lived) v = Math.max(v, A.livedFloor + L * A.livedPer);
 return r437(cl437(v, 0, A.max), 10);
}
// Что тянет вверх и вниз в этом месяце (только чтение).
function grow437(a) {
 const G = C437.adapt.grow, tl = lang437(a.cc);
 let g = G.base;
 g += Math.min(G.langMax, Math.min(6, heroLv437(tl)) * G.langPer);
 let lonely = false; try { lonely = typeof lonely2811 === 'function' && fin437(s.age) >= 18 && lonely2811(); } catch (e) { lonely = false; }
 if (lonely) g += G.lonely;
 else {
  const local = (s.people || []).filter(p => p && p.alive !== false && p.country === a.cc && ['Друг', 'Знакомый', 'Знакомство', 'Коллега'].includes(p.role) && fin437(p.bond) >= G.friendBond).length;
  g += Math.min(G.friendMax, local * G.friendPer);
 }
 let P = null; try { P = typeof currentPartner === 'function' ? currentPartner() : null; } catch (e) { P = null; }
 if (P && P.alive !== false && P.country === a.cc) g += G.partner;
 if (s.job || s.path16?.study || (fin437(s.age) < 18 && s.school)) g += G.work; // s.school заводится всем — школа только до 18
 return r437(g, 10);
}
function st437() { return s?.cult437 || null; }
// Значение шкалы и что о ней известно. Без своего состояния (старое сохранение до первого месяца) — оценка.
function adapt437() {
 if (!live437()) return null;
 const a = cur437(); if (!a) return null;
 const z = st437();
 if (z?.ar && z.ar.k === a.k) return { v: z.ar.a, d: z.ar.d, cc: a.cc, from: a.from, t: a.t, m: t437() - a.t };
 const d = cdist437(a.from, a.cc, true), m = Math.max(0, t437() - a.t);
 return { v: r437(cl437(start437(a, d) + m * C437.adapt.est, 0, C437.adapt.max), 10), d, cc: a.cc, from: a.from, t: a.t, m, est: true };
}
function word437(v) { for (const [lim, w] of C437.adapt.words) if (v < lim) return w; return ''; }
function adaptLine437() {
 const A = adapt437(); if (!A) return null;
 const v = Math.round(A.v);
 return { label: X437.adaptLabel, value: v + ' из 100 · ' + word437(v), note: fill437(X437.adaptNote, { M: dur437(A.m) }) };
}
function dur437(m) {
 m = Math.max(0, Math.round(m));
 if (m < 12) return m + ' ' + plural437(m, ['месяц', 'месяца', 'месяцев']);
 const y = Math.floor(m / 12); return y + ' ' + plural437(y, ['год', 'года', 'лет']);
}
function plural437(n, f) { n = Math.abs(n) % 100; const a = n % 10; return n > 10 && n < 20 ? f[2] : a === 1 ? f[0] : a >= 2 && a <= 4 ? f[1] : f[2]; }
function adaptPart437() {
 if (M437.mute || !live437() || fin437(s.age) < 6) return 0;
 const A = adapt437(); if (!A) return 0;
 const M = C437.mood; if (A.v >= M.from) return 0;
 return -r437(M.max * (M.from - A.v) / M.from);
}

// ---------- 4. Сезоны ----------
function season437(cc, city) {
 const S = C437.season;
 let g = null; try { g = typeof cityGeo288 === 'function' && city ? cityGeo288(city) : null; if (g && districtCities288[city]?.[0] !== cc) g = null; } catch (e) { g = null; }
 if (g && Number.isFinite(g.jan) && Number.isFinite(g.jul)) {
  const cold = Math.min(g.jan, g.jul);
  return { amp: r437(cl437((S.warm - cold) / S.span, 0, 1) * S.max), peak: g.jul >= g.jan ? 6 : 0 };
 }
 const cl = typeof climateCountry2772 !== 'undefined' ? climateCountry2772[cc] : null;
 let south = false; try { south = typeof inGroup === 'function' && inGroup(cc, 'south'); } catch (e) { south = false; }
 return { amp: fin437(S.fallback[cl]), peak: south ? 0 : 6 };
}
function city437() { try { return typeof residenceCity === 'function' ? residenceCity() : s.housing?.city; } catch (e) { return s.housing?.city || null; } }
function seasonNow437(t = t437()) {
 const Z = season437(s.country, city437());
 let m = 0, y = fin437(s?.year); try { if (typeof cal278 === 'function') { const c = cal278(t); m = c.month; y = c.year; } else m = fin437(s.clock?.month); } catch (e) { m = fin437(s.clock?.month); }
 // u — месяц от начала зимы этого «сезонного года»: 0–2 — самые холодные, 6–8 — самые тёплые (зима и следующее лето — пара).
 const u = y * 12 + m - Z.peak - 5;
 return { ...Z, m, c: Math.cos(2 * Math.PI * (m - Z.peak) / 12), sy: Math.floor(u / 12), j: ((u % 12) + 12) % 12 };
}
function seasonPart437() {
 if (M437.mute || !live437()) return 0;
 const Z = seasonNow437(); if (!Z.amp) return 0;
 return r437(Z.amp * Z.c);
}

// ---------- Настроение: обычный уровень и «Почему настроение такое» 351 ----------
if (B437.moodBase27545) moodBase27545 = function (...a) {
 const T = B437.moodBase27545.apply(this, a);
 try { if (M437.mute || !live437()) return T; return T + adaptPart437() + seasonPart437(); } catch (e) { console.error(e); return T; }
};
if (B437.moodParts351) moodParts351 = function (...a) {
 const R1 = B437.moodParts351.apply(this, a);
 try {
  if (!R1 || !live437()) return R1;
  const pa = adaptPart437(), ps = seasonPart437();
  if (!pa && !ps) return R1;
  M437.mute = true; let R0; try { R0 = B437.moodParts351.apply(this, a); } finally { M437.mute = false; }
  if (!R0 || !Array.isArray(R0.rows)) return R1;
  const rows = R0.rows.slice(), i = rows.findIndex(r => r.k === 'rest'), at = i < 0 ? rows.length : i;
  const add = [];
  if (pa) add.push({ k: 'adapt437', label: X437.mood.adapt, v: pa });
  if (ps) add.push({ k: 'season437', label: ps < 0 ? X437.mood.season.w : X437.mood.season.s, v: ps });
  rows.splice(at, 0, ...add);
  // Остаток после своих строк — как было (сумма = обычный уровень).
  const sum = rows.filter(r => r.k !== 'rest').reduce((n, r) => n + r.v, 0), rest = fin437(R1.T) - sum;
  const out = rows.filter(r => r.k !== 'rest');
  if (Math.abs(rest) > 1e-9) out.push({ k: 'rest', label: (R0.rows.find(r => r.k === 'rest') || {}).label || 'Прочее', v: rest });
  return { T: R1.T, rows: out };
 } catch (e) { console.error(e); return R1; }
};

// ---------- Шок 332: у переездов после 437 — по расстоянию ----------
function shockCfg437(d) {
 const S = C437.shock, to = Math.min(S.toMax, S.toBase + Math.round(d * S.toPerD));
 return { to, p: r437(cl437(.7 * d / S.pRef, S.pMin, S.pMax)), end: to + S.endAfter };
}
if (B437.month332) month332 = function (...args) {
 const z = st437();
 if (!live437() || !z || typeof C332 !== 'object' || !C332?.shock) return B437.month332.apply(this, args);
 const a = cur437();
 if (!a || a.t < fin437(z.t0, Infinity)) return B437.month332.apply(this, args);
 const d = z.ar?.k === a.k ? fin437(z.ar.d) : cdist437(a.from, a.cc, true), K = C332.shock, keep = { to: K.to, p: K.p, end: K.end }, N = shockCfg437(d);
 K.to = N.to; K.p = N.p; K.end = N.end;
 try { return B437.month332.apply(this, args); } finally { K.to = keep.to; K.p = keep.p; K.end = keep.end; }
};

// ---------- 3. Сцены столкновения ----------
function heroAx437(a) {
 try { if (typeof heroAxes383 === 'function') { const H = heroAxes383(); if (H) return H; } } catch (e) {}
 return norms437(a.from, fin437(s.year, 2026));
}
function sceneFor437(a, z) {
 const seen = z.seen || {};
 for (const [k, S] of Object.entries(X437.sc)) if (S.cc && S.cc === a.cc && !seen[a.cc + '|' + k] && (!S.job || s.job)) return { k, ax: S.ax, dir: S.dir };
 const H = heroAx437(a), N = norms437(a.cc, fin437(s.year, 2026));
 let best = null;
 for (const ax of ['work', 'trad', 'faith', 'save', 'trust']) {
  const diff = fin437(N[ax]) - fin437(H[ax]);
  if (Math.abs(diff) < C437.scene.min) continue;
  const k = ax + (diff > 0 ? 'Hi' : 'Lo');
  if (!X437.sc[k] || seen[a.cc + '|' + k] || (X437.sc[k].job && !s.job)) continue; // про отдел и коллег — только работающему
  if (!best || Math.abs(diff) > Math.abs(best.diff)) best = { k, ax, dir: diff > 0 ? 1 : -1, diff };
 }
 return best;
}
function odds437(a) {
 const O = C437.scene.odds, A = adapt437();
 return r437(cl437(O.base + fin437(A?.v) * O.adapt + Math.min(6, heroLv437(lang437(a.cc))) * O.lang, O.min, O.max));
}
function roll437(q) { return h437('roll|' + q.k + '|' + q.ak + '|' + q.t); }
function rec437(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('cult437');
 try { log(title, text, 'Переезд', false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('cult437'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function decide437(q, a, how) {
 const S = X437.sc[q.k], z = st437(); if (!S || !z) return;
 const P = C437.scene;
 let key = how, da = P.adapt[how] ?? 0, dm = P.mood[how] ?? 0;
 if (how === 'talk') { const ok = roll437(q) < odds437(a); key = ok ? 'ok' : 'no'; da = P.adapt[key]; dm = P.mood[key]; }
 const pend = z.pend ??= { a: 0, ax: {} };
 pend.a = r437(fin437(pend.a) + da, 10);
 // К норме страны: знак (норма − ваша ось), а не направление из данных (у страновых сцен оно только для текста).
 if (how === 'yes') { const dir = Math.sign(fin437(norms437(a.cc, fin437(s.year, 2026))[S.ax]) - fin437(heroAx437(a)[S.ax])); if (dir) pend.ax[S.ax] = r437(fin437(pend.ax[S.ax]) + P.shift * dir, 1000); }
 if (dm) s.mood = cl437(fin437(s.mood, 50) + dm, 0, 100);
 (z.picks ??= []).push({ k: q.k, how: key, t: t437() });
 if (z.picks.length > 20) z.picks.splice(0, z.picks.length - 20);
 rec437(S.head + ' · ' + cname437(a.cc), S.rec[key]);
}
function build437(q, a) {
 const S = X437.sc[q.k], P = Math.round(odds437(a) * 100), opts = [];
 for (const how of ['yes', 'self', 'talk']) {
  opts.push({ label: fill437(S.o[how], { P }), noTry351: true, fn: () => { if (s.pending[0] !== q) return; s.pending.shift(); decide437(q, a, how); } });
 }
 return { title: S.head, text: S.text, opts };
}
function show437(v) {
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'cult437', area: 'Переезд', build: () => ({ rows: [], need: [], more: [], main: v.opts.slice(0, 2).map(o => o.label), foot: v.opts.slice(2).map(o => o.label), text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
function openWin437(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !live437()) return skip();
 const z = st437(), a = cur437();
 if (!z || !a || a.k !== q.ak || !X437.sc[q.k]) return skip();
 if (away437(t437()) || (X437.sc[q.k].job && !s.job)) return skip();
 if (q.shown437 == null) { q.shown437 = t437(); (z.seen ??= {})[a.cc + '|' + q.k] = 1; /* по стране: при возвращении сцены не заново */ z.last = t437(); z.n = fin437(z.n) + 1; }
 return show437(build437(q, a));
}
window.openWin437 = openWin437;
function waits437() { return !!s && ((s.pending || []).some(q => q?.type === 'cult437') || (s.director277?.g?.held || []).some(h => h?.q?.type === 'cult437')); }
function freq437() { try { return typeof freq277 === 'function' ? freq277('cult437') : 1; } catch (e) { return 1; } }
function away437(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}
function sceneMonth437(z, a, t) {
 const P = C437.scene;
 if (away437(t)) return; // не дома (служба, стража, лечение, поездка) или тяжело болен — сцен нет
 if (fin437(s.age) < P.age || (s.pending || []).length || waits437()) return;
 if (t - a.t > P.years * 12 || fin437(z.ar?.a, 100) >= P.below) return;
 const gap = P.gap[0] + Math.floor(h437('gap|' + fin437(z.n)) * (P.gap[1] - P.gap[0] + 1));
 if (z.last != null && t - z.last < gap) return;
 if (h437('m|' + t) >= Math.min(.9, P.p * freq437())) return;
 const sc = sceneFor437(a, z); if (!sc) return;
 s.pending.push({ type: 'cult437', k: sc.k, ak: a.k, t });
}

// ---------- Месяц ----------
function month437() {
 if (!live437()) return;
 const t = t437();
 let z = st437();
 if (!z) { z = s.cult437 = { v: 437, t0: t, mt: t }; const a = cur437(); if (a) z.ar = { k: a.k, d: cdist437(a.from, a.cc, true), a: fin437(adapt437()?.v) }; return; }
 if (z.mt === t) return;
 z.mt = t;
 const a = cur437();
 // Переезд: новая шкала (у переезда до 437 — оценка, как показывали).
 if (!a) { if (z.ar) z.ar = null; }
 else if (!z.ar || z.ar.k !== a.k) {
  const d = cdist437(a.from, a.cc, true);
  z.ar = { k: a.k, d, a: a.t >= z.t0 ? start437(a, d) : fin437(adapt437()?.v, start437(a, d)) };
 } else z.ar.a = r437(cl437(z.ar.a + grow437(a), 0, C437.adapt.max), 10);
 // Ответы на сцены прошлого месяца: адаптация и ось взглядов 383 — только здесь.
 if (z.pend) {
  if (z.ar) z.ar.a = r437(cl437(z.ar.a + fin437(z.pend.a), 0, C437.adapt.max), 10);
  const V = s.view383;
  if (V?.f != null && V.ax) for (const [k, dv] of Object.entries(z.pend.ax || {})) if (Number.isFinite(V.ax[k])) V.ax[k] = Math.round(cl437(V.ax[k] + dv, -1, 1) * 10000) / 10000;
  delete z.pend;
  try { if (typeof memo383clear === 'function') memo383clear(); } catch (e) {}
 }
 // Сезон: ±1 в крайние месяцы, поровну зимой и летом.
 const Z = seasonNow437(t), S = C437.season;
 // Один бросок на пару «зимний месяц — летний месяц»: сколько зимой убыло, столько летом прибавится.
 const jj = Z.j <= 2 ? Z.j : Z.j >= 6 && Z.j <= 8 ? Z.j - 6 : -1;
 if (Z.amp > 0 && jj >= 0 && fin437(s.age) >= 6 && h437('sea|' + Z.sy + '|' + jj) < Z.amp / S.max * S.p) s.mood = cl437(fin437(s.mood, 50) + (Z.j <= 2 ? -1 : 1), 0, 100);
 if (a && z.ar) sceneMonth437(z, a, t);
}
if (B437.autonomousMonth) autonomousMonth = function (...a) {
 const out = B437.autonomousMonth.apply(this, a);
 try { month437(); } catch (e) { window.__err437 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B437.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B437.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.cult437) delete F.cult437; } catch (e) {}
 return out;
};

// ---------- Видно: «Жизнь в стране» 391 и «Путь к гражданству» 332 ----------
if (B437.facts391) { facts391 = function (cc, o = {}, ...r) {
 const F = B437.facts391.call(this, cc, o, ...r);
 try {
  if (!F || o.start || !s || cc !== s.country) return F;
  const L = adaptLine437(); if (L) F.tiles.push({ label: L.label, value: L.value, note: L.note });
 } catch (e) { console.error(e); }
 return F;
}; window.facts391 = facts391; }
if (B437.pathRows332) pathRows332 = function (d, ...r) {
 const rows = B437.pathRows332.call(this, d, ...r);
 try { if (Array.isArray(rows) && d?.cc === s?.country) { const L = adaptLine437(); if (L) rows.push({ label: L.label, value: L.value }); } } catch (e) { console.error(e); }
 return rows;
};

// ---------- Мысли 277.1: зимой ----------
function thoughtCands437() {
 const out = [];
 if (!live437() || fin437(s.age) < C437.season.age) return out;
 const Z = seasonNow437();
 if (Z.amp >= C437.season.think && Z.c <= -.85) {
  const y = fin437(s.year), key = 'cult437:winter:' + (Z.peak === 6 && Z.m <= 6 ? y - 1 : y);
  const L = X437.think.winter;
  out.push({ src: 'cult437', key, w: .6, make: () => ({ sub: 'winter', text: L[Math.floor(h437('th|' + t437()) * L.length) % L.length] }) });
 }
 return out;
}
if (B437.candidateList2771) candidateList2771 = function (...a) {
 const out = B437.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thoughtCands437()); } catch (e) { console.error(e); }
 return out;
};
if (B437.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'cult437') return B437.still2771.call(this, cur, ...a);
 try { if (!live437()) return false; const Z = seasonNow437(); return Z.c <= -.5 && !(typeof travelActive52 === 'function' && travelActive52()); } catch (e) { return false; }
};
if (B437.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'cult437') return B437.acts2771.call(this, cur, ...a);
 let why = ''; try { why = typeof why2771 === 'function' ? why2771('travel52') : ''; } catch (e) { why = ''; }
 return [{ label: X437.think.travel, hint: why || undefined, disabled: !!why, fn: () => { if (typeof launch2771 === 'function') launch2771('travel52'); } }];
};

window.cdist437 = cdist437; window.cparts437 = cparts437; window.adapt437 = adapt437; window.season437 = season437;
