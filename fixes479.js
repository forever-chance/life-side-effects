'use strict';
// 479 «Сверка №31» — точечные хвосты (CHANGES-479.txt). Обёртки поверх прежних; под navigator.webdriver ход жизни
// меняется только с window.__fix479On. Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.
//   1. {q} в детском дне рождения — точечно в birthday361.js (fill361).
//   2. «Разговор о привычке» (concern261) с партнёром: 377 дописывал в любое окно «Разговор · Имя» кнопку «Переехать к
//      партнёру» — окно уходило в переезд, а разговор оставался в очереди и страховка 275.90 его снимала.
//   5. Прогноз выходного пособия 411 видит конец ординатуры 305 внутри окна (salAt411).
//   6. Банкрот 334 не нанимает cfg479.bk.months месяцев, а не навсегда.
//   7. Потолок творческих гонораров 275.92 — и у иллюстратора, писателя, переводчика, журналиста, редактора.
//   8. Рыбак (fisher) — опасная работа 258.1.
//   9. На службе 333 лечат бесплатно (доля пациента 284, очередь, лекарства 281), прогноз = факт.
//  10. Переводы домой 457 — и брату, и сестре.
//  11. Менопауза у партнёрши героя (458 — только героиня): по её зерну, 45–55 лет.
//  12. Наследники 58: родители, которых знает только древо (bio27.children — родители партнёра 339 и т. п.), и
//      племянники вместо умершего брата или сестры.
//  13. Ориентация людей, заведённых до 335 (не только родителей 415): новая пара — по долям 335.
//  14. Откат партнёра 438 — прокладка в fixes27590-q.js.

const C479 = cfg479;
const B479 = {};
for (const k of ['cands457', 'quote284', 'stayBill284', 'talkOpts377', 'salAt411', 'advanceMonth', 'feeCap92', 'clientInvitation50', 'cinemaInvitation191', 'creativeBridge193', 'dangerJob2581', 'share284', 'queue284', 'maint281', 'elig457', 'role457', 'fertEnd27562', 'fertMeno27562', 'conceptionChance', 'familyChildren58', 'heirs58', 'adultSocial55'])
 B479[k] = typeof window[k] === 'function' ? window[k] : null;
