'use strict';
// 432 «Питомцы: хвосты» (BACKLOG 3.12). Точечно поверх 260, 291, 273.8:
//  1. Горе семьи и бывшего: в окне прощания 260 — как переживают партнёр и дети дома; бывший партнёр, с которым
//     питомец был общим (291 with291 — запоминаем, s.fix432.sh), — окно «Кличка · Имя»: написать или нет.
//  2. Память: у умершего питомца в карточке — годы жизни и сколько прожил с вами; через год и позже — редкая
//     зарисовка «Вспомнили · Кличка» (раз за жизнь о питомце, не чаще раза в год).
//  3. Брать ли нового: через 4–9 месяцев после смерти своего питомца дома — окно «Новый питомец?»: что думают партнёр
//     («помогает» / «рано» / «не надо») и дети (просят нового / отказываются); выбор двигает отношения.
//  4. Конец жизни: за 1–2 месяца до конца — окно «Ветеринар · Кличка»: лечить (ещё несколько месяцев, один раз)
//     или забрать домой. Деньги — сразу кнопкой (spend231). Окна 432 — пока герой дома и питомец не на передержке.
//  5. Привязанность: героя к питомцу — сила горя (настроение); героя-ребёнка к семейному питомцу — шанс, что родитель
//     отпустит его с вами при съезде (consent291); вашего ребёнка к «своему» питомцу — без его согласия в приют нельзя.
//  6. Согласие домохозяйства: партнёр, с которым живёте, — на вязку (включить предложения, запланировать помёт), на то,
//     чтобы оставить малыша из помёта, и на приют. Число на кнопке = исход (h2752 по ключу и номеру попытки); отказ —
//     запись и «вернуться к разговору» через полгода.
// Под navigator.webdriver — только с window.__fix432On. Math.random не тратится (h2752; rel — под calm282),
// отрисовка не пишет в s.
const B432 = {};
for (const k of ['petDeath260', 'petFarewell260', 'petMonth', 'petDetails', 'rehomePet39', 'petOpts2738', 'breedToggle2738',
 'planLitter79', 'petVet79', 'litterMenu79', 'consent291', 'autonomousMonth']) B432[k] = typeof window[k] === 'function' ? window[k] : null;
function on432() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fix432On; } catch (e) { return true; } }
function t432() { return s?.clock?.ticks ?? 0; }
function h432(k) { return typeof h2752 === 'function' ? h2752('432|' + k) : .5; }
function st432() { const z = s.fix432 ??= { v: 1 }; z.sh ??= {}; z.dead ??= {}; z.end ??= {}; z.ask ??= {}; z.mem ??= {}; return z; }
function pick432(a, k) { return a[Math.floor(h432(k) * a.length) % a.length]; }
// {K} кличка, {N}/{C} — люди; [м|ж] — герой, {м|ж} — человек, <м|ж> — питомец.
function fill432(text, o = {}, g = {}) {
 let t = String(text ?? '');
 for (const [k, v] of Object.entries(o)) if (v != null) t = t.split('{' + k + '}').join(String(v));
 const sw = (re, f) => { t = t.replace(re, (m, a, b) => f ? b : a); };
 sw(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, s?.gender === 'f');
 sw(/<([^<>|]*)\|([^<>|]*)>/g, g.pet === 'f');
 sw(/\{([^{}|]*)\|([^{}|]*)\}/g, g.who === 'f');
 return t;
}
function rel432(X, d) { if (!X || !d) return; const f = () => rel(X, d); if (typeof calm282 === 'function') calm282(f); else f(); }
function rec432(fn, title, text, tag = 'Животные') {
 const on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 const before = s.log?.[0];
 if (on) ctx277.push(fn);
 try { log(title, text, tag, fn === 'pet432'); } finally { if (on) { const i = ctx277.lastIndexOf(fn); if (i >= 0) ctx277.splice(i, 1); } }
 return s.log?.[0] !== before;
}
function petG432(p) { return p?.sex38 === 'f' ? 'f' : 'm'; }
function mine432(p) { try { return typeof mine2738 === 'function' ? mine2738(p) : (p?.household183?.owner ?? 'player') === 'player'; } catch (e) { return false; } }
// Был ли питомец вашим (для умершего: mine2738 у мёртвого ложно) — на время проверки как живой.
function wasMine432(p) { if (!p || p.alive !== false) return mine432(p); p.alive = true; try { return mine432(p); } finally { p.alive = false; } }
function home432(p) { try { return typeof petAtHome183 !== 'function' || !!petAtHome183(p); } catch (e) { return false; } }
function partner432() {
 try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return P && P.alive !== false && typeof livesWith75 === 'function' && livesWith75(P) ? P : null; } catch (e) { return null; }
}
// Свои дети, которые живут с вами (как просьбы 55: ваш город).
function kids432(from = 3, to = 17) {
 try { return (s.people || []).filter(p => p.alive !== false && ownChild53(p) && p.age >= from && p.age <= to && childLocal55(p)); } catch (e) { return []; }
}
// «Свой» питомец ребёнка: хозяин — он или ухаживает он (291).
function kidOwns432(p, X) { return !!p && !!X && (p.household183?.owner === X.id || p.care291?.child === X.id && p.care291.status !== 'ended'); }

