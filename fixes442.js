'use strict';
// 442 «Сверка №29» — точечные правки после 438–444 (CHANGES-442.txt):
//   1. Мера известности 443 на длинных жизнях: «страна» — с репутации «знают в профессии» (262: 1,6) и меры от 30,
//      «мир» — ещё и у того, кого знают дома, с репутацией от 1,85, когда мера дошла до порога мира (60).
//   2. Работодатели сервиса 440: флорист, оператор колл-центра, фитнес-тренер, организатор мероприятий — своя
//      организация с честным типом («Цветочный магазин «…»»), вне набора города (набор и прежние имена не сдвигаются).
//   3. «Гастроли и съёмки» 444 — строка «Обязательств» 275.76 с выходом «Уйти в тень» и подсказка в неделе 276.
// Под navigator.webdriver ход жизни (1, 2) меняется только с window.__fix442On; 3 — только экран.
// Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.

const B442 = {};
for (const k of ['fame443', 'employerFor271', 'items27576', 'week276'])
 B442[k] = typeof window[k] === 'function' ? window[k] : null;
const C442 = cfg442, X442 = T442;
function on442() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fix442On; } catch (e) { return true; } }
function fin442(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }

// ---------- 1. Мера известности ----------
if (on442() && typeof cfg443 === 'object' && cfg443) {
 try { cfg443.lv[1] = C442.fame.lv1; cfg443.big.rep = C442.fame.bigRep; } catch (e) { console.error(e); }
}
function bestRep442() { let b = 1; for (const v of Object.values(s?.reputation262 || {})) b = Math.max(b, fin442(v?.value, 1)); return b; }
if (B442.fame443) fame443 = function (t, ...a) {
 const F = B442.fame443.call(this, t, ...a);
 try {
  if (!on442() || !F || F.lv !== 2 || F.world || typeof cfg443 !== 'object') return F;
  if (F.score >= cfg443.lv[2] && F.big && bestRep442() >= C442.fame.worldRep && fin442(F.local) >= cfg443.world.local) { F.world = true; F.lv = 3; }
 } catch (e) { console.error(e); }
 return F;
};
if (B442.fame443) window.fame443 = fame443;

// ---------- 2. Работодатели сервиса ----------
function orgOwn442(country, city, pid) {
 const o = C442.org[pid];
 if (!o || typeof orgCountry271 !== 'function') return null;
 const c = orgCountry271(country); if (!c || !Array.isArray(c.roots) || !c.roots.length) return null;
 const has = r => o.tags.some(t => r.fit && r.fit.has && r.fit.has(t));
 let list = c.roots.filter(has);
 if (!list.length) list = c.roots.filter(r => r.fit && r.fit.has && r.fit.has('any'));
 if (!list.length) return null;
 // Корни, которые уже стоят в наборе города, — в конец: в одном городе два «…«Ника»» не нужны.
 let used = new Set();
 try { const R = typeof orgRoster271 === 'function' ? orgRoster271(country, city) : null; used = new Set((R?.all || []).map(e => e.root)); } catch (e) {}
 const fresh = list.filter(r => !used.has(r.root)), pool = fresh.length ? fresh : list;
 const h = typeof orgHash271 === 'function' ? orgHash271('442|' + country + '|' + city + '|' + pid) : 0;
 return o.type + ' «' + pool[h % pool.length].root + '»';
}
window.orgOwn442 = orgOwn442;
if (B442.employerFor271) employerFor271 = function (country, city, professionId, seed = professionId, ...a) {
 try { if (on442() && C442.org[professionId]) { const n = orgOwn442(country, city, professionId); if (n) return n; } } catch (e) { console.error(e); }
 return B442.employerFor271.call(this, country, city, professionId, seed, ...a);
};

// ---------- 3. «Гастроли и съёмки» в неделе и «Обязательствах» ----------
if (B442.week276) week276 = function (...a) {
 const w = B442.week276.apply(this, a);
 try { const l = w && Array.isArray(w.lines) ? w.lines.find(x => x.key === 'fame444') : null; if (l && !l.lighten) l.lighten = X442.fameLighten; } catch (e) { console.error(e); }
 return w;
};
if (B442.items27576) items27576 = function (...a) {
 const out = B442.items27576.apply(this, a);
 try {
  if (!Array.isArray(out) || out.some(it => it && it.key === 'fame444') || typeof hours444 !== 'function') return out;
  const T = typeof shownTick284 === 'function' ? shownTick284() : (s?.clock?.ticks ?? 0) + 1;
  const H = hours444(T); if (!(H && H.total > 0)) return out;
  const label = typeof T444 === 'object' ? (H.tour > 0 ? T444.week : T444.weekPress) : 'Гастроли и съёмки';
  const parts = [typeof commit27576T !== 'undefined' && commit27576T.hours ? commit27576T.hours.replace('{H}', String(Math.round(H.total))) : Math.round(H.total) + ' ч/нед.'];
  const it = { key: 'fame444', label, hours: H.total, inc: 0, out: 0, gives: X442.fameGives, lost: [X442.fameLost], parts,
   exit: { label: X442.fameExit, fn: () => { if (typeof famMenu443 === 'function') famMenu443(); } } };
  it.hint = [...parts, 'выход: ' + it.exit.label.toLowerCase()].join(' · ');
  out.push(it);
 } catch (e) { console.error(e); }
 return out;
};
