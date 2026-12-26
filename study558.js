'use strict';
// 558 «Учёба и занятия II». Числа и тексты — study558-data.js.
//   1. Развилка в школе по странам (track558Country): в Германии после начальной — гимназия / реальная школа / Hauptschule,
//      в Корее — общая / спец-школа / профильная старшая школа, в остальных — профиль старших классов (естественный,
//      технический, гуманитарный, общий); в США, Канаде, Австралии выбора нет. Окно через шлюз 277b (study558-win.js):
//      родители предлагают своё (по оценкам и предметам 320), другое — «Уговорить · согласятся N%» (chance436 = исход),
//      строгий родитель 289 иногда решает сам (зеркало 324). Выбор — s.school.track558 и s.study558.trk; читают его
//      поступление (обёртка admGrade320: гимназия и спец-школа — плюс, Hauptschule и профильная — минус, профиль —
//      плюс к своим направлениям и минус к чужим), колледж 505/506 (обёртка wantCollege506: реальная, Hauptschule и
//      профильная — естественный путь в колледж и Ausbildung), давление 494 (спец-школа в Корее — усталость в месяцы
//      перед сунын и +1 к баллу — обёртка bonus494).
//   2. Свой исследовательский проект (взрослый с дипломом бакалавра и выше, не в аспирантуре): полгода по 4 или 8 ч,
//      шанс на кнопке = исход, итог — публикация в experience.projects и навык 318 по специальности диплома; научный
//      кружок у школьника и студента — весной олимпиада (призы — плюс при поступлении).
//   3. Свой общественный проект (субботник, сбор денег, школьная газета, студенческий совет, двор) — своя инициатива, не
//      волонтёрство 348: часы, шанс на кнопке = исход, друзья в городе ближе, иногда новый знакомый.
//   4. Огород: где огороды держат (garden558Country) или у кого своё жильё — сезон весна–осень, 4 ч в неделю, урожай в
//      июле–сентябре — строка «Огород: урожай» во внешних lines27514 (экономия на еде), monthlyBudget — at27514(1),
//      зачисление после месяца внутри lifestyleBase282.monthlyFinance; жара 552 и весенние заморозки (по зерну мира) —
//      урожай меньше. Сумма на тике — чистая harvest558(): прогноз = факт.
// Под navigator.webdriver всё — только с window.__study558On (без флага s побайтово). Отрисовка и окна не пишут в s,
// Math.random игры не тратится (h2752, chance436), верхних let/var нет.

const B558 = {};
for (const k of ['autonomousMonth', 'advanceMonth', 'actionCatalog24', 'schedule23', 'week276', 'monthlyBudget', 'lines27514',
 'admGrade320', 'wantCollege506', 'bonus494', 'transformLife274', 'items27576'])
 B558[k] = typeof window[k] === 'function' ? window[k] : null;
const C558 = cfg558, X558 = T558;
const Z558 = { inM: 0 };

