'use strict';
// 430 «Айдол после службы» (жалоба владелицы: артист айдол-группы в Корее вернулся со службы 333 «бывшим участником»,
// на агентство 0 часов, а 7-летний контракт не истёк).
//  1. Месяцы службы не идут в возраст группы: отрезки службы на группе — g.svc430 [[с, по]] (пишет месяц во время
//     службы, g.chk430 — последний записанный месяц); дальше записанного — служба по svcAt354 (прогноз). Одно правило
//     для популярности pop354, «группе год» в dead354, дохода inc354 и прогноза.
//  2. После службы группа не распадается, пока не прошла сцена возвращения и ещё cfg430.grace месяцев.
//  3. Пауза 'service' кончается сама в месяц, когда кончилось бы окно ct07 по умолчанию (конец службы + задержка
//     окна + C354.next), даже если окно не пришло; ct07 при конце службы встаёт первым в очереди окон 354.
//  4. Починка сохранения (шаг open27569 и режим 'ls'): распад группы сразу после службы при живом контракте — группа
//     снова вместе (z.end430 — прежний конец), запись «Группа снова вместе · «…»».
// Под navigator.webdriver — только с window.__fix430On. Math.random не тратится, отрисовка не пишет.
const B430 = {};
for (const k of ['pop354', 'dead354', 'paused354', 'artistMonth354']) B430[k] = typeof window[k] === 'function' ? window[k] : null;
function on430() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fix430On; } catch (e) { return true; } }
function fin430(x, d = 0) { x = Number(x); return Number.isFinite(x) ? x : d; }
// Группа движка 354 (Корея); Япония (367) — своя механика, службы там нет.
function app430(z) {
 if (!on430() || !z || !z.g || !(fin430(z.g.t0, -1) >= 0)) return false;
 try { const C = typeof idol354Country === 'object' ? idol354Country[z.cc] : null; if (C && C.engine && !(typeof eng354ok === 'function' && eng354ok(C))) return false; /* 448: агентские страны — как 354 */ } catch (e) { return false; }
 return true;
}
function svc430(k) { try { return typeof svcAt354 === 'function' && svcAt354(k); } catch (e) { return false; } }
// Старое сохранение: служба кончилась, а пауза осталась (окно ct07 не пришло).
function legacyP430(z, k) { const P = z.pause; return !!P && P.why === 'service' && P.end != null && k >= fin430(P.from, Infinity) && k < P.end; }
function inSegs430(g, k) { for (const x of g.svc430) if (k >= x[0] && k <= x[1]) return true; return false; }
function isSvc430(z, k) {
 const g = z.g;
 if (Array.isArray(g.svc430) && k <= fin430(g.chk430, -Infinity)) return inSegs430(g, k);
 return svc430(k) || legacyP430(z, k);
}
// Сколько месяцев службы в (g.t0, t] и когда кончился последний блок службы (первый месяц после него, ≤ t).
// pred — блок кончается после записанного (прогноз или служба идёт сейчас).
function info430(z, t) {
 const g = z.g, lo = fin430(g.t0) + 1, out = { n: 0, end: null, pred: false };
 if (t < lo) return out;
 const rec = Array.isArray(g.svc430), chk = rec ? fin430(g.chk430, -Infinity) : -Infinity;
 if (rec) {
  const hi = Math.min(t, chk);
  for (const [a, b] of g.svc430) {
   const x = Math.max(a, lo), y = Math.min(b, hi);
   if (y >= x) out.n += y - x + 1;
   if (b + 1 <= hi && b + 1 >= lo && (out.end == null || b + 1 > out.end)) out.end = b + 1;
  }
 }
 let k0 = Math.max(lo, chk + 1), prev = k0 - 1 >= lo ? isSvc430(z, k0 - 1) : false;
 for (let k = k0; k <= t; k++) {
  const cur = isSvc430(z, k);
  if (cur) out.n++;
  else if (prev) { out.end = k; out.pred = true; }
  prev = cur;
 }
 return out;
}
// Месяц, когда пауза после службы с концом E кончится сама: как окно ct07 по умолчанию (artistMonth354 ставит его
// на E + задержка по тому же ключу, def354 — через C354.next).
function release430(z, E) { return E + span354(C354.svc.back[0], C354.svc.back[1], z.sk + '|back|' + E) + C354.next; }