// ---------- 6. Согласие домохозяйства ----------
function cp432(act, X, kind) {
 const C = cfg432.consent;
 let v = 'silent'; try { v = typeof petView291 === 'function' ? petView291(X, kind) || 'silent' : 'silent'; } catch (e) {}
 const pr = (C[act]?.[v] ?? .5) + ((X.inner?.trust ?? 50) - 50) * C.trust;
 return Math.max(C.min, Math.min(C.max, pr));
}
function kidP432(p, X) { const c = p.care291; return c && c.child === X.id && c.status === 'stopped' ? cfg432.consent.kidShelterStopped : cfg432.consent.kidShelter; }
function key432(act, id, X) { return act + '|' + id + '|' + X.id; }
function wait432(act, id, X) { const a = s.fix432?.ask?.[key432(act, id, X)]; return a && a.until > t432() ? a : null; }
function waitWhy432(act, id, X) {
 const a = wait432(act, id, X); if (!a) return '';
 let d = ''; try { d = typeof sinceMonth273 === 'function' ? sinceMonth273(a.until) : ''; } catch (e) {}
 return fill432(T432.consent.wait, { N: X.name, d }, { who: X.gender });
}
function roll432(act, id, X, pr) {
 const z = st432(), k = key432(act, id, X), n = z.ask[k]?.n || 0;
 const ok = h432('ask|' + k + '|' + n) < pr;
 if (!ok) z.ask[k] = { n: n + 1, until: t432() + cfg432.consent.retry };
 return ok;
}
// Кто спрашивается: партнёр, с которым живёте; для приюта — ещё ребёнок, чей это питомец.
function askers432(act, p, kind) {
 const out = [], P = partner432();
 if (P) out.push({ X: P, pr: cp432(act, P, kind), kid: false });
 if (act === 'shelter') for (const K of kids432(4, 17)) if (kidOwns432(p, K)) out.push({ X: K, pr: kidP432(p, K), kid: true });
 return out;
}
function hint432(list) {
 return list.map(a => fill432(a.kid ? T432.consent.hintKid : T432.consent.hint, { N: a.X.name, C: a.X.name, p: Math.round(a.pr * 100) })).join(' · ');
}
function blockWhy432(act, id, list) { for (const a of list) { const w = waitWhy432(act, id, a.X); if (w) return w; } return ''; }
// Спросить всех по очереди; первый отказ — запись. true — можно.
function consent432(act, p, id, kind, list) {
 for (const a of list) {
  if (roll432(act, id, a.X, a.pr)) continue;
  const [tt, tx] = T432.consent.recNo[a.kid ? 'kid' : act];
  const o = { K: p?.name || '', N: a.X.name, C: a.X.name };
  rec432('pet432', fill432(tt, o, { who: a.X.gender, pet: petG432(p) }), fill432(tx, o, { who: a.X.gender, pet: petG432(p) }));
  rel432(a.X, { strain: 1 });
  try { save(); } catch (e) {}
  return false;
 }
 return true;
}

