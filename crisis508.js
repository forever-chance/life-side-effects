'use strict';
// 508 «Общая беда» (бэклог 507–508 «Город и общая беда», вторая часть).
//   Эпидемия — эпизод мира по зерну (u294 по s.inf294.seed, ключи '508|…'): одна на все страны, карантин — свой у каждой
//   страны (доля стран, задержка и длина по зерну). Кризис — год спада shocks294 страны (тот же, что рецессия 294 и
//   новость 333; своей записи о спаде нет — её пишет 333). Всё — одна чистая crisis508(страна, ym).
//   Последствия: люди круга — пожилым тяжёлая пневмония parentHealth143 (дальше прежние механики людей; смертность героя
//   не трогается), потеря работы (agency55.job / bio27.job — как у family27); своё дело — удары 312 чаще (hazard312),
//   тяжёлые по-прежнему под потолком 334 (shockKinds312 334); сокращения героя чаще (layoffRisk231) — только пока потолок
//   334 не полон; карантин: работа, которую можно делать из дома (профессия remote или с долей удалёнки 336), идёт без
//   дороги — transport16 0, commuteMinutes 0, дорога недели 0 (прогноз 27514 и месяц видят одно: ym месяца расчёта),
//   «Вас просят вернуться в офис» 336 не приходит; школы на дистанте — дорога ребёнка 0 (childWeek27526), оценки ниже
//   (gradeTerm), свой ребёнок 6–11 дома — часы ухода в неделе. Записи («Эпидемия», «Карантин», «Карантин закончился»,
//   «Эпидемия отступила», «Без работы · Имя»), окно «Карантин» (crisis508-win.js) и мысль 277.1.
// Под navigator.webdriver всё — только с window.__crisis508On (эпизод для тестов — window.__epi508 {a, b, la, lb}).
// Отрисовка не пишет в s, Math.random не тратится, верхних let/var нет.

const B508 = {};
for (const k of ['autonomousMonth', 'hazard312', 'layoffRisk231', 'transport16', 'commuteMinutes', 'vehicleCost56', 'schedule23', 'rtoStart336',
 'childWeek27526', 'gradeTerm', 'facts391', 'cityLine453', 'candidateList2771', 'still2771', 'acts2771', 'transformLife274',
 'parentHealthNews143', 'diagNeed27578', 'snap461', 'yearSummary277'])
 B508[k] = typeof window[k] === 'function' ? window[k] : null;
const C508 = cfg508, X508 = T508;
const Z508 = { ep: { k: null, v: null } };
try { if (typeof cfg478 === 'object' && Array.isArray(cfg478.key) && !cfg478.key.includes('crisis508')) cfg478.key.push('crisis508'); } catch (e) {}
// 508 по решению ведущего: «Эпидемия · Страна» и «Карантин · Страна» — обязательные (источник crisis508m): годовой предел
// режиссёра их не режет, запись о карантине приходит, даже если окно «Карантин» так и не открылось из-за очереди.
try { if (typeof recordRules277 !== 'undefined') recordRules277.unshift(['must', { fn: 'crisis508m' }]); } catch (e) {}
try { if (typeof cfg478 === 'object' && Array.isArray(cfg478.key) && !cfg478.key.includes('crisis508m')) cfg478.key.push('crisis508m'); } catch (e) {}

