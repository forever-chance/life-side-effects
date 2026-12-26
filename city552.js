'use strict';
// 552 «Город II» — продолжение 507 на той же машинерии: состояние города — одна чистая state552(страна, город, ym),
//   эпизоды по зерну мира (u294 по s.inf294.seed, своё пространство ключей '552|…': 507, 508 и новости 333 не сдвигаются).
//   Виды: снегопад и гололёд (города, где самый холодный месяц — ниже нуля, зимой), жара (жаркие города летом), забастовка
//   транспорта, отключения света и воды (страны по таблице outage552Country; ЮАР — 437), сезонный грипп (каждую зиму, сила
//   по зерну), городская ярмарка. Погода — нормы января и июля города (cityGeo288), как строка города 453.
//   Последствия — через прежние функции: schedule23 (дорога в неделе 276 дольше в снегопад и гололёд, а в забастовку —
//   у тех, кто ездит общественным транспортом; деньги на транспорт не меняются), incidentRate288 и incidentPool56
//   (на улице скользко: происшествие чуть вероятнее — тот же бросок incidents56, подвернуть ногу — чаще среди них),
//   parentHealth143 (жара — тепловой удар пожилым людям круга: о самых близких close350 — новость, остальным тихо, как 508),
//   enterpriseLocationMonth168 (отключения — спрос кафе и магазинов ниже модификатором 254 на месяц), s.illness (грипп —
//   шанс заболеть по h2752, бросок everyday не трогается; дальше прежние 284). Усталость и настроение жары и отключений —
//   в ходе месяца. Окна (city552-win.js): «Забастовка транспорта» — попросить работать из дома (число = исход), «Городская
//   ярмарка» — сходить с другом или одному (деньги кнопкой). Видно: строка города 453, раздел «Город сейчас» 391.
// Под navigator.webdriver всё — только с window.__city552On. Отрисовка не пишет в s, Math.random не тратится,
// верхних let/var нет.

const B552 = {};
for (const k of ['autonomousMonth', 'schedule23', 'incidentRate288', 'incidentPool56', 'parentHealthNews143', 'diagNeed27578', 'snap461',
 'enterpriseLocationMonth168', 'cityLine453', 'facts391', 'transformLife274'])
 B552[k] = typeof window[k] === 'function' ? window[k] : null;
const C552 = cfg552, X552 = T552;
const Z552 = { ep: { k: null, m: {} }, st: null };
try { if (typeof cfg478 === 'object' && Array.isArray(cfg478.key) && !cfg478.key.includes('city552')) cfg478.key.push('city552'); } catch (e) {}
try { if (typeof src351 !== 'undefined' && Array.isArray(src351) && !src351.some(x => x && x[0] === 'city552')) src351.unshift(['city552', X552.src351]); } catch (e) {}

function on552() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__city552On; } catch (e) { return true; } }
function live552() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on552(); }
function fin552(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function seed552() { return s?.inf294?.seed != null ? String(s.inf294.seed) : '294'; }
function u552(...k) { return typeof u294 === 'function' ? u294(seed552() + '|552|' + k.join('|')) : .5; }
function h552(k) { return typeof h2752 === 'function' ? h2752('552|' + k) : .5; }
function span552(r, u) { return Math.round(r[0] + (r[1] - r[0]) * u); }
function nowYM552() { return s?.clock ? fin552(s.year) * 12 + fin552(s.clock.month) : 2026 * 12; }
function tickOf552(ym) { return fin552(s?.clock?.ticks) + (ym - nowYM552()); }
function when552(ym) { try { return typeof month273 === 'function' && typeof monthOf273 !== 'undefined' ? month273(tickOf552(ym), monthOf273) : String(Math.floor(ym / 12)); } catch (e) { return String(Math.floor(ym / 12)); } }
function fill552(t, o = {}, g) {
 let r = String(t ?? '').replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
 return r.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (m, a, b) => g === 'f' ? b : a);
}
function city552() { try { return typeof residenceCity === 'function' ? residenceCity() : s?.housing?.city || ''; } catch (e) { return s?.housing?.city || ''; } }
function clamp552(v) { return Math.max(0, Math.min(100, v)); }