// Приют: решение семьи.
if (B432.rehomePet39) rehomePet39 = function (id, ...args) {
 if (!on432() || !s || s.dead || s.age < 18) return B432.rehomePet39.call(this, id, ...args);
 const p = (s.pets || []).find(x => x.id === id && x.alive);
 if (!p || typeof decideWhy2738 === 'function' && decideWhy2738(p, 'shelter')) return B432.rehomePet39.call(this, id, ...args);
 const list = askers432('shelter', p, p.kind);
 if (!list.length) return B432.rehomePet39.call(this, id, ...args);
 const w = blockWhy432('shelter', id, list);
 if (w) { try { toast(w); } catch (e) {} return false; }
 const old = show; let done = false;
 show = function (title, text, opts, ...rest) {
  if (!done && Array.isArray(opts)) {
   done = true;
   opts = opts.map(o => o && o.label === 'Подтвердить передачу' ? { ...o, hint: hint432(list), noTry351: true, fn: () => { if (!consent432('shelter', p, id, p.kind, list)) { try { closeModal(); render(); } catch (e) {} return; } return o.fn(); } } : o);
  }
  return old.call(this, title, text, opts, ...rest);
 };
 try { return B432.rehomePet39.call(this, id, ...args); } finally { show = old; }
};
// Вязка: включить предложения.
if (B432.breedToggle2738) breedToggle2738 = function (id, back, ...args) {
 const p = (s?.pets || []).find(x => x.id === id && x.alive);
 if (!on432() || !p || typeof breedOn2738 !== 'function' || breedOn2738(p)) return B432.breedToggle2738.call(this, id, back, ...args);
 const list = askers432('breed', p, p.kind);
 if (list.length) {
  const w = blockWhy432('breed', id, list); if (w) { try { toast(w); } catch (e) {} return false; }
  if (!consent432('breed', p, id, p.kind, list)) { if (typeof back === 'function') back(); return false; }
 }
 return B432.breedToggle2738.call(this, id, back, ...args);
};
if (B432.planLitter79) planLitter79 = function (motherId, fatherId, ...args) {
 const p = (s?.pets || []).find(x => x.id === motherId && x.alive);
 if (!on432() || !p) return B432.planLitter79.call(this, motherId, fatherId, ...args);
 const list = askers432('breed', p, p.kind);
 if (list.length) {
  const w = blockWhy432('breed', motherId, list); if (w) { try { toast(w); } catch (e) {} return false; }
  if (!consent432('breed', p, motherId, p.kind, list)) { try { petVet79(motherId); } catch (e) {} return false; }
 }
 return B432.planLitter79.call(this, motherId, fatherId, ...args);
};
// Подсказки на кнопках: карточка питомца и «Ветеринар и разведение».
function editOpts432(p, opts) {
 if (!on432() || !p || !Array.isArray(opts) || s.age < 18) return opts;
 return opts.map(o => {
  if (!o || typeof o.label !== 'string' || o.disabled) return o;
  let act = null;
  if (o.label === 'Организовать передачу в приют') act = 'shelter';
  else if (o.label === 'Получать предложения о вязке' || /^Запланировать помёт · /.test(o.label)) act = 'breed';
  if (!act) return o;
  const list = askers432(act, p, p.kind); if (!list.length) return o;
  const w = blockWhy432(act, p.id, list);
  if (w) return { ...o, disabled: true, why: w, hint: w };
  return { ...o, hint: (o.hint ? o.hint + ' · ' : '') + hint432(list), noTry351: true };
 });
}
if (B432.petOpts2738) petOpts2738 = function (p, opts, ...args) { return editOpts432(p, B432.petOpts2738.call(this, p, opts, ...args)); };
function oneShow432(edit, fn) {
 const old = show; let done = false;
 show = function (title, text, opts, ...rest) {
  if (!done) { done = true; try { opts = edit(opts); } catch (e) { console.error(e); } }
  return old.call(this, title, text, opts, ...rest);
 };
 try { return fn(); } finally { show = old; }
}
if (B432.petVet79) petVet79 = function (id, ...args) {
 const p = (s?.pets || []).find(x => x.id === id && x.alive);
 if (!on432() || !p) return B432.petVet79.call(this, id, ...args);
 return oneShow432(o => editOpts432(p, o), () => B432.petVet79.call(this, id, ...args));
};
// Помёт: оставить малыша дома.
if (B432.litterMenu79) litterMenu79 = function (litter, ...args) {
 if (!on432() || !litter || !s || s.dead || s.age < 18) return B432.litterMenu79.call(this, litter, ...args);
 const edit = opts => (opts || []).map(o => {
  if (!o || typeof o.label !== 'string' || o.disabled || !/^Оставить дома · /.test(o.label)) return o;
  const q = litter.young.find(x => o.label === 'Оставить дома · ' + x.name); if (!q) return o;
  const list = askers432('keep', q, q.kind || litter.kind); if (!list.length) return o;
  const w = blockWhy432('keep', q.id, list);
  if (w) return { ...o, disabled: true, why: w, hint: w };
  return { ...o, hint: (o.hint ? o.hint + ' · ' : '') + hint432(list), noTry351: true,
   fn: () => { if (!consent432('keep', { name: q.name, sex38: q.sex38 }, q.id, q.kind || litter.kind, list)) { try { litterMenu79(litter); } catch (e) {} return; } return o.fn(); } };
 });
 return oneShow432(edit, () => B432.litterMenu79.call(this, litter, ...args));
};

