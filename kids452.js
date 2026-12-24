'use strict';
// 452 «Дети: своя воля» (числа и тексты — kids452-data.js, окно очереди — kids452-win.js).
//  1. Просьбы подростка — ребёнку героя 12–17, который живёт с вами: телефон, ночёвка у друга, позже домой, концерт в
//     другом городе, поездка с друзьями без взрослых. Окно «Телефон · Имя» (kids452, класс «ответ»): «Разрешить · сумма»
//     (spend231 сразу), «Разрешить с уговором · уговор выполнит — N%» (chance436, ключ '452|cond|…', число = исход;
//     итог — через keep.due месяцев), «Отказать». Тариф телефона — строка «Тариф телефона · Имя» в lines27514 (через
//     lifestyleBase282 — образ жизни 282 видит её обязательной), monthlyBudget — at27514(1, …), списание после месяца:
//     прогноз = факт; срок тарифа (до 18 лет ребёнка) — тиком, поставленным при покупке.
//  2. Память — одна на ребёнка, s.kids452.kid[id]: отказы за window месяцев (от sneak.after — «Перестал спрашивать»,
//     просьбы реже, сцена «Тайком · Имя»), уговор выполнен — скрытность снимается, согласия без границ подряд — оценки.
//  3. Взрослые дети: «Обратно домой · Имя» (по состоянию 303 st.kids: съехал, живёт в вашем городе, бумеранга 303 нет);
//     деньги на жильё или свадьбу — просьба 344 (st344().req, окно lendMenu344, loanWhy344); «Знакомство с парой · Имя».
//  4. Ранний выход из школы в 14–16 (early452Country: колледж с age, работа с 16, где можно): герою-ребёнку — «Уйти из
//     школы?» (родители согласятся — N%), ребёнку героя — «Уйти из школы · Имя». s.school.left452 / p.school.left452:
//     школьных часов нет (schedule23), оценки не меняются (gradeTerm), выпускных 320 нет (heroSchool320), в бакалавриат
//     и выше без диплома колледжа не берут (admission16).
// s пишут только ход месяца и кнопки окна; отрисовка не пишет, Math.random игры не тратится (h2752, calm452), верхних
// let/var нет. Продолжение 274 снимает s.kids452. Под navigator.webdriver всё — только с window.__kids452On.
const B452 = {};
for (const k of ['autonomousMonth', 'transformLife274', 'monthlyBudget', 'gradeTerm', 'schedule23', 'heroSchool320', 'admission16', 'lendMenu344'])
 if (typeof window[k] === 'function') B452[k] = window[k];
const C452 = cfg452, X452 = T452;

