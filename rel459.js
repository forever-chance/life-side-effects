'use strict';
// 459 «Отношения людей между собой» (числа и тексты — rel459-data.js, окно очереди — rel459-win.js).
//  1. Одна разреженная таблица пар s.rel459.p {«id~id»: {b — близость −100…100, t — тик, why, q — в ссоре}} — только
//     между людьми круга героя (close350 и родня по древу kinTree27590, не больше cfg459.circle человек, без героя).
//     Обычная близость пары — чистая base459(a, b) по зерну (h2752): кем люди друг другу приходятся (древо 274: пара,
//     бывшие, кровная родня по шагам, единокровные — ниже, свойственники, сваты, знакомые по кругам 347), взгляды 383
//     (gap383), черты 277.2; хранится только то, что сдвинули события, и каждый месяц сходит к обычной (drift);
//     близкое к обычной — убирается, больше cfg459.max пар — убираются ближайшие к обычной. Читать — rel459v(a, b).
//  2. События: общий праздник, свадьба, прощание 340 — гостям ближе; прощание с родителем — наследство estates58 у
//     братьев и сестёр, иногда ссора; уход 338 — кто держит смены, ближе к родителю, а дальше от тех детей, кто не
//     помогает; раз в год — своя ссора по взглядам и чертам. Ссора и примирение близких — запись.
//  3. Последствия: в ссоре — один из пары не приходит на событие 340 (guests340) и строка в новости; родные в ссоре
//     просят героя помирить (окно, «помирятся — N%», chance436); «Праздничный стол» 339 — как ладят родители с обеих
//     сторон; согласие на смены 338 (kinOdds338) — близость к родителю и ссора с тем, кто уже на сменах.
//  4. Видно: раздел «С кем как» в карточке человека (с доверия cfg459.card.trust или родне), «Родня и свойственники»
//     339 — кто с кем в ссоре.
// s пишут только ход месяца и кнопки окна; отрисовка не пишет, Math.random игры не тратится (h2752, calm459), верхних
// let/var нет. Продолжение 274 переносит пары с заменой id (новый 'player' — без пар). Под navigator.webdriver всё —
// только с window.__rel459On.
const B459 = {};
for (const k of ['autonomousMonth', 'transformLife274', 'guests340', 'told340', 'kinOdds338', 'personSections42', 'kinMenu339', 'log'])
 if (typeof window[k] === 'function') B459[k] = window[k];
const C459 = cfg459, X459 = T459;
const Z459 = { drop: {} }; // память страницы: кто не пришёл на событие 340

function on459() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__rel459On; } catch (e) { return true; } }
function live459() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on459(); }
function t459() { return s?.clock?.ticks ?? 0; }
function h459(k) { return typeof h2752 === 'function' ? h2752('459|' + k) : .5; }
function fin459(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl459(v, a, b) { return Math.max(a, Math.min(b, v)); }
function calm459(key, fn) {
 const keep = Math.random; let a = Math.floor(h459('calm|' + key) * 4294967296) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
function relHero459(p, d, key) { if (!p || p.alive === false || typeof rel !== 'function') return; try { calm459('rel|' + key + '|' + p.id, () => rel(p, d)); } catch (e) { console.error(e); } }
function given459(p) { try { if (typeof given27536 === 'function') return given27536(p); } catch (e) {} return String(p?.name || '').split(' ')[0]; }
function label459(p) {
 let l = '';
 try { if (typeof kinLabel2757 === 'function') l = kinLabel2757(p) || ''; } catch (e) {}
 if (!l) l = p?.role || '';
 return String(l).toLowerCase();
}
function who459(p) { const l = label459(p); return given459(p) + (l ? ' (' + l + ')' : ''); }
// <м|ж> — человек n, {м|ж} — человек o, [м|ж] — герой; {A}… — подстановки.
function fill459(t, o = {}, n = null, m = null) {
 const f = s?.gender === 'f';
 return String(t || '')
  .replace(/\[([^\]|]*)\|([^\]]*)\]/g, (x, a, b) => f ? b : a)
  .replace(/<([^>|]*)\|([^>]*)>/g, (x, a, b) => n === 'f' ? b : a)
  .replace(/\{([^}|]*)\|([^}]*)\}/g, (x, a, b) => m === 'f' ? b : a)
  .replace(/\{([A-Z])\}/g, (x, k) => o[k] != null ? String(o[k]) : x);
}
function pick459(list, key) { return Array.isArray(list) ? list[Math.floor(h459('pick|' + key) * list.length) % list.length] : list; }
function key459(a, b) { a = String(a); b = String(b); return a < b ? a + '~' + b : b + '~' + a; }
function ids459(k) { return String(k).split('~'); }
function st459() { return s?.rel459 || null; }
function person459(id) { return (s?.people || []).find(p => p.id === id) || null; }
function jailed459(p) { return p?.custody145?.status === 'serving'; }
function traits459(p) { return p?.character43?.ids || []; }

