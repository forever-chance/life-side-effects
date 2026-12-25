'use strict';
// 507 «Город живёт своей жизнью» (бэклог 507–508 «Город и общая беда»).
//   Состояние города — одна чистая state507(страна, город, ym): эпизоды по зерну мира (u294 по s.inf294.seed, своё
//   пространство ключей '507|…' — новости 333 не сдвигаются): ремонт дорог в городе, стройка в одном районе, «работы мало»
//   (свой эпизод города или год спада shocks294 страны — по всем городам), район в моде. Метро, завод и Олимпиада — 333,
//   здесь не повторяются: в месяцы закрытия завода 333 в том же городе сокращения 507 не добавляются.
//   Читают прежние функции через обёртки: schedule23 (дорога на работу дольше — неделя 276; деньги на транспорт не
//   меняются), areaFx288 (стройка — шум района: хуже спится), ctx299/odds299 (резюме отбирают реже — число отклика =
//   исход), layoffRisk231 (сокращения чаще), housingQuote97 (новые объявления в модном районе дороже; договоры не меняются).
//   Видно: строка города 453 (cityLine453) и «Жизнь в стране» 391 (раздел «Город сейчас»). Записи о городе — источник
//   city507 (обычные), когда эпизод правда задел героя: месяц сравнивает с s.city507.seen.
// Под navigator.webdriver всё — только с window.__city507On. Отрисовка не пишет в s, Math.random не тратится,
// верхних let/var нет.

const B507 = {};
for (const k of ['autonomousMonth', 'schedule23', 'areaFx288', 'ctx299', 'odds299', 'oddsWhy299', 'layoffRisk231', 'housingQuote97',
 'cityLine453', 'facts391', 'transformLife274'])
 B507[k] = typeof window[k] === 'function' ? window[k] : null;
const C507 = cfg507, X507 = T507;
const Z507 = { ep: { k: null, m: {} } }; // память страницы: эпизоды по зерну
try { if (typeof cfg478 === 'object' && Array.isArray(cfg478.key) && !cfg478.key.includes('city507')) cfg478.key.push('city507'); } catch (e) {}

function on507() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__city507On; } catch (e) { return true; } }
function live507() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on507(); }
function fin507(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function seed507() { return s?.inf294?.seed != null ? String(s.inf294.seed) : '294'; }
function u507(...k) { return typeof u294 === 'function' ? u294(seed507() + '|507|' + k.join('|')) : .5; }
function span507(r, u) { return Math.round(r[0] + (r[1] - r[0]) * u); }
function nowYM507() { return s?.clock ? fin507(s.year) * 12 + fin507(s.clock.month) : 2026 * 12; }
function tickOf507(ym) { return fin507(s?.clock?.ticks) + (ym - nowYM507()); }
function when507(ym) { try { return typeof month273 === 'function' && typeof monthOf273 !== 'undefined' ? month273(tickOf507(ym), monthOf273) : String(Math.floor(ym / 12)); } catch (e) { return String(Math.floor(ym / 12)); } }
function fill507(t, o = {}) { return String(t ?? '').replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k])); }
function city507() { try { return typeof residenceCity === 'function' ? residenceCity() : s?.housing?.city || ''; } catch (e) { return s?.housing?.city || ''; } }
function areas507(city) { try { return typeof cityAreas288 === 'function' ? cityAreas288(city) : []; } catch (e) { return []; } }
function homeArea507() { try { return typeof homeArea288 === 'function' ? homeArea288() : null; } catch (e) { return null; } }