// ---------- 5. Привязанность героя-ребёнка: семейный питомец при съезде ----------
if (B432.consent291) consent291 = function (pet, parent, ...args) {
 const ok = B432.consent291.call(this, pet, parent, ...args);
 if (ok || !on432() || !pet || !parent) return ok;
 const B = cfg432.bond, b = Number(pet.bond) || 0;
 if (b < B.leaveFrom) return ok;
 return h432('leave|' + pet.id + '|' + parent.id + '|' + t432()) < (b - B.leaveFrom) * B.leaveK;
};

// ---------- 1, 3, 5. Смерть питомца ----------
if (B432.petDeath260) petDeath260 = function (d, ...args) {
 const out = B432.petDeath260.call(this, d, ...args);
 if (!on432() || !s || s.dead || !d?.p) return out;
 const p = d.p, z = st432(), t = t432();
 if (!d.home) return out;
 z.dead[p.id] = { t, y: s.year };
 const B = cfg432.bond, b = Number(p.bond) || 0;
 if (b >= B.high) s.mood = clamp((s.mood ?? 50) + B.moodHigh);
 else if (b < B.low) s.mood = clamp((s.mood ?? 50) + B.moodLow);
 if (s.age >= 18 && wasMine432(p)) {
  const n = cfg432.next, k = n.from + Math.floor(h432('next|' + p.id) * (n.to - n.from + 1));
  z.next = { id: p.id, at: t + k, done: false };
 }
 const exId = z.sh[p.id];
 const X = exId && typeof living === 'function' ? living(exId) : null;
 if (X && X.role !== 'Партнер' && X.alive !== false && s.age >= 16) s.pending.push({ type: 'petEx432', pid432: p.id, personId: X.id });
 return out;
};
// Окно прощания: как переживают дома.
if (B432.petFarewell260) petFarewell260 = function (q, ...args) {
 const p = (s?.pets || []).find(x => x.id === q?.petId);
 if (!on432() || !p) return B432.petFarewell260.call(this, q, ...args);
 return oneShowText432(text => {
  let t = String(text || '');
  const g = { pet: petG432(p) };
  const lines = [], P = partner432();
  if (P) lines.push(fill432(pick432(T432.grief.partner, 'gp|' + p.id), { N: P.name, K: p.name }, { who: P.gender, pet: g.pet }));
  for (const K of kids432(3, 17)) {
   const arr = kidOwns432(p, K) ? T432.grief.kidOwn : T432.grief.kid;
   lines.push(fill432(pick432(arr, 'gk|' + p.id + '|' + K.id), { C: K.name, K: p.name }, { who: K.gender, pet: g.pet }));
  }
  return lines.length ? t + '\n' + lines.join(' ') : t;
 }, () => B432.petFarewell260.call(this, q, ...args));
};
function oneShowText432(edit, fn) {
 const old = show; let done = false;
 show = function (title, text, ...rest) {
  if (!done) { done = true; try { text = edit(text); } catch (e) { console.error(e); } }
  return old.call(this, title, text, ...rest);
 };
 try { return fn(); } finally { show = old; }
}