// ---------- Круг ----------
function inCircle459(p) {
 if (!p || p.id === 'player' || p.alive === false) return false;
 try { if (typeof close350 === 'function' && close350(p)) return true; } catch (e) {}
 try { if (typeof kinTree27590 === 'function' && kinTree27590(p)) return true; } catch (e) {}
 return false;
}
function circle459() {
 const out = (s?.people || []).filter(inCircle459);
 out.sort((a, b) => fin459(b.bond) - fin459(a.bond) || String(a.id).localeCompare(String(b.id)));
 return out.slice(0, C459.circle);
}
function graph459() { try { return typeof kinGraph2757 === 'function' ? kinGraph2757() : kinGraph274(s); } catch (e) { return null; } }
function heroRel459(p) { try { return typeof kinRelation2757 === 'function' ? kinRelation2757(p) : null; } catch (e) { return null; } }
function heroParent459(p) { const r = heroRel459(p); return !!r && r.kind === 'blood' && r.u === 1 && r.d === 0; }
function partnerParent459(p) { const r = heroRel459(p); return !!r && r.kind === 'spouseKin' && /^(Свекровь|Свёкор|Свекор|Тёща|Теща|Тесть)$/.test(String(r.label || '')); }
// Кем люди друг другу приходятся: null — не знакомы.
function link459(a, b, g = graph459()) {
 if (!a || !b || a.id === b.id) return null;
 let r = null;
 try { r = g && typeof kinRelation274 === 'function' ? kinRelation274(g, a.id, b.id) : null; } catch (e) { r = null; }
 if (r?.kind === 'partner') return { k: r.status === 'former' ? 'former' : 'partner' };
 if (r?.kind === 'blood') {
  const n = r.u + r.d;
  let half = false;
  if (r.u === 1 && r.d === 1) {
   const pa = a.bio27?.parents || [], pb = b.bio27?.parents || [];
   if (pa.length >= 2 && pb.length >= 2 && pa.filter(x => pb.includes(x)).length === 1) half = true;
  }
  return { k: 'blood', n, half };
 }
 if (r?.kind === 'inlaw' || r?.kind === 'spouseKin') return { k: 'inlaw' };
 if (heroParent459(a) && partnerParent459(b) || heroParent459(b) && partnerParent459(a)) return { k: 'svat' };
 if (a.via347 === b.id || b.via347 === a.id || (a.knows347 || []).includes(b.id) || (b.knows347 || []).includes(a.id)) return { k: 'circle' };
 return null;
}
function axes459(p) { try { return typeof personAxes383 === 'function' ? personAxes383(p) : null; } catch (e) { return null; } }
function gap459(a, b) { try { const x = axes459(a), y = axes459(b); return x && y && typeof gap383 === 'function' ? fin459(gap383(x, y)) : 0; } catch (e) { return 0; } }
// Обычная близость пары — чистая функция по зерну.
function base459(a, b, L) {
 L = L === undefined ? link459(a, b) : L;
 if (!L) return null;
 const B = C459.base;
 let v = L.k === 'partner' ? B.partner : L.k === 'former' ? B.former : L.k === 'blood' ? (B.blood[Math.min(L.n, B.blood.length - 1)] ?? 8) + (L.half ? B.half : 0)
  : L.k === 'inlaw' ? B.inlaw : L.k === 'svat' ? B.svat : B.circle;
 v -= Math.max(0, gap459(a, b) - B.gapAt) * B.gapK;
 for (const p of [a, b]) for (const id of traits459(p)) v += fin459(B.traits[id]);
 v += (h459('base|' + key459(a.id, b.id)) - .5) * B.noise;
 return Math.round(cl459(v, -100, 100));
}
// Близость сейчас: хранимая или обычная.
function rel459v(a, b) {
 if (!a || !b) return null;
 const r = st459()?.p?.[key459(a.id, b.id)];
 if (r && on459()) return r.b;
 return base459(a, b);
}
function feudOf459(a, b) { const r = st459()?.p?.[key459(a.id, b.id)]; return !!r?.q && on459(); }
function word459(b, feud = true) { if (!feud && b < C459.feud) b = C459.feud; for (const [lim, w] of X459.words) if (b >= lim) return w; return X459.words[X459.words.length - 1][1]; }
// Ссора между знакомыми по кругам 347 — не «в семье».
function family459(a, b) { const L = link459(a, b); return !!L && L.k !== 'circle'; }
function months459(n) { n = Math.max(1, Math.round(n)); if (n >= 12) { const y = Math.floor(n / 12); return typeof years === 'function' ? years(y) : y + ' лет'; } const a = n % 100, b = n % 10; return n + ' ' + (a > 10 && a < 20 ? 'месяцев' : b === 1 ? 'месяц' : b >= 2 && b <= 4 ? 'месяца' : 'месяцев'); }
function grudge459(a, b) { return traits459(a).includes('trait-24') || traits459(b).includes('trait-24'); }