// ---------- Эпизоды по зерну ----------
function eps507(kind, cc, city) {
 const key = seed507() + '|' + kind + '|' + cc + '|' + city;
 if (Z507.ep.k !== seed507()) Z507.ep = { k: seed507(), m: {} };
 if (Z507.ep.m[key]) return Z507.ep.m[key];
 const out = [];
 if (kind === 'road' || kind === 'build' || kind === 'jobless') {
  const R = C507[kind];
  for (let Y = C507.from; Y <= C507.to; Y++) {
   if (u507(kind, cc, city, Y) >= R.p) continue;
   const a = Y * 12 + Math.floor(u507(kind, cc, city, Y, 'm') * 12) % 12, b = a + span507(R.len, u507(kind, cc, city, Y, 'l'));
   const e = { a, b };
   if (kind === 'build') {
    const L = areas507(city); if (!L.length) continue;
    e.area = L[Math.floor(u507(kind, cc, city, Y, 'a') * L.length) % L.length].id;
   }
   if (kind === 'jobless') e.k = C507.jobless.k[0] + (C507.jobless.k[1] - C507.jobless.k[0]) * u507(kind, cc, city, Y, 'k');
   out.push(e);
  }
 } else if (kind === 'fashion') {
  const R = C507.fashion, L = areas507(city);
  for (const ar of L) for (let Y = C507.from; Y <= C507.to; Y += R.span) {
   if (u507('fashion', cc, ar.id, Y) >= R.p) continue;
   const a = Y * 12 + Math.floor(u507('fashion', cc, ar.id, Y, 'm') * 12 * R.span), b = a + span507(R.len, u507('fashion', cc, ar.id, Y, 'l'));
   out.push({ a, b, area: ar.id, k: R.k[0] + (R.k[1] - R.k[0]) * u507('fashion', cc, ar.id, Y, 'k') });
  }
 }
 return Z507.ep.m[key] = out;
}
// Год спада страны (shocks294, kind recession) — работы мало во всех городах.
function recYear507(cc, Y) {
 try { return typeof shocks294 === 'function' && shocks294(cc, Y).some(x => x.kind === 'recession'); } catch (e) { return false; }
}
function plantNow507(cc, city) { try { return typeof plantMul333 === 'function' && plantMul333(cc, city) > 1; } catch (e) { return false; } }

// Состояние города в месяце ym (только чтение).
function state507(cc, city, ym = nowYM507()) {
 const mk = seed507() + '|' + cc + '|' + city + '|' + ym;
 if (Z507.st && Z507.st.k === mk) return Z507.st.v;
 const r = { cc, city, ym, road: null, build: [], jobless: null, fashion: [] };
 if (!cc || !city) return r;
 const act = e => ym >= e.a && ym < e.b;
 r.road = eps507('road', cc, city).find(act) || null;
 r.build = eps507('build', cc, city).filter(act);
 const jb = eps507('jobless', cc, city).find(act);
 const Y = Math.floor(ym / 12);
 if (jb) r.jobless = { ...jb, rec: false };
 else if (recYear507(cc, Y)) r.jobless = { a: Y * 12, b: Y * 12 + 12, k: C507.jobless.rec, rec: true };
 const seen = new Set();
 for (const e of eps507('fashion', cc, city)) if (act(e) && !seen.has(e.area)) { seen.add(e.area); r.fashion.push(e); }
 Z507.st = { k: mk, v: r };
 return r;
}
function here507(ym) { return state507(s?.country, city507(), ym); }
window.state507 = state507;