// ---------- Погода города ----------
function geo552(cc, city) {
 try {
  if (!city || typeof cityGeo288 !== 'function') return null;
  const g = cityGeo288(city);
  if (!g || !Number.isFinite(g.jan) || !Number.isFinite(g.jul)) return null;
  if (typeof districtCities288 !== 'undefined' && districtCities288[city]?.[0] !== cc) return null;
  return g;
 } catch (e) { return null; }
}
// Самый холодный месяц (0 — январь, 6 — июль) и его температура; без нормы города — по полушарию страны.
function climate552(cc, city) {
 const g = geo552(cc, city);
 let south = false;
 try { south = typeof inGroup === 'function' && inGroup(cc, 'south'); } catch (e) {}
 if (!g) return { geo: false, cold: south ? 6 : 0, hot: south ? 0 : 6, tc: null, th: null };
 const north = g.jan <= g.jul;
 return { geo: true, cold: north ? 0 : 6, hot: north ? 6 : 0, tc: Math.min(g.jan, g.jul), th: Math.max(g.jan, g.jul) };
}
function near552(m) { return (m + 12) % 12; }

// ---------- Эпизоды по зерну ----------
function eps552(kind, cc, city) {
 const key = kind + '|' + cc + '|' + city;
 if (Z552.ep.k !== seed552()) Z552.ep = { k: seed552(), m: {} };
 if (Z552.ep.m[key]) return Z552.ep.m[key];
 const out = [], cl = climate552(cc, city);
 for (let Y = C552.from; Y <= C552.to; Y++) {
  if (kind === 'snow') {
   if (!cl.geo || cl.tc > C552.snow.ice) break;
   const ice = cl.tc > C552.snow.cold, p = ice ? C552.snow.pIce : C552.snow.p;
   if (u552('snow', cc, city, Y) >= p) continue;
   const m = near552(cl.cold - 1 + Math.floor(u552('snow', cc, city, Y, 'm') * 3) % 3);
   const a = Y * 12 + m; out.push({ a, b: a + 1, ice });
  } else if (kind === 'heat') {
   if (!cl.geo || cl.th < C552.heat.hot) break;
   const p = cl.th >= C552.heat.hotter ? C552.heat.pHot : C552.heat.p;
   if (u552('heat', cc, city, Y) >= p) continue;
   const m = near552(cl.hot - 1 + Math.floor(u552('heat', cc, city, Y, 'm') * 3) % 3);
   const a = Y * 12 + m; out.push({ a, b: a + 1 });
  } else if (kind === 'strike') {
   if (u552('strike', cc, city, Y) >= C552.strike.p) continue;
   const a = Y * 12 + Math.floor(u552('strike', cc, city, Y, 'm') * 12) % 12;
   out.push({ a, b: a + span552(C552.strike.len, u552('strike', cc, city, Y, 'l')) });
  } else if (kind === 'outage') {
   const P = outage552Country[cc]; if (!P) break;
   if (u552('outage', cc, city, Y) >= P[0]) continue;
   const a = Y * 12 + Math.floor(u552('outage', cc, city, Y, 'm') * 12) % 12;
   out.push({ a, b: a + span552(C552.outage.len, u552('outage', cc, city, Y, 'l')) });
  } else if (kind === 'flu') {
   // Каждую зиму: месяц до самого холодного и он сам (северная зима — декабрь и январь), сила — по зерну года.
   const a = Y * 12 + cl.cold - 1, R = C552.flu.k;
   out.push({ a, b: a + C552.flu.len, k: R[0] + (R[1] - R[0]) * u552('flu', cc, Y) });
  } else if (kind === 'fest') {
   if (u552('fest', cc, city, Y) >= C552.fest.p) continue;
   const [m0, m1] = C552.fest.months, sh = cl.cold === 6 ? 6 : 0;
   const a = Y * 12 + near552(m0 + sh + Math.floor(u552('fest', cc, city, Y, 'm') * (m1 - m0 + 1)) % (m1 - m0 + 1));
   out.push({ a, b: a + 1 });
  }
 }
 return Z552.ep.m[key] = out;
}
// Состояние города в месяце ym (только чтение).
function state552(cc, city, ym = nowYM552()) {
 const mk = seed552() + '|' + cc + '|' + city + '|' + ym;
 if (Z552.st && Z552.st.k === mk) return Z552.st.v;
 const r = { cc, city, ym, snow: null, heat: null, strike: null, outage: null, flu: null, fest: null };
 if (!cc || !city) return r;
 const act = e => ym >= e.a && ym < e.b;
 for (const k of ['snow', 'heat', 'strike', 'outage', 'flu', 'fest']) r[k] = eps552(k, cc, city).find(act) || null;
 Z552.st = { k: mk, v: r };
 return r;
}
function here552(ym) { return state552(s?.country, city552(), ym); }
window.state552 = state552;
window.eps552 = eps552;

