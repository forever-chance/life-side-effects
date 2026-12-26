'use strict';
// 544 «Дети и семья». Три хвоста раздела «дети и семья» остатка бэклога:
//   1. Взрослый ребёнок героя: первая подработка в 16–17 (живёт с вами; свои деньги — в его кошелёк, ваши не трогаются),
//      разговор «Куда после школы» в 17 (окно очереди fam544: «посоветовать учиться / работать · послушает — N%» —
//      chance436 = исход, меняет только bio27.educationWish, по которому family27 выбирает учёбу; «Оплатить учёбу» —
//      прежний childEducationMenu), записи о первой работе и учёбе 18–22 по прежнему выбору family27 (b.job, b.study).
//      Профессию людям выбирает прежний код — здесь только видимость и разговор.
//   2. Жильё с питомцем: у объявления аренды — правило по h2752 (id объявления, вид жилья): «нельзя с животными»,
//      «можно, залог за животных» или «можно». Залог за животных — в houseMoveQuote41 (его спишет rentHouse41 и
//      вернёт прежний путь залога); «нельзя» — причина серой «Снять и переехать», rentHouse41 отказывает. Питомец, за
//      которого вы платите, — «Платить за уход пополам · Имя» с партнёром, с которым живёте: строка «Приходит» и
//      зачисление из его кошелька внутри lifestyleBase282.monthlyFinance (прогноз = факт). Кто из семьи платит за
//      питомцев — строка карточки «Финансы».
//   3. Школы: частная школа ребёнка — уже есть (schoolMenu, schoolPayments, строка «Школа» 27514 — одна формула),
//      здесь только подсказка. «Возить в школу другого района» — школа с рейтингом 474 в другом районе города: родитель
//      отвозит ребёнка младше 12 (часы недели 276, через gate276), старше — ребёнку дорога длиннее (неделя 275.26).
// Под navigator.webdriver всё — только с window.__fam544On. Отрисовка не пишет в s, Math.random не тратится,
// верхних let/var нет.

const B544 = {};
for (const k of ['autonomousMonth', 'houseMoveQuote41', 'rentHouse41', 'offerBuild2734', 'offerHint27525', 'housingOfferDetails41',
 'lines27514', 'monthlyBudget', 'financeBuild2734', 'petOpts2738', 'schedule23', 'week276', 'childWeek27526', 'schoolMenu',
 'personSections42', 'transformLife274'])
 B544[k] = typeof window[k] === 'function' ? window[k] : null;
const C544 = cfg544, X544 = T544;
const Z544 = {};

