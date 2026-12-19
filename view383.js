'use strict';
// 383 «Мировоззрение» (числа и тексты — view383-data.js). Решение владелицы 20.12: у героя не было своих взглядов —
// дети из Кении и Норвегии, выросшие в разных семьях, к 30 годам думали одинаково.
//   Оси (view383Cfg.axes): work, trad, world, save, faith, trust, каждая −1…+1.
//   Люди мира — чистая personAxes383(p): норма страны их поколения (norm2772 со сдвигами 333, норма сбережений 308,
//     своя таблица world/trust) + черты и ценности 277.2 + родители (если они есть среди людей) + своя доля случая
//     (h2752 по id). Ничего не пишется.
//   Герой: до 18 — чистая form383() (страна, где рос, год рождения; родители и тот, кто растил; бедность 298, утрата и
//     опека 300, расставание родителей, переезд семьи, тип родителя 289, достаток); в 18 — снимок s.view383 и запись
//     «Взгляды сложились». Дальше — дрейф: другая страна тянет к своим нормам (× черты normDriftOf2772, копия — в
//     s.norms2772.drift), партнёр и родитель, с которыми живёте, понемногу подтягивают, удары 334 и переломы 379
//     сдвигают. Старое сохранение — снимок в первом месяце (переезд — по истории проживания), задним числом записей нет;
//     продолжение 274 — взгляды выбранного человека как начальные.
//   Последствия: напряжение с партнёром (причина 275.47 'views', ссора 275.86 «взгляды») и родителем; симпатия и «да» 316;
//   смысл 281.1 (и строка в «Почему настроение такое» 351); мысли 277.1; профиль «Взгляды» и раздел карточки человека.
// Денег нет, прогноз не тронут; случайные числа игры не тратятся (h2752; rel — под calm282); отрисовка и окна не пишут.
// Под navigator.webdriver без window.__view383On всё выключено.

const B383 = {};
for (const k of ['autonomousMonth', 'start', 'transformLife274', 'candidateList2771', 'still2771', 'acts2771', 'meaning2811',
 'moodParts351', 'spark316', 'pairOdds316', 'heroTraitsHTML2772', 'personBuild2731'])
 B383[k] = typeof window[k] === 'function' ? window[k] : null;
const C383 = view383Cfg, T383 = view383T, AX383 = view383Cfg.axes;