// ---------- Дорога ----------
function inCity552() {
 if (!s?.job || s.job.format === 'remote') return false;
 const w = s.job.workplace || {};
 return (w.country || s.country) === s.country && (!w.city || w.city === city552());
}
// Ездит ли общественным транспортом: без своего транспорта и пеших и прокатных поездок (только чтение: transportState56
// не заводится — без s.transport56 считаем, что ездите автобусом и метро).
function public552() {
 try {
  const z = s.transport56; if (!z) return true;
  const v = typeof selectedVehicle56 === 'function' ? selectedVehicle56() : null;
  if (v) return false;
  return !['walk', 'share'].includes(z.selected);
 } catch (e) { return true; }
}
function remoteable552(j = s?.job) {
 if (!j || !j.professionId || j.format === 'remote') return false;
 try { if (typeof fmtAllowed336 === 'function' && fmtAllowed336(j.professionId, 'remote')) return true; } catch (e) {}
 try { return typeof mul336 === 'function' && mul336(j.professionId) > 0; } catch (e) { return false; }
}
function strikeKey552(st) { return st?.strike ? st.city + '|' + st.strike.a : ''; }
if (B552.schedule23) schedule23 = function (...a) {
 const q = B552.schedule23.apply(this, a);
 try {
  if (!live552() || !q || !(q.road > 0) || !inCity552()) return q;
  const st = here552();
  let o = q;
  if (st.strike && public552()) {
   if (s.city552?.home?.[strikeKey552(st)]) return { ...o, total: (o.total || 0) - o.road, road: 0, strike552: 'home' };
   const add = Math.max(C552.strike.min, q.road * C552.strike.k);
   o = { ...o, road: o.road + add, total: (o.total || 0) + add, strike552: add };
  }
  if (st.snow) {
   const add = Math.max(C552.snow.min, q.road * C552.snow.k);
   o = { ...o, road: o.road + add, total: (o.total || 0) + add, snow552: add };
  }
  return o;
 } catch (e) { return q; }
};
// На улице скользко: происшествие чуть вероятнее (тот же бросок incidents56), подвернуть ногу — чаще среди них.
function slippery552() { try { return live552() && !!here552().snow && !(typeof heroAway416 === 'function' && heroAway416(fin552(s.clock.ticks))); } catch (e) { return false; } }
if (B552.incidentRate288) incidentRate288 = function (...a) {
 const r = B552.incidentRate288.apply(this, a);
 try { if (slippery552()) return r * (1 + C552.snow.inc); } catch (e) {}
 return r;
};
if (B552.incidentPool56) incidentPool56 = function (...a) {
 const pool = B552.incidentPool56.apply(this, a);
 try {
  if (Array.isArray(pool) && pool.includes('ankle') && slippery552()) {
   const out = pool.slice(); for (let i = 1; i < C552.snow.ankle; i++) out.push('ankle'); return out;
  }
 } catch (e) {}
 return pool;
};