function wd508() { try { return typeof navigator !== 'undefined' && !!navigator.webdriver; } catch (e) { return false; } }
function on508() { try { return !wd508() || !!window.__crisis508On; } catch (e) { return true; } }
function live508() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on508(); }
function fin508(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function seed508() { return s?.inf294?.seed != null ? String(s.inf294.seed) : '294'; }
function u508(...k) { return typeof u294 === 'function' ? u294(seed508() + '|508|' + k.join('|')) : .5; }
function h508(k) { return typeof h2752 === 'function' ? h2752('508|' + k) : .5; }
function span508(r, u) { return Math.round(r[0] + (r[1] - r[0]) * u); }
function nowYM508() { return s?.clock ? fin508(s.year) * 12 + fin508(s.clock.month) : 2026 * 12; }
function tickOf508(ym) { return fin508(s?.clock?.ticks) + (ym - nowYM508()); }
function when508(ym) { try { return typeof month273 === 'function' && typeof monthOf273 !== 'undefined' ? month273(tickOf508(ym), monthOf273) : String(Math.floor(ym / 12)); } catch (e) { return String(Math.floor(ym / 12)); } }
function cname508(cc) { return countries?.[cc]?.name || cc; }
function fill508(t, o = {}, g) {
 return String(t ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, m, f) => g === 'f' ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}

// ---------- Эпизоды ----------
function epis508() {
 try { if (wd508() && window.__epi508 && Number.isFinite(window.__epi508.a)) return [{ ...window.__epi508, id: 'test' }]; } catch (e) {}
 if (Z508.ep.k === seed508()) return Z508.ep.v;
 const E = C508.epi, out = [];
 let last = -1e9;
 for (let Y = E.from; Y <= E.to; Y++) {
  if (Y - last < E.gap || u508('epi', Y) >= E.p) continue;
  const a = Y * 12 + Math.floor(u508('epi', Y, 'm') * 12) % 12;
  out.push({ id: String(Y), a, b: a + span508(E.len, u508('epi', Y, 'l')) });
  last = Y;
 }
 Z508.ep = { k: seed508(), v: out };
 return out;
}
function lockOf508(e, cc) {
 if (Number.isFinite(e.la) && Number.isFinite(e.lb)) return { a: e.la, b: e.lb };
 const L = C508.epi.lock;
 if (u508('lock', e.id, cc) >= L.share) return null;
 const a = e.a + span508(L.delay, u508('lock', e.id, cc, 'd'));
 return { a, b: Math.min(e.b, a + span508(L.len, u508('lock', e.id, cc, 'l'))) };
}
function recYear508(cc, Y) {
 try { return typeof shocks294 === 'function' && shocks294(cc, Y).some(x => x.kind === 'recession'); } catch (e) { return false; }
}
// Общая беда в стране в месяц ym (только чтение).
function crisis508(cc, ym = nowYM508()) {
 const r = { cc, ym, epi: null, lock: null, rec: false };
 if (!cc) return r;
 const e = epis508().find(x => ym >= x.a && ym < x.b);
 if (e) { r.epi = e; const L = lockOf508(e, cc); if (L && ym >= L.a && ym < L.b) r.lock = L; }
 r.rec = recYear508(cc, Math.floor(ym / 12));
 return r;
}
function here508(ym) { return crisis508(s?.country, ym); }
window.crisis508 = crisis508;

// ---------- Деньги и неделя: карантин ----------
function remoteable508(j = s?.job) {
 if (!j || !j.professionId || j.format === 'remote') return false;
 try { if (typeof fmtAllowed336 === 'function' && fmtAllowed336(j.professionId, 'remote')) return true; } catch (e) {}
 try { return typeof mul336 === 'function' && mul336(j.professionId) > 0; } catch (e) { return false; }
}
function lockHome508() {
 if (!live508() || !s.job) return false;
 const w = s.job.workplace || {};
 if ((w.country || s.country) !== s.country) return false;
 return !!here508().lock && remoteable508();
}
function heroJob508(v) { return !!v && !!s?.job && v.title === s.job.title && (v.professionId ?? null) === (s.job.professionId ?? null); }
if (B508.transport16) transport16 = function (v, ...a) {
 try { if (heroJob508(v) && lockHome508()) return 0; } catch (e) {}
 return B508.transport16.call(this, v, ...a);
};
if (B508.commuteMinutes) commuteMinutes = function (...a) {
 try { if (lockHome508()) return 0; } catch (e) {}
 return B508.commuteMinutes.apply(this, a);
};
// 508 по проверке: бензин на дорогу до работы (переменная часть vehicleCost56 — только у машины, на которой вы ездите на
// работу) в карантин не тратится — работаете из дома. Строка «Машина и транспорт», прогноз и месяц — одна функция.
if (B508.vehicleCost56) vehicleCost56 = function (v, ...a) {
 const k = B508.vehicleCost56.call(this, v, ...a);
 try { if (k && k.variable > 0 && v && v.owner === 'player' && lockHome508()) return { ...k, variable: 0, total: k.fixed }; } catch (e) {}
 return k;
};
function kidsHome508(max = 11) {
 try {
  const city = typeof residenceCity === 'function' ? residenceCity() : '';
  return (s.people || []).filter(p => p.alive && p.age >= 6 && p.age <= max && (p.role === 'Ребенок' || (p.bio27?.parents || []).includes('player'))
   && (p.city18 || city) === city && (p.country || s.country) === s.country && !(typeof with27581 === 'function' && with27581(p))).length;
 } catch (e) { return 0; }
}
if (B508.schedule23) schedule23 = function (...a) {
 const q = B508.schedule23.apply(this, a);
 try {
  if (!live508() || !q) return q;
  const st = here508(); if (!st.lock) return q;
  let o = q;
  if (q.road > 0 && lockHome508()) o = { ...o, total: (o.total || 0) - o.road, road: 0, lock508: true };
  const n = s.age >= 18 ? kidsHome508() : 0;
  if (n) { const add = n * C508.school.care; o = { ...o, care: (o.care || 0) + add, total: (o.total || 0) + add, school508: add }; }
  return o;
 } catch (e) { return q; }
};
if (B508.rtoStart336) rtoStart336 = function (...a) {
 try { if (live508() && here508().epi) return; } catch (e) {}
 return B508.rtoStart336.apply(this, a);
};
// Школы на дистанте.
if (B508.childWeek27526) childWeek27526 = function (p, ...a) {
 const w = B508.childWeek27526.call(this, p, ...a);
 try {
  if (!live508() || !w || !(w.road > 0) || !crisis508(p?.country || s.country).lock) return w;
  const r = w.road;
  return { ...w, road: 0, free: w.free + r, slack: w.slack + r, base: w.base + r, dist508: true };
 } catch (e) { return w; }
};
if (B508.gradeTerm) gradeTerm = function (a, personId, kind, ...r) {
 const out = B508.gradeTerm.call(this, a, personId, kind, ...r);
 try {
  if (live508() && kind === 'school' && a && Number.isFinite(a.grades)) {
   // 508 по проверке: карантин — страны, где учится ребёнок; ушёл из школы 452 — оценки не меняются; уговор 275.61
   // («подтянет — N%») приводится к плану ещё раз: показанный шанс = исход.
   const kid = personId === 'self' ? null : (typeof living === 'function' ? living(personId) : null);
   const P = personId === 'self' ? s : kid;
   if (P && !P.school?.left452 && crisis508(kid ? kid.country || s.country : s.country).lock) {
    a.grades = Math.max(0, a.grades - C508.school.grade);
    if (kid && kid.school === a && kid.age < 18 && typeof planFix27561 === 'function') planFix27561(kid);
   }
  }
 } catch (e) {}
 return out;
};
// Удары по делу и сокращения.
if (B508.hazard312) hazard312 = function (cc, ...a) {
 const h = B508.hazard312.call(this, cc, ...a);
 try {
  if (!live508()) return h;
  const st = crisis508(cc);
  const k = st.epi ? C508.biz.epi : st.rec ? C508.biz.rec : 0;
  return k ? h * (1 + k) : h;
 } catch (e) { return h; }
};
function full508() { try { return typeof full334 === 'function' && full334(); } catch (e) { return false; } }
if (B508.layoffRisk231) layoffRisk231 = function (...a) {
 const r = B508.layoffRisk231.apply(this, a);
 try {
  if (!live508() || !(r > 0) || full508()) return r;
  const st = crisis508(s?.job?.workplace?.country || s.country);
  // 508 по проверке: в год спада сокращения уже чаще от 507 («работы мало» в год спада — во всех городах страны):
  // второй раз за ту же рецессию не множим.
  const rec507 = typeof live507 === 'function' && live507();
  const k = st.epi ? C508.layoff.epi : st.rec && !rec507 ? C508.layoff.rec : 0;
  return k ? r * (1 + k) : r;
 } catch (e) { return r; }
};

// ---------- Люди круга ----------
function circle508() {
 return (s.people || []).filter(p => {
  if (!p || !p.alive || p.id === 'player') return false;
  if ((p.country || s.country) !== s.country) return false;
  try { if (typeof close350 === 'function' && close350(p)) return true; } catch (e) {}
  try { if (typeof kinTree27590 === 'function' && kinTree27590(p)) return true; } catch (e) {}
  return fin508(p.inner?.bond ?? p.bond) >= 50;
 });
}
function rec508(title, text, src = 'crisis508') {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push(src);
 try { log(title, text, 'Общая беда'); } finally { if (on) { const i = ctx277.lastIndexOf(src); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
// 508 по решению ведущего: уведомление о болезни (notice61 и пауза 275.63) — только о самых близких (close350). Остальные
// болеют тихо: без уведомления, без просьбы о помощи в быту (diagNeed27578), без «Друг просит» 461 (snap461) — одной фразой
// в «Итогах прожитого года» (s.crisis508.qi). Сама болезнь идёт как обычно: parentHealthMonth143 её и кончает.
function near508(p) { try { return typeof close350 === 'function' && !!close350(p); } catch (e) { return false; } }
function quiet508(p) { const H = p?.parentHealth143; return !!(p?.crisis508?.q && H && H.crisis508 && H.name === C508.ill.name && H.status === 'active'); }
function sickPerson508(p, why) {
 const t = fin508(s.clock.ticks), row = (typeof parentDiagnoses143 !== 'undefined' ? parentDiagnoses143 : []).find(r => r[0] === C508.ill.name);
 const [name, , min, max] = row || [C508.ill.name, 0, 1, 3];
 p.parentHealth143 = { kind: 'illness', name, status: 'active', due: t + min + Math.floor(h508('due|' + p.id + '|' + t) * (max - min + 1)), crisis508: why || 'epi' };
 if (!near508(p)) {
  (p.crisis508 ??= {}).q = 1;
  const z = s.crisis508;
  if (z) { (z.qi ??= []).push({ t, id: p.id }); if (z.qi.length > 30) z.qi.splice(0, z.qi.length - 30); }
  return;
 }
 try { if (typeof parentHealthNews143 === 'function') parentHealthNews143(p, 'Поставили диагноз', name + '.'); } catch (e) { console.error(e); }
}
if (B508.parentHealthNews143) parentHealthNews143 = function (p, title, text, ...a) {
 try {
  if (p?.crisis508?.q && String(text ?? '').startsWith(C508.ill.name)) {
   // Выздоровление тихо заболевшего: parentHealthMonth143 уже снял болезнь — дальше уведомления о нём обычные.
   if (!quiet508(p)) delete p.crisis508.q;
   return;
  }
 } catch (e) {}
 return B508.parentHealthNews143.call(this, p, title, text, ...a);
};
if (B508.diagNeed27578) diagNeed27578 = function (p, ...a) {
 try { if (quiet508(p)) return 0; } catch (e) {}
 return B508.diagNeed27578.call(this, p, ...a);
};
if (B508.snap461) snap461 = function (p, ...a) {
 const o = B508.snap461.call(this, p, ...a);
 try { if (o && o.il && quiet508(p)) return { ...o, il: 0 }; } catch (e) {}
 return o;
};
// Фраза «Итогов прожитого года» (только чтение): кто болел тихо за последние 12 месяцев.
function yearLine508() {
 const z = s?.crisis508; if (!z || !Array.isArray(z.qi) || !z.qi.length) return '';
 const t = fin508(s.clock.ticks), seen = new Set(), ps = [];
 for (const e of z.qi) {
  const d = t - fin508(e?.t, -99);
  if (d < 0 || d >= 12 || seen.has(e.id)) continue;
  seen.add(e.id); const p = (s.people || []).find(x => x.id === e.id); if (p) ps.push(p);
 }
 if (!ps.length) return '';
 const Y = X508.year;
 if (ps.length === 1) return fill508(Y.one, { N: ps[0].name }, ps[0].gender);
 const names = ps.length > 3 ? ps.slice(0, 2).map(p => p.name).concat(Y.more) : ps.map(p => p.name);
 return fill508(Y.many, { L: typeof listRu277 === 'function' ? listRu277(names) : names.join(', ') });
}
if (B508.yearSummary277) yearSummary277 = function (oldText, ...a) {
 const text = B508.yearSummary277.call(this, oldText, ...a);
 try { if (typeof text !== 'string' || !text || !live508()) return text; const ph = yearLine508(); return ph ? text + ' ' + ph : text; } catch (e) { return text; }
};
function illMonth508(z, st, t) {
 if (!st.epi) return;
 let n = 0;
 for (const p of circle508()) {
  if (n >= C508.ill.max) break;
  const age = fin508(p.age);
  // 508 по проверке: уже есть болезнь в любом состоянии (деменция и сердце — «стабильно», рак — ремиссия) — не затирать.
  if (age < C508.ill.mid || p.parentHealth143?.kind || (p.crisis508 && p.crisis508.ill === st.epi.id)) continue;
  const P = age >= C508.ill.very ? C508.ill.p.very : age >= C508.ill.old ? C508.ill.p.old : C508.ill.p.mid;
  if (h508('ill|' + p.id + '|' + t) >= P) continue;
  (p.crisis508 ??= {}).ill = st.epi.id;
  sickPerson508(p, 'epi'); n++;
 }
}
function jobOf508(p) { return p.bio27 ? p.bio27.job : p.agency55?.job; }
// 508 по проверке: работа у вас (штат своего дела, совладелец, труппа 317) и контракт за границей 410 — не их «работа
// в стране», её 508 не отнимает.
function heroWork508(p) {
 try {
  for (const b of (typeof bzOwned272 === 'function' ? bzOwned272() : []) || []) if ((b.staff155 || []).includes(p.id) || b.partner158?.id === p.id) return true;
 } catch (e) {}
 try { if (typeof episode410 === 'function' && episode410(p)) return true; } catch (e) {}
 return false;
}
function jobMonth508(z, st, t) {
 const kind = st.epi ? 'epi' : st.rec ? 'rec' : null; if (!kind) return;
 const ep = kind === 'epi' ? 'e' + st.epi.id : 'r' + Math.floor(st.ym / 12);
 let n = 0;
 for (const p of circle508()) {
  if (n >= C508.job.max) break;
  const age = fin508(p.age);
  if (age < C508.job.age[0] || age > C508.job.age[1] || !jobOf508(p) || (p.crisis508 && p.crisis508.job === ep) || heroWork508(p)) continue;
  if (h508('job|' + p.id + '|' + t) >= C508.job.p[kind]) continue;
  (p.crisis508 ??= {}).job = ep;
  if (p.bio27) p.bio27.job = null; else if (p.agency55) p.agency55.job = null;
  p.occupation = 'Поиск работы';
  const R = X508.rec, text = fill508(R.job[1], { N: p.name, W: R.jobWhy[kind] }, p.gender);
  try { (p.bio27?.history || p.agency55?.history)?.push({ tick: t, text }); } catch (e) {}
  // 508 по проверке: запись — с того же возраста, что «Эпидемия» и «Карантин» (у младенца в «Истории» её не было).
  try { if (fin508(s.age) >= C508.rec.age && typeof close350 === 'function' && close350(p)) rec508(fill508(R.job[0], { N: p.name }), text); } catch (e) {}
  n++;
 }
}
// ---------- Месяц ----------
function month508() {
 if (!live508()) return;
 const t = fin508(s.clock.ticks), st = here508();
 let z = s.crisis508;
 if (!z) { s.crisis508 = { v: 1, t0: t, mt: t, epi: st.epi?.id ?? null, lock: !!st.lock, win: null }; return; }
 if (z.mt === t) return;
 z.mt = t;
 const R = X508.rec, C = cname508(s.country), adult = fin508(s.age) >= C508.rec.age;
 const epi = st.epi?.id ?? null;
 if (epi !== z.epi) {
  if (z.epi != null && adult) rec508(...R.epiEnd);
  if (epi != null && adult) rec508(fill508(R.epi[0], { C }), R.epi[1], 'crisis508m');
  z.epi = epi;
 }
 if (!!st.lock !== !!z.lock) {
  if (st.lock && adult) {
   let tx = R.lock[1];
   if (lockHome508()) tx += R.lockRemote;
   if ((s.age >= 6 && s.age < 18) || kidsHome508(17)) tx += R.lockSchool;
   rec508(fill508(R.lock[0], { C }), tx, 'crisis508m');
  } else if (!st.lock && adult) rec508(...R.lockEnd);
  z.lock = !!st.lock;
 }
 if (Array.isArray(z.qi)) z.qi = z.qi.filter(e => t - fin508(e?.t, -99) < 13);
 illMonth508(z, st, t);
 jobMonth508(z, st, t);
 winMonth508(z, st, t);
}
if (B508.autonomousMonth) autonomousMonth = function (...a) {
 const out = B508.autonomousMonth.apply(this, a);
 try { month508(); } catch (e) { console.error(e); }
 return out;
};
if (B508.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B508.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.crisis508) delete F.crisis508; } catch (e) {}
 return out;
};

// ---------- Окно «Карантин» ----------
// 508 по проверке: «навещать» — того, с кем вы не живёте (у родителей «навещать маму» — странно), не под стражей.
function apart508(p) {
 try { if (typeof livesWith75 === 'function' && livesWith75(p)) return false; } catch (e) {}
 try { if (typeof jailed303 === 'function' && jailed303(p)) return false; } catch (e) {}
 return true;
}
function elders508() { return (s.people || []).filter(p => p.alive && X508.sc.roleA[p.role] && apart508(p)); }
function parent508() {
 const city = typeof residenceCity === 'function' ? residenceCity() : '';
 const L = elders508().filter(p => (p.country || s.country) === s.country);
 return L.find(p => (p.city18 || city) === city) || null;
}
// Почему навещать некого: кто из старших живёт отдельно — тот и назван («Бабушка живёт в другой стране»).
function noVisit508() {
 const S = X508.sc, p = elders508()[0];
 if (!p) return S.visitNobody;
 return fill508((p.country || s.country) === s.country ? S.visitNo : S.visitAbroad, { R: S.roleN[p.role] || p.role });
}
// Заразить можно только того, у кого ещё нет болезни (деменция «стабильно», ремиссия не затираются) и кому от 60.
function canSick508(p) { return !!p && fin508(p.age) >= C508.ill.mid && !p.parentHealth143?.kind; }
function waits508() {
 try { if (typeof famWait478 === 'function' && famWait478()) return true; } catch (e) {}
 return (s.pending || []).some(q => q?.type === 'crisis508') || (s.director277?.g?.held || []).some(h => h?.q?.type === 'crisis508');
}
function winMonth508(z, st, t) {
 if (!st.lock || fin508(s.age) < C508.win.age) return;
 const key = (st.epi?.id ?? '') + '|' + st.lock.a;
 if (z.win === key || (s.pending || []).length || waits508()) return;
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return; } catch (e) {}
 z.win = key;
 s.pending.push({ type: 'crisis508', k: key, t });
}
function roll508(q) { return h508('visit|' + q.k + '|' + q.t); }
function apply508(q, how) {
 const F = C508.win.fx, S = X508.sc.rec;
 const cl = v => Math.max(0, Math.min(100, v));
 if (how === 'home') { s.mood = cl(fin508(s.mood, 50) + F.home.mood); s.clock.fatigue = cl(fin508(s.clock.fatigue) + F.home.fat); return rec508(...S.home); }
 if (how === 'help') { s.mood = cl(fin508(s.mood, 50) + F.help.mood); s.clock.fatigue = cl(fin508(s.clock.fatigue) + F.help.fat); return rec508(...S.help); }
 const p = parent508(); if (!p) return false;
 const ok = !canSick508(p) || roll508(q) < C508.win.visit; // 508 по проверке: шанс — только у того, кого можно заразить
 const o = { N: p.name, D: X508.sc.roleD[p.role] || '' };
 if (ok) { try { if (typeof calm282 === 'function') calm282(() => rel(p, { affection: F.visit.bond, trust: 1 })); else rel(p, { affection: F.visit.bond }); } catch (e) {} return rec508(fill508(S.ok[0], o, p.gender), fill508(S.ok[1], o, p.gender)); }
 (p.crisis508 ??= {}).ill = q.k; sickPerson508(p, 'visit');
 return rec508(fill508(S.no[0], o, p.gender), fill508(S.no[1], o, p.gender));
}
function openWin508(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !live508() || !here508().lock) return skip();
 const S = X508.sc, p = parent508(), P = Math.round(C508.win.visit * 100);
 const go = how => () => { if (s.pending[0] !== q) return; s.pending.shift(); apply508(q, how); };
 const opts = [
  { label: S.home, noTry351: true, fn: go('home') },
  p ? { label: fill508(canSick508(p) ? S.visit : S.visitSafe, { R: S.roleA[p.role], P }), noTry351: true, fn: go('visit') }
   : { label: S.visitNone, disabled: true, why: noVisit508(), hint: noVisit508(), fn: () => {} },
  { label: S.help, noTry351: true, fn: go('help') }
 ];
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'crisis508', area: 'Город', build: () => ({ rows: [], need: [], more: [], main: opts.filter(o => !o.disabled).slice(0, 2).map(o => o.label), foot: opts.filter(o => !o.disabled).slice(2).map(o => o.label), text: false, sub: S.text, mainSecondary: true, moreHint: '' }) };
  try { return show(S.title, '', opts); } finally { nextCard273 = null; }
 }
 return show(S.title, S.text, opts);
}
window.openWin508 = openWin508;

