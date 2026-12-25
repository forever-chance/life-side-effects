'use strict';
// 542 «События и тексты». Три части раздела «события и тексты» остатка бэклога:
//   1. Голос персонажа, место и время. Законченная встреча 53 с человеком (не близость наедине): иногда — реплика человека
//      в «ёлочках» голосом его первой черты (277.2, 277.2.1), по возрасту (ребёнок, подросток, пожилой) и по тому, как прошла
//      встреча (исход 277m); иногда — место и время одной фразой впереди: «Октябрьский вечер, Казань, прохладно.» (месяц,
//      вечер или день по сцене 277m, город, погода по нормам января и июля — как строка города 453).
//   2. Развилка при жизни (хвост 439 и 476): через годы после вашей развилки 306 — письмо из прежнего города от того, кто там
//      остался; письмо от того, кто уехал, а вы остались; случайная встреча с бывшим в вашем городе (своя семья, дети или
//      по-прежнему один); вопрос вашего ребёнка 10–17 о том, почему тогда так вышло. Одна запись, раз в полтора-два с половиной
//      года, не больше шести за жизнь; люди и места — только из того, что игра хранит.
//   3. Перелом 379 «оставить как есть» получает отзвук в смысле 281.1: год после такого выбора — слагаемое обычного уровня
//      настроения (+0,5 «стало спокойнее», у тревожных, пессимистов, самокритичных и амбициозных — −0,5 «сомневаетесь»),
//      строка в «Почему настроение такое» 351.
// Под navigator.webdriver всё — только с window.__ev542On. Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.

const B542 = {};
for (const k of ['finishTask', 'autonomousMonth', 'moodBase27545', 'moodParts351', 'transformLife274'])
 B542[k] = typeof window[k] === 'function' ? window[k] : null;
const C542 = cfg542, X542 = T542;
const Z542 = { mute: false };