// ---------- Жара: пожилым людям круга ----------
function quiet552(p) { const H = p?.parentHealth143; return !!(p?.city552q && H && H.city552 && H.status === 'active'); }
if (B552.parentHealthNews143) parentHealthNews143 = function (p, title, text, ...a) {
 try {
  if (p?.city552q && String(text ?? '').startsWith(C552.heat.name)) {
   if (!quiet552(p)) delete p.city552q;
   return;
  }
 } catch (e) {}
 return B552.parentHealthNews143.call(this, p, title, text, ...a);
};
if (B552.diagNeed27578) diagNeed27578 = function (p, ...a) {
 try { if (quiet552(p)) return 0; } catch (e) {}
 return B552.diagNeed27578.call(this, p, ...a);
};
if (B552.snap461) snap461 = function (p, ...a) {
 const o = B552.snap461.call(this, p, ...a);
 try { if (o && o.il && quiet552(p)) return { ...o, il: 0 }; } catch (e) {}
 return o;
};
function circle552() {
 const city = city552();
 return (s.people || []).filter(p => {
  if (!p || !p.alive || p.id === 'player') return false;
  if ((p.country || s.country) !== s.country) return false;
  // 552 (проверка): жара — в вашем городе; кто живёт в другом городе, её не застал.
  if (p.city18 && p.city18 !== city) return false;
  try { if (typeof close350 === 'function' && close350(p)) return true; } catch (e) {}
  try { if (typeof kinTree27590 === 'function' && kinTree27590(p)) return true; } catch (e) {}
  return fin552(p.inner?.bond ?? p.bond) >= 50;
 });
}
function close552(p) { try { return typeof close350 === 'function' && !!close350(p); } catch (e) { return false; } }
function heatIll552(st, t) {
 const H = C552.heat; let n = 0;
 for (const p of circle552()) {
  if (n >= H.illMax) break;
  if (fin552(p.age) < H.old || p.parentHealth143?.kind || p.city552h === st.heat.a) continue;
  if (h552('heat|' + p.id + '|' + t) >= H.ill) continue;
  p.city552h = st.heat.a;
  p.parentHealth143 = { kind: 'injury', name: H.name, status: 'active', due: t + span552(H.illLen, h552('heatLen|' + p.id + '|' + t)), city552: 1 };
  if (close552(p)) { try { if (typeof parentHealthNews143 === 'function') parentHealthNews143(p, 'Поставили диагноз', H.name + '.'); } catch (e) { console.error(e); } }
  else p.city552q = 1;
  n++;
 }
}

// ---------- Отключения: спрос своего дела ----------
if (B552.enterpriseLocationMonth168) enterpriseLocationMonth168 = function (b, ...a) {
 let mod = null;
 try {
  if (b && live552() && b.status === 'active' && b.last < s.clock.ticks && typeof businessState254 === 'function') {
   const kind = typeof bzKind272 === 'function' ? bzKind272(b) : '';
   const cc = b.country || s.country, city = b.city || city552();
   if (C552.outage.kinds.includes(kind) && state552(cc, city).outage) { mod = { case: 'city552', until: s.clock.ticks, demand: C552.outage.biz }; businessState254(b).modifiers.push(mod); }
  }
 } catch (e) { mod = null; }
 try { return B552.enterpriseLocationMonth168.call(this, b, ...a); }
 finally { if (mod && b.cases254?.modifiers) b.cases254.modifiers = b.cases254.modifiers.filter(m => m !== mod); }
};