// ---------- Месяц: общий питомец, конец жизни, новый питомец, память ----------
if (B432.petMonth) petMonth = function (...args) {
 const out = B432.petMonth.apply(this, args);
 try { if (on432() && s && !s.dead) month432(); } catch (e) { console.error(e); }
 return out;
};
function pidOf432(q) { return q?.pid432 ?? q?.petId; }
function queued432(type, petId) {
 return (s.pending || []).some(q => q.type === type && pidOf432(q) === petId) ||
  (s.director277?.g?.held || []).some(x => x?.q?.type === type && pidOf432(x.q) === petId);
}
// Герой не дома (служба, стража, лечение, программа, поездка) — окна 432 ждут.
function heroOut432(t) { try { return typeof heroAway416 === 'function' && !!heroAway416(t); } catch (e) { return false; } }
function petOut432(p) { try { return !!p?.away57 || typeof away2738 === 'function' && away2738(p); } catch (e) { return !!p?.away57; } }
// Дома уже есть свой живой питомец.
function haveOwn432() { return (s.pets || []).some(x => x.alive && mine432(x) && home432(x)); }
function month432() {
 const z = st432(), t = t432(), out = heroOut432(t);
 for (const p of s.pets || []) {
  if (!p) continue;
  const h = p.household183;
  if (p.alive && h?.owner === 'shared' && h.with291) z.sh[p.id] = h.with291;
  // 4. Конец жизни: за 1–2 месяца.
  if (p.alive && !out && s.age >= 18 && mine432(p) && home432(p) && !petOut432(p)) {
   const left = (p.life || 0) - (p.months || 0), e = z.end[p.id];
   if (left >= 1 && left <= cfg432.end.lead && (!e || (e.how === 'treat' && !e.asked2 && left <= 1)) && !queued432('petEnd432', p.id)) {
    if (!e) z.end[p.id] = { t, asked: true }; else e.asked2 = true;
    s.pending.push({ type: 'petEnd432', petId: p.id });
   }
  }
 }
 // 3. Брать ли нового.
 const n = z.next;
 if (n && !n.done && t >= n.at && !out) {
  n.done = true;
  const dead = (s.pets || []).find(x => x.id === n.id);
  if (dead && !haveOwn432() && s.age >= 18 && !queued432('petNew432', n.id)) s.pending.push({ type: 'petNew432', pid432: n.id });
 }
 // 2. Память: редкая зарисовка.
 if (t - (z.memT ?? -999) >= cfg432.memory.gap) {
  const M = cfg432.memory;
  for (const p of s.pets || []) {
   if (!p || p.alive || z.mem[p.id] || !z.dead[p.id]) continue;
   const a = t - z.dead[p.id].t; if (a < M.from || a > M.to) continue;
   if (h432('mem|' + p.id + '|' + t) >= M.p) continue;
   if (typeof sketchOpen277 === 'function' && !sketchOpen277()) break;
   const list = T432.memory.text.filter((x, i) => i > 0 || p.kind === 'dog');
   const g = { pet: petG432(p) };
   if (rec432('pet432m', fill432(T432.memory.title, { K: p.name }, g), fill432(pick432(list, 'memt|' + p.id), { K: p.name }, g), 'Утрата')) { z.mem[p.id] = t; z.memT = t; }
   break;
  }
 }
}

