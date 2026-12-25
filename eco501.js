'use strict';
// 501 «Экология и контраст стран» (просьба владелицы #68; замер 24.12: своих заголовков у стран 6–16%, Жаккар 0,43).
//   1. Ось eco профиля 331 в деле: ваша ось — heroEco501() (только чтение: норма страны, где вы выросли, в год 18-летия,
//      своё зерно, годы в нынешней стране, ответы на сцены s.eco501.sh); расхождение с нормой страны, где живёте, — gap501().
//      Сцены (окно 'eco501' через шлюз, класс «ответ»): страна «зеленее» вас — сортировка мусора, велосипед, пакет на
//      кассе, взгляд соседей; «проще» — мусор в один бак, все на машинах, пакет на каждую мелочь; страновые (залог за
//      бутылки в Германии, «бутылки за деньги» в Норвегии, мусор по расписанию в Японии, платные пакеты в Корее, велопарковка
//      в Нидерландах, запрет пакетов в Кении и Марокко, смог в Индии). «Подстроиться» сдвигает вашу ось к стране,
//      «объяснить по-своему · N%» — число на кнопке = исход (h2752). Мысли 277.1 — источник eco501, кнопка «Как здесь принято».
//   2. Впечатление поездки и переезда — одна чистая impress501(дом, место): пыль и смог (Кёппен cityGeo288 и свои таблицы),
//      чистый воздух после пыльного дома, жара и холод (январь и июль города), шум и тишина (район 288 и большие города),
//      еда (кухни 277m), отношение ко времени, цены (реальный уровень стран 294.3). Поездка — до
//      двух предложений к записи «Поездка осталась в памяти» / «Командировка завершена» (поверх 435 и 477); переезд —
//      запись «Первые недели · Город» через месяц.
//   3. Бытовые сцены страны — по четыре у каждой страны, свои заголовки (обычная запись, раз за жизнь в этой стране).
// Денег нет. Под navigator.webdriver ход жизни меняется только с window.__eco501On. Отрисовка не пишет в s,
// случайные числа игры не тратятся (h2752), верхних let/var нет.

const B501 = {};
for (const k of ['autonomousMonth', 'travelEndMonth52', 'candidateList2771', 'still2771', 'acts2771', 'transformLife274'])
 B501[k] = typeof window[k] === 'function' ? window[k] : null;
const C501 = cfg501, X501 = T501;

