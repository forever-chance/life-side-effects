'use strict';
// 477 «Поездка как глава и права» (данные — trips477-data.js, окна очереди — trips477-win.js).
// 1. Поездка как маленькая глава: в месяц поездки (обёртка travelEndMonth52, поверх 435) — 1–2 сцены с выбором по виду
//    отдыха 435, спутникам и городу (h2752): багаж потерялся, дождь всю неделю, ссора в дороге, неожиданная встреча
//    (или ужин у местных), «уезжать не хочется». Окно 'trip477' через шлюз; деньги — кнопкой (spend231), настроение,
//    усталость, отношения; итог дописывается к записи о поездке («Поездка осталась в памяти»: метка e.trip477).
// 2. Спутник возвращается раньше или позже: взрослый попутчик по h2752 уезжает на два дня раньше (работа, дела дома)
//    или остаётся ещё — тогда в следующем месяце where278 видит его в поездке (если с ним ничего не назначено).
// 3. Права как этап: автошкола 56 — цена, месяцы, часы и возраст по стране (cfg477.lic), запись через gate276,
//    предоплата 27573 (то же назначение «Обучение вождению»); экзамен с шансом (число на кнопке = исход), не сдали —
//    пересдача дешевле и быстрее, шанс выше. Курс, начатый до 477, кончается как раньше. Водить с возраста страны
//    (обёртка vehicleUsable56).
// 4. Дорога: свой велосипед на работу — форма 259 чуть вверх; машина в большом городе или долгая дорога — усталость
//    за месяц чуть выше (обёртка monthWeek276). Риск ДТП — прежний 275.8 (не дублируется).
// 5. «Научиться кататься на велосипеде»: герой 6–9 лет с родителем дома (память — у родителя), герой-родитель — со
//    своим ребёнком 6–9 (память — у ребёнка).
// Под navigator.webdriver всё выключено без window.__trips477On. Отрисовка не пишет в s, Math.random игры не тратится
// (h2752, chance436, rel — под calm282), верхних let/var нет. Продолжение 274 снимает s.trips477.
const B477 = {};
for (const k of ['travelEndMonth52', 'autonomousMonth', 'monthWeek276', 'beginDriving56', 'finishTask', 'vehicleUsable56', 'where278', 'transformLife274'])
 B477[k] = typeof window[k] === 'function' ? window[k] : null;