// ---------- Окна ----------
function fee432(k) { return Math.max(1, Math.round(c().cost * k)); }
function close432() { s.pending.shift(); try { save(); render(); } catch (e) {} if (s.pending.length) resolvePending(); }
function treatMonths432(p) { const [a, b] = cfg432.end.treat; return a + Math.floor(h432('treat|' + p.id) * (b - a + 1)); }
function endWin432(q) {
 const p = (s.pets || []).find(x => x.id === q.petId && x.alive);
 if (!p || s.dead || !mine432(p) || (p.life || 0) - (p.months || 0) < 1 || heroOut432(t432()) || petOut432(p)) { s.pending.shift(); return resolvePending(); }
 const z = st432(), e = z.end[p.id] ||= { t: t432(), asked: true }, g = { pet: petG432(p) }, E = T432.end, o = { K: p.name };
 const tf = fee432(cfg432.end.treatFee), n = treatMonths432(p), have = expenseAvailable231();
 const treated = e.how === 'treat';
 const opts = [];
 opts.push({ label: fill432(E.treat, { m: money(tf) }), hint: treated ? E.treated : have < tf ? fill432(E.noMoney, { m: money(tf - have) }) : fill432(E.treatHint, { n }),
  disabled: treated || have < tf, why: treated ? E.treated : have < tf ? fill432(E.noMoney, { m: money(tf - have) }) : '', noTry351: true,
  fn: () => {
   if (s.pending[0] !== q || !spend231(tf, 'Лечение: ' + p.name, 'pet432:' + p.id + ':treat')) return;
   p.life = (p.life || 0) + n; e.how = 'treat'; e.n = n;
   rec432('pet432', fill432(E.recTreat[0], o, g), fill432(E.recTreat[1], o, g));
   close432();
  } });
 opts.push({ label: E.home, hint: E.homeHint, fn: () => {
  if (s.pending[0] !== q) return;
  e.how = e.how === 'treat' ? 'treat' : 'home';
  rec432('pet432', fill432(E.recHome[0], o, g), fill432(E.recHome[1], o, g));
  close432();
 } });
 show(fill432(E.title, o, g), fill432(treated ? E.textTreated : E.text, o, g), opts);
}
function family432(p) {
 const N = T432.next, out = [], P = partner432(), C = cfg432.next;
 if (P) {
  let v = 'silent'; try { v = typeof petView291 === 'function' ? petView291(P, p.kind) || 'silent' : 'silent'; } catch (e) {}
  const k = v === 'love' ? 'help' : ['quarrel', 'forbid'].includes(v) ? 'no' : h432('np|' + p.id + '|' + P.id) < C.partnerHelp ? 'help' : 'early';
  out.push({ X: P, k, line: fill432(N[k], { N: P.name }, { who: P.gender }) });
 }
 for (const K of kids432(C.kidAge[0], C.kidAge[1])) {
  const pr = kidOwns432(p, K) ? C.kidAsk.owner : K.age < 10 ? C.kidAsk.young : C.kidAsk.old;
  const k = h432('nk|' + p.id + '|' + K.id) < pr ? 'ask' : 'refuse';
  out.push({ X: K, k, line: fill432(N[k], { C: K.name, K: p.name }, { who: K.gender, pet: petG432(p) }) });
 }
 return out;
}
function newWin432(q) {
 const p = (s.pets || []).find(x => x.id === pidOf432(q));
 if (!p || p.alive || s.dead || s.age < 18 || haveOwn432()) { s.pending.shift(); return resolvePending(); }
 if (heroOut432(t432())) { s.pending.shift(); const z = st432(); if (z.next?.id === p.id) { z.next.done = false; z.next.at = t432() + 1; } return resolvePending(); }
 const z = st432(), N = T432.next, F = cfg432.nextFx, fam = family432(p), g = { pet: petG432(p) };
 const n = Math.max(1, t432() - (z.dead[p.id]?.t ?? t432()));
 const pro = fam.filter(a => a.k === 'help' || a.k === 'ask'), con = fam.filter(a => a.k !== 'help' && a.k !== 'ask');
 const names = l => l.map(a => a.X.name).join(', ');
 const line = (yes, no) => [yes.length ? fill432(N.agree, { a: names(yes) }) : '', no.length ? fill432(N.disagree, { a: names(no) }) : ''].filter(Boolean).join('; ');
 const text = fill432(N.text, { K: p.name, n }, g) + (fam.length ? '\n' + fam.map(a => a.line).join('\n') : '');
 const reason = typeof petReason38 === 'function' ? petReason38(p.kind) : '';
 show(N.title, text, [
  { label: N.take, hint: N.takeHint, disabled: !!reason, why: reason || '', fn: () => {
   if (s.pending[0] !== q) return;
   for (const a of pro) rel432(a.X, { affection: F.agree });
   for (const a of con) rel432(a.X, { strain: F.disagree });
   s.mood = clamp((s.mood ?? 50) + F.mood);
   const L = line(pro, con);
   rec432('pet432', N.recTake[0], fill432(N.recTake[1], { L: L ? L.charAt(0).toUpperCase() + L.slice(1) + '.' : '' }).trim());
   s.pending.shift(); try { save(); } catch (e) {}
   try { petKindsMenu38('shelter'); } catch (e) { close432Rest(); }
  } },
  { label: N.wait, hint: N.waitHint, fn: () => {
   if (s.pending[0] !== q) return;
   for (const a of fam) if (a.k === 'ask') rel432(a.X, { strain: F.soft }); else if (a.k !== 'help') rel432(a.X, { affection: F.soft });
   const L = line(con, pro);
   rec432('pet432', N.recWait[0], fill432(N.recWait[1], { L: L ? L.charAt(0).toUpperCase() + L.slice(1) + '.' : '' }).trim());
   close432();
  } }
 ]);
}
function close432Rest() { try { save(); render(); } catch (e) {} if (s.pending.length) resolvePending(); }
function exWin432(q) {
 const p = (s.pets || []).find(x => x.id === pidOf432(q)), X = typeof living === 'function' ? living(q.personId) : null;
 if (!p || !X || X.role === 'Партнер' || s.dead) { s.pending.shift(); return resolvePending(); }
 const E = T432.ex, o = { K: p.name, N: X.name }, g = { who: X.gender, pet: petG432(p) }, C = cfg432.ex;
 const fam = (s.people || []).some(k => typeof ownChild53 === 'function' && ownChild53(k) && (k.bio27?.parents || []).includes(X.id));
 show(fill432(E.title, o, g), fill432(fam ? E.textFam : E.text, o, g), [
  { label: fill432(E.write, o, g), hint: E.writeHint, fn: () => {
   if (s.pending[0] !== q) return;
   rel432(X, { affection: C.affection, trust: C.trust });
   try { remember(X, 'Вы написали, когда умер' + (p.sex38 === 'f' ? 'ла' : '') + ' ' + p.name); } catch (e) {}
   try { if (typeof touchContact27527 === 'function') touchContact27527(X, true); } catch (e) {}
   rec432('pet432', fill432(E.recWrite[0], o, g), fill432(E.recWrite[1], o, g), 'Люди');
   close432();
  } },
  { label: E.skip, fn: () => { if (s.pending[0] !== q) return; close432(); } }
 ]);
}
function openWin432(q) {
 if (q.type === 'petEnd432') return endWin432(q);
 if (q.type === 'petNew432') return newWin432(q);
 if (q.type === 'petEx432') return exWin432(q);
}