// ---------- Что видно ----------
// 508 по решению ведущего: где строка города в одну строку с многоточием (ui453.css — до 1000 px, телефон в том числе),
// беда — сразу после города, раньше месяца, погоды и праздника. Только экран: s не трогается.
function narrow508() { try { return typeof matchMedia === 'function' && matchMedia('(max-width:1000px)').matches; } catch (e) { return false; } }
function first508(line, p) { const i = String(line).indexOf(' · '); return i < 0 ? line + ' · ' + p : line.slice(0, i) + ' · ' + p + line.slice(i); }
window.narrow508 = narrow508;
if (B508.cityLine453) cityLine453 = function (...a) {
 const line = B508.cityLine453.apply(this, a);
 try {
  if (!line || !live508()) return line;
  const st = here508(), L = X508.line, p = st.lock ? L.lock : st.epi ? L.epi : st.rec ? L.rec : '';
  return p ? (narrow508() ? first508(line, p) : line + ' · ' + p) : line;
 } catch (e) { return line; }
};
if (B508.facts391) facts391 = function (cc, o = {}, ...a) {
 const F = B508.facts391.call(this, cc, o, ...a);
 try {
  if (!F || o.start || !live508() || cc !== s.country || !Array.isArray(F.secs)) return F;
  const st = here508(), R = X508.rows, r = [];
  if (st.epi) r.push(fill508(R.epi, { D: when508(st.epi.b) }));
  if (st.lock) r.push(fill508(R.lock, { D: when508(st.lock.b - 1) }));
  if (st.rec) r.push(R.rec);
  if (r.length) F.secs.push({ key: 'crisis508', title: X508.sec, text: r.join('\n') });
 } catch (e) { console.error(e); }
 return F;
};