function on452() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__kids452On; } catch (e) { return true; } }
function live452() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on452(); }
function t452() { return s?.clock?.ticks ?? 0; }
function h452(k) { return typeof h2752 === 'function' ? h2752('452|' + k) : .5; }
function fin452(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl452(v, a, b) { return Math.max(a, Math.min(b, v)); }
function r2_452(v) { return Math.round(v * 100) / 100; }
function calm452(key, fn) {
 const keep = Math.random; let a = Math.floor(h452('calm|' + key) * 4294967296) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
function rel452(p, d, key) { if (!p || p.alive === false || typeof rel !== 'function') return; try { calm452('rel|' + key + '|' + p.id, () => rel(p, d)); } catch (e) { console.error(e); } }
function given452(p) { try { if (typeof given27536 === 'function') return given27536(p); } catch (e) {} return String(p?.name || '').split(' ')[0]; }
function money452(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function yrs452(n) { return typeof years === 'function' ? years(n) : n + ' лет'; }
function when452(t) { try { if (typeof month273 === 'function' && typeof monthOf273 === 'function') return month273(t, monthOf273); } catch (e) {} return ''; }
// [м|ж] — герой, <м|ж> — человек n; {X} — подстановки.
function fill452(t, o = {}, n = null) {
 const f = s?.gender === 'f';
 return String(t || '')
  .replace(/\[([^\]|]*)\|([^\]]*)\]/g, (m, a, b) => f ? b : a)
  .replace(/<([^>|]*)\|([^>]*)>/g, (m, a, b) => n === 'f' ? b : a)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function pick452(list, key) { return Array.isArray(list) ? list[Math.floor(h452('pick|' + key) * list.length) % list.length] : list; }
function st452() { return s?.kids452 || null; }
function kid452(id) { const z = st452(); if (!z) return null; z.kid ??= {}; return z.kid[id] ??= { no: [], yes: 0, free: 0, kept: 0, broke: 0, ask: {} }; }
function kidRead452(id) { return st452()?.kid?.[id] || null; }
function freq452() { try { return typeof freq277 === 'function' ? fin452(freq277('kids452'), 1) : 1; } catch (e) { return 1; } }
function cost452() { try { return fin452(c().cost); } catch (e) { return 0; } }
function nice452(v) { v = fin452(v); if (v <= 0) return 0; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.max(1, Math.round(v / p) * p); }
function rec452(title, text, tag = 'Семья') {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('kids452');
 try { log(title, text, tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('kids452'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function waitsRe452(re) { return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || ''))); }
function waits452() { return !!s && waitsRe452(/^kids452$/); }
const famRe452 = /(289|291|298|300|303|307|311|324|338|339|363|410|445)$|^(kid|move)2781$|^(ask|board)342$/;
function jailed452(p) { return p?.custody145?.status === 'serving'; }
function away452(p, t = t452()) { try { return typeof busy278 === 'function' && !!busy278(p, t); } catch (e) { return false; } }
function heroAway452(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}
function own452(p) { try { return !!p && p.alive && p.id !== 'player' && typeof ownChild53 === 'function' && ownChild53(p); } catch (e) { return false; } }
// Ребёнок живёт с вами: свой ребёнок до 18 в вашем городе, не у второго родителя, не у бабушки, не под стражей.
function home452(p) {
 if (!own452(p) || fin452(p.age) >= 18) return false;
 try { if (typeof childLocal55 === 'function' && !childLocal55(p)) return false; } catch (e) { return false; }
 try { if (typeof with27581 === 'function' && with27581(p)) return false; } catch (e) {}
 try { if (typeof awayLong289 === 'function' && awayLong289(p)) return false; } catch (e) {}
 return !jailed452(p);
}
function teens452() { return (s.people || []).filter(p => home452(p) && fin452(p.age) >= C452.age[0] && fin452(p.age) <= C452.age[1]); }

// ---------- Деньги: разовая цена и тариф телефона ----------
function price452(kind) { return nice452(cost452() * fin452(C452.kinds[kind]?.cost)); }
function tariff452() { return Math.round(cost452() / 12 * fin452(C452.kinds.phone.month) * 100) / 100; }
function freeMoney452() { try { return typeof expenseAvailable231 === 'function' ? fin452(expenseAvailable231()) : fin452(s.cash); } catch (e) { return fin452(s.cash); } }
function phones452() {
 const z = st452(); if (!z?.kid) return [];
 const out = [];
 for (const [id, k] of Object.entries(z.kid)) if (k.phone) out.push([id, k.phone]);
 return out;
}
// Тариф на тике, который спишет месяц: после покупки и до 18 лет ребёнка (тик поставлен при покупке).
function phoneDue452(ph, id, t) {
 if (!ph || t <= fin452(ph.t0) || t > fin452(ph.until) || ph.paid === t) return 0;
 const p = typeof living === 'function' ? living(id) : null; if (!p) return 0;
 return tariff452();
}
function due452() {
 if (!s || s.dead || !on452() || !(s.age >= 18)) return 0;
 const t = t452(); let v = 0;
 for (const [id, ph] of phones452()) v += phoneDue452(ph, id, t);
 return v;
}
function lines452(L) {
 try {
  if (L && !L.minor && on452() && s && s.age >= 18) {
   const t = t452();
   for (const [id, ph] of phones452()) {
    const v = phoneDue452(ph, id, t); if (v < .5) continue;
    const p = living(id), nm = given452(p);
    L.out.push({ id: 'phone452:' + id, label: fill452(X452.line, { N: nm }), v, note: fill452(X452.lineNote, { N: nm }) });
   }
  }
 } catch (e) { console.error(e); }
 return L;
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.lines27514 === 'function') {
 const b = lifestyleBase282.lines27514;
 lifestyleBase282.lines27514 = function (...a) { return lines452(b.apply(this, a)); };
} else if (typeof lines27514 === 'function') { const b = lines27514; lines27514 = function (...a) { return lines452(b.apply(this, a)); }; }
if (B452.monthlyBudget) monthlyBudget = function (...a) {
 const b = B452.monthlyBudget.apply(this, a);
 try {
  if (b && on452() && phones452().length && typeof at27514 === 'function') {
   const v = at27514(1, due452);
   if (v >= .5) { b.cost = fin452(b.cost) + v; if (Number.isFinite(b.free)) b.free -= v; b.phone452 = v; }
  }
 } catch (e) { console.error(e); }
 return b;
};
function charge452() {
 if (!s || s.dead || !on452() || !(s.age >= 18)) return;
 const t = t452();
 for (const [id, ph] of phones452()) {
  const v = phoneDue452(ph, id, t); if (v < .5) continue;
  const pay = Math.min(v, Math.max(0, fin452(s.cash)));
  if (pay > 0) { s.cash -= pay; s.clock.spent = fin452(s.clock.spent) + pay; if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance -= pay; }
  ph.paid = t;
 }
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function') {
 const b = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { const out = b.apply(this, a); try { charge452(); } catch (e) { console.error(e); } return out; };
}

// ---------- Память ребёнка ----------
function noCount452(k, t) { return (k?.no || []).filter(x => t - x < C452.sneak.window).length; }
function keepOdds452(p) {
 const K = C452.keep;
 return r2_452(cl452(K.base + (fin452(p?.inner?.trust, 50) - 50) * K.trust + (fin452(p?.age, 12) - 12) * K.age, K.lo, K.hi));
}
function openOdds452(p) {
 const O = C452.sneak.open;
 return r2_452(cl452(O.base + (fin452(p?.inner?.trust, 50) - 50) * O.trust, O.lo, O.hi));
}
function memLine452(p, k) {
 if (!k) return '';
 const M = X452.mem, o = { N: given452(p) };
 if (k.sneak != null) return fill452(M.sneak, o, p.gender);
 if (k.last === 'kept') return fill452(M.kept, o, p.gender);
 if (k.last === 'broke') return fill452(M.broke, o, p.gender);
 if (k.last === 'no') return fill452(M.no, o, p.gender);
 return '';
}
function canAsk452(p, kind, t) {
 const K = C452.kinds[kind], a = fin452(p.age), k = kidRead452(p.id);
 if (!K || a < K.age[0] || a > K.age[1]) return false;
 if (k) {
  if (K.once && (kind === 'phone' ? k.phone : k.late != null)) return false;
  if (k.ask?.[kind] != null && t - k.ask[kind] < C452.again) return false;
 }
 return true;
}

// ---------- Месяц ----------
function condMonth452(z, t) {
 const keep = [];
 for (const c of z.cond || []) {
  if (t < c.due) { keep.push(c); continue; }
  const p = typeof living === 'function' ? living(c.pid) : null; if (!p) continue;
  const k = kid452(p.id), C = X452.ask[c.k]?.cond || '', R = X452.rec, o = { N: given452(p), C };
  if (c.ok) {
   k.kept++; k.last = 'kept'; k.sneak = null; k.no = [];
   rel452(p, { trust: C452.fx.kept.tr }, 'kept|' + c.t);
   rec452(fill452(R.kept, o, p.gender), fill452(R.keptText, o, p.gender));
  } else {
   k.broke++; k.last = 'broke';
   rel452(p, { trust: C452.fx.broke.tr, strain: C452.fx.broke.strain }, 'broke|' + c.t);
   rec452(fill452(R.broke, o, p.gender), fill452(R.brokeText, o, p.gender));
  }
 }
 z.cond = keep;
}
function askMonth452(z, t) {
 for (const p of teens452()) {
  if (away452(p, t)) continue;
  const k = kidRead452(p.id), mul = k?.sneak != null ? C452.sneak.askMul : 1;
  if (h452('ask|' + p.id + '|' + t) >= C452.p * mul * freq452()) continue;
  const list = C452.order.filter(kind => canAsk452(p, kind, t));
  if (!list.length) continue;
  const kind = list[Math.floor(h452('kind|' + p.id + '|' + t) * list.length) % list.length];
  s.pending.push({ type: 'kids452', k: 'ask', n: p.id, r: kind, t });
  return true;
 }
 return false;
}
function sneakMonth452(z, t) {
 for (const p of teens452()) {
  const k = kidRead452(p.id); if (!k || k.sneak == null || away452(p, t)) continue;
  if (h452('sneak|' + p.id + '|' + t) >= C452.sneak.p * freq452()) continue;
  const list = ['sleep', 'late', 'concert', 'trip'].filter(kind => { const K = C452.kinds[kind]; return fin452(p.age) >= K.age[0] && fin452(p.age) <= K.age[1]; });
  if (!list.length) continue;
  s.pending.push({ type: 'kids452', k: 'caught', n: p.id, r: list[Math.floor(h452('sk|' + p.id + '|' + t) * list.length) % list.length], t });
  return true;
 }
 return false;
}
// Взрослые дети героя.
function adultKids452() { return (s.people || []).filter(p => own452(p) && fin452(p.age) >= 18); }
function local452(p) { try { return !!p && p.alive && p.country === s.country && (!p.city18 || p.city18 === residenceCity()) && !jailed452(p); } catch (e) { return false; } }
function heroHome452() { try { return typeof heroHasHome303 === 'function' ? heroHasHome303() : !['parents', 'host'].includes(s.housing?.mode); } catch (e) { return false; } }
function backWhy452(p) {
 if (/без работы|поиск/i.test(String(p.occupation || ''))) return 'job';
 if (p.pair27579 && t452() - fin452(p.pair27579.t, -999) < 12) return 'split';
 return 'save';
}
function backMonth452(z, t) {
 const A = C452.back;
 if (s.age < A.heroAge || !heroHome452()) return false;
 const P = s.parents303; if (!P?.kids) return false;
 for (const p of adultKids452()) {
  const a = fin452(p.age); if (a < A.age[0] || a > A.age[1] || !local452(p) || away452(p, t)) continue;
  const r = P.kids[p.id]; if (!r || r.out == null || r.boom) continue;
  if (typeof r.out === 'number' && t - r.out < 6) continue;
  const ad = (z.adult ??= {})[p.id] || {};
  if (ad.back != null && t - ad.back < A.again) continue;
  if (h452('back|' + p.id + '|' + t) >= A.p * freq452()) continue;
  s.pending.push({ type: 'kids452', k: 'back', n: p.id, w: backWhy452(p), t });
  return true;
 }
 return false;
}
function partner452(p) { try { return typeof partnerOf347 === 'function' ? partnerOf347(p) : null; } catch (e) { return null; } }
function meetMonth452(z, t) {
 if (s.age < 36) return false;
 z.met ??= {};
 for (const p of adultKids452()) {
  if (fin452(p.age) < C452.meet.age || away452(p, t)) continue;
  const P = partner452(p); if (!P || P.alive === false || z.met[P.id] != null) continue;
  if (h452('meet|' + p.id + '|' + t) >= C452.meet.p * freq452()) continue;
  s.pending.push({ type: 'kids452', k: 'meet', n: p.id, pt: P.id, t });
  return true;
 }
 return false;
}
function moneyMonth452(z, t) {
 const M = C452.money;
 if (s.age < 36 || typeof st344 !== 'function' || typeof loanWhy344 !== 'function') return false;
 try { if (typeof on344 === 'function' && !on344()) return false; } catch (e) { return false; }
 const st = st344(); if (st.req?.st === 'open') return false;
 for (const p of adultKids452()) {
  const a = fin452(p.age); if (a < M.age[0] || a > M.age[1] || p.country !== s.country) continue;
  const ad = (z.adult ??= {})[p.id] ||= {};
  if (ad.money != null && t - ad.money < M.again) continue;
  if (h452('money|' + p.id + '|' + t) >= M.p * freq452()) continue;
  let wed = false; try { wed = !!partner452(p) && !(p.npcMarried54 || p.married); } catch (e) {}
  const why = wed ? 'wed' : 'home';
  const amt = nice452(cost452() / 12 * (why === 'wed' ? M.wed : M.home)), n = why === 'wed' ? M.nWed : M.nHome;
  const w = loanWhy344('player', p, amt);
  if (w && w !== T344.why.heroMoney) continue;
  st.req = { id: 'req452-' + t + '-' + p.id, pid: p.id, amt, n, t, until: t + fin452(C344.loan.ask.term, 3), st: 'open', cc: s.country, why452: why };
  ad.money = t; z.last = t;
  return true;
 }
 return false;
}
// Ранний выход из школы.
function early452(cc = s.country) { return early452Country[cc] || early452Def; }
function college452(cc = s.country) { try { return String(country16[cc][5] || 'колледж'); } catch (e) { return 'колледж'; } }
function collegeAge452(cc = s.country) { try { return Math.min(fin452(country16[cc][4], 16), early452(cc).age); } catch (e) { return early452(cc).age; } }
function workOk452(age, cc = s.country) { return early452(cc).work && age >= C452.drop.workAge; }
function workWhy452(age, cc = s.country) { return !early452(cc).work ? X452.drop.workWhy : age < C452.drop.workAge ? X452.drop.workAge : ''; }
function heroSchoolNow452() { return !!s && !s.dead && s.age >= 6 && s.age < 18 && !!s.school && !s.school.left452 && !s.path16?.study; }
function heroOdds452(how) {
 const O = C452.drop.hero.odds;
 let P = null; try { P = typeof main298 === 'function' ? main298() : null; } catch (e) {}
 let ty = 'calm'; try { ty = P && typeof parentType289 === 'function' ? parentType289(P) : 'calm'; } catch (e) {}
 return r2_452(cl452(O.base + (O.type[ty] ?? 0) + (fin452(s.school?.grades, 60) < O.lowGrades ? O.low : 0) + (how === 'college' ? O.college : 0), O.lo, O.hi));
}
function heroDropMonth452(z, t) {
 const H = C452.drop.hero;
 if (s.age >= 18 || !heroSchoolNow452() || z.hero?.drop != null) return false;
 const a = fin452(s.age); if (a < collegeAge452() || a > 16 || fin452(s.school.grades, 60) >= H.grades) return false;
 try { if (typeof homeParents298 === 'function' && !homeParents298().length) return false; } catch (e) {}
 if (h452('hdrop|' + t) >= H.p * freq452()) return false;
 s.pending.push({ type: 'kids452', k: 'hdrop', t });
 return true;
}
function kidDropMonth452(z, t) {
 const D = C452.drop.kid;
 for (const p of (s.people || []).filter(home452)) {
  const a = fin452(p.age); if (!p.school || p.school.left452 || a < collegeAge452(p.country) || a > 16) continue;
  if (fin452(p.school.grades, 60) >= D.grades || kidRead452(p.id)?.drop != null || away452(p, t)) continue;
  if (h452('kdrop|' + p.id + '|' + t) >= D.p * freq452()) continue;
  s.pending.push({ type: 'kids452', k: 'kdrop', n: p.id, t });
  return true;
 }
 return false;
}
function month452() {
 if (!live452()) return;
 const t = t452();
 let z = st452();
 if (!z) { s.kids452 = { v: 452, t0: t, mt: t, last: null, n: 0, kid: {}, cond: [], adult: {}, met: {}, hero: {} }; return; }
 if (z.mt === t) return;
 z.mt = t;
 condMonth452(z, t);
 if ((s.pending || []).length || waits452() || waitsRe452(famRe452) || heroAway452(t)) return;
 const g = C452.gap, gap = g[0] + Math.floor(h452('gap|' + fin452(z.n)) * (g[1] - g[0] + 1));
 if (z.last != null && t - z.last < gap) return;
 if (s.age < 18) { heroDropMonth452(z, t); return; }
 if (kidDropMonth452(z, t) || sneakMonth452(z, t) || askMonth452(z, t)) return;
 if (backMonth452(z, t) || meetMonth452(z, t)) return;
 moneyMonth452(z, t);
}
if (B452.autonomousMonth) autonomousMonth = function (...a) {
 const out = B452.autonomousMonth.apply(this, a);
 try { month452(); } catch (e) { window.__err452 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B452.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B452.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.kids452) delete F.kids452; } catch (e) {}
 return out;
};
// Семейные окна других сборок ждут окна 452 (как 342).
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || (on452() && waits452()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}

// ---------- Окна ----------
function shown452(q) { const z = st452(); if (!z || q.shown452 != null) return; q.shown452 = t452(); z.last = t452(); z.n = fin452(z.n) + 1; }
function skip452(q) {
 if (s.pending[0] === q) s.pending.shift();
 save();
 if (s.pending.length) return resolvePending();
 if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
 render();
}
function show452(title, text, opts, area = 'Семья') {
 const vis = opts.filter(o => o && !o.hidden).map(o => String(o.label).replace(/\s+/g, ' ').trim());
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'kids452', area, build: () => ({ rows: [], need: [], more: [], main: vis.slice(0, 2), foot: vis.slice(2), text: false, sub: text, mainSecondary: true, moreHint: '' }) };
  try { return show(title, '', opts); } finally { nextCard273 = null; }
 }
 return show(title, text, opts);
}
function wrap452(q, fn) { return (...a) => { if (s.pending[0] !== q) return; s.pending.shift(); try { fn(...a); } catch (e) { window.__err452 = String(e && e.stack || e); console.error(e); } }; }
function noteNo452(p, k, t) {
 k.no = (k.no || []).filter(x => t - x < C452.sneak.window); k.no.push(t); k.last = 'no'; k.free = 0;
 if (k.sneak == null && k.no.length >= C452.sneak.after) {
  k.sneak = t;
  rec452(fill452(X452.rec.sneak, { N: given452(p) }, p.gender), fill452(X452.rec.sneakText, { N: given452(p) }, p.gender));
 }
}
function grant452(p, kind, t, cond) {
 const k = kid452(p.id), A = X452.ask[kind], o = { N: given452(p) };
 const cost = price452(kind);
 if (cost > 0 && typeof spend231 === 'function' && !spend231(cost, 'Просьба ребёнка')) return false;
 k.ask[kind] = t; k.yes++;
 if (kind === 'phone') k.phone = { t0: t, until: t + Math.max(1, Math.round((18 - fin452(p.age)) * 12)), paid: null };
 if (kind === 'late') k.late = t;
 let tail = '';
 if (cond) {
  k.free = 0;
  (st452().cond ??= []).push({ pid: p.id, k: kind, t, due: t + C452.keep.due, ok: !!cond.ok });
  rel452(p, { affection: C452.fx.cond.aff }, 'cond|' + t);
  tail = fill452(X452.rec.cond, { C: A.cond }, p.gender);
 } else {
  k.free = fin452(k.free) + 1;
  rel452(p, { affection: C452.fx.yes.aff, trust: C452.fx.yes.tr }, 'yes|' + t);
  if (k.free >= C452.loose.after && (k.loose == null || t - k.loose >= C452.loose.gap) && p.school) {
   p.school.grades = cl452(fin452(p.school.grades, 60) + C452.loose.grades, 0, 100); k.loose = t;
   tail = fill452(X452.rec.loose, o, p.gender);
  }
 }
 o.S = money452(tariff452());
 rec452(fill452(A.yes + ' · {N}', o, p.gender), fill452(A.yesText, o, p.gender) + tail);
 return true;
}
function askWin452(q) {
 const p = typeof living === 'function' ? living(q.n) : null, A = X452.ask[q.r];
 if (!p || !A || !home452(p) || !canAsk452(p, q.r, q.t) || s.age < 18) return skip452(q);
 const O = X452.opt, k = kidRead452(p.id), o = { N: given452(p), C: A.cond }, n = p.gender;
 const cost = price452(q.r), poor = cost > 0 && freeMoney452() + 1e-6 < cost ? O.money : '';
 const sum = cost > 0 ? ' · ' + money452(cost) : '';
 const yesHint = q.r === 'phone' ? fill452(O.phoneHint, { S: money452(cost), M: money452(tariff452()) }, n) : cost > 0 ? fill452(O.yesCost, { S: money452(cost) }) : fill452(O.yesHint, o, n);
 const text = fill452(pick452(A.text, q.r + '|' + p.id + '|' + q.t), o, n) + memLine452(p, k);
 const key = '452|cond|' + p.id + '|' + q.r + '|' + q.t;
 const opts = [
  { label: O.yes + sum, hint: poor || yesHint, disabled: !!poor, why: poor || undefined, noTry351: true, fn: wrap452(q, () => grant452(p, q.r, q.t, null)) },
  typeof chanceOpt436 === 'function'
   ? chanceOpt436(fill452(O.cond, o, n) + sum, key, keepOdds452(p), wrap452(q, ok => grant452(p, q.r, q.t, { ok })), { word: O.condWord, why: poor || undefined })
   : { label: fill452(O.cond, o, n) + sum, noTry351: true, fn: wrap452(q, () => grant452(p, q.r, q.t, { ok: h452('cond|' + key) < keepOdds452(p) })) },
  { label: O.no, hint: fill452(O.noHint, o, n), noTry351: true, fn: wrap452(q, () => {
   const kk = kid452(p.id); kk.ask[q.r] = q.t;
   rel452(p, { affection: C452.fx.no.aff, strain: C452.fx.no.strain }, 'no|' + q.t);
   rec452(fill452(A.title, o, n), fill452(pick452(X452.rec.noAll, 'no|' + p.id + '|' + q.t), o, n));
   noteNo452(p, kk, q.t);
  }) }
 ];
 shown452(q);
 return show452(fill452(A.title, o, n), text, opts);
}
function caughtWin452(q) {
 const p = typeof living === 'function' ? living(q.n) : null, K = X452.caught;
 const k = kidRead452(q.n);
 if (!p || !home452(p) || !k || k.sneak == null || !K.text[q.r] || s.age < 18) return skip452(q);
 const o = { N: given452(p) }, n = p.gender, title = fill452(K.title, o, n), key = '452|open|' + p.id + '|' + q.t;
 const opts = [
  typeof chanceOpt436 === 'function'
   ? chanceOpt436(K.talk, key, openOdds452(p), wrap452(q, ok => {
    const kk = kid452(p.id); rel452(p, { trust: C452.sneak.talk.tr }, 'talk|' + q.t);
    if (ok) { kk.sneak = null; kk.no = []; kk.last = null; }
    rec452(title, fill452(ok ? K.recTalkOk : K.recTalkNo, o, n));
   }), { word: K.talkWord })
   : { label: K.talk, noTry351: true, fn: wrap452(q, () => {}) },
  { label: K.punish, hint: fill452(K.punishHint, o, n), noTry351: true, fn: wrap452(q, () => {
   const kk = kid452(p.id); rel452(p, { strain: C452.sneak.punish.strain, affection: C452.sneak.punish.aff }, 'pun|' + q.t);
   kk.no = (kk.no || []).concat([q.t]).slice(-6);
   rec452(title, fill452(K.recPunish, o, n));
  }) },
  { label: K.ignore, hint: K.ignoreHint, noTry351: true, fn: wrap452(q, () => rec452(title, fill452(K.recIgnore, o, n))) }
 ];
 shown452(q);
 return show452(title, fill452(K.text[q.r], o, n), opts);
}
function backWin452(q) {
 const p = typeof living === 'function' ? living(q.n) : null, B = X452.back, r = s.parents303?.kids?.[q.n];
 if (!p || !r || r.out == null || r.boom || !local452(p) || !heroHome452()) return skip452(q);
 const t = q.t, o = { N: given452(p), W: fill452(B.why[q.w] || B.why.save, {}, p.gender) }, n = p.gender, A = C452.back;
 const title = fill452(B.title, o, n);
 const back = months => { const z = st452(); ((z.adult ??= {})[p.id] ||= {}).back = t; r.out = null; r.back = t; r.boom = null; r.called = null; r.plan = t452() + months; };
 const half = A.half, plan = A.plan[0] + Math.floor(h452('plan|' + p.id + '|' + t) * (A.plan[1] - A.plan[0] + 1));
 const opts = [
  { label: B.yes, hint: fill452(B.yesHint, o, n), noTry351: true, fn: wrap452(q, () => { back(plan); rel452(p, { affection: A.yes.aff, trust: A.yes.tr }, 'back|' + t); rec452(title, fill452(B.recYes, o, n)); }) },
  { label: B.half, hint: fill452(B.halfHint, { D: when452(t452() + half) }, n), noTry351: true, fn: wrap452(q, () => { back(half); rel452(p, { affection: 1 }, 'half|' + t); rec452(title, fill452(B.recHalf, o, n)); }) },
  { label: fill452(B.no, o, n), hint: fill452(B.noHint, o, n), noTry351: true, fn: wrap452(q, () => { const z = st452(); ((z.adult ??= {})[p.id] ||= {}).back = t; rel452(p, { affection: A.no.aff, strain: A.no.strain }, 'bno|' + t); rec452(title, fill452(B.recNo, o, n)); }) }
 ];
 shown452(q);
 return show452(title, fill452(B.text, o, n), opts);
}
function doubtOdds452(p) { const D = C452.meet.doubt; return r2_452(cl452(D.base + (fin452(p?.inner?.trust, 50) - 50) * D.trust, D.lo, D.hi)); }
function meetWin452(q) {
 const p = typeof living === 'function' ? living(q.n) : null, P = typeof living === 'function' ? living(q.pt) : null, M = X452.meet;
 if (!p || !P || partner452(p)?.id !== P.id || st452()?.met?.[P.id] != null) return skip452(q);
 const o = { N: given452(p), P: given452(P) }, n = P.gender, C = C452.meet, t = q.t, title = fill452(M.title, o, p.gender);
 const done = () => { st452().met[P.id] = t; };
 const opts = [
  { label: M.warm, hint: fill452(M.warmHint, o, n), noTry351: true, fn: wrap452(q, () => { done(); rel452(P, { affection: C.warm.aff, trust: C.warm.tr }, 'mw|' + t); rel452(p, { affection: C.warm.kid }, 'mwk|' + t); rec452(title, fill452(M.recWarm, o, n)); }) },
  { label: M.calm, hint: M.calmHint, noTry351: true, fn: wrap452(q, () => { done(); rel452(P, { affection: C.calm.aff }, 'mc|' + t); rec452(title, fill452(M.recCalm, o, p.gender)); }) },
  typeof chanceOpt436 === 'function'
   ? chanceOpt436(M.doubt, '452|doubt|' + p.id + '|' + t, doubtOdds452(p), wrap452(q, ok => {
    done();
    if (ok) { rel452(p, { trust: C.doubt.ok.kidTr }, 'mdo|' + t); rec452(title, fill452(M.recDoubtOk, o, p.gender)); }
    else { rel452(p, { strain: C.doubt.no.kidStrain }, 'mdn|' + t); rel452(P, { strain: C.doubt.no.pStrain }, 'mdp|' + t); rec452(title, fill452(M.recDoubtNo, o, p.gender)); }
   }), { word: fill452(M.doubtWord, o, p.gender) })
   : { label: M.doubt, noTry351: true, fn: wrap452(q, () => done()) }
 ];
 shown452(q);
 return show452(title, fill452(M.text, o, n), opts);
}
function heroDropWin452(q) {
 if (!heroSchoolNow452() || s.age >= 18 || st452()?.hero?.drop != null) return skip452(q);
 const D = X452.drop, a = fin452(s.age), K = college452(), o = { A: yrs452(a), K }, t = q.t, z = st452();
 const leave = how => { s.school.left452 = { t: t452(), how, age: a }; };
 const ask = (how, label) => {
  const p = heroOdds452(how), key = '452|hdrop|' + how + '|' + t;
  const why = how === 'work' ? workWhy452(a) : '';
  const fn = wrap452(q, ok => {
   (z.hero ??= {}).drop = t;
   if (!ok) { rec452(D.recHeroNo, D.recHeroNoText, 'Образование'); return; }
   leave(how);
   if (how === 'college') rec452(D.recHeroCollege, fill452(D.recHeroCollegeText, o), 'Образование');
   else rec452(D.recHeroWork, fill452(D.recHeroWorkText, o), 'Образование');
  });
  return typeof chanceOpt436 === 'function' ? chanceOpt436(label, key, p, fn, { word: D.heroWord, why: why || undefined }) : { label, noTry351: true, disabled: !!why, why: why || undefined, fn: () => fn(h452(key) < p) };
 };
 const opts = [
  ask('college', fill452(D.heroCollege, o)),
  ask('work', D.heroWork),
  { label: D.heroStay, hint: D.heroStayHint, noTry351: true, fn: wrap452(q, () => { (z.hero ??= {}).drop = t; }) }
 ];
 shown452(q);
 return show452(D.heroTitle, fill452(D.heroText, o), opts, 'Учёба');
}
function stayOdds452(p) {
 const S = C452.drop.kid.stay;
 return r2_452(cl452(S.base + (fin452(p?.inner?.trust, 50) - 50) * S.trust + (fin452(p?.school?.grades, 50) - 40) * S.grades, S.lo, S.hi));
}
function kidDropWin452(q) {
 const p = typeof living === 'function' ? living(q.n) : null, D = X452.drop, C = C452.drop.kid;
 if (!p || !home452(p) || !p.school || p.school.left452 || kidRead452(p.id)?.drop != null || s.age < 18) return skip452(q);
 const a = fin452(p.age), K = college452(p.country), o = { N: given452(p), A: yrs452(a), K }, n = p.gender, t = q.t;
 const mark = () => { kid452(p.id).drop = t; };
 const leave = how => {
  p.school.left452 = { t: t452(), how, age: a };
  p.occupation = how === 'college' ? fill452(D.occCollege, o) : D.occWork;
 };
 const wWhy = workWhy452(a, p.country);
 const opts = [
  { label: fill452(D.kidCollege, o), hint: fill452(D.recKidCollegeText, o, n), noTry351: true, fn: wrap452(q, () => { mark(); leave('college'); rec452(fill452(D.recKidCollege, o, n), fill452(D.recKidCollegeText, o, n), 'Образование'); }) },
  { label: D.kidWork, hint: wWhy || fill452(D.recKidWorkText, o, n), disabled: !!wWhy, why: wWhy || undefined, noTry351: true, fn: wrap452(q, () => { if (workWhy452(a, p.country)) return; mark(); leave('work'); rec452(fill452(D.recKidWork, o, n), fill452(D.recKidWorkText, o, n), 'Образование'); }) },
  typeof chanceOpt436 === 'function'
   ? chanceOpt436(D.kidTalk, '452|kstay|' + p.id + '|' + t, stayOdds452(p), wrap452(q, ok => {
    mark();
    if (ok) { rel452(p, { trust: C.talk.tr }, 'kst|' + t); p.school.grades = cl452(fin452(p.school.grades, 50) + C.talk.grades, 0, 100); rec452(fill452(D.recKidStay, o, n), fill452(D.recKidStayText, o, n), 'Образование'); }
    else { leave('college'); rel452(p, { strain: C.no.strain }, 'ksn|' + t); rec452(fill452(D.recKidStayNo, o, n), fill452(D.recKidStayNoText, o, n), 'Образование'); }
   }), { word: D.kidWord })
   : { label: D.kidTalk, noTry351: true, fn: wrap452(q, () => mark()) },
  { label: D.kidBan, hint: fill452(D.kidBanHint, o, n), noTry351: true, fn: wrap452(q, () => { mark(); rel452(p, { strain: C.ban.strain, affection: C.ban.aff }, 'kb|' + t); rec452(fill452(D.recKidBan, o, n), fill452(D.recKidBanText, o, n), 'Образование'); }) }
 ];
 shown452(q);
 return show452(fill452(D.kidTitle, o, n), fill452(D.kidText, o, n), opts, 'Учёба');
}
function openWin452(q) {
 try {
  if (!live452() || !st452()) return skip452(q);
  if (q.k !== 'hdrop' && heroAway452(t452())) return skip452(q);
  if (q.k === 'ask') return askWin452(q);
  if (q.k === 'caught') return caughtWin452(q);
  if (q.k === 'back') return backWin452(q);
  if (q.k === 'meet') return meetWin452(q);
  if (q.k === 'hdrop') return heroDropWin452(q);
  if (q.k === 'kdrop') return kidDropWin452(q);
 } catch (e) { window.__err452 = String(e && e.stack || e); console.error(e); }
 return skip452(q);
}
window.openWin452 = openWin452;