// ---------- Обёртки ----------
// Дорога на работу дольше — только в неделе 276 (schedule23), деньги на транспорт не меняются.
function roadMul507(cc, city) { const st = state507(cc, city); return st.road ? C507.road.k : 0; }
if (B507.schedule23) schedule23 = function (...a) {
 const q = B507.schedule23.apply(this, a);
 try {
  if (!live507() || !q || !s.job || !(q.road > 0) || s.job.format === 'remote') return q;
  const w = s.job.workplace || {}; if ((w.country || s.country) !== s.country || w.city !== city507()) return q;
  const k = roadMul507(s.country, w.city); if (!k) return q;
  const add = Math.max(C507.road.min, q.road * k);
  return { ...q, road: q.road + add, total: (q.total || 0) + add, road507: add };
 } catch (e) { return q; }
};
// Стройка — шум района.
if (B507.areaFx288) areaFx288 = function (a, since, ...rest) {
 try {
  if (live507()) {
   const A = a === undefined ? homeArea507() : a;
   if (A && A.kind === 'district' && A.cc && state507(A.cc, A.city).build.some(e => e.area === A.id)) {
    const T = typeof areaFx288Table !== 'undefined' ? areaFx288Table : { noisy: 65 };
    const r = B507.areaFx288.call(this, { ...A, noise: Math.max(fin507(A.noise), T.noisy) }, 0, ...rest);
    return { ...r, area: A, build507: true };
   }
  }
 } catch (e) {}
 return B507.areaFx288.call(this, a, since, ...rest);
};
// Мало работы — резюме отбирают реже: множитель в ctx299, число отклика — из odds299 (= исход).
function jobMul507(cc, city) {
 if (!live507() || !cc || !city) return 1;
 const st = state507(cc, city);
 return st.jobless ? 1 - st.jobless.k : 1;
}
if (B507.ctx299) ctx299 = function (v, ...a) {
 const c = B507.ctx299.call(this, v, ...a);
 try { const m = v && v.format !== 'remote' ? jobMul507(v.country || s.country, v.city) : 1; if (m < 1 && c) c.city507 = m; } catch (e) {}
 return c;
};
if (B507.odds299) odds299 = function (cc, fit, ctx = {}, ...a) {
 const o = B507.odds299.call(this, cc, fit, ctx, ...a);
 try {
  const m = ctx && ctx.city507;
  if (o && m > 0 && m < 1) {
   const P = typeof jobs299Cfg !== 'undefined' ? jobs299Cfg.pr : { lo: 0, hi: 1 };
   const resume = Math.max(P.lo ?? 0, Math.min(P.hi ?? 1, o.resume * m));
   return { ...o, resume, total: resume * o.interview, parts: { ...(o.parts || {}), city507: m } };
  }
 } catch (e) {}
 return o;
};
if (B507.oddsWhy299) oddsWhy299 = function (o, ...a) {
 const out = B507.oddsWhy299.call(this, o, ...a);
 try { const m = o?.parts?.city507; if (m > 0 && m < 1 && Array.isArray(out)) out.push(X507.why299 + ' −' + Math.round((1 - m) * 100) + '%'); } catch (e) {}
 return out;
};
// Сокращения чаще (не поверх закрытия завода 333).
if (B507.layoffRisk231) layoffRisk231 = function (...a) {
 const r = B507.layoffRisk231.apply(this, a);
 try {
  if (!live507() || !(r > 0)) return r;
  // 507 по проверке: сокращения чаще — только пока потолок ударов 334 не полон (как 508).
  try { if (typeof full334 === 'function' && full334()) return r; } catch (e) {}
  const w = s?.job?.workplace; if (!w) return r;
  const cc = w.country || s.country; if (plantNow507(cc, w.city)) return r;
  const st = state507(cc, w.city); if (!st.jobless) return r;
  return r * (1 + st.jobless.k * C507.jobless.layoff);
 } catch (e) { return r; }
};
// Район в моде — новые объявления дороже (снимок объявления; идущие договоры не меняются).
function fashionMul507(cc, city, area) {
 if (!live507()) return 1;
 const e = state507(cc, city).fashion.find(x => x.area === area);
 return e ? 1 + e.k : 1;
}
if (B507.housingQuote97) housingQuote97 = function (country, city, area, ...a) {
 const q = B507.housingQuote97.call(this, country, city, area, ...a);
 try {
  if (!q || typeof q !== 'object') return q;
  const m = fashionMul507(country, city, area); if (m === 1) return q;
  const o = { ...q };
  for (const k of ['rent', 'roomRent']) if (Number.isFinite(o[k])) o[k] = o[k] * m;
  if (Number.isFinite(o.purchase)) o.purchase = o.purchase * (1 + (m - 1) / 2);
  return o;
 } catch (e) { return q; }
};