// ---------- Мысль 277.1 ----------
function thoughtCands508() {
 const out = [];
 if (!live508() || fin508(s.age) < C508.think.age || !here508().lock) return out;
 const p = elders508().find(x => fin508(x.age) >= C508.ill.mid);
 if (!p || typeof meetingsMenu53 !== 'function') return out;
 const L = X508.think, txt = L[Math.floor(h508('th|' + s.clock.ticks) * L.length) % L.length];
 out.push({ src: 'crisis508', key: 'crisis508:' + p.id, w: C508.think.w, make: () => ({ pid: p.id, text: fill508(txt, { N: p.name }, p.gender) }) });
 return out;
}
if (B508.candidateList2771) candidateList2771 = function (...a) {
 const out = B508.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thoughtCands508()); } catch (e) { console.error(e); }
 return out;
};
if (B508.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'crisis508') return B508.still2771.call(this, cur, ...a);
 try { const p = (s.people || []).find(p => p.id === cur.pid && p.alive); return live508() && !!here508().lock && !!p && apart508(p); } catch (e) { return false; }
};
if (B508.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'crisis508') return B508.acts2771.call(this, cur, ...a);
 const p = (s.people || []).find(x => x.id === cur.pid);
 return p && typeof meetingsMenu53 === 'function' ? [{ label: fill508(X508.thinkBtn, { N: p.name }), fn: () => meetingsMenu53(p.id) }] : [];
};
window.month508 = month508; window.lockHome508 = lockHome508;