// ---------- Общее ----------
function on383() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__view383On; } catch (e) { return true; } }
function t383() { return s?.clock?.ticks ?? 0; }
function h383(k) { return typeof h2752 === 'function' ? h2752('383|' + k) : .5; }
function fin383(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl383(v, a = -1, b = 1) { return Math.max(a, Math.min(b, v)); }
function r383(v) { return Math.round(v * 10000) / 10000; } // 1e-4: медленный дрейф (партнёр .002 × разница) не застывает
function cap383(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
function pick383(list, k) { return Array.isArray(list) && list.length ? list[Math.floor(h383(k) * list.length) % list.length] : (list || ''); }
// [м|ж] — герой, {м|ж} — человек (g); {X} — подстановки.
function fill383(text, o = {}, g) {
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => g === 'f' ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function ccName383(cc) { try { return countries?.[cc]?.name || cc; } catch (e) { return cc; } }
// Как traitsOn2772, но и у завершённой жизни (продолжение 274 читает её): черты — пока «Характер · влияет».
function traitsOn383() { return !!s && s.traits2772?.on !== false; }
function zero383() { const o = {}; for (const a of AX383) o[a] = 0; return o; }
function z383() { return s?.view383 || null; }
// Память страницы на один тик и одно состояние (отрисовка зовёт часто; в сохранение не идёт).
const M383 = { s: null, t: null, m: new Map(), mute: false };
function memo383get(key, fn) {
 if (M383.s !== s || M383.t !== t383()) { M383.s = s; M383.t = t383(); M383.m = new Map(); }
 if (M383.m.has(key)) return M383.m.get(key);
 const v = fn(); M383.m.set(key, v); return v;
}
function memo383clear() { M383.s = null; M383.t = null; M383.m = new Map(); }

// ---------- Нормы страны ----------
function n2772_383(cc, ax, y) { try { return typeof norm2772 === 'function' ? fin383(norm2772(cc, ax, y)) : 0; } catch (e) { return 0; } }
function norm383(cc, ax, y) {
 switch (ax) {
  case 'work': return n2772_383(cc, 'work', y);
  case 'trad': return (n2772_383(cc, 'family', y) + n2772_383(cc, 'roles', y)) / 2;
  case 'faith': return n2772_383(cc, 'faith', y);
  case 'save': {
   const w = typeof wallets308Country === 'object' ? wallets308Country[cc] : null, S = C383.save;
   return w && Number.isFinite(w.save) ? cl383((w.save - S.mid) * S.k, -S.lim, S.lim) : 0;
  }
  default: return fin383(view383Country[cc]?.[ax]);
 }
}
function normAll383(cc, y) { const o = {}; for (const a of AX383) o[a] = cl383(norm383(cc, a, y)); return o; }
// Черты и ценности 277.2 → оси.
function selfPull383(p) {
 const o = zero383();
 if (traitsOn383()) for (const id of p?.character43?.ids || []) for (const [a, v] of Object.entries(view383Traits[id] || {})) o[a] += v;
 let vals = []; try { vals = typeof values2772 === 'function' ? values2772(p) : []; } catch (e) { vals = []; }
 for (const v of vals) for (const [a, x] of Object.entries(view383Values[v] || {})) o[a] += x;
 return o;
}

// ---------- Люди мира ----------
// Страна, где человек вырос (к 15 годам): запомненная героем (партнёр и родители — s.view383.pp), переезд взрослым
// (p.lastMove позже 15 лет — откуда уехал), страна рождения, нынешняя. Иначе партнёр, переехавший с героем, «думал бы по-новому».
function grownCc383(p) {
 const z = z383(), pp = z?.pp?.[p.id];
 if (pp?.cc) return pp.cc;
 const y15 = fin383(s.year, 2026) - fin383(p.age, 30) + 15, lm = p.lastMove;
 if (lm && Number.isFinite(lm.year)) { if (lm.year > y15 && lm.from) return lm.from; if (lm.year <= y15 && lm.to) return lm.to; }
 return p.birthCountry || p.country || s.country;
}
function personAxes383(p, depth = 0) {
 if (!p || !s) return null;
 if (p === s || p.id === 'player') return heroAxes383();
 const z = z383();
 if (z?.dead?.id && p.id === z.dead.id && z.dead.ax) return z.dead.ax; // прежний герой (продолжение 274) — его взгляды
 return memo383get('p|' + p.id + '|' + depth, () => {
  const cc = grownCc383(p), age = fin383(p.age, 30), y = Math.min(fin383(s.year, 2026), fin383(s.year, 2026) - age + 15);
  const base = normAll383(cc, y), self = selfPull383(p), o = {};
  for (const a of AX383) o[a] = base[a] + self[a];
  if (depth === 0) {
   const ps = (p.bio27?.parents || []).map(id => id === 'player' ? 'player' : (s.people || []).find(x => x.id === id)).filter(Boolean);
   const pa = ps.map(x => x === 'player' ? heroAxes383() : personAxes383(x, 1)).filter(Boolean);
   if (pa.length) for (const a of AX383) { const m = pa.reduce((n, x) => n + x[a], 0) / pa.length; o[a] += C383.par * (m - o[a]); }
  }
  for (const a of AX383) o[a] = Math.round(cl383(o[a] + (h383('p|' + p.id + '|' + a) - .5) * 2 * C383.noise) * 100) / 100;
  return o;
 });
}

// ---------- Герой: детство ----------
function rh383() { const h = s?.path16?.residenceHistory; return Array.isArray(h) ? h : []; }
function ageAt383(t) { return fin383(s.age) - (t383() - fin383(t)) / 12; }
// Страна, где прошло больше всего лет до 18 (по истории проживания), иначе — страна рождения.
function growCountry383() {
 const h = rh383(), by = {}, now = t383(), t18 = now - (fin383(s.age) - 18) * 12;
 for (let i = 0; i < h.length; i++) {
  const a = h[i]; if (!a?.country || !Number.isFinite(a.from)) continue;
  const end = Math.min(t18, Number.isFinite(h[i + 1]?.from) ? h[i + 1].from : now);
  if (end > a.from) by[a.country] = (by[a.country] || 0) + (end - a.from);
 }
 const best = Object.entries(by).sort((x, y) => y[1] - x[1])[0];
 return best ? best[0] : (s.birthCountry || s.country);
}
function movedChild383() {
 const bc = s.birthCountry || s.country;
 if (s.age < 18 && s.country !== bc) return true;
 return rh383().some(a => a?.country && a.country !== bc && Number.isFinite(a.from) && ageAt383(a.from) < 18);
}
function heroParents383() { return (s.people || []).filter(p => ['Мать', 'Отец'].includes(p.role)); }
// Кто растил: [человек, вес].
function raisers383() {
 const H = C383.hero, out = [], home = typeof homeParents298 === 'function' ? homeParents298() : [];
 const sep = s.family17?.separation132 || s.family17?.childhood131, other = sep?.otherParentId;
 for (const p of heroParents383()) {
  let w = 1;
  if (p.alive === false) { const a = Number.isFinite(p.died54?.tick) ? ageAt383(p.died54.tick) : 18; w = cl383(a / H.parYears, 0, 1); }
  else if (s.age < 18 && home.length && !home.includes(p)) w = H.away;
  else if (other === p.id) w = H.away;
  if (w > 0) out.push([p, w]);
 }
 const c = s.family17?.care136, cg = c?.caregiverId ? (s.people || []).find(x => x.id === c.caregiverId) : null;
 if (cg && !out.some(([p]) => p === cg)) out.push([cg, H.carer]);
 return out;
}
function lossChild383() { return heroParents383().some(p => p.alive === false && Number.isFinite(p.died54?.tick) && ageAt383(p.died54.tick) < 18 && ageAt383(p.died54.tick) >= 0); }
function mainParent383() {
 const home = typeof homeParents298 === 'function' ? homeParents298() : [];
 return home[0] || heroParents383().filter(p => p.alive !== false)[0] || null;
}
function form383() {
 return memo383get('form', () => {
  const E = C383.ev, H = C383.hero, src = {}, ax = {};
  for (const a of AX383) src[a] = [];
  const put = (a, k, v) => { if (Math.abs(v) > 1e-6) src[a].push([k, Math.round(v * 1000) / 1000]); };
  const cc = growCountry383(), by = fin383(s.year, 2026) - fin383(s.age);
  const base = normAll383(cc, by), self = selfPull383(s);
  for (const a of AX383) {
   const n = (h383('hero|' + a) - .5) * 2 * H.noise;
   ax[a] = base[a] + self[a] + n; put(a, 'country', base[a]); put(a, 'self', self[a] + n);
  }
  // Родители и тот, кто растил.
  const R = raisers383(), sw = R.reduce((n, [, w]) => n + w, 0);
  if (sw > 0) {
   const k = H.par * Math.min(1, sw);
   for (const a of AX383) {
    let m = 0; for (const [p, w] of R) m += fin383(personAxes383(p, 1)?.[a]) * w; m /= sw;
    const d = k * (m - ax[a]); ax[a] += d; put(a, R.some(([p]) => ['Мать', 'Отец'].includes(p.role)) ? 'parents' : 'carer', d);
   }
  }
  const ev = (k, o) => { for (const [a, v] of Object.entries(o || {})) { ax[a] += v; put(a, k, v); } };
  // Бедность 298.
  const tr = s.child298?.tr, y = tr ? (fin383(tr[1]) + 2 * fin383(tr[2]) + 3 * fin383(tr[3])) / 12 : 0;
  if (y > 0) { const o = {}; for (const [a, mx] of Object.entries(E.poor.max)) o[a] = Math.sign(mx) * Math.min(Math.abs(mx), E.poor.per * y); ev('poor', o); }
  if (s.background === 'high') ev('rich', E.rich); else if (s.background === 'low') ev('poor', E.low);
  if (lossChild383()) ev('loss', E.loss);
  if (s.family17?.separation132 || s.family17?.childhood131) ev('split', E.split);
  const c = s.family17?.care136;
  if (c && ['relative', 'foster', 'residential'].includes(c.kind) && c.reason !== 'runaway289') ev('care', E.care);
  if (movedChild383()) ev('move', E.move);
  const P = mainParent383();
  if (P && typeof parentType289 === 'function') {
   let ty = null; try { ty = parentType289(P); } catch (e) { ty = null; }
   const ids = s.character43?.ids || [];
   if (ty === 'strict') ev(ids.includes('trait-36') || ids.includes('trait-17') ? 'rebel' : 'strict', ids.includes('trait-36') || ids.includes('trait-17') ? E.rebel : E.strict);
   else if (ty && E[ty]) ev(ty, E[ty]);
  }
  for (const a of AX383) ax[a] = Math.round(cl383(ax[a]) * 1000) / 1000;
  return { ax, src, cc };
 });
}
function heroAxes383() {
 const z = z383();
 if (z?.f != null && z.ax) return z.ax;
 return form383().ax;
}

// ---------- Насколько мы разные ----------
function gap383(a, b) {
 if (!a || !b) return 0;
 let n = 0, w = 0;
 for (const k of AX383) { const x = C383.w[k] ?? 1; n += x * Math.abs(fin383(a[k]) - fin383(b[k])); w += x; }
 return w ? Math.round(n / w * 1000) / 1000 : 0;
}
function gapWith383(p) { return gap383(heroAxes383(), personAxes383(p)); }

// ---------- Состояние ----------
function st383() {
 const z = s.view383 ??= { v: 383, old: 1 };
 z.ds ??= {}; z.ab ??= {};
 return z;
}
if (B383.start) start = function (...a) {
 const out = B383.start.apply(this, a);
 try { if (on383() && s && !s.view383) s.view383 = { v: 383, fresh: 1 }; } catch (e) { console.error(e); }
 return out;
};
function rec383(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('view383');
 try { log(title, text, 'Жизнь', false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('view383'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
// Ось словами: главные 2–3.
function main383(A, n = 3, from = .3) {
 return AX383.map(a => [a, fin383(A?.[a])]).filter(([, v]) => Math.abs(v) >= from).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, n);
}
function shortList383(A) { return main383(A).map(([a, v]) => T383.short[a][v > 0 ? 0 : 1]).join(', '); }
// Снимок в 18 (или в первом месяце старого сохранения).
function freeze383(z) {
 const F = form383(), t = t383();
 z.a0 = { ...F.ax }; z.ax = { ...F.ax }; z.f = t; z.cc0 = F.cc; // страна, где сложились взгляды
 const top = {};
 for (const a of AX383) for (const [k, v] of F.src[a]) if (k !== 'country' && k !== 'self') top[k] = (top[k] || 0) + Math.abs(v);
 z.src = { cc: F.cc, k: Object.entries(top).filter(([, v]) => v >= .04).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k]) => k) };
 z.seen = { arc: fin383(s.fate334?.arc?.n ?? s.fate334?.n, 0), turn: (s.turn379?.hist || []).length };
 // Старое сохранение: годы в нынешней стране, если она не та, где выросли, — дрейф одним шагом.
 if (z.old && s.country !== F.cc) {
  z.ab ??= {};
  let arr = null; try { arr = typeof arrival332 === 'function' ? arrival332() : null; } catch (e) { arr = null; }
  const m = arr && arr.cc === s.country ? Math.max(0, t - arr.t) : 0;
  if (m > 0) {
   z.cc0 = F.cc;
   const T = normAll383(s.country, s.year), k = 1 - Math.pow(1 - C383.drift.mig * driftMul383(), m);
   for (const a of AX383) { const d = (T[a] - z.ax[a]) * k; z.ax[a] = r383(cl383(z.ax[a] + d)); addDs383(z, 'mig', Math.abs(d)); }
   z.mcc = s.country; z.arr = { cc: s.country, t: arr.t, ax: { ...z.a0 } }; z.ab[s.country] = 1; // задним числом «Здесь думают иначе» не пишем
  }
 }
 memo383clear();
 if (!z.old) { const L = shortList383(z.ax); rec383(T383.recFormed, L ? fill383(T383.recFormedText, { L }) : T383.recFormedMid); }
}
function addDs383(z, k, v) { z.ds[k] = r383(fin383(z.ds[k]) + v); }
function driftMul383() { try { return cl383(typeof normDriftOf2772 === 'function' && traitsOn383() ? fin383(normDriftOf2772(s), 1) : 1, .4, 2); } catch (e) { return 1; } }

// ---------- Месяц: дрейф и напряжение ----------
function month383() {
 if (!on383() || !s || s.dead || !s.clock) return;
 const z = st383(), t = t383();
 if (z.t === t) return;
 z.t = t;
 if (fin383(s.age) < 18) { delete z.old; return; } // ребёнок дорастёт до 18 уже с этой сборкой — запись будет
 if (z.f == null) { freeze383(z); return; }
 const D = C383.drift, A = z.ax, d = zero383(), add = (k, o, w) => { for (const a of AX383) { const x = fin383(o[a]) * w; d[a] += x; addDs383(z, k, Math.abs(x)); } };
 // Другая страна.
 if (s.country !== z.cc0) {
  if (z.arr?.cc !== s.country) z.arr = { cc: s.country, t, ax: { ...A } };
  const T = normAll383(s.country, s.year), k = D.mig * driftMul383(), o = {};
  for (const a of AX383) o[a] = Math.abs(T[a] - A[a]) > .01 ? (T[a] - A[a]) : 0;
  add('mig', o, k);
  if (t - z.arr.t < D.migWorldMonths) { d.world += D.migWorld; addDs383(z, 'mig', D.migWorld); }
  z.mcc = s.country;
  // 277.2: дрейф к местным нормам — то же число в s.norms2772.drift (раньше там было пусто).
  if (s.norms2772 && typeof s.norms2772 === 'object') { const dr = s.norms2772.drift ??= {}; for (const a of AX383) dr[a] = r383(fin383(dr[a]) + fin383(o[a]) * k); }
 } else if (z.arr) z.arr = null;
 remember383(z, t);
 // Партнёр, с которым живёте.
 let P = null; try { P = typeof currentPartner === 'function' ? currentPartner() : null; } catch (e) { P = null; }
 if (P && P.alive !== false && (typeof livesWith75 !== 'function' || livesWith75(P))) {
  const B = personAxes383(P), o = {}; if (B) { for (const a of AX383) o[a] = B[a] - A[a]; add('partner', o, D.partner); }
 }
 // Родитель, у которого живёте взрослым.
 const h = s.housing || {};
 if (h.mode === 'parents' && h.occupant) {
  const Q = (s.people || []).find(x => x.id === h.occupant && x.alive !== false);
  const B = Q ? personAxes383(Q) : null, o = {};
  if (B) { for (const a of AX383) o[a] = B[a] - A[a]; add('parentAdult', o, D.parent); }
 }
 // Удары 334 и переломы 379 — один раз.
 const arc = s.fate334?.arc;
 if (arc && Number.isFinite(arc.n) && arc.n > fin383(z.seen?.arc)) { (z.seen ??= {}).arc = arc.n; add('fate', C383.fate[arc.g] || C383.fate._, 1); }
 const hist = s.turn379?.hist || [];
 if (hist.length > fin383(z.seen?.turn)) {
  for (const e of hist.slice(fin383(z.seen?.turn))) add('turn', C383.turn[e?.k] || {}, 1);
  (z.seen ??= {}).turn = hist.length;
 } else if (hist.length < fin383(z.seen?.turn)) z.seen.turn = hist.length;
 for (const a of AX383) if (d[a]) A[a] = r383(cl383(A[a] + d[a]));
 memo383clear();
 tension383(t);
 abroad383(z, t);
}
// Где выросли партнёр и родители — запоминаем, пока они рядом (переедут вместе с героем — взгляды не «переезжают»).
function remember383(z, t) {
 const pp = z.pp ??= {};
 let P = null; try { P = typeof currentPartner === 'function' ? currentPartner() : null; } catch (e) { P = null; }
 const list = [...heroParents383()]; if (P) list.push(P);
 for (const p of list) if (p?.id && p.alive !== false && !pp[p.id]) { const z0 = z.pp; z.pp = null; try { pp[p.id] = { cc: grownCc383(p), t }; } finally { z.pp = z0; } }
}
// Раз в квартал: напряжение с партнёром и родителями при большом расхождении.
function jail383(p) { try { return typeof jailed303 === 'function' ? !!jailed303(p) : false; } catch (e) { return false; } }
// Сколько напряжения «взгляды» уже набежало за 12 месяцев (журнал 275.47).
function viewsYear383(p, t) { let n = 0; for (const r of Array.isArray(p?.why27547) ? p.why27547 : []) if (r && r[1] === 'views' && t - r[0] < 12 && t - r[0] >= 0) n += fin383(r[2]); return n; }
function tension383(t) {
 if (t % 3 !== 0) return;
 const C = C383.tension;
 let P = null; try { P = typeof currentPartner === 'function' ? currentPartner() : null; } catch (e) { P = null; }
 const relV = (p, n, cause, cap = C.cap) => {
  if (jail383(p) || fin383(p.inner?.strain) >= C.stop) return; // под стражей — нет; уже натянуто — «взгляды» не добивают
  if (cause && viewsYear383(p, t) + n > cap) n = Math.round(Math.max(0, cap - viewsYear383(p, t)) * 100) / 100;
  if (n <= 0) return;
  const go = () => rel(p, { strain: n });
  const run = () => cause && typeof withCause27547 === 'function' ? withCause27547(cause, go, null, []) : go();
  try { typeof calm282 === 'function' ? calm282(run) : run(); } catch (e) { console.error(e); }
 };
 if (P && P.alive !== false && fin383(P.age) >= 18) {
  const g = gapWith383(P);
  if (g >= C.partner) {
   // С годами вместе к разнице привыкают: вклад слабеет до fadeMin за fadeYears лет.
   const z = z383(), since = fin383(z?.pp?.[P.id]?.t, t), k = Math.max(C.fadeMin, 1 - (t - since) / 12 / C.fadeYears);
   const n = Math.round((g >= C.partnerHi ? C.stepHi : C.step) * k * 100) / 100;
   const s0 = fin383(P.inner?.strain); relV(P, n, 'views', C.cap * k); if (z && fin383(P.inner?.strain) > s0) z.tn = fin383(z.tn) + 1;
  }
 }
 let city = null; try { city = typeof residenceCity === 'function' ? residenceCity() : null; } catch (e) { city = null; }
 for (const Q of heroParents383()) {
  if (Q.alive === false || Q.country !== s.country || jail383(Q)) continue;
  const near = s.housing?.occupant === Q.id || !Q.city18 || Q.city18 === city;
  if (!near) continue;
  if (gapWith383(Q) >= C.parent) relV(Q, C.step, null);
 }
}
// «Здесь думают иначе · Страна» — один раз на страну.
function abroad383(z, t) {
 const A = C383.abroad, a = z.arr;
 if (!a || z.ab[a.cc] || t - a.t < A.months) return;
 const moved = AX383.map(k => [k, fin383(z.ax[k]) - fin383(a.ax?.[k])]).filter(([, v]) => Math.abs(v) >= A.shift).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
 if (!moved.length) { if (t - a.t >= A.months * 2) z.ab[a.cc] = 1; return; }
 const L = moved.slice(0, 2).map(([k, v]) => T383.drift[k][v > 0 ? 0 : 1]).join(', ');
 if (rec383(fill383(T383.recAbroad, { C: ccName383(a.cc) }), fill383(T383.recAbroadText, { L }))) z.ab[a.cc] = 1;
}
if (B383.autonomousMonth) autonomousMonth = function (...a) {
 const out = B383.autonomousMonth.apply(this, a);
 try { month383(); } catch (e) { window.__err383 = String(e && e.stack || e); console.error(e); }
 return out;
};

// ---------- Продолжение 274: взгляды выбранного человека ----------
if (B383.transformLife274) transformLife274 = function (F, O, R, ...rest) {
 let ax = null, dead = null, cc = null;
 try {
  if (on383() && O && R && typeof R === 'object') {
   const sv = s; s = O; memo383clear();
   try { ax = personAxes383(R); dead = { ...heroAxes383() }; cc = grownCc383(R); } finally { s = sv; memo383clear(); }
  }
 } catch (e) { window.__err383 = String(e && e.stack || e); console.error(e); ax = null; }
 const out = B383.transformLife274.call(this, F, O, R, ...rest);
 try {
  const did = rest[0];
  // Прежний герой в новом мире — со своими сохранёнными взглядами: у братьев и сестёр наследника (его детей) они не меняются.
  const D = did && dead ? { id: did, ax: dead } : undefined;
  if (ax && F && fin383(F.age) < 18) F.view383 = { v: 383, heir: 1, dead: D }; // несовершеннолетний наследник — взгляды ещё складываются
  else if (ax && F) F.view383 = { v: 383, a0: { ...ax }, ax: { ...ax }, f: F.clock?.ticks ?? 0, cc0: cc || F.country || R.country, src: { cc: cc || R.country, k: ['heir'], heir: R.name || '', hg: R.gender || '' }, ds: {}, ab: {}, seen: { arc: fin383(F.fate334?.arc?.n), turn: (F.turn379?.hist || []).length }, dead: D };
  else if (F && F.view383 && !on383()) delete F.view383;
 } catch (e) { console.error(e); }
 memo383clear();
 return out;
};

// ---------- 275.47 и 275.86: причина «взгляды» ----------
try {
 if (typeof order27547 !== 'undefined' && Array.isArray(order27547) && !order27547.includes('views')) order27547.splice(Math.max(0, order27547.indexOf('traits') + 1), 0, 'views');
 if (typeof partnerWhy27547 === 'object' && partnerWhy27547) partnerWhy27547.views ??= T383.why;
 if (typeof cfg27584 === 'object' && cfg27584?.back?.cause) cfg27584.back.cause.views ??= T383.back;
 if (typeof TOPICS86 !== 'undefined' && Array.isArray(TOPICS86) && !TOPICS86.includes('views')) TOPICS86.splice(Math.max(0, TOPICS86.indexOf('other')), 0, 'views');
 if (typeof T27586 === 'object' && T27586) { if (T27586.topic) T27586.topic.views ??= T383.topic; if (T27586.open) T27586.open.views ??= T383.open; }
} catch (e) { console.error(e); }

// ---------- 316: симпатия и «да» ----------
try { if (typeof romance316Texts === 'object' && romance316Texts.factor) romance316Texts.factor.view383 ??= T383.factor; } catch (e) {}
function love383(p, k, a, b) {
 const L = C383.love, g = gapWith383(p);
 return Math.round(cl383((L.mid - g) * k, a, b) * 10000) / 10000;
}
if (B383.spark316) spark316 = function (p, o = {}, ...r) {
 const out = B383.spark316.call(this, p, o, ...r);
 try {
  if (!on383() || !out || !p || !Number.isFinite(out.p) || typeof romance316Cfg !== 'object') return out;
  const L = C383.love, d = love383(p, L.spark, L.sparkMin, L.sparkMax); if (!d) return out;
  const S = romance316Cfg.spark;
  return { ...out, p: Math.round(cl383(out.p + d, S.min, S.max) * 10000) / 10000, f: [...(out.f || []), ['view383', d]] };
 } catch (e) { console.error(e); return out; }
};
if (B383.pairOdds316) pairOdds316 = function (p, ...r) {
 const out = B383.pairOdds316.call(this, p, ...r);
 try {
  if (!on383() || !out || out.ini || !p || !Number.isFinite(out.yes) || typeof romance316Cfg !== 'object') return out;
  const L = C383.love, d = love383(p, L.pair, L.pairMin, L.pairMax); if (!d) return out;
  const S = romance316Cfg.pair;
  return { ...out, yes: Math.round(cl383(out.yes + d, S.min, S.max) * 10000) / 10000, f: [...(out.f || []), ['view383', d]] };
 } catch (e) { console.error(e); return out; }
};

// ---------- 281.1: смысл и «Почему настроение такое» 351 ----------
function hours383() { return s.job ? fin383(s.workHours, fin383(s.job.hours28, 40)) : 0; }
function owner383() { try { return typeof owner283 === 'function' && !!owner283(); } catch (e) { return false; } }
function retired383() { try { return typeof retired283 === 'function' ? !!retired283() : fin383(s.age) >= 67; } catch (e) { return fin383(s.age) >= 67; } }
function kids383() { return (s.people || []).some(p => p.alive !== false && (p.bio27?.parents || []).includes('player')); }
function meaning383() {
 if (M383.mute || !on383() || !s || s.dead || fin383(s.age) < 18) return 0;
 const z = z383(); if (z?.f == null) return 0;
 const A = z.ax, M = C383.meaning; let v = 0;
 const h = hours383();
 if (A.work <= -M.from && s.job) { if (h >= M.lifeOver) v += M.overHit; else if (h <= M.lifeOk && Object.keys(s.hobbies || {}).length) v += M.lifeGood; }
 if (A.work >= M.from) {
  if (s.job && h >= 38) v += M.workGood;
  else if (!s.job && s.age >= 22 && s.age < 64 && !s.path16?.study && !retired383() && !owner383()) v += M.workIdle;
 }
 if (A.save >= M.from) { let cost = 0; try { cost = typeof c === 'function' ? c().cost / 12 : 0; } catch (e) { cost = 0; } if (cost > 0 && cash383() < cost * M.saveMonths) v += M.saveLow; }
 if (A.trad >= M.from && s.age >= M.tradAge) { let P = null; try { P = currentPartner(); } catch (e) {} if (!P && !kids383()) v += M.tradAlone; }
 return Math.round(cl383(v, M.min, M.max) * 100) / 100;
}
if (B383.meaning2811) meaning2811 = function (...a) {
 const v = B383.meaning2811.apply(this, a);
 try {
  const d = meaning383(); if (!d) return v;
  const M = typeof habits2811Cfg === 'object' ? habits2811Cfg.meaning : { min: -10, max: 6 };
  return Math.max(M.min, Math.min(M.max, v + d));
 } catch (e) { console.error(e); return v; }
};
if (B383.moodParts351) moodParts351 = function (...a) {
 const R1 = B383.moodParts351.apply(this, a);
 try {
  if (!R1 || !meaning383()) return R1;
  M383.mute = true; let R0; try { R0 = B383.moodParts351.apply(this, a); } finally { M383.mute = false; }
  if (!R0 || !Array.isArray(R0.rows)) return R1;
  const dv = fin383(R1.T) - fin383(R0.T); if (Math.abs(dv) < 1e-9) return R1;
  const rows = R0.rows.slice(), i = rows.findIndex(r => ['cush', 'inc', 'late', 'heavy', 'below', 'moneyCap', 'moneyFloor', 'rest'].includes(r.k));
  rows.splice(i < 0 ? rows.length : i, 0, { k: 'view383', label: T383.mood, v: dv });
  return { T: R1.T, rows };
 } catch (e) { console.error(e); return R1; }
};

// ---------- Мысли 277.1 ----------
function cash383() { let v = fin383(s.cash); try { if (typeof liq378 === 'function') v += fin383(liq378()); } catch (e) {} return v; }
function cost383() { try { return typeof c === 'function' ? c().cost / 12 : 0; } catch (e) { return 0; } }
function neverAbroad383() { const bc = s.birthCountry || s.country; return s.country === bc && !rh383().some(a => a?.country && a.country !== bc); }
function thCond383(k) {
 const z = z383(); if (!on383() || !s || s.dead || z?.f == null || fin383(s.age) < 18) return false;
 const A = z.ax, H = C383.th, m = cost383();
 switch (k) {
  case 'world': return A.world >= H.from && s.age >= H.worldAge[0] && s.age <= H.worldAge[1] && neverAbroad383();
  case 'saveLow': return A.save >= H.from && m > 0 && cash383() < m * H.saveLow && s.age >= 20;
  case 'saveRich': return A.save <= -H.from && m > 0 && cash383() > m * H.saveRich;
  case 'home': return s.country !== z.cc0 && A.world <= -.2 && z.arr && t383() - z.arr.t >= H.homeMonths;
  case 'over': return A.work <= -H.from && !!s.job && hours383() >= C383.meaning.lifeOver;
 }
 return false;
}
function thoughtCands383() {
 const out = [];
 if (!on383() || !s || s.dead) return out;
 for (const k of ['world', 'saveLow', 'saveRich', 'home', 'over']) {
  if (!thCond383(k)) continue;
  const list = T383.th[k] || [];
  out.push({ src: 'view383', key: 'view383:' + k, w: C383.th.w, make: () => ({ k, text: pick383(list, 'th|' + k + '|' + Math.floor(t383() / 12)) }) });
 }
 return out;
}
if (B383.candidateList2771) candidateList2771 = function (...a) {
 const out = B383.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thoughtCands383()); } catch (e) { console.error(e); }
 return out;
};
if (B383.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'view383') return B383.still2771.call(this, cur, ...a);
 try { return thCond383(cur.k); } catch (e) { return false; }
};
function thAct383(k) {
 const z = z383(), cc = z?.cc0;
 switch (k) {
  case 'world': return typeof launchAction24 === 'function' ? { label: T383.th.worldBtn, fn: () => launchAction24('mobility') } : null;
  case 'saveLow': return typeof financeMenu === 'function' ? { label: T383.th.saveLowBtn, fn: () => financeMenu() } : null;
  case 'saveRich': return typeof lifestyleMenu282 === 'function' ? { label: T383.th.saveRichBtn, fn: () => lifestyleMenu282() } : null;
  case 'home': return typeof newsMenu333 === 'function' && cc ? { label: fill383(T383.th.homeBtn, { C: ccName383(cc) }), fn: () => newsMenu333(cc) } : null;
  case 'over': return typeof hoursMenu === 'function' ? { label: T383.th.overBtn, fn: () => hoursMenu() } : null;
 }
 return null;
}
if (B383.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'view383') return B383.acts2771.call(this, cur, ...a);
 const x = thAct383(cur.k);
 if (!x) return [];
 return [{ label: x.label, fn: () => { try { if (typeof answered27536 === 'function') answered27536(cur); } catch (e) {} x.fn(); } }];
};