function on558() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__study558On; } catch (e) { return true; } }
function live558() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on558(); }
function t558() { return s?.clock?.ticks ?? 0; }
function fin558(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl558(v, a, b) { return Math.max(a, Math.min(b, v)); }
function h558(k) { return typeof h2752 === 'function' ? h2752('558|' + k) : .5; }
function fill558(t, o = {}, pg) {
 const hf = s?.gender === 'f', pf = pg === 'f';
 return String(t ?? '').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g, (m, a, b) => hf ? b : a)
  .replace(/<([^<>|]*)\|([^<>]*)>/g, (m, a, b) => pf ? b : a)
  .replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] ?? '');
}
function z558() { return s.study558 ??= { v: 558, t0: t558(), mt: -1, n: 0, pubs: 0, ol: 0, adm: 0, paidT: -1 }; }
function zr558() { return s?.study558 || null; }
function away558(t) { try { return typeof heroAway416 === 'function' ? heroAway416(t) : null; } catch (e) { return null; } }
function sick558() { try { return typeof sickNow92 === 'function' && sickNow92() || !!s.illness; } catch (e) { return false; } }
function city558() { try { return typeof residenceCity === 'function' ? residenceCity() : s?.housing?.city || ''; } catch (e) { return s?.housing?.city || ''; } }
function rec558(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('study558');
 try { log(title, text, X558.tag); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('study558'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
// 558 по проверке: записи, которые приходят каждый год, — вариант по зерну года, подряд не тот же (L — [заголовок, текст, …варианты]).
function pickTx558(k, L, y) {
 const list = L.slice(1), z = z558(), last = (z.tx ??= {})[k];
 let i = Math.floor(h558('tx|' + k + '|' + y) * list.length) % list.length;
 if (list.length > 1 && i === last) i = (i + 1) % list.length;
 z.tx[k] = i;
 return list[i];
}
function money558(v) { return typeof money === 'function' ? money(v).replace(' ', '\u00a0') : String(Math.round(v)); }
function close558() { if (typeof closeModal === 'function' && typeof $ === 'function' && $('#modal')?.open) closeModal(); }
try { if (typeof src351 !== 'undefined' && Array.isArray(src351) && !src351.some(x => x && x[0] === 'study558')) src351.unshift(['study558', X558.src351]); } catch (e) {}
try { if (on558() && typeof cfg478 === 'object' && Array.isArray(cfg478.key) && !cfg478.key.includes('study558')) cfg478.key.push('study558'); } catch (e) {}
try { if (on558() && typeof cfg478 === 'object' && cfg478.fam instanceof RegExp && !/study558/.test(cfg478.fam.source)) cfg478.fam = new RegExp(cfg478.fam.source.replace(/\)\$$/, '|study558)$')); } catch (e) {}

// ---------- 1. Развилка в школе ----------
function sys558(cc = s?.country) { const r = track558Country[cc]; return r && r.sys !== 'none' ? r : null; }
function trk558() { return zr558()?.trk || null; }
function kindName558(k, sys) { return k === 'gen' && sys === 'prof' ? X558.kindsGen.prof : X558.kinds[k] || k; }
function parents558() { try { return typeof homeParents298 === 'function' ? homeParents298().filter(Boolean) : []; } catch (e) { return []; } }
function ptype558(P) { try { return P && typeof parentType289 === 'function' ? parentType289(P) : 'calm'; } catch (e) { return 'calm'; } }
function subj558() { const o = {}; try { if (typeof subjects320 === 'function') for (const x of subjects320(s)) o[x.k] = x.v; } catch (e) {} return o; }
function pref558(sys) {
 const g = fin558(s.school?.grades, 60), P = C558.track.pref;
 if (sys === 'de') return g >= P.de.gym ? 'gym' : g >= P.de.real ? 'real' : 'haupt';
 if (sys === 'kr') return g >= P.kr.spec ? 'spec' : g >= P.kr.gen ? 'gen' : 'voc';
 const S = subj558(), sc = { tech: fin558(S.math, g), nat: fin558(S.sci, g), hum: (fin558(S.lang, g) + fin558(S.hist, g)) / 2 };
 const best = Object.entries(sc).sort((a, b) => b[1] - a[1] || (h558('pf|' + a[0]) - h558('pf|' + b[0])))[0];
 return best[1] - g < 3 && h558('gen|' + fin558(s.birthYear)) < .5 ? 'gen' : best[0];
}
function odds558(k, sys, P) {
 const O = C558.track.odds, g = fin558(s.school?.grades, 60);
 let p = O.base + (O[ptype558(P)] || 0) + O.grade * (g - 60);
 if (k === 'spec' && g < C558.track.pref.kr.spec - 7) p += O.spec;
 return cl558(p, .05, .95);
}
function setTrack558(k, sys, by, which) {
 const z = z558(), cc = s.country, x = { k, sys, cc, t: t558(), by };
 z.trk = x; if (s.school) s.school.track558 = { ...x };
 const R = X558.track.rec[which || by] || X558.track.rec.pick;
 rec558(fill558(R[0], { H: X558.track.title[sys], K: kindName558(k, sys) }), fill558(R[1], { K: kindName558(k, sys) }));
}
function trackDue558() {
 const sys = sys558(); if (!sys || !s.school || s.school.left452 || s.age >= 18 || trk558()) return null;
 return fin558(s.age) >= sys.age ? sys : null;
}
function famOther558() {
 try { if (typeof famOther532 === 'function') return famOther532('558'); } catch (e) {}
 try { return typeof famWait478 === 'function' && famWait478() && !(s.pending || []).some(q => q?.type === 'study558'); } catch (e) { return false; }
}
function trackMonth558(z, T) {
 const sys = trackDue558(); if (!sys) return;
 const S = sys.sys, P = parents558()[0] || null;
 // Старое сохранение: возраст выбора давно прошёл — тихо, по оценкам, без окна.
 if (z.t0 === T && fin558(s.age) > sys.age) { const x = { k: pref558(S), sys: S, cc: s.country, t: T, by: 'old' }; z.trk = x; s.school.track558 = { ...x }; return; }
 if (z.trAsk != null) {
  if (T - z.trAsk < C558.track.wait) return;
  s.pending = (s.pending || []).filter(q => q?.type !== 'study558');
  return setTrack558(pref558(S), S, P ? 'par' : 'auto');
 }
 // 558 по проверке: возраст выбора прошёл раньше, чем окно успело прийти (переехали из страны, где выбирают позже, семейные
 // окна держали очередь) — без окна «Начальная школа заканчивается» в 15 лет: так сложилось, по оценкам.
 if (fin558(s.age) > sys.age) return setTrack558(pref558(S), S, 'auto');
 if (P && ptype558(P) === 'strict' && h558('par|' + fin558(s.birthYear) + '|' + S) < .35) return setTrack558(pref558(S), S, 'par');
 if (famOther558() || (s.pending || []).length) return;
 z.trAsk = T;
 s.pending.push({ type: 'study558', k: 'track', y: s.year });
}
function openWin558(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !live558()) return skip();
 const sys = trackDue558(); if (q.k !== 'track' || !sys) return skip();
 const S = sys.sys, P = parents558()[0] || null, pref = pref558(S), W = X558.track, T0 = fin558(zr558()?.trAsk, t558());
 const done = fn => (...x) => { if (s.pending[0] !== q) return; s.pending.shift(); fn(...x); };
 const opts = [];
 for (const k of C558.track.kinds[S]) {
  const K = kindName558(k, S);
  if (!P || k === pref) opts.push({ label: fill558(W.pick, { K }), hint: P ? W.hintPref : (k === 'spec' ? W.hintSpec : ''), noTry351: true, fn: done(() => setTrack558(k, S, 'pick')) });
  else if (typeof chanceOpt436 === 'function') opts.push(chanceOpt436(fill558(W.ask, { K }), '558|tr|' + T0 + '|' + k, odds558(k, S, P), done(ok => ok ? setTrack558(k, S, 'pick', 'ok') : setTrack558(pref, S, 'par', 'no')), { word: W.word }));
 }
 if (P) opts.push({ label: W.trust, noTry351: true, fn: done(() => setTrack558(pref, S, 'par')) });
 const text = W.text[S] + '\n\n' + (P ? fill558(W.pref, { K: kindName558(pref, S) }) : W.noPar);
 return show(W.title[S], text, opts);
}
window.openWin558 = openWin558;
// Поступление: поправка к оценке 320 (только первая ступень).
function adm558(p) {
 if (!on558() || !p || !s || p.level !== 'bachelor') return 0;
 const z = zr558(); if (!z) return 0;
 const A = C558.track.adm, x = z.trk;
 let b = 0;
 if (x) {
  if (A[x.k] != null && x.sys !== 'prof') b += A[x.k];
  if (x.sys === 'prof' && x.k !== 'gen') {
   const F = C558.track.fields, mine = F[x.k] || [];
   if (mine.includes(p.field)) b += A.match;
   else if (Object.values(F).some(l => l.includes(p.field))) b += A.miss;
  }
 }
 b += Math.min(C558.club.max, fin558(z.ol)) * C558.club.adm;
 b += Math.min(C558.proj.admMax, fin558(z.adm));
 return b;
}
window.adm558 = adm558;
if (B558.admGrade320) admGrade320 = function (p, ...a) {
 const r = B558.admGrade320.call(this, p, ...a);
 try {
  const b = adm558(p);
  if (b && r) return { ...r, g: cl558(fin558(r.g) + b, 0, 100), study558: b };
  // 558 по проверке: без выпускных и предметов 320 (старое сохранение) admGrade320 отдаёт null — поправка шла мимо.
  if (b && !r && s?.school && !['master', 'phd'].includes(p?.level)) return { g: cl558(fin558(s.school.grades, 60) + b, 0, 100), study558: b };
 } catch (e) { console.error(e); }
 return r;
};
if (B558.wantCollege506) wantCollege506 = function (...a) {
 try { const x = on558() ? trk558() : null; if (x && C558.track.college.includes(x.k)) return true; } catch (e) {}
 return B558.wantCollege506.apply(this, a);
};
if (B558.bonus494) bonus494 = function (cc, ...a) {
 const b = B558.bonus494.call(this, cc, ...a);
 try { const x = on558() ? trk558() : null; if (x && x.k === 'spec' && cc === 'kr' && x.cc === 'kr') return fin558(b) + 1; } catch (e) {}
 return b;
};

// ---------- 2. Исследование и кружок ----------
function dips558() { try { return (s?.path16?.diplomas || []).filter(d => d && !d.legacy && ['bachelor', 'master', 'phd'].includes(d.level) && fields16[d.field]); } catch (e) { return []; } }
function inPhd558() { try { const t = s?.path16?.study; return !!t && prog16(t.program)?.level === 'phd'; } catch (e) { return false; } }
function resWhy558() {
 const W = X558.res, r = zr558()?.res;
 if (r) return fill558(W.busy, { T: r.T });
 if (fin558(s.age) < C558.res.age) return W.age;
 if (!dips558().length) return W.dip;
 if (inPhd558()) return W.phd;
 return '';
}
function resOdds558(f, h) {
 const R = C558.res, m = fin558(s?.path16?.experience?.fields?.[f]);
 let p = R.base + R.exp * Math.min(1, m / 120) + (h >= 8 ? R.h8 : 0) + Math.min(5, fin558(zr558()?.pubs)) * R.pub;
 try { if (s.job && profession16(s.job.professionId)?.field === f) p += R.job; } catch (e) {}
 return cl558(p, .05, R.cap);
}
function resStart558(d, h, ok) {
 if (!live558() || resWhy558()) return false;
 const f = d.field, T = fields16[f].name;
 let made = false;
 const go = () => {
  if (made || resWhy558()) return;
  const z = z558(); z.n = fin558(z.n) + 1;
  let sp = null; try { sp = d.spec295 || (typeof diplomaSpecialty290 === 'function' ? diplomaSpecialty290(d) : null) || (typeof baseSpec290 !== 'undefined' ? baseSpec290[f] : null); } catch (e) {}
  z.res = { id: 'r' + z.n, f, T, h, sp: typeof sp === 'string' ? sp : null, t0: t558(), end: t558() + C558.res.months, ok: !!ok, sh: 0 };
  made = true;
  rec558(fill558(X558.res.rec.start[0], { T }), fill558(X558.res.rec.start[1], { T }));
  save();
 };
 if (typeof gate276 === 'function' && !gate276({ label: fill558(X558.res.gate, { T }), hours: h, area: 'plans', go, after: () => resMenu558() })) return false;
 go();
 return made;
}
function resEnd558(z, r) {
 z.res = null;
 if (r.ok) {
  z.pubs = fin558(z.pubs) + 1;
  try { const x = path16().experience; (x.projects ??= []).push({ field: r.f, title: fill558(X558.res.title, { T: r.T }), year: s.year, k558: 1 }); } catch (e) {}
  try { if (r.sp && typeof sync318 === 'function' && typeof practiceApply318 === 'function' && typeof sk318On !== 'undefined' && sk318On) sync318(null, o => practiceApply318(o, r.sp, r.f, C558.res.gain)); } catch (e) { console.error(e); }
  rec558(fill558(X558.res.rec.ok[0], { T: r.T }), X558.res.rec.ok[1]);
 } else rec558(fill558(X558.res.rec.no[0], { T: r.T }), X558.res.rec.no[1]);
}
function resMonth558(z, T) {
 const r = z.res; if (!r || T < r.end) return;
 if ((away558(T) || sick558()) && fin558(r.sh) < C558.res.shift) { r.end++; r.sh = fin558(r.sh) + 1; return; }
 resEnd558(z, r);
}
function resStop558() {
 const z = zr558(), r = z?.res; if (!live558() || !r) return;
 z.res = null; rec558(fill558(X558.res.rec.stop[0], { T: r.T }), X558.res.rec.stop[1]); save(); resMenu558();
}
function resMenu558() {
 if (!s || s.dead) return;
 const W = X558.res, z = zr558(), r = z?.res, why = resWhy558(), opts = [];
 let text = W.text;
 if (r) {
  text += '\n\n' + W.rows.what + ': ' + r.T + '. ' + W.rows.till + ': ' + (typeof month273 === 'function' && typeof monthOf273 !== 'undefined' ? month273(r.end, monthOf273) : r.end) + '.';
  opts.push({ label: W.stop, noTry351: true, fn: resStop558 });
 } else if (!why) {
  for (const d of dips558().filter((d, i, a) => a.findIndex(x => x.field === d.field) === i))
   for (const h of C558.res.hours) {
    const T = fields16[d.field].name, key = '558|res|' + (fin558(z?.n) + 1) + '|' + d.field + '|' + h;
    if (typeof chanceOpt436 === 'function') opts.push(chanceOpt436(fill558(W.start, { T, H: h }), key, resOdds558(d.field, h), ok => { if (resStart558(d, h, ok)) resMenu558(); }, { word: W.word }));
   }
 } else text += '\n\n' + why;
 if (fin558(z?.pubs)) text += '\n\n' + W.rows.pubs + ': ' + z.pubs + '.';
 opts.push({ label: X558.close, noTry351: true, fn: close558 });
 return show(W.menu, text, opts);
}
window.resMenu558 = resMenu558;
function clubOk558() {
 const A = C558.club.age, a = fin558(s.age);
 if (a >= A[0] && a <= A[1] && s.school && !s.school.left452) return true;
 try { const t = s?.path16?.study; return !!t && ['bachelor', 'master', 'vocational'].includes(prog16(t.program)?.level); } catch (e) { return false; }
}
function clubMonth558(z, T) {
 const c = z.cl; if (!c) return;
 if (!clubOk558()) { z.cl = null; return; }
 const C = C558.club;
 if (s.clock.month !== C.month || z.olY === s.year || T - fin558(c.t0) < C.minMonths || away558(T)) return;
 z.olY = s.year;
 const p = cl558(C.base + C.grade * fin558(s.school?.grades, 60) + C.months * (T - c.t0), .02, C.cap);
 const W = X558.club.rec;
 if (h558('ol|' + s.year) < p) { z.ol = Math.min(C.max, fin558(z.ol) + 1); rec558(W.win[0], pickTx558('olw', W.win, s.year)); }
 else rec558(W.lose[0], pickTx558('oll', W.lose, s.year));
}
function clubMenu558() {
 if (!s || s.dead) return;
 const W = X558.club, z = zr558(), opts = [];
 let text = W.text;
 if (z?.cl) { if (fin558(z.ol)) text += '\n\n' + W.rows.wins + ': ' + z.ol + '.'; opts.push({ label: W.leave, noTry351: true, fn: () => { z.cl = null; save(); clubMenu558(); } }); }
 else if (clubOk558()) opts.push({ label: W.join, noTry351: true, fn: () => {
  const go = () => { const zz = z558(); if (zz.cl) return; zz.cl = { t0: t558() }; rec558(...W.rec.join); save(); };
  if (typeof gate276 === 'function' && !gate276({ label: W.week, hours: C558.club.hours, area: 'study', go, after: () => clubMenu558() })) return;
  go(); clubMenu558();
 } });
 else text += '\n\n' + W.why;
 opts.push({ label: X558.close, noTry351: true, fn: close558 });
 return show(W.menu, text, opts);
}
window.clubMenu558 = clubMenu558;

// ---------- 3. Общественный проект ----------
function projWhy558(k) {
 const z = zr558(), K = C558.proj.kinds[k], W = X558.proj.why;
 if (z?.pj) return fill558(X558.proj.busy, { K: X558.proj.kinds[z.pj.k] });
 if (z?.pjLast != null && t558() - z.pjLast < C558.proj.gap) return X558.proj.gap;
 if (fin558(s.age) < K.age || K.to && fin558(s.age) > K.to) return W.age;
 if (K.school && !(s.school && !s.school.left452 && s.age < 18)) return W.school;
 if (K.student && !s?.path16?.study) return W.student;
 return '';
}
function friends558() {
 const c = city558();
 return (s.people || []).filter(p => p && p.alive !== false && p.role === 'Друг' && (p.country || s.country) === s.country && (!p.city18 || p.city18 === c));
}
function projOdds558(k) { const P = C558.proj; return cl558(P.kinds[k].base + Math.min(P.friendMax, friends558().length * P.friend), .05, .95); }
function projStart558(k, ok) {
 if (!live558() || projWhy558(k)) return false;
 const K = C558.proj.kinds[k], name = X558.proj.kinds[k];
 let made = false;
 const go = () => {
  if (made || projWhy558(k)) return;
  const z = z558(); z.n = fin558(z.n) + 1;
  z.pj = { id: 'p' + z.n, k, h: K.hours, t0: t558(), end: t558() + K.months, ok: !!ok };
  made = true;
  rec558(fill558(X558.proj.rec.start[0], { K: name }), fill558(X558.proj.rec.start[1], { K: name.toLowerCase() }));
  save();
 };
 if (typeof gate276 === 'function' && !gate276({ label: fill558(X558.proj.gate, { K: name }), hours: K.hours, area: 'plans', go, after: () => projMenu558() })) return false;
 go();
 return made;
}
function calm558(key, fn) {
 const keep = Math.random; let a = (Math.floor(h558('calm|' + key) * 4294967296) ^ 0x558) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
function projMonth558(z, T) {
 const j = z.pj; if (!j || T < j.end) return;
 z.pj = null; z.pjLast = T;
 const P = C558.proj, K = P.kinds[j.k], name = X558.proj.kinds[j.k], R = X558.proj.rec;
 if (!j.ok) { s.mood = cl558(fin558(s.mood, 50) + P.mood.no, 0, 100); return rec558(fill558(R.no[0], { K: name }), R.no[1]); }
 s.mood = cl558(fin558(s.mood, 50) + P.mood.ok, 0, 100);
 for (const p of friends558().slice(0, 3)) { try { if (typeof calm282 === 'function') calm282(() => rel(p, { affection: P.aff })); else rel(p, { affection: P.aff }); } catch (e) {} }
 if (K.adm) z.adm = Math.min(P.admMax, fin558(z.adm) + K.adm);
 let np = null;
 if (h558('meet|' + j.id) < P.meet) {
  np = calm558('person|' + j.id, () => {
   const c = city558(), age = s.age < 18 ? Math.max(12, Math.min(17, s.age)) : Math.max(18, s.age + Math.round(-4 + h558('age|' + j.id) * 8));
   const p = typeof socialPerson115 === 'function' ? socialPerson115('Знакомство', age, s.country, c) : person('Знакомство', age);
   s.people.push(p);
   try { enrichPerson(p); } catch (e) { console.error(e); }
   p.role = 'Знакомство'; p.country = s.country; p.city18 = c; p.proj558 = { k: j.k, t: T };
   return p;
  });
 }
 if (np) rec558(fill558(R.okMeet[0], { K: name }), fill558(R.okMeet[1], { N: np.name }, np.gender));
 else rec558(fill558(R.ok[0], { K: name }), R.ok[1]);
}
function projStop558() {
 const z = zr558(), j = z?.pj; if (!live558() || !j) return;
 z.pj = null; z.pjLast = t558();
 const name = X558.proj.kinds[j.k];
 rec558(fill558(X558.proj.rec.stop[0], { K: name }), X558.proj.rec.stop[1]); save(); projMenu558();
}
function projMenu558() {
 if (!s || s.dead) return;
 const W = X558.proj, z = zr558(), opts = [];
 let text = W.text;
 if (z?.pj) { text += '\n\n' + fill558(W.busy, { K: W.kinds[z.pj.k] }); opts.push({ label: W.stop, noTry351: true, fn: projStop558 }); }
 else for (const k of Object.keys(C558.proj.kinds)) {
  const why = projWhy558(k), label = fill558(W.start, { K: W.kinds[k] }), key = '558|pj|' + (fin558(z?.n) + 1) + '|' + k;
  if (why === W.why.age || why === W.why.school || why === W.why.student) continue;
  if (typeof chanceOpt436 === 'function') opts.push(chanceOpt436(label, key, projOdds558(k), ok => { if (projStart558(k, ok)) projMenu558(); }, { word: W.word, why: why || '' }));
 }
 opts.push({ label: X558.close, noTry351: true, fn: close558 });
 return show(W.menu, text, opts);
}
window.projMenu558 = projMenu558;

// ---------- 4. Огород ----------
function south558(cc = s?.country) { try { return typeof inGroup === 'function' && inGroup(cc, 'south'); } catch (e) { return false; } }
function season558(ym, cc) { const sh = south558(cc) ? 6 : 0; return { mm: ((ym - sh) % 12 + 12) % 12, sy: Math.floor((ym - sh) / 12), sh }; }
function nowYM558() { return fin558(s.year) * 12 + fin558(s.clock?.month); }
// Сезон этого года засчитан: огород заведён не позже последнего месяца посадки.
function seasonOn558(gd, ym) {
 if (!gd?.on) return false;
 const G = C558.garden, S = season558(ym, gd.cc);
 return gd.ym0 - S.sh <= S.sy * 12 + G.plant[1];
}
// 558 по проверке: где огороды почти не держат (доля ниже .1), огород — только при своём жилье; продали жильё — огорода нет.
function gardenRight558(cc = s?.country) { return fin558(garden558Country[cc]?.share) >= .1 || (s?.properties || []).some(p => p && !p.share274); }
function gardenHere558(gd) { return !!gd && gd.cc === s.country && gd.city === city558() && gardenRight558(gd.cc); }
function frost558(cc, city, sy) {
 const G = C558.garden;
 try {
  if (typeof climate552 !== 'function') return false;
  const c = climate552(cc, city); if (c.tc == null || !(c.tc < G.frostT)) return false;
  const seed = s?.inf294?.seed != null ? String(s.inf294.seed) : '294';
  return typeof u294 === 'function' && u294(seed + '|558|frost|' + cc + '|' + city + '|' + sy) < G.frostP;
 } catch (e) { return false; }
}
function heat558(cc, city, ym) { try { return typeof state552 === 'function' && !!state552(cc, city, ym).heat; } catch (e) { return false; } }
// Урожай месяца — на тике, который спишет месяц (s.clock.month — этот месяц и в ходе месяца, и внутри at27514).
function harvest558() {
 const z = zr558(), gd = z?.gd;
 if (!on558() || !s || s.dead || !gd?.on || !gardenHere558(gd)) return 0;
 const G = C558.garden, ym = nowYM558(), S = season558(ym, gd.cc);
 if (S.mm < G.harvest[0] || S.mm > G.harvest[1] || !seasonOn558(gd, ym)) return 0;
 let v = fin558(countries[s.country]?.cost) * .45 / 12 * G.yield * fin558(gd.k, 1);
 if (heat558(gd.cc, gd.city, ym)) v *= G.heat;
 if (frost558(gd.cc, gd.city, S.sy)) v *= G.frost;
 return v >= .5 ? v : 0;
}
window.harvest558 = harvest558;
function gardenWhy558() {
 const W = X558.garden.why, z = zr558();
 if (z?.gd?.on) return W.have;
 if (fin558(s.age) < C558.garden.age) return W.age;
 if (!gardenRight558()) return W.country;
 return '';
}
function gardenCost558() { return Math.round(fin558(countries[s.country]?.cost) * C558.garden.cost); }
function gardenStart558() {
 if (!live558() || gardenWhy558()) return false;
 const cost = gardenCost558();
 if (s.cash < cost) return false;
 let made = false;
 const go = () => {
  if (made || gardenWhy558()) return;
  if (typeof spend231 === 'function' ? spend231(cost, 'Семена и рассада') === false : (s.cash -= cost, false)) return;
  const z = z558();
  const sess = fin558(s.hobbies?.garden?.sessions);
  z.gd = { on: true, cc: s.country, city: city558(), t0: t558(), ym0: nowYM558(), k: Math.round((1 + Math.min(C558.garden.k, sess / 50)) * 100) / 100 };
  made = true;
  rec558(...X558.garden.rec.start);
  save();
 };
 if (gardenHours558(nowYM558(), { on: true, cc: s.country, ym0: nowYM558() }) > 0 && typeof gate276 === 'function' &&
  !gate276({ label: X558.garden.week, hours: C558.garden.hours, area: 'plans', go, after: () => gardenMenu558() })) return false;
 go();
 return made;
}
function gardenHours558(ym, gd) {
 if (!gd?.on) return 0;
 const G = C558.garden, S = season558(ym, gd.cc);
 return S.mm >= G.season[0] && S.mm <= G.season[1] && seasonOn558(gd, ym) ? G.hours : 0;
}
function gardenMonth558(z, T) {
 const gd = z.gd; if (!gd?.on) return;
 if (!gardenHere558(gd)) { z.gd = null; if (gd.cc === s.country && gd.city === city558()) rec558(...X558.garden.rec.lost); return; }
 const G = C558.garden, ym = nowYM558(), S = season558(ym, gd.cc);
 if (S.mm !== G.harvest[0] || !seasonOn558(gd, ym) || z.hvY === S.sy) return;
 z.hvY = S.sy;
 const R = X558.garden.rec;
 const L = frost558(gd.cc, gd.city, S.sy) ? R.frost : heat558(gd.cc, gd.city, ym) ? R.heat : R.harvest;
 rec558(L[0], pickTx558('hv', L, S.sy));
}
function gardenStop558() { const z = zr558(); if (!live558() || !z?.gd) return; z.gd = null; rec558(...X558.garden.rec.stop); save(); gardenMenu558(); }
function gardenMenu558() {
 if (!s || s.dead) return;
 const W = X558.garden, z = zr558(), why = gardenWhy558(), opts = [];
 let text = W.text;
 if (z?.gd?.on) opts.push({ label: W.stop, noTry351: true, fn: gardenStop558 });
 else if (!why) { const c = gardenCost558(); opts.push({ label: fill558(W.start, { M: money558(c) }), noTry351: true, disabled: s.cash < c, why: s.cash < c ? 'Не хватает денег' : '', fn: () => { if (gardenStart558()) gardenMenu558(); } }); }
 else text += '\n\n' + why;
 opts.push({ label: X558.close, noTry351: true, fn: close558 });
 return show(W.menu, text, opts);
}
window.gardenMenu558 = gardenMenu558;

// ---------- Деньги огорода ----------
if (B558.lines27514) lines27514 = function (...a) {
 const L = B558.lines27514.apply(this, a);
 try {
  if (L && !L.minor && Array.isArray(L.inc)) { const v = harvest558(); if (v >= .5) L.inc.push({ id: 'study558', label: X558.garden.line, v, note: X558.garden.lineNote }); }
 } catch (e) { console.error(e); }
 return L;
};
function credit558() {
 const z = zr558(); if (!z || !on558() || s.dead || !Z558.inM) return;
 const t = t558(); if (z.paidT === t) return;
 const v = harvest558(); z.paidT = t; z.got = v >= .5 ? Math.round(v * 100) / 100 : 0;
 if (v >= .5) { s.cash = fin558(s.cash) + v; s.clock.income = fin558(s.clock.income) + v; if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance += v; }
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function') {
 const b = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { const out = b.apply(this, a); try { credit558(); } catch (e) { console.error(e); } return out; };
}
if (B558.monthlyBudget) monthlyBudget = function (...a) {
 const b = B558.monthlyBudget.apply(this, a);
 try {
  if (b && zr558()?.gd && on558() && typeof at27514 === 'function' && !(typeof quiet282 !== 'undefined' && quiet282 > 0)) {
   const v = at27514(1, harvest558);
   if (v >= .5) { b.income = fin558(b.income) + v; if (Number.isFinite(b.free)) b.free += v; }
  }
 } catch (e) { console.error(e); }
 return b;
};

// ---------- Месяц ----------
function month558() {
 if (!live558()) return;
 const z = z558(), T = t558();
 if (z.mt === T) return; z.mt = T;
 trackMonth558(z, T);
 resMonth558(z, T);
 clubMonth558(z, T);
 projMonth558(z, T);
 gardenMonth558(z, T);
 try { if (z.trk?.k === 'spec' && typeof phase494 === 'function' && phase494() != null) s.clock.fatigue = cl558(fin558(s.clock.fatigue) + C558.track.specFat, 0, 100); } catch (e) {}
}
if (B558.autonomousMonth) autonomousMonth = function (...a) {
 const out = B558.autonomousMonth.apply(this, a);
 try { month558(); } catch (e) { console.error(e); }
 return out;
};
if (B558.advanceMonth) advanceMonth = function (...a) { Z558.inM++; try { return B558.advanceMonth.apply(this, a); } finally { Z558.inM--; } };

// ---------- Неделя ----------
function tick558() { try { return typeof shownTick284 === 'function' ? shownTick284() : t558() + 1; } catch (e) { return t558() + 1; } }
function hourLines558(t) {
 const z = zr558(); if (!z || !on558() || !s || s.dead) return [];
 const out = [], away = away558(t);
 if (z.res && !away) out.push({ key: 'study558r', label: fill558(X558.res.week, { T: z.res.T }), h: z.res.h, area: 'plans' });
 if (z.cl && !away) out.push({ key: 'study558c', label: X558.club.week, h: C558.club.hours, area: 'study' });
 if (z.pj && !away) out.push({ key: 'study558p', label: X558.proj.kinds[z.pj.k], h: z.pj.h, area: 'plans' });
 const g = z.gd && gardenHere558(z.gd) && !away ? gardenHours558(nowYM558(), z.gd) : 0;
 if (g) out.push({ key: 'study558g', label: X558.garden.week, h: g, area: 'plans' });
 return out;
}
function hours558(t) { return hourLines558(t).reduce((n, l) => n + l.h, 0); }
window.hours558 = hours558;
if (B558.schedule23) schedule23 = function (...a) {
 const q = B558.schedule23.apply(this, a);
 try { const h = q && s ? hours558(tick558()) : 0; if (h > 0) { q.study558 = h; if (Number.isFinite(q.total)) q.total += h; } } catch (e) { console.error(e); }
 return q;
};
if (B558.week276) week276 = function (...a) {
 const w = B558.week276.apply(this, a);
 try {
  const L = s ? hourLines558(tick558()) : [];
  if (w && Array.isArray(w.lines) && L.length) {
   const tot = L.reduce((n, l) => n + l.h, 0), i = w.lines.findIndex(l => l.key === 'other');
   if (i >= 0) { const rest = fin558(w.lines[i].hours) - tot; if (Math.abs(rest) < .05) w.lines.splice(i, 1); else w.lines[i].hours = rest; }
   const j = w.lines.findIndex(l => l.kind === 'commitment' && l.key !== 'work' && l.key !== 'study');
   w.lines.splice(j < 0 ? w.lines.length : j, 0, ...L.map(l => ({ key: l.key, label: l.label, hours: l.h, kind: 'commitment', lighten: '', area: l.area })));
  }
 } catch (e) { console.error(e); }
 return w;
};

// ---------- Входы ----------
if (B558.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B558.actionCatalog24.apply(this, a);
 try {
  if (on558() && s && !s.dead && Array.isArray(list)) {
   const z = zr558();
   list.push({ id: 'res558', group: X558.group, label: X558.res.action, keywords: X558.res.kw, reason: z?.res ? '' : resWhy558(), fn: () => resMenu558() });
   list.push({ id: 'club558', group: X558.group, label: X558.club.action, keywords: X558.club.kw, reason: z?.cl || clubOk558() ? '' : X558.club.why, fn: () => clubMenu558() });
   list.push({ id: 'proj558', group: X558.group, label: X558.proj.action, keywords: X558.proj.kw, reason: fin558(s.age) < 12 ? X558.proj.why.age : '', fn: () => projMenu558() });
   list.push({ id: 'garden558', group: 'Досуг', label: X558.garden.action, keywords: X558.garden.kw, reason: z?.gd?.on ? '' : gardenWhy558(), fn: () => gardenMenu558() });
  }
 } catch (e) { console.error(e); }
 return list;
};
if (B558.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B558.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.study558) delete F.study558; } catch (e) {}
 return out;
};