// ---------- Общее ----------
function on501() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__eco501On; } catch (e) { return true; } }
function live501() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on501(); }
function t501() { return s?.clock?.ticks ?? 0; }
function h501(k) { return typeof h2752 === 'function' ? h2752('501|' + k) : .5; }
function fin501(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl501(v, a, b) { return Math.max(a, Math.min(b, v)); }
function r501(v, n = 100) { return Math.round(v * n) / n; }
function pick501(L, k) { return Array.isArray(L) && L.length ? L[Math.floor(h501(k) * L.length) % L.length] : String(L ?? ''); }
function cname501(cc) { try { return countries?.[cc]?.name || cc; } catch (e) { return cc; } }
function fill501(text, o = {}) {
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function st501() { return s?.eco501 || null; }
function city501() { try { return typeof residenceCity === 'function' ? residenceCity() : s.housing?.city || null; } catch (e) { return s?.housing?.city || null; } }
function month501(t) {
 try { if (typeof cal278 === 'function' && Number.isFinite(t)) return fin501(cal278(t).month); } catch (e) {}
 return fin501(s?.clock?.month);
}
function away501(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}

// ---------- 1. Ось eco ----------
function normEco501(cc, y) {
 try { const v = typeof norm331 === 'function' ? norm331(cc, 'axis.eco', y) : null; return Number.isFinite(v) ? v : 0; } catch (e) { return 0; }
}
// Где вы выросли: снимок 383 (cc0), иначе страна, где прошло больше лет до 18, иначе страна рождения.
function grew501() {
 try { if (s.view383?.cc0) return s.view383.cc0; } catch (e) {}
 try { if (typeof growCountry383 === 'function') { const c = growCountry383(); if (c) return c; } } catch (e) {}
 return s.birthCountry || s.country;
}
function arrival501() { try { return typeof arrival332 === 'function' ? arrival332() : null; } catch (e) { return null; } }
// Ваша ось eco (−1…1), только чтение.
function heroEco501() {
 if (!s) return 0;
 const H = C501.hero, cc0 = grew501(), age = fin501(s.age), y18 = age >= 18 ? fin501(s.year, 2026) - (age - 18) : fin501(s.year, 2026);
 let e = normEco501(cc0, y18) + (h501('hero') - .5) * H.noise;
 if (s.country && s.country !== cc0) {
  const a = arrival501(), m = a && a.cc === s.country ? Math.max(0, t501() - fin501(a.t)) : 0;
  const w = Math.min(H.drift.max, m / 12 * H.drift.k);
  e = e * (1 - w) + normEco501(s.country, fin501(s.year, 2026)) * w;
 }
 e += fin501(st501()?.sh);
 return r501(cl501(e, H.min, H.max));
}
// Расхождение: норма страны, где живёте, минус ваша ось (> 0 — страна «зеленее» вас).
function gap501() { return s ? r501(normEco501(s.country, fin501(s.year, 2026)) - heroEco501()) : 0; }

// ---------- 2. Впечатления ----------
function geo501(cc, city) {
 try { if (!city || typeof cityGeo288 !== 'function') return null; const g = cityGeo288(city); if (!g) return null; if (typeof districtCities288 !== 'undefined' && districtCities288[city]?.[0] !== cc) return null; return g; } catch (e) { return null; }
}
// Средняя температура месяца m (0–11) по январю и июлю.
function temp501(cc, city, m) {
 const g = geo501(cc, city);
 if (!g || !Number.isFinite(g.jan) || !Number.isFinite(g.jul)) return null;
 return g.jan + (g.jul - g.jan) * (1 - Math.cos(Math.PI * m / 6)) / 2;
}
function big501(cc, city) {
 try { if (typeof bigCities288 === 'object' && bigCities288[city]) return true; } catch (e) {}
 try { return !!city && countries?.[cc]?.city === city; } catch (e) { return false; }
}
function dust501(cc, city, m) {
 const g = geo501(cc, city), k = String(g?.koppen || '');
 if (k.startsWith('BW')) return true;
 if (k.startsWith('BS')) { const north = g.jul >= g.jan; return north ? m >= 4 && m <= 9 : (m >= 10 || m <= 3); }
 const D = C501.dust[cc];
 return D === 'all' || (Array.isArray(D) && D.includes(m));
}
function smog501(cc, city, m) { const S = C501.smog[cc]; return Array.isArray(S) && S.includes(m) && big501(cc, city); }
// Уровень цен места к дому: реальный уровень стран 294.3 (inflation2943.rows[cc].T, Германия — 1); нет строки — корзина
// countries[cc].cost по курсу fxRate86. (Корзина с поправкой nu 294.3 для сравнения цен не годится: nu подобран под
// «семью из четырёх», а не под чашку кофе.)
function price501(from, to) {
 try {
  const R = typeof inflation2943 === 'object' ? inflation2943.rows || {} : {}, a = fin501(R[from]?.T), b = fin501(R[to]?.T);
  if (a > 0 && b > 0) return b / a;
  const x = fin501(countries?.[from]?.cost), y = fin501(countries?.[to]?.cost);
  if (!x || !y || typeof fxRate86 !== 'function') return 1;
  const fx = fin501(fxRate86(to, from), 0); if (!fx) return 1;
  return y * fx / x;
 } catch (e) { return 1; }
}
function priceWord501(r) { for (const [lim, w] of C501.imp.price.words) if (r >= lim) return w; return ''; }
function dish501(cc, key) {
 try {
  const D = typeof data277m === 'function' ? data277m() : null; if (!D) return null;
  const mine = typeof cuisinesOf277m === 'function' ? cuisinesOf277m(s) : [];
  const ks = Object.keys(D.cuisines).filter(k => String(D.cuisines[k][1]).split(' ').includes(cc) && !mine.includes(k));
  if (!ks.length) return null;
  const k = ks[0], L = D.cuisines[k][2] || [];
  if (!L.length) return null;
  const r = L[Math.floor(h501('dish|' + key) * L.length) % L.length];
  return { D: r[1], W: r[2] };
 } catch (e) { return null; }
}
function deg501(x) { x = Math.round(x); return (x < 0 ? '−' : '') + Math.abs(x); }
// Что запомнится: home {cc, city, noise, grew}, dest {cc, city, m, noise?}; o.mode 'trip' | 'move', o.key — зерно.
// Возвращает отсортированный список {k, score, X, R, D, W}.
function impress501(home, dest, o = {}) {
 const I = C501.imp, S = I.score, out = [], key = String(o.key || '');
 if (!home || !dest || !dest.cc) return out;
 const m = fin501(dest.m), foreign = home.cc !== dest.cc;
 // Воздух.
 const dD = dust501(dest.cc, dest.city, m), dH = dust501(home.cc, home.city, m), sD = smog501(dest.cc, dest.city, m), sH = smog501(home.cc, home.city, m);
 if (dD && !dH) out.push({ k: 'dust', score: S.dust });
 else if (sD && !sH && !dH) out.push({ k: 'smog', score: S.smog });
 else if ((dH || sH) && !dD && !sD) out.push({ k: 'clean', score: S.clean });
 // Жара и холод.
 const tD = temp501(dest.cc, dest.city, m), tH = temp501(home.cc, home.city, m);
 if (tD != null && tH != null) {
  if (tD >= I.heat.dest && tD - tH >= I.heat.diff) out.push({ k: 'heat', score: S.heat + (tD - tH - I.heat.diff) / 40, X: deg501(tD + I.heat.day) });
  else if (tD <= I.cold.dest && tH - tD >= I.cold.diff) out.push({ k: 'cold', score: S.cold + (tH - tD - I.cold.diff) / 40, X: deg501(tD + I.cold.day) });
 }
 // Шум.
 const nH = fin501(home.noise, 50), same = home.cc === dest.cc && home.city === dest.city;
 if (same) { /* тот же город — шум не в новинку */ }
 else if (o.mode === 'move') {
  const nD = fin501(dest.noise, 50);
  if (nD >= I.noise.noisy && nH < I.noise.quiet) out.push({ k: 'noise', score: S.noise });
  else if (nH >= I.noise.noisy && nD < I.noise.quiet) out.push({ k: 'quiet', score: S.quiet });
 } else {
  const bD = big501(dest.cc, dest.city);
  if (bD && nH < I.noise.quiet) out.push({ k: 'noise', score: S.noise });
  else if (!bD && !geo501(dest.cc, dest.city) && nH >= I.noise.noisy) out.push({ k: 'quiet', score: S.quiet }); // тишина — у мест, которые не город игры (озеро, горы, деревня)
 }
 if (foreign) {
  // Еда.
  const d = dish501(dest.cc, key); if (d) out.push({ k: 'food', score: S.food, D: d.D, W: d.W });
  // Время.
  const T = C501.time, a = T[home.grew || home.cc], b = T[dest.cc];
  if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(b - a) >= I.time.diff) out.push({ k: b < a ? 'timeLoose' : 'timeStrict', score: S.time + (Math.abs(b - a) - I.time.diff) / 4 });
  // Цены.
  const r = price501(home.cc, dest.cc);
  if (r >= I.price.hi) out.push({ k: 'priceHi', score: S.price + Math.min(.15, (r - I.price.hi) / 8), R: priceWord501(r) });
  else if (r <= I.price.lo) out.push({ k: 'priceLo', score: S.price + Math.min(.15, (1 / r - 1 / I.price.lo) / 8), R: priceWord501(1 / r) });
 }
 // Небольшой разброс по зерну — у каждой поездки свои главные впечатления при равных весах.
 for (const x of out) x.score = r501(x.score + h501('sc|' + key + '|' + x.k) * .12, 1000);
 out.sort((x, y) => y.score - x.score);
 return out;
}
function text501(list, mode, key) {
 const L = list.slice(0, C501.imp.max), T = mode === 'move' ? X501.move : X501.trip;
 return L.map(x => fill501(mode === 'move' ? T[x.k] : pick501(T[x.k], 'tx|' + key + '|' + x.k), x)).filter(Boolean).join(' ');
}
function homeNoise501() { try { const a = typeof homeArea288 === 'function' ? homeArea288() : null; return a && Number.isFinite(a.noise) ? a.noise : null; } catch (e) { return null; } }
function tripImpression501(t, month) {
 if (!t || !t.country || t.stayHome86) return { list: [], text: '' };
 const home = { cc: t.home || s.country, city: city501(), noise: homeNoise501(), grew: grew501() };
 const dest = { cc: t.country, city: t.city, m: month };
 const list = impress501(home, dest, { mode: 'trip', key: 'trip|' + t.id });
 return { list, text: text501(list, 'trip', 'trip|' + t.id) };
}

// ---------- Поездка: дописать к записи ----------
const TRIP_RE501 = /^(Поездка осталась в памяти|Командировка завершена)$/;
if (B501.travelEndMonth52) travelEndMonth52 = function (...a) {
 if (!live501()) return B501.travelEndMonth52.apply(this, a);
 const x = s.travel52, T = t501();
 const t = x && fin501(x.lastEnd, -1) < T ? (x.trips || []).find(q => q.status === 'away' && q.departed === T) : null;
 const n0 = s.log?.[0], month = fin501(s.clock?.month);
 const out = B501.travelEndMonth52.apply(this, a);
 try {
  if (t && t.status === 'completed' && !t.stayHome86 && !t.imp501) {
   const I = tripImpression501(t, month);
   t.imp501 = I.list.slice(0, C501.imp.max).map(z => z.k);
   if (I.text) {
    let e = (s.log || []).find(y => y && y.trip477 === t.id) || null;
    if (!e) for (const y of s.log || []) { if (y === n0) break; if (y && TRIP_RE501.test(String(y.title || ''))) { e = y; break; } }
    if (e && typeof e.text === 'string') { e.text = e.text.replace(/\s*$/, '') + ' ' + I.text; e.imp501 = t.id; }
   }
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Записи ----------
function rec501(title, text, src) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push(src);
 try { log(title, text, X501.tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(src); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}

// ---------- Переезд ----------
function loc501() { return { cc: s.country, city: city501(), noise: homeNoise501() }; }
function moveMonth501(z, t) {
 const L = loc501(), P = z.loc;
 if (P && (P.cc !== L.cc || P.city !== L.city)) z.mv = { f: P, at: t + C501.move.wait, t, m: month501(t) };
 z.loc = L;
 const M = z.mv;
 if (!M || t < M.at) return false;
 if (fin501(s.age) < C501.move.age) { delete z.mv; return false; }
 if (away501(t)) { if (t - M.t > C501.move.waitMax) delete z.mv; return false; }
 delete z.mv;
 if (M.f.cc === L.cc && M.f.city === L.city) return false;
 const home = { cc: M.f.cc, city: M.f.city, noise: M.f.noise, grew: grew501() }, dest = { cc: L.cc, city: L.city, m: M.m, noise: L.noise };
 const list = impress501(home, dest, { mode: 'move', key: 'move|' + M.t });
 const foreign = home.cc !== dest.cc;
 if (!list.length && !foreign) return false;
 const lead = pick501(X501.move.lead, 'lead|' + M.t), body = list.length ? text501(list, 'move', 'move|' + M.t) : X501.move.none;
 z.mvs = list.slice(0, C501.imp.max).map(x => x.k);
 return rec501(X501.move.head + ' · ' + (L.city || cname501(L.cc)), lead + ' ' + body, 'eco501o');
}

// ---------- 3. Бытовые сцены страны ----------
function lifeList501(cc) { return Array.isArray(X501.life[cc]) ? X501.life[cc] : []; }
function lifeMonth501(z, t) {
 const P = C501.life, cc = s.country, L = lifeList501(cc);
 if (!L.length || fin501(s.age) < P.age || away501(t)) return false;
 const a = arrival501(); if (a && a.cc === cc && t - fin501(a.t) < P.first) return false;
 const gap = P.gap[0] + Math.floor(h501('lgap|' + fin501(z.nl)) * (P.gap[1] - P.gap[0] + 1));
 if (z.lt != null && t - z.lt < gap) return false;
 if (h501('lm|' + t) >= Math.min(.9, P.p * freq501())) return false;
 const seen = z.ls ??= {};
 const idx = L.map((_, i) => i).filter(i => !seen[cc + '|' + i]).sort((x, y) => h501('lo|' + cc + '|' + x) - h501('lo|' + cc + '|' + y));
 if (!idx.length) return false;
 const i = idx[0], [title, text] = L[i];
 z.lt = t;
 const ok = rec501(title, text, 'eco501o');
 if (ok) { seen[cc + '|' + i] = t; z.nl = fin501(z.nl) + 1; }
 return ok;
}

// ---------- 1. Сцены экологии ----------
function freq501() { try { return typeof freq277 === 'function' ? freq277('eco501') : 1; } catch (e) { return 1; } }
function waits501() {
 if (!s) return false;
 const re = /^(eco501|cult437)$/;
 return (s.pending || []).some(q => re.test(String(q?.type))) || (s.director277?.g?.held || []).some(h => re.test(String(h?.q?.type)));
}
function sceneFor501(z) {
 const cc = s.country, seen = z.seen || {}, d = gap501(), cc0 = grew501(), E = C501.eco;
 for (const [k, S] of Object.entries(X501.sc)) if (S.cc && S.cc === cc && cc0 !== cc && !seen[cc + '|' + k]) return { k, d, str: Math.max(Math.abs(d), E.min) };
 if (Math.abs(d) < E.min) return null;
 const dir = d > 0 ? 1 : -1;
 const L = Object.entries(X501.sc).filter(([k, S]) => !S.cc && S.dir === dir && !seen[cc + '|' + k]).map(([k]) => k);
 if (!L.length) return null;
 L.sort((x, y) => h501('so|' + cc + '|' + x) - h501('so|' + cc + '|' + y));
 return { k: L[0], d, str: Math.abs(d) };
}
function years501() { const a = arrival501(); return a && a.cc === s.country ? Math.max(0, (t501() - fin501(a.t)) / 12) : fin501(s.age) / 2; }
function odds501() {
 const O = C501.eco.odds;
 return r501(cl501(O.base + Math.min(O.maxYears, years501()) * O.years, O.min, O.max));
}
function roll501(q) { return h501('roll|' + q.k + '|' + q.cc + '|' + q.t); }
function sceneMonth501(z, t) {
 const E = C501.eco;
 if (fin501(s.age) < E.age || away501(t) || (s.pending || []).length || waits501()) return false;
 const gap = E.gap[0] + Math.floor(h501('gap|' + fin501(z.n)) * (E.gap[1] - E.gap[0] + 1));
 if (z.last != null && t - z.last < gap) return false;
 const sc = sceneFor501(z); if (!sc) return false;
 if (h501('m|' + t) >= Math.min(.9, E.p * Math.min(1.5, sc.str / E.full) * freq501())) return false;
 s.pending.push({ type: 'eco501', k: sc.k, cc: s.country, t });
 return true;
}
function decide501(q, how) {
 const S = X501.sc[q.k], z = st501(); if (!S || !z) return;
 const E = C501.eco;
 let key = how;
 if (how === 'talk') key = roll501(q) < odds501() ? 'ok' : 'no';
 const dm = fin501(E.mood[key]);
 if (dm) s.mood = cl501(fin501(s.mood, 50) + dm, 0, 100);
 // «Подстроиться» — ваша ось к норме страны (знак — по нынешнему расхождению).
 if (how === 'yes') { const dir = Math.sign(gap501()) || S.dir; z.sh = r501(fin501(z.sh) + E.shift * dir, 1000); }
 (z.picks ??= []).push({ k: q.k, how: key, t: t501() });
 if (z.picks.length > 20) z.picks.splice(0, z.picks.length - 20);
 rec501(S.head + ' · ' + cname501(q.cc), S.rec[key], 'eco501a');
}
function build501(q) {
 const S = X501.sc[q.k], P = Math.round(odds501() * 100), opts = [];
 for (const how of ['yes', 'self', 'talk']) {
  opts.push({ label: fill501(S.o[how], { P }), noTry351: true, fn: () => { if (s.pending[0] !== q) return; s.pending.shift(); decide501(q, how); } });
 }
 return { title: S.head, text: S.text, opts };
}
function show501(v) {
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'eco501', area: 'Город', build: () => ({ rows: [], need: [], more: [], main: v.opts.slice(0, 2).map(o => o.label), foot: v.opts.slice(2).map(o => o.label), text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
function openWin501(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !live501()) return skip();
 const z = st501();
 if (!z || !X501.sc[q.k] || q.cc !== s.country || away501(t501())) return skip();
 if (q.shown501 == null) { q.shown501 = t501(); (z.seen ??= {})[q.cc + '|' + q.k] = 1; z.last = t501(); z.n = fin501(z.n) + 1; }
 return show501(build501(q));
}
window.openWin501 = openWin501;

// ---------- Месяц ----------
function monthEco501() {
 if (!live501()) return;
 const t = t501();
 let z = st501();
 if (!z) { s.eco501 = { v: 501, t0: t, mt: t, loc: loc501() }; return; }
 if (z.mt === t) return;
 z.mt = t;
 if (moveMonth501(z, t)) return;
 if (lifeMonth501(z, t)) return;
 sceneMonth501(z, t);
}
if (B501.autonomousMonth) autonomousMonth = function (...a) {
 const out = B501.autonomousMonth.apply(this, a);
 try { monthEco501(); } catch (e) { window.__err501 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B501.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B501.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.eco501) delete F.eco501; } catch (e) {}
 return out;
};

// ---------- Мысли 277.1 ----------
function thoughtCands501() {
 const out = [];
 if (!live501() || fin501(s.age) < C501.eco.age || !st501()) return out;
 const d = gap501();
 if (Math.abs(d) < C501.think.min) return out;
 const dir = d > 0 ? 'hi' : 'lo', L = X501.think[dir];
 out.push({ src: 'eco501', key: 'eco501:' + s.country + ':' + dir, w: .5, make: () => ({ sub: dir, cc: s.country, text: pick501(L, 'th|' + t501()) }) });
 return out;
}
if (B501.candidateList2771) candidateList2771 = function (...a) {
 const out = B501.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thoughtCands501()); } catch (e) { console.error(e); }
 return out;
};
if (B501.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'eco501') return B501.still2771.call(this, cur, ...a);
 try { if (!live501()) return false; const d = gap501(); return (!cur.cc || cur.cc === s.country) && Math.abs(d) >= C501.think.min && (d > 0 ? 'hi' : 'lo') === cur.sub; } catch (e) { return false; }
};
if (B501.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'eco501') return B501.acts2771.call(this, cur, ...a);
 return typeof countryMenu331 === 'function' ? [{ label: X501.think.btn, fn: () => countryMenu331(s.country) }] : [];
};

window.monthEco501 = monthEco501; window.heroEco501 = heroEco501; window.gap501 = gap501; window.impress501 = impress501; window.tripImpression501 = tripImpression501;