// Решение 382 значит переезд? 1 — в другую страну (и партнёр уезжает), move.city — в другой город своей страны, 0 — нет.
function move383(K, it) {
 try {
  const q = it?.q || {};
  let cc = '', city = '';
  if (K?.key === 'partnerMove') { cc = q.country || q.cc || s.country; city = q.city2722 || q.city || ''; if (!city && cc === s.country) return C383.pick382.move.city; }
  else if (K?.ctx === 'job') {
   const v = q.vacancy || {};
   // Удалённая работа и место «рядом с домом» — не переезд (как canStart382: переезд — только формат city/abroad).
   if (!['city', 'abroad'].includes(v.format)) return 0;
   cc = v.country || ''; city = v.city || '';
  }
  else if (K?.ctx === 'study') { const p = typeof prog16 === 'function' ? prog16(q.program || q.programId) : null; cc = p?.country || ''; city = p?.city || ''; }
  else if (K?.ctx === 'career') { cc = q.country || ''; city = q.city || ''; }
  if (!cc) return 0;
  if (cc !== s.country) return 1;
  let here = ''; try { here = typeof residenceCity === 'function' ? residenceCity() : (s.housing?.city || ''); } catch (e) { here = s.housing?.city || ''; }
  return city && here && city !== here ? C383.pick382.move.city : 0;
 } catch (e) { return 0; }
}