// ---------- Что видно ----------
function parts552(st) {
 const L = X552.line, out = [];
 if (st.snow) out.push(st.snow.ice ? L.ice : L.snow);
 if (st.heat) out.push(L.heat);
 if (st.strike) out.push(L.strike);
 if (st.outage) out.push(L.outage);
 if (st.flu && st.flu.k >= C552.flu.strong) out.push(L.fluStrong);
 if (st.fest) out.push(L.fest);
 return out;
}
function narrow552() { try { return typeof matchMedia === 'function' && matchMedia('(max-width:1000px)').matches; } catch (e) { return false; } }
if (B552.cityLine453) cityLine453 = function (...a) {
 const line = B552.cityLine453.apply(this, a);
 try {
  if (!line || !live552()) return line;
  const p = parts552(here552()).slice(0, 2);
  if (!p.length) return line;
  const i = narrow552() ? line.indexOf(' · ') : -1;
  return i < 0 ? line + ' · ' + p.join(' · ') : line.slice(0, i) + ' · ' + p.join(' · ') + line.slice(i);
 } catch (e) { return line; }
};
function rows552(st) {
 const R = X552.rows, out = [];
 if (st.snow) out.push(fill552(st.snow.ice ? R.ice : R.snow, { D: when552(st.snow.b - 1) }));
 if (st.heat) out.push(fill552(R.heat, { D: when552(st.heat.b - 1) }));
 if (st.strike) out.push(fill552(R.strike, { D: when552(st.strike.b - 1) }));
 if (st.outage) out.push(fill552(R.outage, { D: when552(st.outage.b - 1) }));
 if (st.flu) out.push(fill552(st.flu.k >= C552.flu.strong ? R.fluStrong : R.flu, { D: when552(st.flu.b - 1) }));
 if (st.fest) out.push(R.fest);
 return out;
}
if (B552.facts391) facts391 = function (cc, o = {}, ...a) {
 const F = B552.facts391.call(this, cc, o, ...a);
 try {
  if (!F || o.start || !live552() || cc !== s.country || !Array.isArray(F.secs)) return F;
  const r = rows552(here552());
  if (r.length) {
   const sec = F.secs.find(x => x.key === 'city507');
   if (sec) {
    const none = typeof T507 !== 'undefined' ? T507.rows.none : null;
    const lines = String(sec.text).split('\n').filter(x => x !== none);
    sec.text = lines.concat(r).join('\n');
   } else F.secs.push({ key: 'city552', title: X552.sec, text: city552() + ':\n' + r.join('\n') });
  }
  F.nums = { ...(F.nums || {}), city552: r.length };
 } catch (e) { console.error(e); }
 return F;
};