if (B430.pop354) pop354 = function (t, z = z354()) {
 if (!app430(z)) return B430.pop354.call(this, t, z);
 const g = z.g; if (t <= g.t0) return 0;
 const m = Math.max(0, t - g.t0 - info430(z, t).n), P = C354.pop; let v = fin430(g.p0);
 if (g.p0 >= .6) v *= 1 + P.grow * Math.min(1, m / 18) - Math.max(0, m - P.late[0]) / P.late[1];
 else v *= Math.max(.35, 1 - m / P.fall);
 for (const x of (g.mx || [])) if (t > x.t && t <= x.u) v *= x.k;
 return Math.max(0, Math.round(v * 1000) / 1000);
};
if (B430.dead354) dead354 = function (t, z) {
 if (!app430(z)) return B430.dead354.call(this, t, z);
 const g = z.g, I = info430(z, t);
 if (t - g.t0 - I.n < 12) return false;
 if (pop354(t, z) >= C354.pop.disband) return false;
 if (I.end != null && t <= release430(z, I.end) + cfg430.grace) return false;
 if (g.back430 != null && t <= g.back430 + cfg430.grace) return false;
 return true;
};
if (B430.paused354) paused354 = function (t, z = z354()) {
 if (!app430(z)) return B430.paused354.call(this, t, z);
 if (svc430(t)) return true;
 const P = z.pause;
 if (P && P.why === 'service' && P.until == null) {
  let E = P.end;
  if (E == null) E = info430(z, t).end;
  if (E == null) return true;
  return t <= release430(z, E);
 }
 if (P) return B430.paused354.call(this, t, z);
 // Паузы ещё нет: служба впереди (прогноз) — после неё пауза до возвращения, как будет в месяце.
 if (z.stage !== 'artist') return false;
 const I = info430(z, t);
 return I.pred && I.end != null && t <= release430(z, I.end);
};
function init430(z, t) {
 const g = z.g; if (Array.isArray(g.svc430)) return;
 const P = z.pause, segs = [];
 for (let k = fin430(g.t0) + 1; k <= t - 1; k++) {
  const on = svc430(k) || legacyP430(z, k) || !!P && P.why === 'service' && P.end == null && k >= fin430(P.from, Infinity);
  if (!on) continue;
  const L = segs[segs.length - 1];
  if (L && L[1] === k - 1) L[1] = k; else segs.push([k, k]);
 }
 g.svc430 = segs; g.chk430 = t - 1;
}
function addSeg430(g, t) {
 const L = g.svc430[g.svc430.length - 1];
 if (L && L[1] >= t) return;
 if (L && L[1] === t - 1) L[1] = t; else g.svc430.push([t, t]);
}
if (B430.artistMonth354) artistMonth354 = function (z, t, ...a) {
 if (!app430(z)) return B430.artistMonth354.call(this, z, t, ...a);
 try {
  init430(z, t);
  let on = false; try { const dr = typeof st333r === 'function' ? st333r()?.dr : null; on = !!dr?.serve && svc430(t) && s.country === z.cc; } catch (e) {}
  if (on) addSeg430(z.g, t);
  z.g.chk430 = Math.max(fin430(z.g.chk430, t), t);
  const P = z.pause;
  if (!on && P && P.why === 'service' && P.end != null && P.until == null && t >= release430(z, P.end)) z.pause = null;
 } catch (e) { console.error(e); }
 const out = B430.artistMonth354.call(this, z, t, ...a);
 try {
  // Служба кончилась в этот месяц — окно «Возвращение в группу» первым в очереди окон 354.
  const P = z.pause;
  if (z.stage === 'artist' && P && P.why === 'service' && P.end === t && z.next && z.next.k !== 'ct07') {
   const q = z.nq || [], i = q.findIndex(x => x && x.k === 'ct07');
   if (i >= 0) { const ct = q.splice(i, 1)[0]; q.unshift(z.next); z.next = ct; z.nq = q; }
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- 4. Починка сохранения: группу распустили сразу после службы ----------
function repairPlan430(z, now) {
 if (!z || z.stage !== 'ex' || !z.end || z.end.stage !== 'artist' || z.end.why !== 'disband') return null;
 if (!z.g || !(fin430(z.g.t0, -1) >= 0) || s.dead || s.country !== z.cc) return null;
 const C = typeof idol354Country === 'object' ? idol354Country[z.cc] : null;
 if (!C || C.path !== 'yes' || C.engine && !(typeof eng354ok === 'function' && eng354ok(C))) return null; /* 448 */
 const c = z.contract; if (!c || c.kind !== 'artist' || !(fin430(c.until) > now)) return null;
 const dr = typeof st333r === 'function' ? st333r()?.dr : null, D = dr?.done;
 if (!D || D.how !== 'served' || (D.cc && D.cc !== z.cc) || !(fin430(D.t, -1) >= 0)) return null;
 const E = D.t, m = fin430(D.m, fin430(c.frz)), T = fin430(z.end.t, -1);
 if (!(m > 0) || T < E || T - E > cfg430.repairAfter) return null;
 const a = Math.max(E - m, z.g.t0 + 1);
 if (a > E - 1) return null;
 return { E, a, T };
}
function repair430() {
 if (!s || !s.clock || !on430() || typeof z354 !== 'function') return false;
 try { if (typeof on354 === 'function' && !on354()) return false; } catch (e) { return false; }
 const z = z354(), now = t354(), R = repairPlan430(z, now);
 if (!R) return false;
 const g = z.g, keep = { svc: g.svc430, chk: g.chk430, back: g.back430, stage: z.stage };
 // Пробуем по новым правилам (dead354 430: активные месяцы, льгота после службы; g.back430 ещё не задан): группа
 // дожила бы до сегодня — значит, распад был только из-за месяцев службы. Честный распад (и после прошлой починки —
 // откат на прежнюю сборку и возврат чинится снова) этой проверки не проходит.
 g.svc430 = [[R.a, R.E - 1]]; g.chk430 = now; z.stage = 'artist';
 let alive = true;
 try { for (let k = R.T; k <= now + 1; k++) if (dead354(k, z)) { alive = false; break; } } catch (e) { alive = false; }
 if (!alive) {
  if (keep.svc === undefined) delete g.svc430; else g.svc430 = keep.svc;
  if (keep.chk === undefined) delete g.chk430; else g.chk430 = keep.chk;
  z.stage = keep.stage; return false;
 }
 g.back430 = now;
 z.end430 = { ...z.end }; delete z.end;
 const H = z.hist || [];
 for (let i = H.length - 1; i >= 0; i--) if (H[i] && H[i].k === 'art' && H[i].why === 'disband') { H.splice(i, 1); break; }
 z.pause = null; z.wait = null; z.next = null; z.defer = null;
 if (z.lastSc && /^ex/.test(z.lastSc.k)) z.lastSc = null;
 s.pending = (s.pending || []).filter(q => !(q && q.type === 'idolx354' && /^ex/.test(q.kind)));
 try { const G = s.director277?.g; if (G && Array.isArray(G.held)) G.held = G.held.filter(h => !(h?.q?.type === 'idolx354' && /^ex/.test(h.q.kind))); } catch (e) {}
 // Долг агентству: обучение и дебют по нынешним ценам минус уплаченное (точнее не восстановить); меньше нуля — 0.
 let debt = 0;
 try {
  const cy = costY354(z.cc), M = C354.money;
  debt = fin430(z.trMdeb) * M.tr * (z.tr?.lawyer ? .85 : 1) * cy / 12 + M.debut * cy - fin430(z.paid);
 } catch (e) { debt = 0; }
 z.debt = z.debtRec != null ? 0 : Math.max(0, Math.round(fin430(debt) * 100) / 100);
 if (z.debt > .5) delete z.debtRec;
 z.dt = now; z.got = now; z.rep430 = now;
 (z.hist ??= []).push({ k: 'back430', t: now });
 try { rec354(s.job ? [T430.back[0], T430.back[1], T430.back[2] + ' ' + T430.backJob] : T430.back, { B: g.name }); } catch (e) { console.error(e); }
 return true;
}
// Мысли 277.1: сцены «бывшего трейни» (ex…) — только пока стадия 'ex' (после починки старые ex-сцены не вспоминаются).
if (typeof thoughtCands354 === 'function') {
 const b = thoughtCands354;
 thoughtCands354 = function (...a) {
  const z = typeof z354 === 'function' ? z354() : null;
  if (!app430(z) || z.stage === 'ex' || !z.seen) return b.apply(this, a);
  const seen = z.seen, L = z.lastSc, own = Object.prototype.hasOwnProperty.call(z, 'lastSc'), clean = {};
  for (const k of Object.keys(seen)) if (!/^ex/.test(k)) clean[k] = seen[k];
  z.seen = clean; if (L && /^ex/.test(L.k)) z.lastSc = null;
  try { return b.apply(this, a); } finally { z.seen = seen; if (own) z.lastSc = L; else delete z.lastSc; }
 };
}
try {
 if (typeof open27569 !== 'undefined' && Array.isArray(open27569)) {
  const i = open27569.findIndex(x => x[0] === 'bootstrap61.js');
  open27569.splice(i < 0 ? open27569.length : i, 0, ['fixes430.js', () => repair430()]);
 }
} catch (e) { console.error(e); }
try { if (typeof s !== 'undefined' && s && s.idol) repair430(); } catch (e) { console.error(e); }