// ---------- 382 «Характер решает»: взгляды — ещё одно слагаемое выбора героя ----------
// factors382 (char382.js) — множители меток вариантов; добавляем свои, чужую логику не трогаем.
try {
 if (typeof factors382 === 'function') {
  const base382 = factors382;
  factors382 = function (K, it, ...r) {
   const F = base382.call(this, K, it, ...r);
   try {
    const z = z383();
    if (!on383() || !Array.isArray(F) || z?.f == null) return F;
    const P = C383.pick382, A = z.ax;
    // Платят меньше нынешнего — 382 снимает все «work» > 1; взгляды их тоже не добавляют.
    const low = F.some(f => /^x\.pay(low|drop)/.test(String(f.w || '')));
    for (const [tag, ax, k] of P.tags) {
     const v = fin383(A[ax]); if (Math.abs(v) < P.from) continue;
     const mul = Math.round((1 + k * v) * 1000) / 1000; if (Math.abs(mul - 1) <= .001 || (low && tag === 'work' && mul > 1)) continue;
     F.push({ tag, mul, w: 'w383.' + ax + (v > 0 ? '+' : '-') });
    }
    const mv = move383(K, it);
    if (mv) for (const [tag, ax, k] of P.move.tags) {
     const v = fin383(A[ax]) * mv; if (Math.abs(v) < P.from * mv) continue;
     const mul = Math.round((1 + k * v) * 1000) / 1000; if (Math.abs(mul - 1) <= .001 || (low && tag === 'work' && mul > 1)) continue;
     F.push({ tag, mul, w: 'w383.' + ax + (v > 0 ? '+' : '-') });
    }
   } catch (e) { console.error(e); }
   return F;
  };
  if (typeof char382T === 'object' && char382T?.why) for (const [k, v] of Object.entries(T383.why382)) char382T.why[k] ??= v;
 }
} catch (e) { console.error(e); }