function on479() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fix479On; } catch (e) { return true; } }
function fin479(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function h479(k) { return typeof h2752 === 'function' ? h2752('479|' + k) : .5; }
function live479() { return typeof s !== 'undefined' && !!s && !s.dead; }

// ---------- 2. Кнопка 377 — только в окне разговора chapter.js ----------
// talkOpts377 смотрел только на заголовок «Разговор · Имя партнёра»; у разговора о привычке (habits261 concern261) тот же
// заголовок — и последней кнопкой стоял переезд к партнёру.
const talk479 = ['Предложить жить вместе', 'Спросить о собственных планах', 'Обсудить напряжение без обещаний', 'Спросить о том, что беспокоит'];
if (B479.talkOpts377) talkOpts377 = function (title, opts, ...a) {
 try { if (on479() && Array.isArray(opts) && !opts.some(o => talk479.includes(String(o?.label || '')))) return opts; } catch (e) {}
 return B479.talkOpts377.call(this, title, opts, ...a);
};

// ---------- 5. Прогноз выходного пособия: конец ординатуры внутри окна ----------
// salarySim294 переводит ординатора в самостоятельного (prof305) только у самой работы героя (j === s.job), а salAt411
// считает по копии — до 479 прогноз пособия после конца ординатуры брал зарплату ординатора.
// Отметку проверяем у снимка j0: внутри at27514 (withSteps294 305) s.job на время месяца уже переведён и без trainee305.
// На время вызова s.job — копия снимка: обёртки salarySim294 305/321 сами переведут ординатора (и в службу 321).
if (B479.salAt411) salAt411 = function (j0, t, ...rest) {
 try {
  if (on479() && live479() && j0 && j0.trainee305 && typeof due305 === 'function' && due305(j0, t) && typeof salarySim294 === 'function') {
   const keep = s.job; let r = null;
   s.job = { ...j0 };
   try { r = salarySim294(s.job, t); } finally { s.job = keep; }
   if (Number.isFinite(r?.sal)) return r.sal;
  }
 } catch (e) { console.error(e); }
 return B479.salAt411.call(this, j0, t, ...rest);
};

// ---------- 6. Банкрот — на cfg479.bk.months месяцев ----------
function bk479() {
 const L = s?.fix27595?.bk; if (!Array.isArray(L) || !L.length) return;
 const T = fin479(s.clock?.ticks), keep = L.filter(b => b && !(Number.isFinite(b.t) && T - b.t >= C479.bk.months));
 if (keep.length !== L.length) s.fix27595.bk = keep;
}
if (B479.advanceMonth) advanceMonth = function (...a) {
 try { if (on479() && live479()) bk479(); } catch (e) { console.error(e); }
 return B479.advanceMonth.apply(this, a);
};

// ---------- 7. Потолок творческих гонораров ----------
function feeCap479(o) {
 if (!o || !C479.fee.tracks.includes(o.track) || o.cap27592) return o;
 const cc = o.country || s?.country, w = fin479(countries?.[cc]?.wage); if (!(w > 0)) return o;
 const cap = C479.fee.rate * w / 12 * Math.max(1, fin479(o.duration, 2)) * Math.max(1, fin479(o.hours, 4)) / 40;
 if (fin479(o.fee) > cap) { o.fee = Math.round(cap); o.cap27592 = 1; }
 return o;
}
if (B479.feeCap92) feeCap92 = function (o, ...a) {
 const out = B479.feeCap92.call(this, o, ...a);
 try { if (on479()) feeCap479(o); } catch (e) { console.error(e); }
 return out;
};
for (const k of ['clientInvitation50', 'cinemaInvitation191', 'creativeBridge193']) {
 const base = B479[k]; if (!base) continue;
 const w = function (...r) {
  let x = null, n = 0;
  try { x = on479() && s?.creative47 && typeof creative47 === 'function' ? creative47() : null; n = x ? x.applications.length : 0; } catch (e) { x = null; }
  const out = base.apply(this, r);
  try { if (x) for (const a of x.applications.slice(n)) if (a?.offer && a.status === 'offered') feeCap479(a.offer); } catch (e) { console.error(e); }
  return out;
 };
 switch (k) { case 'clientInvitation50': clientInvitation50 = w; break; case 'cinemaInvitation191': cinemaInvitation191 = w; break; case 'creativeBridge193': creativeBridge193 = w; break; }
}

// ---------- 8. Рыбак — опасная работа ----------
if (B479.dangerJob2581) dangerJob2581 = function (...a) {
 try { if (on479() && C479.danger.includes(s?.job?.professionId) && typeof mortality2581Mul === 'object') return mortality2581Mul.job; } catch (e) {}
 return B479.dangerJob2581.apply(this, a);
};

// ---------- 9. Лечение на службе — бесплатно ----------
function svc479(t) {
 try { return on479() && live479() && typeof full333svc === 'function' && !!full333svc(Number.isFinite(t) ? t : fin479(s.clock?.ticks)); } catch (e) { return false; }
}
window.svc479 = svc479;
if (B479.share284) share284 = function (P, cov, prof, ...a) {
 if (svc479()) return { pay: 0, ded: 0, P };
 return B479.share284.call(this, P, cov, prof, ...a);
};
if (B479.queue284) queue284 = function (...a) { if (svc479()) return 0; return B479.queue284.apply(this, a); };
// На службе платной клиники в окне болезни нет (лечат в части), «без страховки, платите всё» — тоже.
if (B479.quote284) quote284 = function (...a) {
 const q = B479.quote284.apply(this, a);
 try { if (svc479() && q) return { ...q, paid: null, usNone: false }; } catch (e) {}
 return q;
};
if (B479.stayBill284) stayBill284 = function (...a) {
 if (svc479()) { try { stay284 = { pay: 0, ded: 0, tick: s.clock.ticks }; } catch (e) {} return 0; }
 return B479.stayBill284.apply(this, a);
};
if (B479.maint281) maint281 = function (t, ...a) {
 if (svc479(Number.isFinite(t) ? t : undefined)) return [];
 return B479.maint281.call(this, t, ...a);
};

// ---------- 10. Переводы домой — и брату, и сестре ----------
const Z479 = { hp: null };
function heroPar479() {
 const k = (s?.clock?.ticks ?? 0) + '|' + (s?.people?.length ?? 0);
 if (Z479.hp && Z479.hp.k === k) return Z479.hp.v;
 let v = [];
 try { v = typeof heroParents58 === 'function' ? heroParents58() : []; } catch (e) { v = []; }
 Z479.hp = { k, v };
 return v;
}
// Брат или сестра героя: сначала дешёвые проверки (роль, есть ли родители в bio27), родители героя — раз на тик.
function sib479(p) {
 try {
  if (!p || p.id === 'player') return false;
  if (p.role === 'Брат' || p.role === 'Сестра') return true;
  const P = p.bio27?.parents; if (!Array.isArray(P) || !P.length) return false;
  const H = heroPar479(); return H.length > 0 && P.some(x => H.includes(x));
 } catch (e) { return false; }
}
if (B479.elig457) elig457 = function (p, ...a) {
 const r = B479.elig457.call(this, p, ...a);
 try { if (r === 'ex' && on479() && p && p.alive !== false && fin479(p.age, 99) >= 18 && sib479(p)) return ''; } catch (e) {}
 return r;
};
// Порядок кандидатов: партнёр, свои дети, родители, потом братья и сёстры — места (cfg457.home.max) не уходят сёстрам
// раньше жены (в s.people они стоят раньше).
function rank479(p) {
 try {
  if (p === (typeof currentPartner === 'function' ? currentPartner() : null)) return 0;
  if (typeof ownChild53 === 'function' && ownChild53(p)) return 1;
  if (p.role === 'Мать' || p.role === 'Отец') return 2;
 } catch (e) {}
 return 3;
}
if (B479.cands457) cands457 = function (...a) {
 if (!on479()) return B479.cands457.apply(this, a);
 try {
  if (!s || s.dead || !(s.age >= 18) || typeof working457 !== 'function' || !working457() || typeof abroad457 !== 'function' || !abroad457()) return [];
  const out = [];
  for (const p of s.people || []) {
   if (!p || p.alive === false || !p.country || p.country === s.country) continue;
   if (elig457(p)) continue;
   out.push(p);
  }
  return out.map((p, i) => [p, rank479(p), i]).sort((x, y) => x[1] - y[1] || x[2] - y[2]).map(x => x[0]).slice(0, cfg457.home.max);
 } catch (e) { console.error(e); return B479.cands457.apply(this, a); }
};
if (B479.role457) role457 = function (p, ...a) {
 try { if (on479() && sib479(p)) return p.gender === 'f' ? T479.roles.sister : T479.roles.brother; } catch (e) {}
 return B479.role457.call(this, p, ...a);
};

// ---------- 11. Менопауза партнёрши ----------
function meno479(p) {
 const A = C479.meno.age, u = (h479('meno|' + p.id + '|a') + h479('meno|' + p.id + '|b')) / 2;
 return Math.min(A[1], A[0] + Math.floor(u * (A[1] - A[0] + 1)));
}
window.meno479 = meno479;
function herF479(her) {
 if (!her || her.id === 'player' || !on479()) return null;
 const p = her.p && her.p.id === her.id ? her.p : (typeof living === 'function' ? living(her.id) : null);
 return p && p.gender === 'f' ? p : null;
}
if (B479.fertEnd27562) fertEnd27562 = function (her, ...a) {
 try { const p = herF479(her); if (p) return meno479(p); } catch (e) {}
 return B479.fertEnd27562.call(this, her, ...a);
};
if (B479.fertMeno27562) fertMeno27562 = function (her, ...a) {
 try { if (herF479(her)) return true; } catch (e) {}
 return B479.fertMeno27562.call(this, her, ...a);
};
if (B479.conceptionChance) conceptionChance = function (method, p, ...a) {
 try {
  if (on479() && live479() && s.gender !== 'f' && p && p.gender === 'f' && fin479(p.age) >= 43) {
   const age = Math.floor(fin479(p.age)), M = meno479(p);
   if (age >= M) return 0;
   if (age >= 50) {
    const late = typeof fertLate458 === 'function' ? fertLate458(method) : (method === 'ivf' ? .006 : .002);
    const v = Math.max(.001, Math.min(.55, late * (.65 + fin479(s.health) / 285)));
    return method === 'ivf' && typeof ivfGain287 === 'function' && typeof embryos287 === 'function' ? ivfGain287(v, embryos287(s.country)) : v;
   }
  }
 } catch (e) { console.error(e); }
 return B479.conceptionChance.call(this, method, p, ...a);
};

// ---------- 12. Наследники ----------
// Родитель человека — и тот, кто числит его в своих детях (bio27.children): у партнёра героя (339), падчерицы (363)
// bio27.parents нет, а родители о нём знают.
function parentsOf479(x) {
 const p = typeof estatePerson58 === 'function' ? estatePerson58(x) : null;
 const out = new Set((p?.bio27?.parents || []).filter(Boolean));
 for (const q of s.people || []) if (q && q.id !== x && (q.bio27?.children || []).includes(x)) out.add(q.id);
 out.delete('player');
 return [...out];
}
if (B479.familyChildren58) familyChildren58 = function (id, ...a) {
 const out = B479.familyChildren58.call(this, id, ...a);
 try {
  if (!on479() || !live479() || id === 'player') return out;
  const p = typeof estatePerson58 === 'function' ? estatePerson58(id) : null, extra = (p?.bio27?.children || []).filter(k => k && k !== 'player' && (s.people || []).some(q => q.id === k) && !out.includes(k));
  return extra.length ? [...out, ...extra] : out;
 } catch (e) { return out; }
};
if (B479.heirs58) heirs58 = function (id, ...a) {
 const rows = B479.heirs58.call(this, id, ...a);
 try {
  if (id === 'player' || !on479() || !live479() || !Array.isArray(rows)) return rows;
  const p = estatePerson58(id); if (!p) return rows;
  // Порядок 58: супруг, потомки, родители — если что-то из этого есть, прежнее решение (с 419) верно.
  if (spouse58(id)) return rows;
  if (familyChildren58(id).some(k => descendantsShares58(k).length)) return rows;
  const P = parentsOf479(id), alive = P.filter(x => estateAlive58(x));
  if ((p.bio27?.parents || []).some(x => estateAlive58(x))) return rows;
  if (alive.length) return alive.map(x => ({ person: x, share: 1 / alive.length }));
  // Братья и сёстры; умерший брат или сестра — его дети и внуки (по коленам). Герой — как в 419.
  if (!P.length) return rows;
  const seen = new Set(), branches = [];
  for (const q of s.people || []) {
   if (!q || q.id === id || seen.has(q.id)) continue;
   if (!parentsOf479(q.id).some(x => P.includes(x))) continue;
   seen.add(q.id);
   const b = descendantsShares58(q.id); if (b.length) branches.push(b);
  }
  if (rows.some(r => r && r.person === 'player')) branches.push([{ person: 'player', share: 1 }]);
  if (!branches.length) return rows;
  const out = {};
  for (const b of branches) for (const r of b) out[r.person] = (out[r.person] || 0) + r.share / branches.length;
  const sum = Object.values(out).reduce((n, v) => n + v, 0) || 1;
  return Object.entries(out).map(([person, share]) => ({ person, share: share / sum }));
 } catch (e) { console.error(e); return rows; }
};

// ---------- 13. Ориентация людей, заведённых до 335 ----------
if (B479.adultSocial55) adultSocial55 = function (p, ...rest) {
 let swap = false; const o = p && p.orientation;
 try {
  if (on479() && p && p.id !== 'player' && !p.or335 && (o === 'gay' || o === 'bi') && !(typeof parents17 === 'function' && parents17().includes(p)))
   swap = h479('or|' + p.id) >= C479.orient.keep;
 } catch (e) { swap = false; }
 if (!swap) return B479.adultSocial55.call(this, p, ...rest);
 p.orientation = 'hetero';
 try { return B479.adultSocial55.call(this, p, ...rest); }
 finally { if (p.orientation === 'hetero') p.orientation = o; }
};