// ---------- Записи ----------
function rec552(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('city552');
 try { log(title, text, 'Город'); } finally { if (on) { const i = ctx277.lastIndexOf('city552'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function kidsHome552() {
 try {
  const city = city552();
  return (s.people || []).filter(p => p.alive && p.age >= 6 && p.age <= 17 && (p.role === 'Ребенок' || (p.bio27?.parents || []).includes('player'))
   && (p.city18 || city) === city && (p.country || s.country) === s.country && !(typeof with27581 === 'function' && with27581(p)));
 } catch (e) { return []; }
}
function schoolKid552() { return (s.age >= 6 && s.age <= 17 && !!s.school && !s.school.left452) || (s.age >= 18 && kidsHome552().length > 0); }
function fluMonth552(z, st, t, rec) {
 const F = C552.flu, k = st.flu.k;
 // Герой: шанс по h2752 (бросок everyday не трогается), не при болезни и не чаще раза в F.gap мес.
 if (!s.illness && t - fin552(s.lastIllnessTick, -999) >= F.gap && !(typeof heroAway416 === 'function' && heroAway416(t)) && h552('flu|' + t) < F.hero * k) {
  const a = { name: 'Респираторная инфекция', severity: 'лёгкая', left: 2, recovery23: 1, treated: false, flu552: 1 };
  s.illness = a; s.lastIllnessTick = t; s.health = clamp552(fin552(s.health, 50) - 8);
  try { if (typeof illStart284 === 'function' && (typeof tab284 !== 'function' || tab284(s.country))) illStart284(a); } catch (e) { console.error(e); }
  const school = s.age >= 6 && s.age <= 17 && s.school && !s.school.left452;
  if (school && Number.isFinite(s.school.grades)) s.school.grades = Math.max(0, s.school.grades - F.kidGrade);
  rec(X552.rec.flu[0], X552.rec.flu[1] + (school ? X552.rec.fluSchool : ''));
 }
 if (s.age < 18) return;
 for (const p of kidsHome552()) {
  const key = 'flu|' + st.flu.a + '|' + p.id;
  if (z.seen[key] != null) continue;
  if (h552('fluKid|' + p.id + '|' + t) >= F.kid * k) continue;
  z.seen[key] = t;
  if (p.school && Number.isFinite(p.school.grades)) p.school.grades = Math.max(0, p.school.grades - F.kidGrade);
  rec(fill552(X552.rec.fluKid[0], { N: p.name }), fill552(X552.rec.fluKid[1], { N: p.name }, p.gender));
 }
}
function month552() {
 if (!live552()) return;
 const t = fin552(s.clock.ticks), st = here552();
 const z = s.city552 ??= { v: 1, seen: {}, mt: -1, home: {} };
 if (z.mt === t) return;
 const first = z.mt < 0; z.mt = t;
 const keys = Object.entries(st).filter(([k, e]) => e && typeof e === 'object' && Number.isFinite(e.a)).map(([k, e]) => k + '|' + st.city + '|' + e.a);
 if (first) { for (const k of keys) z.seen[k] = t; return; }
 for (const k of Object.keys(z.seen)) if (t - fin552(z.seen[k], t) > 36) delete z.seen[k];
 for (const k of Object.keys(z.home || {})) if (t - fin552(z.home[k], t) > 6) delete z.home[k];
 const away = (() => { try { return typeof heroAway416 === 'function' && !!heroAway416(t); } catch (e) { return false; } })();
 const adult = fin552(s.age) >= C552.rec.age, R = X552.rec, C = st.city;
 let n = 0;
 const rec = (ti, tx) => { if (!adult || n >= C552.rec.max) return false; if (rec552(ti, tx)) { n++; return true; } return false; };
 const once = kind => { const k = kind + '|' + st.city + '|' + st[kind].a; if (z.seen[k] != null) return false; z.seen[k] = t; return true; };
 if (st.snow && !away && once('snow')) {
  const [ti, tx] = st.snow.ice ? R.ice : R.snow;
  rec(fill552(ti, { C }), tx + (schoolKid552() ? R.school : ''));
 }
 if (st.heat && !away) {
  const H = C552.heat;
  s.clock.fatigue = clamp552(fin552(s.clock.fatigue) + H.fat); s.mood = clamp552(fin552(s.mood, 50) - H.mood);
  if (once('heat')) rec(fill552(R.heat[0], { C }), R.heat[1]);
 }
 if (st.heat) heatIll552(st, t);
 if (st.strike && !away && s.job && inCity552() && public552() && once('strike')) {
  if (remoteable552() && fin552(s.age) >= C552.win.age && !(s.pending || []).some(q => q?.type === 'city552') && (typeof win552ok574 !== 'function' || win552ok574('strike')) /* 574: окном не чаще раза в 3 года */) s.pending.push({ type: 'city552', k: 'strike', key: strikeKey552(st), t });
  else { const [ti, tx] = X552.win.strike.went; rec(fill552(ti, { C }), tx); }
 }
 if (st.outage && !away) {
  const O = C552.outage;
  s.clock.fatigue = clamp552(fin552(s.clock.fatigue) + O.fat); s.mood = clamp552(fin552(s.mood, 50) - O.mood);
  if (once('outage')) rec(fill552(R.outage[0], { C }), R.outage[1]);
 }
 if (st.flu) fluMonth552(z, st, t, rec);
 if (st.fest && !away && fin552(s.age) >= C552.win.age && !(s.pending || []).length && once('fest') && (typeof win552ok574 !== 'function' || win552ok574('fest')) /* 574: окном не чаще раза в 5 лет */) s.pending.push({ type: 'city552', k: 'fest', key: 'fest|' + st.city + '|' + st.fest.a, t });
}
if (B552.autonomousMonth) autonomousMonth = function (...a) {
 const out = B552.autonomousMonth.apply(this, a);
 try { month552(); } catch (e) { console.error(e); }
 return out;
};
if (B552.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B552.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.city552) delete F.city552; } catch (e) {}
 return out;
};

// ---------- Окна ----------
function feeOf552() { try { return Math.max(1, Math.round(c().cost * C552.fest.fee)); } catch (e) { return 1; } }
function friend552() {
 const city = city552();
 const L = (s.people || []).filter(p => p.alive && p.id !== 'player' && ['Друг', 'Подруга'].includes(p.role) && (p.country || s.country) === s.country && (p.city18 || city) === city
  && !(typeof busy278 === 'function' && busy278(p, s.clock.ticks)));
 L.sort((x, y) => fin552(y.inner?.bond ?? y.bond) - fin552(x.inner?.bond ?? x.bond));
 return L[0] || null;
}
function strikeP552() {
 const A = C552.strike.ask, perf = fin552(s.job?.company18?.performance, 50);
 return Math.max(.05, Math.min(.95, A.base + A.perf * (perf - 50) / 50 + (s.job?.format === 'hybrid' ? A.remote : 0)));
}
function openWin552(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !live552()) return skip();
 // 552 (проверка): окно, которое шлюз придержал, пока вы уехали, на службу или под стражу, — не приходит.
 try { if (typeof heroAway416 === 'function' && heroAway416(fin552(s.clock.ticks))) return skip(); } catch (e) {}
 const st = here552(), C = st.city;
 const done = fn => (...x) => { if (s.pending[0] !== q) return; s.pending.shift(); fn(...x); };
 if (q.k === 'strike') {
  const W = X552.win.strike;
  if (!st.strike || strikeKey552(st) !== q.key || !s.job || !inCity552() || !public552() || !remoteable552()) return skip();
  const opts = [
   typeof chanceOpt436 === 'function'
    ? chanceOpt436(W.home, '552|strike|' + q.key, strikeP552(), done(ok => { if (ok) (s.city552.home ??= {})[q.key] = s.clock.ticks; rec552(...(ok ? W.ok : W.no)); }), { word: W.word })
    : { label: W.home, noTry351: true, fn: done(() => rec552(...W.no)) },
   { label: W.go, noTry351: true, fn: done(() => rec552(fill552(W.went[0], { C }), W.went[1])) }
  ];
  return show(W.title, W.text, opts);
 }
 if (q.k === 'fest') {
  const W = X552.win.fest;
  if (!st.fest || ('fest|' + C + '|' + st.fest.a) !== q.key) return skip();
  const fee = feeOf552(), p = friend552(), can = typeof canPay23 === 'function' ? canPay23(fee) : fin552(s.cash) >= fee;
  const pay = () => typeof spend231 === 'function' ? spend231(fee, 'Ярмарка') : (s.cash -= fee, true);
  const opts = [
   p ? { label: fill552(W.friend, { N: p.name }) + ' · ' + money(fee), noTry351: true, disabled: !can, why: can ? '' : W.noMoney, hint: can ? '' : W.noMoney, fn: done(() => {
     if (pay() === false) return;
     s.mood = clamp552(fin552(s.mood, 50) + C552.fest.mood.friend);
     try { if (typeof calm282 === 'function') calm282(() => rel(p, { affection: C552.fest.aff })); else rel(p, { affection: C552.fest.aff }); } catch (e) {}
     try { if (typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {}
     rec552(fill552(W.recFriend[0], { C }), fill552(W.recFriend[1], { N: p.name }, p.gender));
    }) }
    : { label: W.friend.replace(' · {N}', ''), disabled: true, why: W.noFriend, hint: W.noFriend, fn: () => {} },
   { label: fill552(W.alone, {}, s.gender) + ' · ' + money(fee), noTry351: true, disabled: !can, why: can ? '' : W.noMoney, hint: can ? '' : W.noMoney, fn: done(() => {
     if (pay() === false) return;
     s.mood = clamp552(fin552(s.mood, 50) + C552.fest.mood.alone);
     rec552(fill552(W.recAlone[0], { C }), W.recAlone[1]);
    }) },
   { label: W.no, noTry351: true, fn: done(() => {}) }
  ];
  return show(fill552(W.title, { C }), W.text, opts);
 }
 return skip();
}
window.openWin552 = openWin552;
window.parts552 = parts552; window.rows552 = rows552; window.month552 = month552;