// 558 по проверке: занятия — обязательства недели, у каждого строка в «Обязательствах» 275.76 с выходом через своё окно.
if (B558.items27576) items27576 = function (...a) {
 const out = B558.items27576.apply(this, a);
 try {
  if (Array.isArray(out) && s && !s.dead && on558()) {
   const L = hourLines558(tick558()), z = zr558(), O = X558.commit;
   const row = (key, label, h, gives, exit) => {
    const parts = [typeof commit27576T !== 'undefined' && commit27576T.hours ? commit27576T.hours.replace('{H}', String(Math.round(h))) : h + ' ч/нед.'];
    const it = { key, label, hours: h, inc: 0, out: 0, gives, lost: [O.lost], parts, exit };
    it.hint = [...parts, 'выход: ' + exit.label.toLowerCase()].join(' · ');
    out.push(it);
   };
   const h = k => L.find(l => l.key === k)?.h || 0;
   if (z?.res) row('study558r', fill558(X558.res.week, { T: z.res.T }), h('study558r'), O.res, { label: X558.res.stop, fn: () => resMenu558() });
   if (z?.cl) row('study558c', X558.club.week, h('study558c'), O.club, { label: X558.club.leave, fn: () => clubMenu558() });
   if (z?.pj) row('study558p', X558.proj.kinds[z.pj.k], h('study558p'), O.proj, { label: X558.proj.stop, fn: () => projMenu558() });
   if (z?.gd?.on && gardenHere558(z.gd)) row('study558g', X558.garden.week, h('study558g'), O.garden, { label: X558.garden.stop, fn: () => gardenMenu558() });
  }
 } catch (e) { console.error(e); }
 return out;
};