function on542() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__ev542On; } catch (e) { return true; } }
function live542() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on542(); }
function t542() { return s?.clock?.ticks ?? 0; }
function h542(k) { return typeof h2752 === 'function' ? h2752('542|' + k) : .5; }
function fin542(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function pick542(list, key) { return Array.isArray(list) && list.length ? list[Math.floor(h542(key) * list.length) % list.length] : ''; }
function fill542(text, p, o = {}) {
 return String(text ?? '')
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, m, f) => p?.gender === 'f' ? f : m)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function yrs542(n) {
 n = Math.max(1, Math.round(n)); const a = n % 10, b = n % 100, W = X542.yr;
 return n + ' ' + (a === 1 && b !== 11 ? W[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? W[1] : W[2]);
}
function city542() { try { return typeof residenceCity === 'function' ? residenceCity() : s.housing?.city || ''; } catch (e) { return ''; } }
function alive542(id) { return id == null ? null : (s.people || []).find(p => p && p.id === id && p.alive !== false) || null; }
function rel542(p, d) { const f = () => { try { rel(p, d); } catch (e) {} }; return typeof calm282 === 'function' ? calm282(f) : f(); }

// ---------- 1. Голос персонажа ----------
function voiceKey542(p) {
 const A = C542.age, age = fin542(p?.age, 30);
 if (age < A.kid) return 'kid';
 if (age < A.teen) return 'teen';
 if (age >= A.old) return 'old';
 const ids = p?.character43?.ids || [];
 for (const id of ids) if (C542.voice[id]) return C542.voice[id];
 return 'calm';
}
function voice542(p, kind, key) {
 const V = X542.v[voiceKey542(p)] || X542.v.calm;
 return fill542(pick542(V[kind] || V.good, key), p);
}
window.voice542 = voice542;
function tier542(p) {
 const L = window.__meet277mLast;
 const t = L && L.pid === p.id ? L.tier : 'good';
 return t === 'bad' ? 'bad' : t === 'meh' ? 'meh' : 'good';
}
// Место и время одной фразой (только чтение).
function temp542(cc, city, m) {
 let g = null;
 try { g = typeof cityGeo288 === 'function' && city ? cityGeo288(city) : null; if (g && typeof districtCities288 !== 'undefined' && districtCities288[city]?.[0] !== cc) g = null; } catch (e) { g = null; }
 if (!g || !Number.isFinite(g.jan) || !Number.isFinite(g.jul)) return null;
 const peak = g.jul >= g.jan ? 6 : 0, mid = (g.jan + g.jul) / 2, amp = Math.abs(g.jul - g.jan) / 2;
 return Math.round(mid + amp * Math.cos(2 * Math.PI * (m - peak) / 12));
}
function place542(scene, key) {
 const city = city542(); if (!city) return '';
 const m = ((fin542(s.clock?.month) % 12) + 12) % 12, t = temp542(s.country, city, m); if (t == null) return '';
 const w = (C542.temp.find(x => t <= x[0]) || C542.temp[C542.temp.length - 1])[1];
 const when = C542.evening.includes(scene) ? X542.when.evening : X542.when.day;
 return fill542(X542.place, null, { M: X542.month[m], W: when, C: city, T: X542.w[w] });
}
window.place542 = place542;
function touch542(e, text) {
 const old = e.text; e.text = text;
 try { const cp = e.timeline88Id != null ? s.timeline88?.events?.[e.timeline88Id] : null; if (cp && cp.text === old) cp.text = text; } catch (er) {}
}
if (B542.finishTask) finishTask = function (t, ...a) {
 if (!t || t.kind !== 'meeting53' || !live542() || t.state === 'completed' || t.state === 'cancelled') return B542.finishTask.call(this, t, ...a);
 const head = s.log?.[0];
 const out = B542.finishTask.call(this, t, ...a);
 try {
  if (t.state !== 'completed') return out;
  const cfg = typeof meetingKinds53 === 'object' ? meetingKinds53[t.meeting53] : null; if (!cfg || cfg.intimate) return out;
  const p = alive542(t.person53); if (!p) return out;
  let e = null; for (const x of s.log || []) { if (x === head) break; if (String(x.text || '').includes(p.name)) { e = x; break; } }
  if (!e || e.v542) return out;
  e.v542 = 1;
  const L = window.__meet277mLast, scene = L && L.pid === p.id ? L.scene : '', key = 'm|' + (t.id || '') + '|' + t542();
  let text = String(e.text || '');
  if (h542(key + '|p') < C542.meet.place && !C542.meet.noPlace.includes(scene)) { const pl = place542(scene, key); if (pl) text = pl + ' ' + text; }
  if (h542(key + '|v') < C542.meet.voice) {
   const home = typeof livesWith75 === 'function' ? livesWith75(p) : !!p.cohabit;
   text = text.replace(/\s*$/, '') + ' ' + fill542(pick542(home ? X542.introHome : X542.intro, key + '|i'), p, { N: p.name }) + voice542(p, tier542(p), key + '|l');
  }
  if (text !== e.text) touch542(e, text);
 } catch (er) { console.error(er); }
 return out;
};

// ---------- 2. Развилка при жизни ----------
function z542() { return s?.ev542 && s.ev542.v === 542 ? s.ev542 : null; }
function forks542(kinds) { return (s.forks306?.list || []).filter(r => r && r.by === 'player' && kinds.includes(r.kind) && Number.isFinite(Number(r.t))); }
function kidsOf542(p) { return (s.people || []).filter(q => q && q.alive !== false && Array.isArray(q.bio27?.parents) && q.bio27.parents.includes(p.id) && !q.bio27.parents.includes('player')).length; }
function kidsW542(n) { return n <= X542.kidsW.length ? X542.kidsW[n - 1] : fill542(X542.kidsN, null, { X: n }); }
function cands542(z, t) {
 const T = C542.tail, out = [], here = city542(), done = new Set(z.done || []);
 // письмо из прежнего города
 for (const r of forks542(T.kinds.letter)) {
  const dt = t - fin542(r.t), a = r.alt?.[0]; if (dt < T.letter.from || dt > T.letter.to || !a?.city || done.has('l|' + r.i)) continue;
  if (a.city === here && a.cc === s.country) continue;
  let best = null;
  for (const p of s.people || []) {
   if (!p || p.alive === false || fin542(p.age) < 14 || p.city18 !== a.city || (a.cc && p.country !== a.cc)) continue;
   const kin = typeof relative2757 === 'function' && relative2757(p);
   if (!kin && fin542(p.bond) < T.letter.bond) continue;
   if (!best || fin542(p.bond) > fin542(best.bond)) best = p;
  }
  if (best) out.push({ k: 'l', r, p: best, C: a.city, dt });
 }
 // письмо от уехавшего
 for (const r of forks542(T.kinds.stay)) {
  const dt = t - fin542(r.t), p = alive542(r.who?.[0]); if (!p || dt < T.stay.from || dt > T.stay.to || done.has('s|' + r.i)) continue;
  if (p.country === s.country && (!p.city18 || p.city18 === here)) continue;
  if (fin542(p.bond) < T.stay.bond && !(typeof relative2757 === 'function' && relative2757(p))) continue;
  const C = p.country !== s.country ? countries?.[p.country]?.name || p.city18 : p.city18;
  if (C) out.push({ k: 's', r, p, C, dt });
 }
 // встреча с бывшим
 const P = typeof currentPartner === 'function' ? currentPartner() : null;
 for (const r of forks542(T.kinds.ex)) {
  const dt = t - fin542(r.t), p = alive542(r.who?.[0]); if (!p || dt < T.ex.from || dt > T.ex.to || done.has('e|' + r.i)) continue;
  if (p.role !== 'Бывший партнер' || P && P.id === p.id || p.country !== s.country || p.city18 !== here) continue;
  out.push({ k: 'e', r, p, dt });
 }
 // вопрос ребёнка
 const kids = typeof kidsHome298 === 'function' ? kidsHome298().filter(q => q && fin542(q.age) >= T.kid.age[0] && fin542(q.age) <= T.kid.age[1]) : [];
 if (kids.length) for (const r of forks542(T.kinds.kid)) {
  const dt = t - fin542(r.t); if (dt < T.kid.from || done.has('k|' + r.i)) continue;
  const kk = r.kind === 'moveCity' ? 'move' : r.kind, a = r.alt?.[0];
  if (kk === 'move' && !a?.city) continue;
  const c = kids[Math.floor(h542('kid|' + r.i) * kids.length) % kids.length];
  out.push({ k: 'k', r, p: c, kk, C: a?.city || '', dt });
 }
 return out;
}
window.cands542 = cands542;
function rec542(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('ev542');
 try { log(title, text, X542.tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('ev542'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function tail542(c, t) {
 const p = c.p, key = c.k + '|' + c.r.i + '|' + t, Y = yrs542(c.dt / 12);
 if (c.k === 'l') {
  const U = X542.letter;
  const text = fill542(U.lead, p, { N: p.name, C: c.C }) + pick542(U.body, key + '|b') + ' ' + fill542(U.since, p, { Y }) + ' ' + voice542(p, 'letter', key + '|v');
  if (!rec542(fill542(U.title, p, { N: p.name }), text)) return false;
  rel542(p, { affection: 1 }); try { if (typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {}
  return true;
 }
 if (c.k === 's') {
  const U = X542.stay;
  const text = fill542(U.lead, p, { N: p.name, C: c.C }) + fill542(pick542(U.body, key + '|b'), p) + ' ' + fill542(U.since, p, { Y }) + ' ' + voice542(p, 'letter', key + '|v');
  if (!rec542(fill542(U.title, p, { N: p.name }), text)) return false;
  rel542(p, { affection: 1 }); try { if (typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {}
  return true;
 }
 if (c.k === 'e') {
  const U = X542.ex, n = kidsOf542(p);
  let taken = false; try { taken = typeof taken27584 === 'function' ? taken27584(p) : !!p.agency55?.partner; } catch (e) {}
  const fam = taken ? (n ? fill542(U.famKids, p, { K: kidsW542(n) }) : fill542(U.fam, p)) : n ? fill542(U.kids, p, { K: kidsW542(n) }) : fill542(U.alone, p);
  const text = fill542(pick542(U.where, key + '|w'), p, { N: p.name }) + ' ' + fill542(U.since, p, { Y }) + ' ' + fam + ' ' + pick542(U.talk, key + '|t') + ' ' + fill542(U.bye, p, { N: p.name }) + voice542(p, 'ex', key + '|v');
  if (!rec542(fill542(U.title, p, { N: p.name }), text)) return false;
  try { remember(p, 'Случайно встретились через ' + Y + ' после расставания.'); } catch (e) {}
  return true;
 }
 if (c.k === 'k') {
  const U = X542.kid, A = s.gender === 'f' ? U.mom : U.dad;
  const q = fill542(pick542(U.q[c.kk] || U.q.move, key + '|q'), p, { A, C: c.C });
  const text = fill542(U.ask, p, { N: p.name }) + q + ' ' + pick542(U.ans, key + '|a');
  if (!rec542(fill542(U.title, p, { N: p.name }), text)) return false;
  rel542(p, { trust: 1 });
  return true;
 }
 return false;
}
function month542() {
 if (!live542()) return;
 const t = t542();
 let z = z542();
 if (!z) { s.ev542 = { v: 542, t0: t, mt: t, last: t, n: 0, done: [], tr: -99 }; return; }
 if (z.mt === t) return;
 z.mt = t;
 const T = C542.tail;
 if (fin542(s.age) < T.age || fin542(z.n) >= T.max || t - fin542(z.tr, -99) < 3) return;
 const gap = T.gap[0] + Math.floor(h542('gap|' + fin542(z.n)) * (T.gap[1] - T.gap[0] + 1));
 if (t - fin542(z.last, t) < gap) return;
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return; } catch (e) {}
 if (h542('p|' + t) >= T.p) return;
 const L = cands542(z, t); if (!L.length) return;
 const c = L[Math.floor(h542('c|' + t) * L.length) % L.length];
 z.tr = t;
 if (!tail542(c, t)) return;
 z.done = [...(z.done || []), c.k + '|' + c.r.i].slice(-60);
 z.last = t; z.n = fin542(z.n) + 1;
}
if (B542.autonomousMonth) autonomousMonth = function (...a) {
 const out = B542.autonomousMonth.apply(this, a);
 try { month542(); } catch (e) { window.__err542 = String(e && e.stack || e); console.error(e); }
 return out;
};

// ---------- 3. Отзвук «оставить как есть» ----------
function keepRow542() {
 if (Z542.mute || !live542()) return null;
 const H = s.turn379?.hist; if (!Array.isArray(H)) return null;
 const t = t542(), K = C542.keep;
 const e = [...H].reverse().find(x => x && x.c === 'keep' && Number.isFinite(Number(x.t)));
 if (!e || t - Number(e.t) > K.months || t - Number(e.t) < 0) return null;
 const ids = s.character43?.ids || [];
 const doubt = ids.some(id => K.doubt.includes(id));
 return { k: 'keep542', label: doubt ? X542.keep.doubt : X542.keep.calm, v: doubt ? -K.v : K.v };
}
window.keepRow542 = keepRow542;
if (B542.moodBase27545) moodBase27545 = function (...a) {
 const T = B542.moodBase27545.apply(this, a);
 try { const r = keepRow542(); return r ? T + r.v : T; } catch (e) { console.error(e); return T; }
};
if (B542.moodParts351) moodParts351 = function (...a) {
 const R1 = B542.moodParts351.apply(this, a);
 try {
  const r = keepRow542(); if (!R1 || !r) return R1;
  Z542.mute = true; let R0; try { R0 = B542.moodParts351.apply(this, a); } finally { Z542.mute = false; }
  if (!R0 || !Array.isArray(R0.rows)) return R1;
  const rows = R0.rows.filter(x => x.k !== 'rest'); rows.push(r);
  const rest = fin542(R1.T) - rows.reduce((n, x) => n + fin542(x.v), 0);
  if (Math.abs(rest) > 1e-9) rows.push({ k: 'rest', label: (R0.rows.find(x => x.k === 'rest') || {}).label || 'Прочее', v: rest });
  return { T: R1.T, rows };
 } catch (e) { console.error(e); return R1; }
};

if (B542.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B542.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.ev542) delete F.ev542; } catch (e) {}
 return out;
};

// Записи развилки при жизни — обычные, ключ — весь заголовок.
try { if (typeof recordRules277 !== 'undefined' && Array.isArray(recordRules277)) recordRules277.unshift(['ordinary', { fn: 'ev542' }]); } catch (e) {}
try { if (typeof cfg478 === 'object' && Array.isArray(cfg478.key) && !cfg478.key.includes('ev542')) cfg478.key.push('ev542'); } catch (e) {}
Object.assign(window, { month542, tail542, on542 });