function on477() { try { return !!s && (!(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__trips477On); } catch (e) { return false; } }
function fin477(x, d = 0) { x = Number(x); return Number.isFinite(x) ? x : d; }
function cl477(x, a, b) { return Math.max(a, Math.min(b, x)); }
function t477() { return fin477(s?.clock?.ticks); }
function h477(k) { return typeof h2752 === 'function' ? h2752('477|' + k) : .5; }
function st477r() { return s && s.trips477 && typeof s.trips477 === 'object' ? s.trips477 : null; }
function st477() { if (!s) return null; const z = s.trips477 && typeof s.trips477 === 'object' ? s.trips477 : (s.trips477 = { v: 477 }); return z; }
function money477(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function nice477(v) { v = fin477(v); if (v <= 0) return 0; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.max(1, Math.round(v / p) * p); }
function person477(id) { return (s?.people || []).find(p => p && p.id === id) || null; }
function given477(p) { try { const g = typeof given27536 === 'function' ? given27536(p) : ''; return g || String(p?.name || '').split(' ')[0] || ''; } catch (e) { return p?.name || ''; } }
// [м|ж] — герой, {м|ж} — человек o.p; {X} — подстановки.
function fill477(text, o = {}) {
 const P = o.p || null;
 return String(text ?? '')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, m, f) => P?.gender === 'f' ? f : m)
  .replace(/\{([A-Z][a-z]?)\}/g, (m, k) => o[k] != null ? String(o[k]) : (k === 'N' && P ? given477(P) : m));
}
// o.must — запись об экзамене (деньги уже потрачены): источник trips477m — обязательная; o.area — свой тег.
function rec477(head, text, o = {}) {
 const n0 = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277), src = o.must ? 'trips477m' : 'trips477';
 if (on) ctx277.push(src);
 try { log(fill477(head, o), fill477(text, o), o.area || T477.area, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(src); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== n0;
}
function rel477(p, d) { if (!p || p.alive === false || !d) return; try { if (typeof calm282 === 'function') calm282(() => rel(p, d)); else rel(p, d); } catch (e) { console.error(e); } }
function mood477(d) { if (d) s.mood = cl477(fin477(s.mood) + d, 0, 100); }
function fat477(d) { if (d && s.clock) s.clock.fatigue = cl477(fin477(s.clock.fatigue) + d, 0, 100); }
function away477(t) { try { return typeof heroAway416 === 'function' ? heroAway416(t) : null; } catch (e) { return null; } }

// ======================= 1. Поездка как глава =======================
function party477(t) {
 let ids = [];
 try { ids = typeof partyIds53 === 'function' ? partyIds53(t) : [t.companion].filter(Boolean); } catch (e) { ids = [t.companion].filter(Boolean); }
 return ids.map(person477).filter(p => p && p.alive !== false && fin477(p.age) >= 18);
}
function tripKind477(t) {
 try { return typeof kind435 === 'function' ? kind435(t) : (t.stayHome86 ? 'home' : 'city'); } catch (e) { return 'city'; }
}
function meetWho477(t) {
 const T = t477(), inParty = new Set(party477(t).map(p => p.id));
 const L = (s.people || []).filter(p => p && p.alive !== false && fin477(p.age) >= 18 && ['Друг', 'Знакомый', 'Знакомство'].includes(p.role) && !inParty.has(p.id)
  && !(() => { try { return typeof busy278 === 'function' && !!busy278(p); } catch (e) { return false; } })()
  && (() => { try { const c = typeof contactTick27527 === 'function' ? contactTick27527(p) : null; return c != null && Number.isFinite(c) && T - c >= cfg477.meetGap; } catch (e) { return false; } })());
 if (!L.length) return null;
 L.sort((a, b) => String(a.id).localeCompare(String(b.id)));
 return L[Math.floor(h477('meet|' + t.id) * L.length) % L.length];
}
function tripOk477(t) { return !!t && t.status === 'completed' && !t.business54 && !t.stayHome86 && !t.occasion54 && !t.funeral27523; }
function cands477(t) {
 const kind = tripKind477(t);
 if (!kind || kind === 'home') return [];
 const W = cfg477.w, out = [], days = fin477(t.days, 1), abroad = t.country !== (t.home || s.country), party = party477(t).length;
 // Лента багажа — только при перелёте: за границу и не на своей машине.
 if (abroad && t.journey57?.route !== 'car') out.push(['bag', W.bag[kind] || 1]);
 if (days >= 5) out.push(['rain', W.rain[kind] || 1]);
 if (party && days >= 3) out.push(['fight', W.fight[kind] || 1]);
 if (meetWho477(t)) out.push(['meet', W.meet[kind] || 1]);
 else if (kind !== 'kin' && !party) out.push(['local', W.meet[kind] || 1]);
 out.push(['stay', W.stay[kind] || 1]);
 return out;
}
function wpick477(L, r) {
 const S = L.reduce((n, x) => n + x[1], 0);
 let a = r * S;
 for (const x of L) { a -= x[1]; if (a < 0) return x[0]; }
 return L.length ? L[L.length - 1][0] : null;
}
function tripScenes477(t) {
 if (!tripOk477(t) || fin477(s.age) < cfg477.trip.age) return [];
 const C = cfg477.trip, L = cands477(t), out = [];
 if (!L.length || h477('s1|' + t.id) >= C.p1) return out;
 const a = wpick477(L, h477('k1|' + t.id)); if (a) out.push(a);
 if (fin477(t.days) >= C.days2 && h477('s2|' + t.id) < C.p2) {
  const R = L.filter(x => x[0] !== a), b = wpick477(R, h477('k2|' + t.id)); if (b) out.push(b);
 }
 return out;
}
// Человек сцены: попутчик для ссоры, знакомый для встречи.
function sceneWho477(k, t) {
 if (k === 'fight') { const P = party477(t); P.sort((a, b) => fin477(b.bond) - fin477(a.bond)); return P[0] || null; }
 if (k === 'meet') return meetWho477(t);
 return null;
}
// Спутник возвращается раньше или позже.
function returns477(t, T) {
 const out = [], z = st477();
 for (const p of party477(t)) {
  const r = h477('ret|' + t.id + '|' + p.id), R = cfg477.ret;
  if (r < R.early) { if (fin477(t.days, 1) < 3) continue; out.push(fill477(p.agency55?.job ? T477.early.work : T477.early.home, { p })); continue; }
  if (r < R.early + R.late) {
   let busy = false;
   try { busy = typeof committed278 === 'function' && !!committed278(p, T + 1, T + 1); } catch (e) { busy = false; }
   if (busy) continue;
   (z.late ??= {})[p.id] = { t: T, until: T + 1, cc: t.country, city: t.city };
   out.push(fill477(T477.late, { p }));
  }
 }
 return out;
}
function tripRec477(id) { return (s.log || []).find(e => e && e.trip477 === id) || null; }
function addToTrip477(id, text, head, o) {
 const e = tripRec477(id);
 if (e && typeof e.text === 'string') { e.text = e.text.replace(/\s*$/, '') + ' ' + text; return true; }
 return rec477(head, text, o);
}
if (B477.travelEndMonth52) travelEndMonth52 = function (...a) {
 if (!on477()) return B477.travelEndMonth52.apply(this, a);
 const x = s.travel52, T = t477();
 const t = x && fin477(x.lastEnd, -1) < T ? (x.trips || []).find(q => q.status === 'away' && q.departed === T) : null;
 const n0 = s.log?.[0];
 const out = B477.travelEndMonth52.apply(this, a);
 try {
  if (t && tripOk477(t)) {
   let e = null;
   for (const y of s.log || []) { if (y === n0) break; if (y && /^(Поездка осталась в памяти|Отпуск закончился)/.test(String(y.title || ''))) { e = y; break; } }
   if (e) e.trip477 = t.id;
   const ret = returns477(t, T);
   if (ret.length && e && typeof e.text === 'string') e.text = e.text.replace(/\s*$/, '') + ' ' + ret.join(' ');
   const L = tripScenes477(t);
   L.forEach((k, i) => { const w = sceneWho477(k, t); s.pending.push({ type: 'trip477', k, tr: t.id, n: w?.id || null, t: T, i, node: 'trip|' + t.id + '|' + i }); });
  }
 } catch (e) { console.error(e); }
 return out;
};
function trip477(id) { return (s.travel52?.trips || []).find(t => t && t.id === id) || null; }
function cost477(t, share) {
 const fee = fin477(t.fee, 0) || fin477(c().cost) * .02;
 return nice477(Math.max(fin477(c().cost) * .01, fee * share));
}
function dayCost477(t) { const fee = fin477(t.fee, 0) || fin477(c().cost) * .02; return nice477(fee / Math.max(1, fin477(t.days, 1)) * cfg477.dayK); }
function payOpt477(label, M, fn) {
 const o = { label, noTry351: true, fn };
 if (fin477(s.cash) + 1e-6 < M) { o.disabled = true; o.why = 'Не хватает денег'; o.hint = o.why; }
 return o;
}
function sceneVars477(q, t, w) {
 const S = T477.sc[q.k], o = { C: t.city || '', p: w }, done = (txt, eff) => () => {
  if (s.pending[0] !== q) return;
  s.pending.shift();
  try { if (eff) eff(); } catch (e) { console.error(e); }
  addToTrip477(t.id, fill477(txt, o), T477.recHead, o);
 };
 const ch = (label, key, p, word, ok, no, effOk, effNo) => {
  const opt = typeof chanceOpt436 === 'function' ? chanceOpt436(label, '477|' + key, p, (yes) => done(yes ? ok : no, yes ? effOk : effNo)(), { word })
   : { label, noTry351: true, fn: () => done(h477(key) < p ? ok : no, h477(key) < p ? effOk : effNo)() };
  return opt;
 };
 const key = q.k + '|' + t.id + '|' + q.i;
 switch (q.k) {
  case 'bag': { const M = cost477(t, cfg477.bagCost); return [
   payOpt477(fill477(S.o.buy, { M: money477(M) }), M, done(S.r.buy, () => { spend231(M, 'Поездка · ' + t.city); })),
   ch(S.o.wait, key, cfg477.bagFind, S.word, S.r.ok, S.r.no, () => mood477(-1), () => mood477(-3)),
   { label: S.o.wave, noTry351: true, fn: done(S.r.wave, () => mood477(1)) }]; }
  case 'rain': { const M = cost477(t, cfg477.rainCost); return [
   payOpt477(fill477(S.o.cafe, { M: money477(M) }), M, done(S.r.cafe, () => { spend231(M, 'Поездка · ' + t.city); mood477(1); })),
   { label: S.o.sleep, noTry351: true, fn: done(S.r.sleep, () => fat477(-3)) },
   ch(S.o.walk, key, cfg477.rainOk, S.word, S.r.ok, S.r.no, () => mood477(3), () => { mood477(-1); fat477(3); })]; }
  case 'fight': {
   const tr = fin477(w?.inner?.trust, 50), sn = fin477(w?.inner?.strain, 20), p = cl477(.35 + (tr - 50) / 100 - (sn - 20) / 150, .15, .85);
   return [
    { label: S.o.give, noTry351: true, fn: done(S.r.give, () => { rel477(w, { trust: 1, strain: -1 }); mood477(-1); }) },
    { label: S.o.apart, noTry351: true, fn: done(S.r.apart, () => { rel477(w, { strain: 2 }); mood477(1); }) },
    ch(S.o.talk, key, p, S.word, S.r.ok, S.r.no, () => rel477(w, { trust: 3, strain: -3, affection: 2 }), () => { rel477(w, { strain: 5 }); mood477(-2); })]; }
  case 'meet': {
   const touch = (d, m) => () => { rel477(w, { affection: d }); try { if (typeof touchContact27527 === 'function') touchContact27527(w, true); } catch (e) {} mood477(m); };
   return [
    { label: S.o.eve, noTry351: true, fn: done(S.r.eve, touch(4, 2)) },
    { label: S.o.talk, noTry351: true, fn: done(S.r.talk, touch(1, 1)) },
    { label: S.o.hide, noTry351: true, fn: done(S.r.hide, null) }]; }
  case 'local': return [
   { label: S.o.go, noTry351: true, fn: done(S.r.go, () => mood477(3)) },
   { label: S.o.no, noTry351: true, fn: done(S.r.no, null) }];
  case 'stay': { const M = dayCost477(t); return [
   payOpt477(fill477(S.o.stay, { M: money477(M) }), M, done(S.r.stay, () => { spend231(M, 'Поездка · ' + t.city); mood477(2); fat477(-2); })),
   { label: S.o.go, noTry351: true, fn: done(S.r.go, null) }]; }
 }
 return [];
}
// ======================= 5. Велосипед =======================
function roleWord477(p) { return p?.role === 'Отец' ? 'папа' : 'мама'; }
function cap477(x) { x = String(x || ''); return x ? x[0].toUpperCase() + x.slice(1) : x; }
function bikeOdds477() { const B = cfg477.bike; return cl477(B.ok + B.up * (fin477(s.age) - B.age[0]), .2, .9); }
function kidBikeOdds477(k) { const B = cfg477.bike; return cl477(B.ok + B.up * (fin477(k?.age) - B.age[0]), .2, .9); }
function bikeVars477(q, w) {
 const T = T477.bike, R = roleWord477(w), o = { p: w, R, Rc: cap477(R) };
 const fin = () => { if (s.pending[0] !== q) return false; s.pending.shift(); return true; };
 const key = 'bike|' + fin477((st477r() || {}).bt) + '|' + q.t;
 // Последняя попытка получается всегда — на кнопке без процента (число на кнопке = исход).
 const last = fin477((st477r() || {}).bt) + 1 >= cfg477.bike.tries;
 const act = ok => {
  if (!fin()) return;
  const z = st477(); z.bt = fin477(z.bt) + 1;
  if (ok || z.bt >= cfg477.bike.tries) {
   z.bike = { pid: w.id, t: t477(), ok: 1 };
   mood477(3); rel477(w, { affection: 3, trust: 2 });
   try { remember(w, fill477(T.mem, o)); } catch (e) {}
   rec477(T.recHead, T.ok, o);
  } else { z.bikeNext = t477() + cfg477.bike.again; mood477(-1); rec477(T.recHead, T.no, o); }
 };
 const go = last ? { label: fill477(T.o.go), hint: T.last, noTry351: true, fn: () => act(true) }
  : typeof chanceOpt436 === 'function' ? chanceOpt436(fill477(T.o.go), '477|' + key, bikeOdds477(), act, { word: T.word }) : null;
 const hold = { label: fill477(T.o.hold), noTry351: true, fn: () => { if (!fin()) return; st477().bikeNext = t477() + cfg477.bike.again; rel477(w, { affection: 1 }); mood477(1); } };
 return { title: T.head, text: fill477(T.text, o), opts: [go, hold].filter(Boolean) };
}
function kidBikeVars477(q, k) {
 const T = T477.bikeKid, z = st477r() || {}, P = partnerHome477(), o = { p: k, N: given477(k), P: P ? given477(P) : '' };
 const fin = () => { if (s.pending[0] !== q) return false; s.pending.shift(); return true; };
 const cur = (z.kid || {})[k.id] || {}, put = v => { (st477().kid ??= {})[k.id] = v; };
 const opts = [];
 const lastK = fin477(cur.n) + 1 >= cfg477.bike.tries;
 const actK = ok => {
  if (!fin()) return;
  const n = fin477(cur.n) + 1;
  if (ok || n >= cfg477.bike.tries) {
   put({ ok: 1, n, t: t477(), by: 'player' });
   rel477(k, { affection: 3, trust: 2 }); mood477(2);
   try { remember(k, fill477(T.mem, o)); } catch (e) {}
   rec477(T.recHead, T.ok, o);
  } else { put({ n, next: t477() + cfg477.bike.again }); rec477(T.recHead, T.no, o); }
 };
 if (lastK) opts.push({ label: fill477(T.o.me), hint: T.last, noTry351: true, fn: () => actK(true) });
 else if (typeof chanceOpt436 === 'function') opts.push(chanceOpt436(fill477(T.o.me), '477|kidbike|' + k.id + '|' + fin477(cur.n), kidBikeOdds477(k), actK, { word: T.word }));
 if (P) opts.push({ label: fill477(T.o.p, o), noTry351: true, fn: () => {
  if (!fin()) return;
  put({ ok: 1, n: fin477(cur.n), t: t477(), by: P.id });
  rel477(k, { affection: 1 }); rel477(P, { affection: 1 });
  try { remember(k, fill477(T.memP, o)); } catch (e) {}
  rec477(T.recHead, T.okP, o);
 } });
 opts.push({ label: T.o.later, noTry351: true, fn: () => { if (!fin()) return; put({ n: fin477(cur.n), next: t477() + 3 }); } });
 return { title: fill477(T.head, o), text: fill477(T.text, o), opts };
}
function partnerHome477() {
 try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return P && P.alive !== false && typeof livesWith75 === 'function' && livesWith75(P) ? P : null; } catch (e) { return null; }
}
function bikeParent477() {
 if (!s || fin477(s.age) >= 18) return null;
 const L = typeof homeParents298 === 'function' ? homeParents298() : [];
 for (const p of L) { try { if (typeof busy278 === 'function' && busy278(p)) continue; } catch (e) {} return p; }
 return null;
}
function bikeKids477() {
 const L = typeof kidsHome298 === 'function' ? kidsHome298() : [], B = cfg477.bike, z = st477r(), T = t477();
 return L.filter(k => k && k.alive !== false && fin477(k.age) >= B.age[0] && fin477(k.age) <= B.age[1] && !(z?.kid?.[k.id]?.ok) && !(fin477(z?.kid?.[k.id]?.next, -1) > T));
}
// Семейные окна других сборок (как famRe452): окно велосипеда их ждёт, а их busy* — его.
const famRe477 = /(289|291|298|300|303|307|311|324|338|339|342|363|410|445|452)$|^(kid|move)2781$/;
function waitsRe477(re) { return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || ''))); }
function bikeWaits477() { return (s?.pending || []).some(q => q?.type === 'trip477' && /^bike/.test(String(q.k || ''))) || (s?.director277?.g?.held || []).some(h => h?.q?.type === 'trip477' && /^bike/.test(String(h.q.k || ''))); }
// Месяц календаря: внутри хода месяца тик уже новый, а s.clock.month ещё прежний (как cal278).
function month477cal(T) { try { if (typeof cal278 === 'function') return cal278(T).month; } catch (e) {} return fin477(s.clock?.month); }
function bikeMonth477(z, T) {
 const B = cfg477.bike, m = month477cal(T);
 if (!B.months.includes(m) || (s.pending || []).length) return;
 if ((s.director277?.g?.held || []).some(h => h?.q?.type === 'trip477') || waitsRe477(famRe477)) return;
 if (away477(T)) return;
 if (fin477(s.age) >= B.age[0] && fin477(s.age) <= B.age[1] && !z.bike && !(fin477(z.bikeNext, -1) > T)) {
  const p = bikeParent477();
  if (p && h477('bike|' + T) < B.p) { s.pending.push({ type: 'trip477', k: 'bike', n: p.id, t: T, node: 'bike|' + T }); return; }
 }
 if (fin477(s.age) >= 18) {
  const L = bikeKids477();
  if (L.length && h477('kidbike|' + T) < B.p) { const k = L[Math.floor(h477('kidwho|' + T) * L.length) % L.length]; s.pending.push({ type: 'trip477', k: 'bikeKid', n: k.id, t: T, node: 'kidbike|' + k.id + '|' + T }); }
 }
}
// ======================= Окно =======================
function show477(v) {
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'trip477', area: T477.area, build: () => ({ rows: [], need: [], more: [], main: v.opts.filter(o => !o.disabled).slice(0, 2).map(o => o.label), foot: v.opts.filter(o => !v.opts.filter(x => !x.disabled).slice(0, 2).includes(o)).map(o => o.label), text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
function openWin477(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !on477()) return skip();
 const T = t477();
 if (q.k === 'bike') {
  const w = person477(q.n), z = st477();
  if (!w || w.alive === false || z.bike || fin477(s.age) >= 18 || !homeParents298().some(p => p.id === w.id) || away477(T)) return skip();
  try { if (typeof busy278 === 'function' && busy278(w)) return skip(); } catch (e) {}
  return show477(bikeVars477(q, w));
 }
 if (q.k === 'bikeKid') {
  const k = person477(q.n);
  if (!k || k.alive === false || fin477(s.age) < 18 || !bikeKids477().some(x => x.id === k.id) || away477(T)) return skip();
  return show477(kidBikeVars477(q, k));
 }
 const t = trip477(q.tr), S = T477.sc[q.k];
 if (!S || !tripOk477(t) || T - fin477(t.closed, -99) > cfg477.trip.recent || fin477(s.age) < cfg477.trip.age) return skip();
 const w = q.n ? person477(q.n) : null;
 if ((q.k === 'fight' || q.k === 'meet') && (!w || w.alive === false)) return skip();
 const o = { C: t.city || '', p: w };
 return show477({ title: S.head, text: fill477(S.text, o), opts: sceneVars477(q, t, w) });
}
window.openWin477 = openWin477;

// ======================= 2. Спутник позже — where278 =======================
if (B477.where278) where278 = function (p, tick) {
 const w = B477.where278.apply(this, arguments);
 try {
  if (!on477() || !p || p.id === 'player' || p === s || !w || w.at !== 'home') return w;
  const L = st477r()?.late?.[p.id], t = tick == null ? t477() : tick;
  if (L && t > L.t && t <= L.until) {
   const W = typeof when278 === 'function' ? when278(L.until + 1) : '';
   return { at: 'trip', kind: 'late477', until: L.until + 1, cc: L.cc, city: L.city, why: 'trips477', text: fill477(T477.lateWhere, { p, C: L.city || '', W }) };
  }
 } catch (e) { console.error(e); }
 return w;
};

// ======================= 3. Права =======================
function lic477(cc) { const L = cfg477.lic; return Object.assign({}, L.def, L.cc[cc] || {}); }
function exam477(cc) {
 const L = lic477(cc), R = cfg477.lic.retake, e = st477r()?.ex?.[cc] || null, n = fin477(e?.n) + 1, re = !!e?.fail;
 return { re, n, age: L.age, p: re ? Math.min(R.max, L.p + R.up * (n - 1)) : L.p,
  fee: fin477(c().cost) * cfg477.lic.base * L.k * (re ? R.k : 1), m: re ? R.m : L.m, h: re ? R.h : L.h };
}
window.driveFee477 = function () { return on477() ? exam477(s.country).fee : c().cost * .035; };
window.driveAge477 = function () { return on477() ? lic477(s.country).age : 18; };
window.driveHint477 = function () {
 if (!on477()) return '3 месяца, 3 ч/нед.; отдельный допуск в каждой стране';
 const E = exam477(s.country), P = typeof pct436 === 'function' ? pct436(E.p) : Math.round(E.p * 100) + '%';
 return fill477(E.re ? T477.lic.hintRetake : T477.lic.hint, { M: E.m, H: E.h, P });
};
window.driveMonths477 = function () { return on477() ? exam477(s.country).m : 3; };
if (B477.beginDriving56) beginDriving56 = function (...a) {
 if (!on477()) return B477.beginDriving56.apply(this, a);
 const z = transportState56(), cc = s.country, E = exam477(cc);
 if (s.dead || fin477(s.age) < E.age || z.licenses.includes(cc) || z.licenseCourse) return false;
 const label = E.re ? T477.lic.retake : T477.lic.course;
 const short = typeof expenseAvailable231 === 'function' && expenseAvailable231() + 1e-6 < E.fee;
 if (typeof gate276 === 'function' && !gate276({ label, hours: E.h, area: 'plans', blocked: short, go: () => beginDriving56() })) return false;
 if (!payExpense23(E.fee, 'Обучение вождению', 'driving56:' + cc + ':' + t477())) return false;
 const t = task16('driving56', label, E.m, { country: cc }, E.h);
 t.p477 = E.p; t.n477 = E.n;
 z.licenseCourse = t.id; save(); return true;
};
if (B477.finishTask) finishTask = function (t, ...a) {
 if (!t || t.kind !== 'driving56' || t.p477 == null) return B477.finishTask.call(this, t, ...a);
 const z = transportState56();
 if (z.licenseCourse !== t.id) return;
 z.licenseCourse = null;
 if (s.dead) return;
 const L = T477.lic, C = countries[t.country]?.name || '';
 if (s.country !== t.country) { rec477(L.stopHead, L.stop, { must: 1, area: T477.areaLic }); return; }
 const ok = h477('exam|' + t.country + '|' + t.n477) < t.p477, X = st477();
 (X.ex ??= {})[t.country] = { n: t.n477, fail: !ok, t: t477() };
 if (ok) {
  if (!z.licenses.includes(t.country)) z.licenses.push(t.country);
  rec477(L.passHead, fin477(s.age) < 18 ? L.passYoung : L.pass, { C, X: t.n477 > 1 ? (L.passN[t.n477] || L.passMany) : '', must: 1, area: T477.areaLic });
 } else rec477(L.failHead, L.fail, { must: 1, area: T477.areaLic });
};
if (B477.vehicleUsable56) vehicleUsable56 = function (v, ...a) {
 const r = B477.vehicleUsable56.call(this, v, ...a);
 if (r || !on477() || !v || v.kind !== 'car') return r;
 try {
  const A = lic477(s.country).age;
  return fin477(s.age) < 18 && fin477(s.age) >= A && transportState56().licenses.includes(s.country)
   && vehicleLocal56(v) && v.condition > 25 && !v.damage && !v.unfunded;
 } catch (e) { return r; }
};

// ======================= 4. Дорога =======================
function route477() {
 if (!s?.job || !s.transport56 || typeof transportRoute56 !== 'function') return null;
 try { return transportRoute56(s.job); } catch (e) { return null; }
}
// Ездит ли герой на работу в месяц T: не в декрете, не в отпуске 302, не на больничном 284, не на службе, не в поездке.
function commute477(T) {
 try {
  if (away477(T)) return false;
  if (typeof leaveNow302 === 'function' && leaveNow302(T)) return false;
  if (typeof parentalLeave54 === 'function' && parentalLeave54('player')) return false;
  if (typeof sickMonth284 === 'function' && fin477(sickMonth284(T)?.days) > 0) return false;
 } catch (e) {}
 return true;
}
function jam477() {
 if (!on477() || fin477(s.age) < 18 || !commute477(t477())) return 0;
 const r = route477(); if (!r || r.mode !== 'car') return 0;
 let big = false;
 try { big = typeof bigCities288 === 'object' && !!bigCities288[residenceCity()]; } catch (e) { big = false; }
 return big || fin477(r.minutes) >= cfg477.road.jamMin ? cfg477.road.jam : 0;
}
if (B477.monthWeek276) monthWeek276 = function (...a) {
 const r = B477.monthWeek276.apply(this, a);
 try {
  const m = typeof timeState276 === 'function' ? timeState276().month : null;
  const k = r && Number.isFinite(r.fatigue) && !(r.short || m?.short) ? jam477() : 0;
  if (k > 0) { r.fatigue = +(r.fatigue + k).toFixed(3); if (m && m.tick === t477()) m.jam477 = k; }
 } catch (e) { console.error(e); }
 return r;
};
function bikeRide477() {
 if (!commute477(t477())) return;
 const r = route477(); if (!r || r.mode !== 'bike' || !s.health259) return;
 const f = fin477(s.health259.fitness, 30), C = cfg477.road;
 if (f < C.bikeCap) s.health259.fitness = Math.round(Math.min(C.bikeCap, f + C.bike) * 1000) / 1000;
}

// ======================= Месяц =======================
function month477() {
 const T = t477(), z = st477r();
 if (z && z.mt === T) return;
 const Z = z || st477();
 Z.mt = T;
 if (Z.late) for (const [k, L] of Object.entries(Z.late)) if (!(L && L.until >= T)) delete Z.late[k];
 try { bikeRide477(); } catch (e) { console.error(e); }
 try { bikeMonth477(Z, T); } catch (e) { console.error(e); }
}
if (B477.autonomousMonth) autonomousMonth = function (...a) {
 const out = B477.autonomousMonth.apply(this, a);
 try { if (on477() && s && !s.dead) month477(); } catch (e) { console.error(e); }
 return out;
};
if (B477.transformLife274) transformLife274 = function (...a) {
 const out = B477.transformLife274.apply(this, a);
 try { if (s) delete s.trips477; } catch (e) {}
 return out;
};
// Наследник 274 — свой экзамен (ключ — только зерно жизни, как 361 и 350).
try { if (typeof heroKeys27568 !== 'undefined' && Array.isArray(heroKeys27568) && !heroKeys27568.includes('2752|477|exam|')) heroKeys27568.push('2752|477|exam|'); } catch (e) {}
// Семейные окна других сборок ждут окна велосипеда (как 452).
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || (on477() && bikeWaits477()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}