// ---------- Что видно ----------
function areaName507(id) { try { return (typeof area288 === 'function' && area288(id)?.name) || id; } catch (e) { return id; } }
function parts507(st) {
 const L = X507.line, out = [], H = homeArea507();
 if (st.build.some(e => H && e.area === H.id)) out.push(L.build);
 if (st.road) out.push(L.road);
 if (st.jobless) out.push(L.jobless);
 if (H && st.fashion.some(e => e.area === H.id)) out.push(L.fashion);
 return out;
}
// 508 по решению ведущего: где строка города в одну строку с многоточием (ui453.css — до 1000 px, телефон в том числе),
// новости города — сразу после города, раньше месяца, погоды и праздника (беда 508 встанет ещё раньше). Только экран.
function narrow507() { try { return typeof matchMedia === 'function' && matchMedia('(max-width:1000px)').matches; } catch (e) { return false; } }
if (B507.cityLine453) cityLine453 = function (...a) {
 const line = B507.cityLine453.apply(this, a);
 try {
  if (!line || !live507()) return line;
  const p = parts507(here507()).slice(0, 2);
  if (!p.length) return line;
  const i = narrow507() ? line.indexOf(' · ') : -1;
  return i < 0 ? line + ' · ' + p.join(' · ') : line.slice(0, i) + ' · ' + p.join(' · ') + line.slice(i);
 } catch (e) { return line; }
};
function rows507(st) {
 const R = X507.rows, out = [], H = homeArea507();
 if (st.road) out.push(fill507(R.road, { D: when507(st.road.b - 1) }));
 for (const e of st.build) out.push(fill507(H && e.area === H.id ? R.buildHome : R.build, { A: areaName507(e.area), D: when507(e.b - 1) }));
 if (st.jobless) out.push(fill507(st.jobless.rec ? R.joblessRec : R.jobless, { D: when507(st.jobless.b) }));
 for (const e of st.fashion) out.push(fill507(R.fashion, { A: areaName507(e.area), D: when507(e.b) }));
 return out;
}
if (B507.facts391) facts391 = function (cc, o = {}, ...a) {
 const F = B507.facts391.call(this, cc, o, ...a);
 try {
  if (!F || o.start || !live507() || cc !== s.country || !Array.isArray(F.secs)) return F;
  const city = city507(), r = rows507(here507());
  F.secs.push({ key: 'city507', title: X507.sec, text: fill507(X507.secLead, { C: city }) + '\n' + (r.length ? r.join('\n') : X507.rows.none) });
  F.nums = { ...(F.nums || {}), city507: r.length };
 } catch (e) { console.error(e); }
 return F;
};

// ---------- Записи ----------
function rec507(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('city507');
 try { log(title, text, 'Город'); } finally { if (on) { const i = ctx277.lastIndexOf('city507'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
// Ключи эпизодов, которые задевают героя сейчас.
function keys507(st) {
 const out = {}, H = homeArea507();
 if (st.road && s.job && s.job.format !== 'remote' && s.job.workplace?.city === st.city) out['road|' + st.road.a] = { k: 'road', e: st.road };
 for (const e of st.build) if (H && e.area === H.id) out['build|' + e.area + '|' + e.a] = { k: 'build', e };
 if (st.jobless && s.age >= 16) out['jobless|' + st.jobless.a] = { k: 'jobless', e: st.jobless };
 for (const e of st.fashion) if (H && e.area === H.id) out['fashion|' + e.area + '|' + e.a] = { k: 'fashion', e };
 return out;
}
function month507() {
 if (!live507()) return;
 const z = s.city507 ??= { v: 1, seen: {}, mt: -1 }, t = fin507(s.clock.ticks);
 if (z.mt === t) return;
 const first = z.mt < 0; z.mt = t;
 const st = here507(), K = keys507(st);
 if (first || s.age < C507.rec.age) { z.seen = Object.fromEntries(Object.keys(K).map(k => [k, t])); return; }
 let n = 0;
 for (const [k, v] of Object.entries(K)) {
  if (z.seen[k] != null) continue;
  z.seen[k] = t;
  if (n >= C507.rec.max) continue;
  const R = X507.rec, e = v.e, tk = v.k === 'jobless' && e.rec ? 'joblessRec' : v.k;
  const [ti, tx] = R[tk];
  const o = { C: st.city, A: areaName507(e.area), D: when507(v.k === 'jobless' ? e.b : e.b - 1) };
  if (rec507(fill507(ti, o), fill507(tx, o))) n++;
 }
 for (const k of Object.keys(z.seen)) if (!K[k]) {
  // 507 по проверке: «Стройку закончили» — только если стройка правда кончилась, а вы живёте всё там же (переехали —
  // ключ уходит тихо: стройка у прежнего дома идёт дальше).
  if (k.startsWith('build|') && n < C507.rec.max) {
   const parts = k.split('|'), a = parts.pop(), area = parts.slice(1).join('|'), H = homeArea507(); // id района — «Город|N»
   const ended = H && H.id === area && !eps507('build', st.cc, st.city).some(e => e.area === area && String(e.a) === a && st.ym < e.b);
   if (ended) { const [ti, tx] = X507.rec.buildEnd; if (rec507(ti, tx)) n++; }
  }
  delete z.seen[k];
 }
}
if (B507.autonomousMonth) autonomousMonth = function (...a) {
 const out = B507.autonomousMonth.apply(this, a);
 try { month507(); } catch (e) { console.error(e); }
 return out;
};
if (B507.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B507.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.city507) delete F.city507; } catch (e) {}
 return out;
};
window.parts507 = parts507; window.rows507 = rows507; window.month507 = month507;