function on544() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fam544On; } catch (e) { return true; } }
function live544() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on544(); }
function t544() { return s?.clock?.ticks ?? 0; }
function h544(k) { return typeof h2752 === 'function' ? h2752('544|' + k) : .5; }
function fin544(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl544(v, a, b) { return Math.max(a, Math.min(b, v)); }
function pick544(list, key) { return Array.isArray(list) && list.length ? list[Math.floor(h544(key) * list.length) % list.length] : ''; }
function nm544(p) { return p ? (typeof given27536 === 'function' ? given27536(p) : String(p.name || '').split(' ')[0]) : ''; }
function fill544(text, p, o = {}) {
 return String(text ?? '')
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, m, f) => p?.gender === 'f' ? f : m)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function money544(v) { try { return money(v); } catch (e) { return String(Math.round(v)); } }
function rec544(title, text, src = 'fam544') {
 if (!s) return false;
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push(src);
 try { log(title, text, X544.tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(src); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function rd544() { return s?.fam544 || null; }
function st544() { s.fam544 ??= { v: 544, t0: t544(), mt: null, kid: {} }; s.fam544.kid ??= {}; return s.fam544; }
function ownKid544(p) { try { return !!p && p.alive !== false && p.id !== 'player' && typeof ownChild53 === 'function' && ownChild53(p); } catch (e) { return false; } }
function homeKid544(p) {
 if (typeof home474 === 'function') { try { return home474(p); } catch (e) { return false; } }
 return ownKid544(p) && fin544(p.age) < 18 && typeof childLocal55 === 'function' && childLocal55(p);
}
function away544() {
 try { if (typeof heroAway416 === 'function' && heroAway416(t544())) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}

// ======================= 1. Взрослый ребёнок =======================
function jobOf544(p) { return p?.bio27?.job || p?.agency55?.job || null; }
function income544(p, j) {
 try { const cc = p.country || s.country; return fin544(countries[cc].wage) * fin544(j?.incomeRatio, .8) / 12 * (typeof fxRate86 === 'function' ? fxRate86(cc) : 1); } catch (e) { return 0; }
}
function gigPay544() { try { return fin544(c().cost) * C544.kid.gig.pay; } catch (e) { return 0; } }
function kidMonth544(z, T) {
 const G = C544.kid.gig, F = C544.kid.first;
 for (const p of (s.people || []).filter(ownKid544)) {
  const fresh = !z.kid[p.id], k = z.kid[p.id] ??= { s0: T };
  const age = fin544(p.age);
  // Подработка 16–17: только живущему с вами; план — по зерну ребёнка, раз за жизнь.
  if (age >= G.age[0] && age <= G.age[1] && !k.gig) {
   if (k.g0 == null) k.g0 = T;
   if (!fresh && h544('gig|' + p.id) < G.share && T >= k.g0 + Math.floor(h544('gs|' + p.id) * G.span) && homeKid544(p)) {
    const X = gigPay544();
    k.gig = { t: T, v: X };
    p.privateCash = fin544(p.privateCash) + X;
    rec544(fill544(X544.gig.title, p, { N: nm544(p) }), fill544(pick544(X544.gig.text, 'gt|' + p.id), p, { N: nm544(p), X: money544(X) }));
   }
  }
  // Первая работа и учёба 18–22 — по прежнему выбору family27.
  if (age >= F.age[0] && age <= F.age[1]) {
   const j = jobOf544(p), st = p.bio27?.study;
   if (j && !k.job) {
    k.job = { t: T, title: j.title || p.occupation || '' };
    if (!fresh && T > fin544(z.t0)) {
     const adv = X544.first.adv[k.adv?.ok ? k.adv.k : 'none'] || '';
     rec544(fill544(X544.first.title, p, { N: nm544(p) }), fill544(X544.first.text + adv, p, { N: nm544(p), J: k.job.title, X: money544(income544(p, j)) }));
    }
   }
   if (st && !k.st) {
    let name = ''; try { name = typeof programName26 === 'function' && typeof prog16 === 'function' ? programName26(prog16(st.program)) : ''; } catch (e) {}
    k.st = { t: T, name };
    if (!fresh && T > fin544(z.t0) && name) {
     const adv = X544.study.adv[k.adv?.ok ? k.adv.k : 'none'] || '';
     rec544(fill544(X544.study.title, p, { N: nm544(p) }), fill544(X544.study.text + adv, p, { N: nm544(p), J: name }));
    }
   }
  } else if (age > F.age[1]) { if (!k.job && jobOf544(p)) k.job = { t: T, title: jobOf544(p).title || '', old: 1 }; }
 }
}
function queued544() {
 if (!s) return false;
 return (s.pending || []).some(q => q?.type === 'fam544') || (s.director277?.g?.held || []).some(h => (h?.q || h)?.type === 'fam544');
}
function famWait544() {
 try { if (typeof famOther532 === 'function' && famOther532(544)) return true; } catch (e) {}
 const re = typeof cfg478 === 'object' && cfg478?.fam instanceof RegExp ? cfg478.fam : null;
 if (!re) return false;
 const hit = q => { const x = String(q?.type || ''); return !!x && x !== 'fam544' && re.test(x); };
 return (s.pending || []).some(hit) || (s.director277?.g?.held || []).some(h => hit(h?.q || h));
}
function advMonth544(z, T) {
 if (fin544(s.age) < 18 || away544() || (s.pending || []).length || queued544() || famWait544()) return false;
 const A = C544.kid.adv;
 for (const p of (s.people || []).filter(p => ownKid544(p) && fin544(p.age) === A.age && homeKid544(p))) {
  const k = z.kid[p.id]; if (!k || k.advQ != null || k.adv) continue;
  if (k.a0 == null) { k.a0 = T; continue; }
  if (T < k.a0 + Math.floor(h544('aq|' + p.id) * 6)) continue;
  k.advQ = T;
  s.pending.push({ type: 'fam544', k: 'adv', n: p.id, t: T });
  return true;
 }
 return false;
}
function month544() {
 if (!live544()) return;
 const T = t544(), z0 = rd544();
 if (z0 && z0.mt === T) return;
 const z = st544(); z.mt = T;
 kidMonth544(z, T);
 advMonth544(z, T);
}
if (B544.autonomousMonth) autonomousMonth = function (...a) {
 const out = B544.autonomousMonth.apply(this, a);
 try { month544(); } catch (e) { window.__err544 = String(e && e.stack || e); console.error(e); }
 return out;
};
// Окно «Куда после школы».
function advOdds544(p, k) {
 const A = C544.kid.adv, wish = fin544(p.bio27?.educationWish, .5), trust = fin544(p.inner?.trust, 50);
 const match = k === 'study' ? (wish > .5 ? 1 : -1) : (wish > .5 ? -1 : 1);
 return cl544(A.base + (trust - 50) * A.trust + match * A.match, A.lo, A.hi);
}
function chance544(key, p) {
 try { if (typeof chance436 === 'function') return chance436('544|' + key, p); } catch (e) {}
 const n = Math.round(cl544(p, 0, 1) * 100); return { p, n, pct: n + '%', ok: h544(key) < p };
}
function skip544() {
 s.pending.shift(); try { save(); } catch (e) {}
 if (s.pending.length) return resolvePending();
 if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
 try { render(); } catch (e) {}
}
function done544(q, fn) { return (...x) => { if (s.pending[0] !== q) return; s.pending.shift(); try { fn(...x); } catch (e) { console.error(e); } try { save(); } catch (e) {} }; }
function openWin544(q) {
 const p = q && live544() ? (s.people || []).find(x => x.id === q.n && x.alive !== false) : null;
 const z = rd544(), k = z?.kid?.[q?.n];
 if (!p || !k || k.adv || t544() - fin544(q.t) > C544.kid.win || !homeKid544(p)) return skip544();
 const A = X544.adv, o = { N: nm544(p) };
 const advise = kk => {
  const ch = chance544('adv|' + p.id + '|' + kk, advOdds544(p, kk));
  return { label: A[kk], hint: fill544(A.hint, p, { P: ch.pct }), noTry351: true, fn: done544(q, () => {
   k.adv = { k: kk, ok: ch.ok, t: t544() };
   if (ch.ok && p.bio27) p.bio27.educationWish = kk === 'study' ? Math.max(fin544(p.bio27.educationWish), C544.kid.adv.study) : Math.min(fin544(p.bio27.educationWish, .5), C544.kid.adv.work);
   const r = kk === 'study' ? (ch.ok ? A.rStudyOk : A.rStudyNo) : (ch.ok ? A.rWorkOk : A.rWorkNo);
   rec544(fill544(A.title, p, o), fill544(r, p, o));
  }) };
 };
 const opts = [advise('study'), advise('work')];
 if (typeof childEducationMenu === 'function') opts.push({ label: A.pay, hint: A.payHint, noTry351: true, fn: done544(q, () => {
  k.adv = { k: 'pay', ok: true, t: t544() };
  rec544(fill544(A.title, p, o), fill544(A.rPay, p, o));
  setTimeout(() => { try { childEducationMenu(); } catch (e) { console.error(e); } }, 0);
 }) });
 opts.push({ label: fill544(A.self, p), noTry351: true, fn: done544(q, () => { k.adv = { k: 'self', ok: true, t: t544() }; rec544(fill544(A.title, p, o), fill544(A.rSelf, p, o)); }) });
 const title = fill544(A.title, p, o), sub = fill544(A.text, p, o);
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'fam544', area: X544.tag, build: () => ({ rows: [], need: [], more: [], main: opts.slice(0, 2).map(x => x.label), foot: [], text: false, sub, mainSecondary: true, moreHint: '' }) };
  try { return show(title, '', opts); } finally { nextCard273 = null; }
 }
 return show(title, sub, opts);
}
window.openWin544 = openWin544;
// Карточка взрослого ребёнка — «Первые шаги».
if (B544.personSections42) personSections42 = function (p, ...r) {
 const out = B544.personSections42.call(this, p, ...r);
 try {
  const k = on544() ? rd544()?.kid?.[p?.id] : null;
  if (k && Array.isArray(out) && typeof section20 === 'function' && typeof fact20 === 'function') {
   const C = X544.card, rows = [];
   if (k.gig) rows.push(fact20(C.gig, money544(k.gig.v)));
   if (k.adv) rows.push(fact20(C.adv, C.advW[k.adv.k] || ''));
   if (k.st?.name) rows.push(fact20(C.study, k.st.name));
   if (k.job && !k.job.old) rows.push(fact20(C.first, k.job.title));
   if (rows.length) out.push(section20(C.title, rows));
  }
 } catch (e) { console.error(e); }
 return out;
};

// ======================= 2. Жильё с питомцем =======================
// Кто переедет с вами в снятое жильё (544 по проверке — одно правило для карточки, «по карману», залога, отказа и окна
// 291 «Питомцы и съезд»): питомцы дома, за которыми смотрите вы, и питомцы партнёра, который переедет вместе
// (rentMate288Of — rentTogether288). Живёте у родителей и съезжаете — решает окно 291: пока оно открыто, едут те, кого
// вы в нём взяли (leaveChoice291.take), до него — те, кого окно взяло бы само (свои, не родительские).
function home544(p) {
 try { const h = typeof petHousehold183 === 'function' ? petHousehold183(p) : null; return !h || h.country === s.country && h.city === residenceCity(); } catch (e) { return false; }
}
function myPets544(q) {
 try {
  const ks = new Set(['player']);
  try { const m = q && typeof rentMate288Of === 'function' ? rentMate288Of(q) : null; if (m?.id) ks.add(m.id); } catch (e) {}
  return (s.pets || []).filter(p => p && p.alive && home544(p) &&
   ks.has(typeof petHousehold183 === 'function' ? petHousehold183(p).keeper : 'player'));
 } catch (e) { return []; }
}
function atParents544() {
 try { return s?.housing?.mode === 'parents' && typeof petsAtParents291 === 'function' ? petsAtParents291() : []; } catch (e) { return []; }
}
// Окно 291 откроется само (те же условия, что leaveGate291): питомцев можно оставить у родителей.
function leaveAsk544() {
 try {
  if (typeof leaveGate291 !== 'function' || typeof homeParents291 !== 'function' || s?.housing?.mode !== 'parents' || fin544(s.age) < 16) return false;
  if ((typeof pets291Busy !== 'undefined' && pets291Busy) || (typeof pets291InMonth !== 'undefined' && pets291InMonth)) return false;
  if (typeof executingCommand05 !== 'undefined' && executingCommand05) return false;
  return homeParents291().length > 0 && atParents544().length > 0;
 } catch (e) { return false; }
}
function movers544(q) {
 try {
  if (typeof leaveChoice291 !== 'undefined' && leaveChoice291 && Array.isArray(leaveChoice291.take))
   return (s.pets || []).filter(p => p && p.alive && leaveChoice291.take.includes(p.id));
  const at = atParents544();
  if (at.length) return at.filter(p => !(typeof familyPet291 === 'function' && familyPet291(p)));
 } catch (e) {}
 return myPets544(q);
}
function petRule544(q) {
 if (!q || q.operation === 'buy' || !q.id) return 'ok';
 const R = C544.pets.rule[q.kind] || C544.pets.rule.flat, u = h544('pet|' + q.id);
 return u < R.no ? 'no' : u < R.no + R.dep ? 'dep' : 'ok';
}
function petDep544(q) {
 if (petRule544(q) !== 'dep') return 0;
 const n = movers544(q).length;
 if (!n) return 0;
 return Math.min(C544.pets.depMax, C544.pets.depK * n) * fin544(q.rent);
}
// «Нельзя с животными» держит, только если питомцы правда поедут; у родителей их можно оставить в окне 291.
function petBlock544(q) { return on544() && !!s && petRule544(q) === 'no' && movers544(q).length > 0 && !leaveAsk544(); }
function petNames544(q) { return movers544(q).map(p => p.name).join(', '); }
// Показывать ли строку о животных: есть кто переедет или кого придётся оставить у родителей.
function petsShown544(q) { return movers544(q).length > 0 || (leaveAsk544() && atParents544().length > 0); }
window.petRule544 = petRule544; window.petDep544 = petDep544; window.movers544 = movers544;
if (B544.houseMoveQuote41) houseMoveQuote41 = function (q, ...r) {
 const x = B544.houseMoveQuote41.call(this, q, ...r);
 try {
  if (!on544() || !x || !s) return x;
  const d = petDep544(q);
  if (d > 0) return { ...x, deposit: fin544(x.deposit) + d, pet544: d, needed: fin544(x.needed) > 0 ? fin544(x.needed) + d : Math.max(0, fin544(x.moving) + fin544(x.deposit) + d - fin544(x.refund)) };
 } catch (e) { console.error(e); }
 return x;
};
if (B544.rentHouse41) rentHouse41 = function (q, ...r) {
 if (petBlock544(q)) { try { toast(X544.pet.toast); } catch (e) {} return false; }
 // Окно 291 «Питомцы и съезд» узнает объявление: туда, где нельзя с животными, их не взять, а залог — за тех, кого берёте.
 try { if (on544() && s && q && q.operation !== 'buy' && leaveAsk544()) Z544.leave = { q, t: t544() }; } catch (e) {}
 return B544.rentHouse41.call(this, q, ...r);
};
function leaveQ544(home) {
 const L = Z544.leave;
 return home === 'rent' && L && L.t === t544() && on544() ? L.q : null;
}
if (typeof takeWhy291 === 'function') {
 const bt = takeWhy291;
 takeWhy291 = function (pet, home, ...r) {
  const why = bt.call(this, pet, home, ...r);
  try { const q = !why ? leaveQ544(home) : null; if (q && petRule544(q) === 'no') return X544.pet.leaveNo; } catch (e) { console.error(e); }
  return why;
 };
}
if (typeof leaveMenu291 === 'function') {
 const bl = leaveMenu291;
 leaveMenu291 = function (home, go, ...r) {
  const q = leaveQ544(home), rule = q ? petRule544(q) : 'ok';
  if (rule !== 'dep' || typeof show !== 'function') return bl.call(this, home, go, ...r);
  const sh = show;
  show = function (title, text, opts, ...rest) {
   show = sh;
   try { text = String(text ?? '') + '\n' + fill544(X544.pet.leaveDep, null, { X: money544(C544.pets.depK * fin544(q.rent)), Y: money544(C544.pets.depMax * fin544(q.rent)) }); } catch (e) {}
   return sh.call(this, title, text, opts, ...rest);
  };
  try { return bl.call(this, home, go, ...r); } finally { show = sh; }
 };
}
function petLine544(q) {
 const rule = petRule544(q), d = petDep544(q);
 if (rule === 'no') return petBlock544(q) || !leaveAsk544() ? X544.pet.noLine : fill544(X544.pet.noStay, null, { K: petNames544(q) || atParents544().map(p => p.name).join(', ') });
 return d > 0 ? fill544(X544.pet.depLine, null, { X: money544(d) }) : X544.pet.okLine;
}
if (B544.offerBuild2734) offerBuild2734 = function (q, ...r) {
 const card = B544.offerBuild2734.call(this, q, ...r);
 try {
  if (on544() && card && q && q.operation !== 'buy' && petsShown544(q) && Array.isArray(card.rows)) {
   card.rows.push({ label: X544.pet.row, value: petLine544(q) });
   if (petBlock544(q) && Array.isArray(card.need)) card.need.unshift({ text: fill544(X544.pet.no, null, { K: petNames544(q) }), when: X544.pet.noWhen });
  }
 } catch (e) { console.error(e); }
 return card;
};
if (B544.offerHint27525) offerHint27525 = function (q, ...r) {
 let h = B544.offerHint27525.call(this, q, ...r);
 try { if (on544() && typeof h === 'string' && q && q.operation !== 'buy' && petsShown544(q)) h += '\n' + petLine544(q); } catch (e) { console.error(e); }
 return h;
};
// «По карману» 275.25: объявление, где с вашими питомцами не сдают, — не по карману (его не снять).
if (typeof fit27525 === 'function') {
 const bf = fit27525;
 fit27525 = function (q, ...r) {
  const out = bf.call(this, q, ...r);
  try { if (out && out.ok && q && q.operation !== 'buy' && petBlock544(q)) return { ...out, ok: false }; } catch (e) { console.error(e); }
  return out;
 };
}
if (B544.housingOfferDetails41) housingOfferDetails41 = function (q, ...r) {
 if (!petBlock544(q) || typeof show !== 'function') return B544.housingOfferDetails41.call(this, q, ...r);
 const why = fill544(X544.pet.no, null, { K: petNames544(q) }), sh = show;
 show = function (title, text, opts, ...rest) {
  show = sh;
  if (Array.isArray(opts)) opts = opts.map(o => o && o.label === 'Снять и переехать' ? { ...o, disabled: true, why, hint: why } : o);
  return sh.call(this, title, text, opts, ...rest);
 };
 try { return B544.housingOfferDetails41.call(this, q, ...r); } finally { show = sh; }
};
// Уход за питомцем пополам с партнёром.
function splitP544(p) {
 if (!p || !p.alive || !p.split544 || typeof currentPartner !== 'function') return null;
 const P = currentPartner();
 if (!P || P.id !== p.split544 || P.alive === false) return null;
 try { if (typeof livesWith75 === 'function' && !livesWith75(P)) return null; } catch (e) { return null; }
 try { if (typeof petAtHome183 === 'function' && !petAtHome183(p)) return null; } catch (e) {}
 try { if (typeof petHousehold183 === 'function' && petHousehold183(p).payer !== 'player') return null; } catch (e) { return null; }
 return P;
}
function petCost544(p) { try { return typeof petMonthly98 === 'function' ? fin544(petMonthly98(p.kind)) : fin544(c().cost) * fin544(petKinds[p.kind]?.monthly) / 12; } catch (e) { return 0; } }
function fx544(P) { try { const f = typeof fxRate86 === 'function' ? fin544(fxRate86(P.country)) : 1; return f > 0 ? f : 1; } catch (e) { return 1; } }
// 544 по проверке — одно правило для месяца и прогноза. В месяце партнёр получает доход первым (familyMonth54 зовёт
// partnerIncome54 в начале месяца), потом отдаёт половину ухода (credit544 — в начале lifestyleBase282.monthlyFinance),
// потом — свою долю общих расходов (settleHousehold39) и уход за своими питомцами. Половина — не больше его денег после
// дохода. Прогноз 27514 ведёт деньги партнёра из месяца в месяц через partnerStep27514: обёртка ниже ставит тот же порядок
// (доход, половина, доля). Сумма — в ваших деньгах; кошелёк партнёра — в его (fxRate86).
function deal544(P) { try { return P && typeof householdDeal54 === 'function' && typeof currentPartner === 'function' && currentPartner() === P ? householdDeal54() : null; } catch (e) { return null; } }
function wallet544(P) {
 const a = deal544(P);
 if (!a || typeof partnerIncome54 !== 'function' || a.lastIncome === t544()) return fin544(P.privateCash);
 const keep = [P.privateCash, a.lastIncome, a.partnerSalary];
 try { partnerIncome54(P, a); return fin544(P.privateCash); } catch (e) { return fin544(keep[0]); }
 finally { [P.privateCash, a.lastIncome, a.partnerSalary] = keep; }
}
function splitDue544() {
 if (!on544() || !s || s.dead) return { v: 0, P: null };
 let v = 0, P = null;
 for (const p of s.pets || []) { const X = splitP544(p); if (!X) continue; P = X; v += petCost544(p) * C544.split.share; }
 if (!P || !(v >= .5)) return { v: 0, P: null };
 v = Math.min(v, Math.max(0, wallet544(P)) * fx544(P));
 return v >= .5 ? { v, P } : { v: 0, P: null };
}
window.splitDue544 = splitDue544;
if (B544.lines27514) lines27514 = function (...a) {
 const L = B544.lines27514.apply(this, a);
 try {
  if (L && !L.minor && Array.isArray(L.inc)) { const d = splitDue544(); if (d.v >= .5) L.inc.push({ id: 'pet544', label: fill544(X544.split.line, d.P, { N: nm544(d.P) }), v: d.v, note: '' }); }
 } catch (e) { console.error(e); }
 return L;
};
if (typeof partnerStep27514 === 'function') {
 const bp = partnerStep27514;
 partnerStep27514 = function (...a) {
  let d = null;
  try { d = splitDue544(); } catch (e) { d = null; }
  const P = d && d.v >= .5 && typeof currentPartner === 'function' && d.P === currentPartner() ? d.P : null;
  if (!P) return bp.apply(this, a);
  const deal = deal544(P), keep = [P.privateCash, deal?.lastIncome, deal?.partnerSalary];
  try {
   if (deal && typeof partnerIncome54 === 'function' && deal.lastIncome !== t544()) partnerIncome54(P, deal);
   P.privateCash = Math.max(0, fin544(P.privateCash) - d.v / fx544(P));
   const r = bp.apply(this, a);
   // Без договорённости о быте доли нет, но половина ухода уходит и тогда: прогноз ведёт деньги партнёра и в этом случае.
   return r || { paid: 0, after: fin544(P.privateCash), split544: d.v };
  } finally { P.privateCash = keep[0]; if (deal) { deal.lastIncome = keep[1]; deal.partnerSalary = keep[2]; } }
 };
}
function credit544() {
 const z = rd544(); if (!z || !on544() || s.dead) return;
 const T = t544(); if (z.paidT === T) return;
 z.paidT = T;
 const d = splitDue544(); if (!(d.v >= .5)) return;
 // Доход месяца — до половины ухода (familyMonth54 обычно уже начислил; если нет — тот же вызов, что сделает месяц).
 const a = deal544(d.P);
 try { if (a && typeof partnerIncome54 === 'function' && a.lastIncome !== T) partnerIncome54(d.P, a); } catch (e) { console.error(e); }
 d.P.privateCash = Math.max(0, fin544(d.P.privateCash) - d.v / fx544(d.P));
 s.cash = fin544(s.cash) + d.v; s.clock.income = fin544(s.clock.income) + d.v; s.clock.receiptFinance = fin544(s.clock.receiptFinance) + d.v;
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function') {
 const bm = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { try { credit544(); } catch (e) { console.error(e); } return bm.apply(this, a); };
}
if (B544.monthlyBudget) monthlyBudget = function (...a) {
 const b = B544.monthlyBudget.apply(this, a);
 try {
  if (b && on544() && typeof at27514 === 'function' && !(typeof quiet282 !== 'undefined' && quiet282 > 0)) {
   const v = at27514(1, () => splitDue544().v);
   if (v >= .5) { b.income = fin544(b.income) + v; if (Number.isFinite(b.free)) b.free += v; b.pet544 = v; }
  }
 } catch (e) { console.error(e); }
 return b;
};
function splitSet544(id, on) {
 const p = (s.pets || []).find(x => x.id === id); if (!p) return;
 const P = typeof currentPartner === 'function' ? currentPartner() : null;
 if (on && P) {
  p.split544 = P.id; st544();
  rec544(fill544(X544.split.rec, P, { K: p.name }), fill544(X544.split.recText, P, { N: nm544(P), X: money544(petCost544(p) * C544.split.share) }));
 } else delete p.split544;
 try { save(); } catch (e) {}
 try { petDetails(id); } catch (e) {}
}
window.splitSet544 = splitSet544;
if (B544.petOpts2738) petOpts2738 = function (p, opts, ...r) {
 const out = B544.petOpts2738.call(this, p, opts, ...r);
 try {
  if (!on544() || !Array.isArray(out) || !p || !p.alive || s.dead || fin544(s.age) < 18) return out;
  const h = typeof petHousehold183 === 'function' ? petHousehold183(p) : null;
  if (h && h.payer !== 'player') return out;
  if (typeof petAtHome183 === 'function' && !petAtHome183(p)) return out;
  const P = typeof currentPartner === 'function' ? currentPartner() : null;
  if (!P || (typeof livesWith75 === 'function' && !livesWith75(P))) return out;
  if (p.split544 && splitP544(p)) out.push({ label: X544.split.off, hint: X544.split.offHint, fn: () => splitSet544(p.id, false) });
  else {
   const why = fin544(P.inner?.trust, 50) < C544.split.trust ? fill544(X544.split.why, P, { N: nm544(P) }) : '';
   out.push({ label: fill544(X544.split.btn, P, { N: nm544(P) }), hint: why || fill544(X544.split.btnHint, P, { N: nm544(P) }), disabled: !!why, why: why || undefined, fn: () => splitSet544(p.id, true) });
  }
 } catch (e) { console.error(e); }
 return out;
};
// «Финансы»: питомцы, за которых платит семья.
if (B544.financeBuild2734) financeBuild2734 = function (ctx, ...r) {
 const card = B544.financeBuild2734.call(this, ctx, ...r);
 try {
  if (!on544() || !card || !Array.isArray(card.rows) || !s || s.dead) return card;
  const L = [];
  for (const p of s.pets || []) {
   if (!p.alive || typeof petHousehold183 !== 'function') continue;
   if (typeof petAtHome183 === 'function' && !petAtHome183(p)) continue;
   const h = petHousehold183(p); if (!h || h.payer === 'player') continue;
   const P = typeof living === 'function' ? living(h.payer) : null; if (!P) continue;
   let who = ''; try { who = typeof kinLabel2757 === 'function' ? String(kinLabel2757(P) || '').toLowerCase() : ''; } catch (e) {}
   L.push(fill544(X544.famVal, null, { K: p.name, W: (who ? who + ' — ' : '') + P.name }));
  }
  if (L.length) card.rows.push({ label: X544.famRow, value: L.join('; ') });
 } catch (e) { console.error(e); }
 return card;
};

// ======================= 3. Школа другого района =======================
function farKids544() {
 if (!on544() || !s || typeof kids474 !== 'function') return [];
 try { return kids474().filter(p => p.school?.d474?.far544 && fin544(p.age) >= 6 && fin544(p.age) < 18 && (typeof pubSchool474 !== 'function' || pubSchool474(p.school))); } catch (e) { return []; }
}
function driveKids544() { return farKids544().filter(p => fin544(p.age) < C544.drive.kidAge); }
// Одна дорога на всех детей, которые учатся в одном районе; в каждый следующий район — своя (544 по проверке).
function driveAreas544(except) { return new Set(driveKids544().filter(p => p.id !== except).map(p => p.school.d474.far544)); }
function driveH544() { return driveAreas544().size * C544.drive.h; }
window.driveH544 = driveH544;
if (B544.schedule23) schedule23 = function (...a) {
 const q = B544.schedule23.apply(this, a);
 try { const h = q && s ? driveH544() : 0; if (h > 0) { q.fam544 = h; if (Number.isFinite(q.total)) q.total += h; } } catch (e) { console.error(e); }
 return q;
};
if (B544.week276) week276 = function (...a) {
 const w = B544.week276.apply(this, a);
 try {
  const h = s ? driveH544() : 0;
  if (w && Array.isArray(w.lines) && h > 0) {
   const i = w.lines.findIndex(l => l.key === 'other');
   if (i >= 0) { const rest = fin544(w.lines[i].hours) - h; if (Math.abs(rest) < .05) w.lines.splice(i, 1); else w.lines[i].hours = rest; }
   const j = w.lines.findIndex(l => l.kind === 'commitment' && l.key !== 'work' && l.key !== 'study');
   w.lines.splice(j < 0 ? w.lines.length : j, 0, { key: 'fam544', label: fill544(X544.drive.week, null, { N: driveKids544().map(nm544).join(', ') }), hours: h, kind: 'commitment', lighten: X544.drive.light, area: 'family' });
  }
 } catch (e) { console.error(e); }
 return w;
};
if (B544.childWeek27526) childWeek27526 = function (p, opt = {}, ...rest) {
 let far = false;
 try { far = on544() && !!p?.school?.d474?.far544 && fin544(p.age) >= C544.drive.kidAge && typeof week27526 === 'object' && Array.isArray(week27526.road); } catch (e) { far = false; }
 if (!far) return B544.childWeek27526.call(this, p, opt, ...rest);
 const W = week27526, keep = W.road;
 W.road = keep.map(v => v > 0 ? v + C544.drive.road : v);
 try { return B544.childWeek27526.call(this, p, opt, ...rest); } finally { W.road = keep; }
};
function homeArea544() { try { return typeof homeAreaId474 === 'function' ? homeAreaId474() : null; } catch (e) { return null; } }
function farCands544(p) {
 const home = homeArea544(); if (!home || typeof cityAreas288 !== 'function' || typeof schools474 !== 'function') return [];
 const cur = fin544(p.school?.d474?.r, 0), city = String(home).split('|')[0];
 const L = [];
 for (const a of cityAreas288(city)) {
  if (!a?.id || a.id === home || a.id === p.school?.d474?.far544) continue;
  const pub = schools474(a.id).map((x, i) => ({ ...x, i })).filter(x => x.pub);
  const pubIdx = pub.map((x, j) => ({ ...x, j })).sort((x, y) => y.r - x.r)[0];
  if (pubIdx && pubIdx.r > cur) L.push({ a: a.id, n: pubIdx.n, r: pubIdx.r, i: pubIdx.j, u: h544('far|' + p.id + '|' + a.id) });
 }
 return L.sort((x, y) => y.r - x.r || x.u - y.u).slice(0, C544.drive.max);
}
function hoursText544(p, area) {
 if (fin544(p.age) >= C544.drive.kidAge) return fill544(X544.drive.hSelf, p, { X: C544.drive.road });
 return area && driveAreas544(p.id).has(area) ? fill544(X544.drive.hSame, p) : fill544(X544.drive.hDrive, p, { X: C544.drive.h });
}
function doFar544(id, x) {
 const p = (s.people || []).find(y => y.id === id); const home = homeArea544();
 if (!p?.school || !home) return;
 st544();
 const ht = hoursText544(p, x.a);
 p.school.d474 = { a: home, i: x.i, n: x.n, r: x.r, far544: x.a };
 rec544(fill544(X544.drive.rec, p, { N: nm544(p) }), fill544(X544.drive.recText, p, { N: nm544(p), S: x.n, H: ht.charAt(0).toUpperCase() + ht.slice(1) + '.' }));
 try { save(); } catch (e) {}
 try { render(); } catch (e) {}
 try { schoolMenu(id); } catch (e) {}
}
function setFar544(id, x) {
 const p = (s.people || []).find(y => y.id === id); if (!p) return;
 // Сколько часов прибавится: дорога в новый район минус дорога, которая больше не нужна (ребёнок был в другом районе).
 const after = driveAreas544(p.id); if (fin544(p.age) < C544.drive.kidAge) after.add(x.a);
 const h = Math.max(0, (after.size - driveAreas544().size) * C544.drive.h);
 if (h > 0 && typeof gate276 === 'function' && !gate276({ label: fill544(X544.drive.week, null, { N: nm544(p) }), hours: h, area: 'family', go: () => doFar544(id, x) })) return;
 doFar544(id, x);
}
function backFar544(id, quiet) {
 const p = (s.people || []).find(y => y.id === id); const home = homeArea544();
 if (!p?.school || !home || typeof pickSchool474 !== 'function') return;
 const n = pickSchool474(home, p.id); if (!n) return;
 p.school.d474 = n;
 rec544(fill544(X544.drive.recBack, p, { N: nm544(p) }), fill544(X544.drive.recBackText, p, { N: nm544(p), S: n.n }));
 try { save(); } catch (e) {}
 if (quiet) return;
 try { render(); } catch (e) {}
 try { schoolMenu(id); } catch (e) {}
}
// «Неделя не сходится» и «Нагрузка»: перевести детей в школу своего района — освободит часы дороги.
if (typeof lightenOptions276 === 'function') {
 const bo = lightenOptions276;
 lightenOptions276 = function (L, back, ...r) {
  const out = bo.call(this, L, back, ...r);
  try {
   const line = on544() && Array.isArray(out) && Array.isArray(L?.lines) ? L.lines.find(l => l.key === 'fam544') : null;
   const kids = line ? driveKids544() : [];
   if (kids.length) out.push({ label: fill544(X544.drive.lighten, null, { N: kids.map(nm544).join(', ') }), hint: fill544(X544.drive.lightenHint, null, { X: line.hours }),
    fn: () => { for (const k of kids) backFar544(k.id, true); try { if (typeof back === 'function') back(); } catch (e) { console.error(e); } } });
  } catch (e) { console.error(e); }
  return out;
 };
}
window.setFar544 = setFar544; window.backFar544 = backFar544;
if (B544.schoolMenu) schoolMenu = function (id = 'self', ...r) {
 if (!on544() || id === 'self' || typeof show !== 'function') return B544.schoolMenu.call(this, id, ...r);
 const p = typeof living === 'function' ? living(id) : null;
 if (!p || !homeKid544(p) || fin544(p.age) < 6 || fin544(p.age) >= 18 || !p.school) return B544.schoolMenu.call(this, id, ...r);
 const add = [];
 try {
  const pub = typeof pubSchool474 === 'function' ? pubSchool474(p.school) : p.school.type === 'public';
  if (pub && p.school.d474 && !p.school.d474.old) {
   const W = (typeof X474 === 'object' && X474?.school?.words) || [];
   for (const x of farCands544(p)) add.push({ label: fill544(X544.drive.btn, p, { S: x.n }), hint: fill544(X544.drive.btnHint, p, { R: (W[x.r] ? W[x.r] + ' — ' : '') + x.r + ' из 5', H: hoursText544(p, x.a) }), fn: () => setFar544(p.id, x) });
   if (p.school.d474.far544) add.push({ label: X544.drive.back, hint: X544.drive.backHint, fn: () => backFar544(p.id) });
  }
 } catch (e) { console.error(e); }
 const sh = show;
 show = function (title, text, opts, ...rest) {
  show = sh;
  try {
   if (Array.isArray(opts)) {
    opts = opts.map(o => o && /^(✓ )?Частная школа$/.test(String(o.label || '')) ? { ...o, hint: (o.hint ? o.hint + ' · ' : '') + X544.privHint } : o);
    if (add.length) { const i = opts.findIndex(o => /^(✓ )?(Государственная школа|Частная школа|Школа-интернат)$/.test(String(o?.label || ''))); opts.splice(i < 0 ? opts.length : i, 0, ...add); }
   }
   if (p.school?.d474?.far544 && typeof text === 'string') text = fill544(X544.drive.line, p, { S: p.school.d474.n }) + '. ' + text;
  } catch (e) { console.error(e); }
  return sh.call(this, title, text, opts, ...rest);
 };
 try { return B544.schoolMenu.call(this, id, ...r); } finally { show = sh; }
};

// Продолжение 274 — своё состояние заново.
if (B544.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B544.transformLife274.call(this, F, O, ...r);
 try { if (F && typeof F === 'object') { delete F.fam544; for (const p of F.pets || []) if (p) delete p.split544; } } catch (e) {}
 return out;
};
// Семейное окно: другие сборки ждут его (cfg478.fam), записи — ключ «весь заголовок».
try { if (typeof cfg478 === 'object' && cfg478.fam instanceof RegExp && !/fam544/.test(cfg478.fam.source)) cfg478.fam = new RegExp(cfg478.fam.source.replace(/\)\$$/, '|fam544)$')); } catch (e) {}
try { if (typeof cfg478 === 'object' && Array.isArray(cfg478.key) && !cfg478.key.includes('fam544')) cfg478.key.push('fam544'); } catch (e) {}