// ---------- Профиль героя и карточка человека ----------
function esc383(t) { return typeof esc === 'function' ? esc(t) : String(t ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }
// Фразы о взглядах; у героя — «как отец», если ось ближе всего к родителю.
function phrases383(A, hero) {
 const top = main383(A);
 if (!top.length) return [hero ? T383.middleYou : T383.middle];
 const pars = hero ? heroParents383().map(p => [p, personAxes383(p)]).filter(([, x]) => x) : [];
 return top.map(([a, v]) => {
  let t = (hero ? T383.poleYou : T383.pole)[a][v > 0 ? 0 : 1];
  const like = pars.filter(([, x]) => Math.sign(x[a]) === Math.sign(v) && Math.abs(x[a]) >= .3 && Math.abs(x[a] - v) < .15).sort((x, y) => Math.abs(x[1][a] - v) - Math.abs(y[1][a] - v))[0];
  if (like && T383.likeRole[like[0].role]) t = t.replace(/\.$/, '') + fill383(T383.like, { X: T383.likeRole[like[0].role] }) + '.';
  return t;
 });
}
function srcList383(z) {
 const out = [], S = T383.src;
 const F = z?.f != null ? null : form383();
 const cc = z?.src?.cc || F?.cc || s.birthCountry;
 const keys = z?.src?.k || (() => {
  const top = {}; for (const a of AX383) for (const [k, v] of F.src[a]) if (k !== 'country' && k !== 'self') top[k] = (top[k] || 0) + Math.abs(v);
  return Object.entries(top).filter(([, v]) => v >= .04).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k]) => k);
 })();
 if (keys.includes('heir')) out.push(fill383(S.heir, { N: z.src.heir }, z.src.hg));
 else out.push(fill383(S.country, { C: ccName383(cc) }));
 for (const k of keys) {
  if (k === 'heir') continue;
  if (k === 'parents') { const L = heroParents383().map(p => T383.likeRole[p.role]).filter(Boolean); if (L.length) out.push(fill383(S.parents, { L: [...new Set(L)].join(' и ') })); continue; }
  if (k === 'carer') { const cg = s.family17?.care136?.caregiverId ? (s.people || []).find(x => x.id === s.family17.care136.caregiverId) : null; out.push(fill383(S.carer, { L: cg ? (typeof kinLabel2757 === 'function' ? kinLabel2757(cg) : cg.name).toLowerCase() : '' }).replace(/: $/, '')); continue; }
  if (S[k]) out.push(S[k]);
 }
 if (z?.f != null) {
  const ds = z.ds || {};
  if (fin383(ds.mig) >= .08 && z.mcc) out.push(fill383(S.mig, { C: ccName383(z.mcc) }));
  for (const k of ['partner', 'parentAdult', 'fate', 'turn']) if (fin383(ds[k]) >= .08) out.push(S[k]);
 }
 return out;
}
function heroBlock383() {
 if (!on383() || !s || fin383(s.age) < 12) return '';
 const z = z383(), A = heroAxes383();
 const rows = [[fin383(s.age) < 18 && z?.f == null ? T383.rowChild : T383.rowLabel, phrases383(A, true).join(' ')], [T383.srcLabel, cap383(srcList383(z).join('; ')) + '.']];
 const dl = rows.map(([a, b]) => '<div><dt>' + esc383(a) + '</dt><dd>' + esc383(b) + '</dd></div>').join('');
 const open = (() => { try { return localStorage.getItem('life383-open') === '1'; } catch (e) { return false; } })();
 return '<div class="traits2772 traits27542 view383"><details class="view383-box"' + (open ? ' open' : '') + '><summary>' + esc383(T383.title)
  + '</summary><dl class="biography traits-rows27542">' + dl + '</dl></details></div>';
}
if (B383.heroTraitsHTML2772) heroTraitsHTML2772 = function (...a) {
 const html = B383.heroTraitsHTML2772.apply(this, a);
 let add = ''; try { add = heroBlock383(); } catch (e) { (window.__errors383 ??= []).push(String(e?.stack || e)); }
 return (html || '') + add;
};
function personText383(p) {
 const A = personAxes383(p); if (!A) return '';
 const out = phrases383(A, false);
 const H = heroAxes383(), far = AX383.filter(a => Math.abs(fin383(A[a]) - fin383(H[a])) >= .8);
 if (far.length) out.push(fill383(T383.apart, { L: far.map(a => T383.axisName[a]).join(', ') }));
 else if (gap383(A, H) < .25) out.push(T383.close);
 return out.join(' ');
}
if (B383.personBuild2731) personBuild2731 = function (p, ctx, ...a) {
 const card = B383.personBuild2731.call(this, p, ctx, ...a);
 try {
  if (on383() && card && p?.alive !== false && p.id !== 'player' && fin383(p.age) >= 16 && fin383(s?.age) >= 12 && fin383(p.inner?.trust) >= 50 && Array.isArray(card.more)) {
   const text = personText383(p); if (text) card.more.push({ title: T383.person, text });
  }
 } catch (e) { (window.__errors383 ??= []).push(String(e?.stack || e)); }
 return card;
};
(function style383() {
 if (typeof document === 'undefined') return;
 document.addEventListener('toggle', e => { const d = e.target; if (d && d.classList && d.classList.contains('view383-box')) try { localStorage.setItem('life383-open', d.open ? '1' : '0'); } catch (er) {} }, true);
})();
window.personAxes383 = personAxes383; window.heroAxes383 = heroAxes383; window.gap383 = gap383; window.form383 = form383;