// ---------- 2. Карточка умершего питомца: годы жизни ----------
function lifeYears432(p) {
 let y = s.fix432?.dead?.[p.id]?.y;
 if (y == null) for (const n of p.notes || []) { const m = /Жизнь закончилась в (\d{4}) году/.exec(n); if (m) y = +m[1]; }
 if (y == null) return null;
 const ly = Math.floor((p.months || 0) / 12);
 return { a: y - ly, b: y, y: ly, w: Math.floor((p.withYou || 0) / 12) };
}
if (B432.petDetails) petDetails = function (id, ...args) {
 const p = (s?.pets || []).find(x => x.id === id);
 if (!on432() || !p || p.alive) return B432.petDetails.call(this, id, ...args);
 const L = lifeYears432(p);
 if (!L) return B432.petDetails.call(this, id, ...args);
 return oneShowText432(text => {
  const C = T432.card, parts = [L.y < 1 ? fill432(C.lifeShort, { y: Math.max(1, p.months || 0) }, { pet: petG432(p) }) : fill432(C.life, { a: L.a, b: L.b, y: years(L.y) })];
  if (L.w >= 1) parts.push(fill432(C.with, { y: years(L.w) }));
  if (p.farewell260 && (p.notes || []).length) { const f = p.notes.find(n => /Похорон|Прах|клиник/.test(n)); if (f) parts.push(fill432(C.farewell, { f })); }
  return String(text || '').replace(/\s*Осталась память\.?$/, '') + ' ' + parts.join(' ');
 }, () => B432.petDetails.call(this, id, ...args));
};