// ---------- Записи ----------
function rec459(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('rel459');
 try { log(title, text, 'Семья', false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('rel459'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function pairO459(a, b) { return { A: given459(a), B: given459(b), X: who459(a), Y: who459(b) }; }
function heroClose459(p) { try { return typeof close350 === 'function' && close350(p); } catch (e) { return false; } }
function feudRec459(a, b, why) {
 if (!heroClose459(a) && !heroClose459(b)) return;
 const o = pairO459(a, b), L = X459.rec.feudText[why] || X459.rec.feudText.words;
 rec459(fill459(family459(a, b) ? X459.rec.feud : X459.rec.feudOther, o), fill459(pick459(L, 'feud|' + key459(a.id, b.id) + '|' + t459()), o));
}
function mendRec459(a, b) {
 if (!heroClose459(a) && !heroClose459(b)) return;
 const o = pairO459(a, b);
 rec459(fill459(X459.rec.mend, o), fill459(pick459(X459.rec.mendText, 'mend|' + key459(a.id, b.id) + '|' + t459()), o));
}

// ---------- Сдвиг пары ----------
function shift459(a, b, d, why, o = {}) {
 const z = st459(); if (!z || !a || !b || a.id === b.id) return;
 const L = link459(a, b); if (!L) return;
 const k = key459(a.id, b.id), base = base459(a, b, L), r = z.p[k] || { b: base, t: t459(), why: null, q: 0 };
 let nb = cl459(Math.round(r.b + d), -100, 100);
 if (o.floor != null) nb = Math.max(nb, Math.min(r.b, o.floor));
 r.b = nb; r.t = t459(); if (why) r.why = why;
 z.p[k] = r;
 const adult = fin459(a.age) >= C459.adult && fin459(b.age) >= C459.adult;
 if (!r.q && r.b <= C459.feud && adult && !o.silent) { r.q = 1; r.qt = t459(); feudRec459(a, b, r.why || 'words'); }
 else if (r.q && r.b > C459.mend) { r.q = 0; r.qt = null; if (!o.silent) mendRec459(a, b); }
}

// ---------- Месяц ----------
function drift459(z) {
 for (const k of Object.keys(z.p)) {
  const [x, y] = ids459(k), a = person459(x), b = person459(y);
  if (!a || !b || a.alive === false || b.alive === false) { delete z.p[k]; continue; }
  const r = z.p[k], base = base459(a, b);
  if (base == null) { delete z.p[k]; continue; }
  const f = C459.drift * (grudge459(a, b) ? C459.grudge : 1);
  r.b = Math.round((r.b + (base - r.b) * f) * 10) / 10;
  if (Math.abs(r.b - base) < 1) r.b = base;
  if (r.q && r.b > C459.mend) { r.q = 0; r.qt = null; mendRec459(a, b); }
  if (!r.q && Math.abs(r.b - base) < C459.keepAt) delete z.p[k];
 }
}
function trim459(z) {
 const keys = Object.keys(z.p);
 if (keys.length <= C459.max) return;
 const rows = keys.map(k => { const [x, y] = ids459(k), a = person459(x), b = person459(y), base = a && b ? base459(a, b) : null; return [k, z.p[k].q ? 1000 : base == null ? -1 : Math.abs(z.p[k].b - base)]; });
 rows.sort((u, v) => u[1] - v[1] || (u[0] < v[0] ? -1 : 1));
 for (const [k] of rows.slice(0, keys.length - C459.max)) delete z.p[k];
}
function events459(z, ids) {
 const ev = s.fam340?.ev || [];
 for (const e of ev) {
  if (e.h == null || z.ev.includes(e.id)) continue;
  z.ev.push(e.id); if (z.ev.length > 60) z.ev.splice(0, z.ev.length - 60);
  const here = [...new Set([e.who, e.host, e.p2, ...(e.g || [])])].filter(id => ids.has(id) && !(e.k === 'funeral' && id === e.who)).map(person459).filter(Boolean);
  for (let i = 0; i < here.length; i++) for (let j = i + 1; j < here.length; j++) if (link459(here[i], here[j])) shift459(here[i], here[j], C459.fest, null, { silent: true });
 }
}
function estate459(e, ids) {
 const q = (typeof estates58 === 'function' ? estates58().cases || [] : []).find(c => c.person === e.who);
 const heirs = (q?.heirs || []).map(h => person459(h.person)).filter(p => p && ids.has(p.id) && fin459(p.age) >= C459.adult);
 let best = null;
 for (let i = 0; i < heirs.length; i++) for (let j = i + 1; j < heirs.length; j++) {
  const a = heirs[i], b = heirs[j], L = link459(a, b);
  if (!L || L.k !== 'blood' || L.n !== 2) continue;
  let p = 1; if (grudge459(a, b)) p *= 1.5; if (traits459(a).includes('trait-19') || traits459(b).includes('trait-19')) p *= 1.4;
  const u = h459('estate|' + e.id + '|' + key459(a.id, b.id)) / p;
  if (!best || u < best[0]) best = [u, a, b];
 }
 // Одно дело — не больше одной ссоры: пара с самым «злым» броском, шанс — один на дело.
 if (!best || h459('estate|' + e.id) >= C459.estate.p) return;
 const [, a, b] = best, D = C459.estate.d, d = D[0] + Math.floor(h459('ed|' + e.id) * (D[1] - D[0] + 1));
 const cur = rel459v(a, b); shift459(a, b, Math.min(-20, -d - cur), 'estate'); // до −d: ссора, а не просто холодок
}
// Наследство: дела estates58, где наследники уже названы (через 3 месяца после смерти), — один раз на дело.
function estates459(z, ids) {
 const cases = typeof estates58 === 'function' ? estates58().cases || [] : [];
 z.es ??= [];
 for (const q of cases) {
  if (!q || q.status === 'preparing' || !q.heirs?.length || !(fin459(q.created, -1) >= fin459(z.t0)) || z.es.includes(q.id)) continue;
  z.es.push(q.id); if (z.es.length > 40) z.es.splice(0, z.es.length - 40);
  estate459({ id: 'est|' + q.id, who: q.person }, ids);
 }
}
function care459(z, ids, t) {
 if (t % C459.care.every) return;
 for (const P of s.people || []) {
  const kin = P.alive && P.care338?.kin;
  if (!Array.isArray(kin) || !kin.length) continue;
  const H = kin.map(x => person459(x.id)).filter(p => p && p.alive);
  for (const h of H) if (ids.has(h.id) && ids.has(P.id)) shift459(h, P, C459.care.up, 'care', { silent: true });
  const others = (s.people || []).filter(c => c.alive && ids.has(c.id) && !H.includes(c) && fin459(c.age) >= 18 && (c.bio27?.parents || []).includes(P.id) && c.country === P.country && (!c.city18 || c.city18 === P.city18));
  for (const h of H) for (const c of others) {
   if (!ids.has(h.id) || !link459(h, c)) continue;
   const base = base459(h, c), cur = rel459v(h, c);
   // Уход отдаляет, но сам до ссоры не доводит: не ниже обычной − floor и не ниже порога ссоры.
   if (base != null && cur > Math.max(base - C459.care.floor, C459.feud + 1) && !feudOf459(h, c)) shift459(h, c, -Math.min(C459.care.down, cur - Math.max(base - C459.care.floor, C459.feud + 1)), 'care');
  }
 }
}
function quarrel459(z, list, t) {
 const y = s.year, at = Math.floor(h459('qm|' + y) * 12);
 if (fin459(s.clock?.month, (t % 12)) !== at || z.qy === y) return;
 z.qy = y;
 const adults = list.filter(p => fin459(p.age) >= C459.adult && !jailed459(p));
 let best = null, n = 0;
 for (let i = 0; i < adults.length && n < C459.quarrel.pairs; i++) for (let j = i + 1; j < adults.length && n < C459.quarrel.pairs; j++) {
  const a = adults[i], b = adults[j], L = link459(a, b);
  if (!L || L.k === 'partner' || feudOf459(a, b)) continue;
  n++;
  const gap = gap459(a, b);
  let p = C459.quarrel.p * (1 + gap * C459.quarrel.gapK);
  for (const x of [a, b]) for (const id of traits459(x)) { const v = fin459(C459.base.traits[id]); if (v < 0) p *= 1.25; else if (v > 0) p *= .85; }
  const cur = rel459v(a, b); if (cur > 50) p *= .5;
  const u = h459('q|' + y + '|' + key459(a.id, b.id));
  if (p > 0 && (!best || u / p < best[0])) best = [u / p, a, b, gap];
 }
 const yr = C459.quarrel.year; // без темпа и «тихого года» 277: ссор в семье и так немного
 if (!best || (h459('qy|' + y) + h459('qz|' + (y * 7 + 3))) % 1 >= yr) return; // сумма двух — ровнее одного хеша
 const [, a, b, gap] = best, D = C459.quarrel.d, d = D[0] + Math.floor(h459('qd|' + y + '|' + key459(a.id, b.id)) * (D[1] - D[0] + 1));
 const why = gap > .6 ? 'views' : pick459(X459.quarrelWhy, 'qw|' + y + '|' + key459(a.id, b.id));
 const cur = rel459v(a, b); shift459(a, b, Math.min(-20, -d - cur), why);
}
function waits459() { return (s?.pending || []).some(q => q?.type === 'rel459') || (s?.director277?.g?.held || []).some(h => h?.q?.type === 'rel459'); }
const famRe459 = /(289|291|298|300|303|307|311|324|338|339|363|410|445|452)$|^(kid|move)2781$|^(ask|board)342$/;
function famWaits459() { return (s?.pending || []).some(q => famRe459.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => famRe459.test(String(h?.q?.type || ''))); }
function heroAway459(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}
function busy459(p, t) { try { return typeof busy278 === 'function' && !!busy278(p, t); } catch (e) { return false; } }
function ask459(z, t) {
 if (s.age < C459.ask.age || (s.pending || []).length || waits459() || famWaits459() || heroAway459(t)) return;
 if (z.last != null && t - z.last < C459.ask.gap) return;
 for (const k of Object.keys(z.p).sort()) {
  const r = z.p[k]; if (!r.q || r.qt == null || t - r.qt < C459.ask.after) continue;
  if (r.ak != null && r.ak === r.qt) continue;
  const [x, y] = ids459(k), a = person459(x), b = person459(y);
  if (!a || !b || !a.alive || !b.alive || jailed459(a) || jailed459(b) || busy459(a, t) || busy459(b, t)) continue;
  if (!heroClose459(a) && !heroClose459(b)) continue;
  let p = C459.ask.p; try { if (typeof freq277 === 'function') p *= fin459(freq277('rel459'), 1); } catch (e) {}
  if (h459('ask|' + k + '|' + t) >= p) continue;
  const asker = fin459(a.bond) >= fin459(b.bond) ? a : b;
  r.ak = r.qt;
  s.pending.push({ type: 'rel459', k: 'mend', pair: k, n: asker.id, t });
  return;
 }
}
function month459() {
 if (!live459()) return;
 const t = t459();
 let z = st459();
 if (!z) {
  s.rel459 = { v: 459, t0: t, mt: t, p: {}, ev: (s.fam340?.ev || []).filter(e => e.h != null).map(e => e.id).slice(-60), es: [], last: null, n: 0, qy: s.year };
  return;
 }
 if (z.mt === t) return;
 z.mt = t; z.p ??= {}; z.ev ??= []; z.es ??= []; delete z.ask;
 const list = circle459(), ids = new Set(list.map(p => p.id));
 drift459(z);
 events459(z, ids);
 estates459(z, ids);
 care459(z, ids, t);
 quarrel459(z, list, t);
 trim459(z);
 ask459(z, t);
 for (const k of Object.keys(Z459.drop)) delete Z459.drop[k];
}
if (B459.autonomousMonth) autonomousMonth = function (...a) {
 const out = B459.autonomousMonth.apply(this, a);
 try { month459(); } catch (e) { window.__err459 = String(e && e.stack || e); console.error(e); }
 return out;
};
// Продолжение 274: пары — с заменой id; пары с новым героем — его собственные отношения (inner), их не храним.
if (B459.transformLife274) transformLife274 = function (F, O, R, deceasedId, ...rest) {
 const out = B459.transformLife274.call(this, F, O, R, deceasedId, ...rest);
 try {
  if (F && F !== O) {
   delete F.rel459;
   if (on459() && O?.rel459?.p && R?.id) {
    const map = { player: deceasedId, [R.id]: 'player' }, p = {};
    for (const [k, v] of Object.entries(O.rel459.p)) {
     const [x, y] = ids459(k).map(id => Object.prototype.hasOwnProperty.call(map, id) ? map[id] : id);
     if (x === 'player' || y === 'player' || x === y) continue;
     p[key459(x, y)] = { b: v.b, t: v.t, why: v.why ?? null, q: v.q ? 1 : 0, ...(v.qt != null ? { qt: v.qt } : {}) };
    }
    F.rel459 = { v: 459, t0: F.clock?.ticks ?? 0, mt: F.clock?.ticks ?? 0, p, ev: [], es: [], last: null, n: 0, qy: F.year };
   }
  }
 } catch (e) { console.error(e); }
 return out;
};
// Семейные окна других сборок ждут окна 459.
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || (on459() && waits459()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}

// ---------- Окно «Помирить» ----------
function skip459(q) {
 if (s.pending[0] === q) s.pending.shift();
 save();
 if (s.pending.length) return resolvePending();
 if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
 render();
}
function wrap459(q, fn) { return (...a) => { if (s.pending[0] !== q) return; s.pending.shift(); try { fn(...a); } catch (e) { window.__err459 = String(e && e.stack || e); console.error(e); } }; }
function mendOdds459(a, b) {
 const M = C459.mendOdds, r = st459()?.p?.[key459(a.id, b.id)];
 let p = M.base + (traits459(s).includes('trait-20') ? M.dip : 0) + ((fin459(a.bond, 50) + fin459(b.bond, 50)) / 2 - 50) * M.bond;
 if (r) p -= Math.max(0, C459.feud - r.b) * M.deep;
 if (grudge459(a, b)) p -= M.grudge;
 return Math.round(cl459(p, M.lo, M.hi) * 100) / 100;
}
function openWin459(q) {
 const z = st459(), r = z?.p?.[q.pair];
 const [x, y] = ids459(q.pair || ''), a = person459(x), b = person459(y);
 if (!on459() || !r?.q || !a || !b || !a.alive || !b.alive) return skip459(q);
 const N = q.n === b.id ? b : a, O = N === a ? b : a;
 const o = { ...pairO459(a, b), N: who459(N), O: who459(O), W: X459.why[r.why] || X459.why.words, D: months459(t459() - fin459(r.qt, t459() - 4)) };
 const W = X459.win, title = fill459(W.title, o);
 const text = fill459(pick459(W.text, 'w|' + q.pair + '|' + q.t), o, N.gender, O.gender) + fill459(W.textTail, o);
 const key = '459|mend|' + q.pair + '|' + q.t;
 const done = () => { z.last = t459(); z.n = fin459(z.n) + 1; };
 const talk = ok => {
  done();
  if (ok) {
   const base = base459(a, b), to = Math.max(C459.mendOdds.to, Math.min(fin459(base, 20), 20));
   shift459(a, b, to - r.b, 'mend', { silent: true });
   relHero459(a, { affection: 2 }, 'mok|' + q.t); relHero459(b, { affection: 2 }, 'mok2|' + q.t);
   rec459(title, fill459(pick459(X459.rec.mendOk, 'ok|' + q.pair + '|' + q.t), o));
  } else {
   relHero459(O, { strain: C459.fail.strain }, 'mno|' + q.t);
   rec459(title, fill459(pick459(X459.rec.mendNo, 'no|' + q.pair + '|' + q.t), o));
  }
 };
 const opts = [
  typeof chanceOpt436 === 'function'
   ? chanceOpt436(W.talk, key, mendOdds459(a, b), wrap459(q, ok => talk(ok)), { word: W.talkWord })
   : { label: W.talk, noTry351: true, fn: wrap459(q, () => talk(h2752(key) < mendOdds459(a, b))) },
  { label: fill459(W.side, { N: given459(N) }), hint: fill459(W.sideHint, { N: given459(N), O: given459(O) }, N.gender), noTry351: true, fn: wrap459(q, () => {
   done();
   relHero459(N, { affection: C459.side.aff }, 'side|' + q.t); relHero459(O, { strain: C459.side.strain, affection: C459.side.other }, 'side2|' + q.t);
   r.why = r.why || 'side';
   rec459(title, fill459(pick459(X459.rec.side, 'side|' + q.pair + '|' + q.t), o, N.gender, O.gender));
  }) },
  { label: W.stay, hint: W.stayHint, noTry351: true, fn: wrap459(q, () => {
   done();
   relHero459(N, { affection: C459.stay.aff }, 'stay|' + q.t);
   rec459(title, fill459(pick459(X459.rec.stay, 'stay|' + q.pair + '|' + q.t), o, N.gender, O.gender));
  }) }
 ];
 const vis = opts.map(x => String(x.label).replace(/\s+/g, ' ').trim());
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'rel459', area: 'Семья', build: () => ({ rows: [], need: [], more: [], main: vis.slice(0, 2), foot: vis.slice(2), text: false, sub: text, mainSecondary: true, moreHint: '' }) };
  try { return show(title, '', opts); } finally { nextCard273 = null; }
 }
 return show(title, text, opts);
}
window.openWin459 = openWin459;

// ---------- Последствия ----------
// Событие 340: гость в ссоре с виновником торжества (хозяином, второй стороной) не приходит; из двух гостей в ссоре
// приходит тот, кто ближе вам (bond). Провожатый ребёнка (ev.esc, ev.esc0) приходит всегда.
if (B459.guests340) guests340 = function (ev, T, ...r) {
 const out = B459.guests340.call(this, ev, T, ...r);
 try {
  if (!on459() || !st459()?.p || !Array.isArray(out)) return out;
  const subj = [ev.who, ev.host, ev.p2].filter(Boolean).map(person459).filter(Boolean);
  const drop = new Set(), keep = new Set([ev.esc, ev.esc0].filter(Boolean));
  for (const id of out) {
   const p = person459(id); if (!p || drop.has(id) || keep.has(id)) continue;
   if (subj.some(S => feudOf459(S, p))) { drop.add(id); continue; }
   for (const id2 of out) {
    if (id2 === id || drop.has(id2)) continue;
    const q = person459(id2); if (!q || !feudOf459(p, q)) continue;
    drop.add(keep.has(q.id) ? p.id : fin459(p.bond) < fin459(q.bond) ? p.id : q.id);
    if (drop.has(p.id)) break;
   }
  }
  if (!drop.size) return out;
  if (ev?.id) Z459.drop[ev.id] = [...drop];
  return out.filter(id => !drop.has(id));
 } catch (e) { console.error(e); return out; }
};
if (B459.told340) told340 = function (z, e, ...r) {
 const head = s.log?.[0];
 const out = B459.told340.call(this, z, e, ...r);
 try {
  const d = e?.id && Z459.drop[e.id];
  if (on459() && d && s.log?.[0] && s.log[0] !== head) {
   const p = person459(d[0]);
   if (p) s.log[0].text = String(s.log[0].text || '') + fill459(X459.guestTail, { N: given459(p) }, p.gender);
  }
  if (e?.id) delete Z459.drop[e.id];
 } catch (err) { console.error(err); }
 return out;
};
// «Праздничный стол» 339: как ладят родители с обеих сторон.
function svats459() {
 const hp = (s.people || []).filter(p => p.alive && heroParent459(p)), pp = (s.people || []).filter(p => p.alive && partnerParent459(p));
 let best = null;
 for (const a of hp) for (const b of pp) { const v = rel459v(a, b); if (v == null) continue; if (!best || Math.abs(v) > Math.abs(best[2])) best = [a, b, v]; }
 return best;
}
if (B459.log) log = function (title, text, ...r) {
 try {
  if (on459() && st459() && typeof title === 'string' && /^Праздничный стол$/.test(title)) {
   const sv = svats459();
   if (sv) {
    const [a, b, v] = sv, P = typeof currentPartner === 'function' ? currentPartner() : null, f = P?.gender === 'f';
    const o = { A: given459(a), B: given459(b), W: P?.married ? (f ? X459.svatW.wife : X459.svatW.husband) : (f ? X459.svatW.pf : X459.svatW.pm) };
    if (v >= C459.svat.warm) text = String(text || '') + fill459(X459.svatWarm, o);
    else if (v <= C459.svat.cold) text = String(text || '') + fill459(X459.svatCold, o);
   }
  }
 } catch (e) { console.error(e); }
 return B459.log.call(this, title, text, ...r);
};
// Смены 338: кто ближе к родителю, соглашается охотнее; кто в ссоре с тем, кто уже на сменах, — неохотнее.
if (B459.kinOdds338) kinOdds338 = function (P, q, ...r) {
 const p = B459.kinOdds338.call(this, P, q, ...r);
 try {
  if (!on459() || !st459() || !P || !q) return p;
  const K = elder338Cfg.kin, v = rel459v(P, q), base = base459(P, q);
  let d = v != null && base != null ? (v - base) * C459.odds338.k : 0;
  if ((P.care338?.kin || []).some(x => { const o = person459(x.id); return o && o.id !== q.id && feudOf459(o, q); })) d -= C459.odds338.feud;
  return Math.max(K.min, Math.min(K.max, p + d));
 } catch (e) { return p; }
};

// ---------- Экран ----------
function pairsOf459(p) {
 const rows = [];
 for (const q of circle459()) {
  if (q.id === p.id) continue;
  const L = link459(p, q); if (!L) continue;
  const v = rel459v(p, q); if (v == null) continue;
  const r = st459()?.p?.[key459(p.id, q.id)];
  rows.push({ q, v, why: r?.why || null, feud: !!r?.q });
 }
 rows.sort((a, b) => Math.abs(b.v) - Math.abs(a.v) || String(a.q.id).localeCompare(String(b.q.id)));
 return rows;
}
if (B459.personSections42) personSections42 = function (p, ...rest) {
 const out = B459.personSections42.call(this, p, ...rest);
 try {
  if (!on459() || !p || p.id === 'player' || p.alive === false || !st459() || typeof section20 !== 'function') return out;
  let kin = false; try { kin = typeof kinTree27590 === 'function' && kinTree27590(p); } catch (e) {}
  if (!kin && fin459(p.inner?.trust) < C459.card.trust) return out;
  const rows = pairsOf459(p).slice(0, C459.card.max).map(x => fact20(who459(x.q), word459(x.v, x.feud) + (x.why && X459.why[x.why] && (x.feud || Math.abs(x.v) >= 20) ? ' · ' + X459.why[x.why] : '')));
  out.push(section20(X459.card.title, rows.length ? rows : [fact20(X459.card.title, X459.card.none)]));
 } catch (e) { console.error(e); }
 return out;
};
function feudList459() {
 const z = st459(); if (!z?.p) return [];
 const out = [];
 for (const k of Object.keys(z.p).sort()) {
  if (!z.p[k].q) continue;
  const [x, y] = ids459(k), a = person459(x), b = person459(y);
  if (a?.alive && b?.alive && family459(a, b)) out.push(who459(a) + ' и ' + who459(b) + (X459.why[z.p[k].why] ? ' — ' + X459.why[z.p[k].why] : ''));
 }
 return out;
}
window.feudList459 = feudList459;
if (B459.kinMenu339) {
 kinMenu339 = function (...a) {
  if (!on459()) return B459.kinMenu339.apply(this, a);
  const L = feudList459();
  if (!L.length) return B459.kinMenu339.apply(this, a);
  const sh = show;
  show = function (title, text, ...r) { show = sh; return sh.call(this, title, fill459(X459.kin, { L: L.join('; ') }) + (text ? '\n\n' + text : ''), ...r); };
  try { return B459.kinMenu339.apply(this, a); } finally { show = sh; }
 };
 window.kinMenu339 = kinMenu339;
}
// Записи 459 — ключ режиссёра по паре (весь заголовок), а не общий на все пары.
if (typeof titleKey277 === 'function') { const tk459 = titleKey277; titleKey277 = function (title, ...r) { if (typeof title === 'string' && /^(Ссора в семье|Поссорились|Помирились|Помирить) · /.test(title)) return title.slice(0, 120); return tk459.call(this, title, ...r); }; }
try { cooldown277.push([/^Поссорились · /, 0]); yearPhrases277.push([/^Поссорились · /, () => '']); } catch (e) {}
window.rel459v = rel459v; window.base459 = base459; window.shift459 = shift459; window.month459 = month459; window.circle459 = circle459;