// ---------- Деньги взрослому ребёнку: просьба 344 со своим поводом ----------
if (B452.lendMenu344) lendMenu344 = function (id, ...r) {
 const q = s?.money344?.req, why = q && q.id === id && q.why452;
 if (!why || typeof T344 === 'undefined' || !T344.req) return B452.lendMenu344.call(this, id, ...r);
 const keep = T344.req.text; T344.req.text = [X452.money[why] || keep];
 try { return B452.lendMenu344.call(this, id, ...r); } finally { T344.req.text = keep; }
};

// ---------- Ушли из школы: часы, оценки, выпускные, поступление ----------
function heroLeft452() { return !!s?.school?.left452 && on452(); }
if (B452.schedule23) schedule23 = function (...a) {
 const q = B452.schedule23.apply(this, a);
 try {
  if (q && heroLeft452() && s.age < 18 && !s.path16?.study && !s.study && !(s.studyTrack && !s.studyTrack.userPaused) && fin452(q.study) >= 30) {
   q.study -= 30; q.total -= 30; q.left452 = 30;
  }
 } catch (e) { console.error(e); }
 return q;
};
if (B452.gradeTerm) gradeTerm = function (a, personId, kind, ...rest) {
 try {
  if (on452() && kind === 'school') {
   const p = personId === 'self' ? s : (typeof living === 'function' ? living(personId) : null);
   if (p?.school?.left452) return;
  }
 } catch (e) { console.error(e); }
 return B452.gradeTerm.call(this, a, personId, kind, ...rest);
};
if (B452.heroSchool320) heroSchool320 = function (...a) { return heroLeft452() ? false : B452.heroSchool320.apply(this, a); };
if (B452.admission16) admission16 = function (p, ...r) {
 const out = B452.admission16.call(this, p, ...r);
 try {
  const L = heroLeft452() ? s.school.left452 : null;
  if (L && out && Array.isArray(out.why) && p && ['bachelor', 'master', 'phd'].includes(p.level) && !(s.path16?.diplomas || []).length)
   out.why.push(fill452(X452.drop.admWhy, { A: yrs452(fin452(L.age, 15)) }));
 } catch (e) { console.error(e); }
 return out;
};
