'use strict';
// 504 «Найденное животное как история» (данные — find504-data.js; окно очереди 'find504' — find504-win.js до gate277b.js).
// Найдёныш больше не одно окно: «Забрать к себе, пока ищут хозяина» (275.39) начинает историю на 2–6 месяцев.
//  1. Взяли — запись 275.39 «Поиск хозяев» своими словами (искать будете вы), находка 79 получает статус 'story504':
//     прежний ответ службы через месяц (takenResult27539) и новые находки на это время не приходят.
//  2. Через месяц — окно «Чей он? · Кличка»: объявления и группа района, ветеринар и чип (spend231 — кнопка), оба
//     сразу или «Пока никого не искать». Хозяин ищет (q.owner окна 79) — каждый месяц шанс найтись (h2752): сам — мало,
//     с объявлениями — больше; есть чип и сходили к ветеринару — хозяин находится сразу.
//  3. Привыкание — сцена по характеру животного (группы 475: прячется, не ест, ходит следом, ночные бега, проверка
//     дома), через месяц — реакция семьи: партнёр, с которым живёте (petView291: рад, молчит, против), иначе ваш ребёнок
//     дома (своё имя, обещание оставить).
//  4. Хозяин нашёлся — окно «Хозяин нашёлся · Кличка»: «Вернуть домой» (sendBack27539) или «Попросить оставить» —
//     шанс на кнопке = исход (chance436); в реестр 475 'owner' — весточки от хозяина.
//  5. Не нашёлся — окно «Хозяин не нашёлся · Кличка»: «Оставить насовсем», «Пристроить знакомым · Имя» (friends475,
//     giveOdds475, шанс = исход; животное — в estates58 знакомого, реестр 475 'friend'), «Отдать в приют» (реестр
//     'shelter'). Запись-итог — сколько прожил<а> у вас, как искали, чем кончилось.
// Окна — семейные: ждут окон других семейных сборок, а их (cfg478.fam) — окно 504. Решения героя 382 их не трогают.
// Под navigator.webdriver всё выключено без window.__find504On. Отрисовка не пишет в s, случайные числа игры не тратятся
// (h2752, chance436, rel — под calm282), верхних let/var нет. Деньги — только кнопкой (ветеринар, домик). Продолжение
// 274 снимает s.find504.
const B504 = {};
for (const k of ['streetDecision79', 'petFamilyMonth79', 'autonomousMonth', 'transformLife274'])
 B504[k] = typeof window[k] === 'function' ? window[k] : null;
function on504() { try { return !!s && (!(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__find504On); } catch (e) { return false; } }
function t504() { return s?.clock?.ticks ?? 0; }
function h504(k) { return typeof h2752 === 'function' ? h2752('504|' + k) : .5; }
function fin504(v, d = 0) { const n = Number(v); return Number.isFinite(n) ? n : d; }
function st504() { const z = s.find504 ??= { v: 1, n: 0 }; z.hist ??= []; return z; }
function cur504() { const c = s?.find504?.cur; return c && c.stage !== 'done' ? c : null; }
function pet504(c) { return c ? (s.pets || []).find(p => p && p.id === c.pid && p.alive) || null : null; }
function fill504(text, o = {}, g = {}) {
 let t = String(text ?? '');
 for (const [k, v] of Object.entries(o)) if (v != null) t = t.split('{' + k + '}').join(String(v));
 const sw = (re, f) => { t = t.replace(re, (m, a, b) => f ? b : a); };
 sw(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, s?.gender === 'f');
 sw(/<([^<>|]*)\|([^<>|]*)>/g, g.pet === 'f');
 sw(/\{([^{}|]*)\|([^{}|]*)\}/g, g.who === 'f');
 return t;
}
function months504(n) { n = Math.max(1, Math.round(fin504(n, 1))); return T504.months[n] || fill504(T504.monthsMore, { n }); }
function cap504(t) { t = String(t || ''); return t ? t[0].toUpperCase() + t.slice(1) : t; }
function rec504(title, text, fn = 'find504') {
 const on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277), before = s.log?.[0];
 if (on) ctx277.push(fn);
 try { log(title, text, 'Животные', false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(fn); if (i >= 0) ctx277.splice(i, 1); } }
 return s.log?.[0] !== before;
}
function rel504(X, d) { if (!X || !d) return; const f = () => rel(X, d); try { if (typeof calm282 === 'function') calm282(f); else f(); } catch (e) { console.error(e); } }
function bond504(p, d) { if (p) p.bond = Math.max(0, Math.min(100, fin504(p.bond, 30) + d)); }
function costVet504() { return Math.round(fin504(c().cost) * cfg504.vet); }
function costSmall504() { return Math.round(fin504(c().cost) * cfg504.small); }
function g504(p, who) { return { pet: p?.sex38 === 'f' ? 'f' : 'm', who: who?.gender === 'f' || who === 'f' ? 'f' : 'm' }; }
// 504 (проверка): «кот со двора», «наш пёс» — по полу животного; партнёр и свой ребёнок в тексте — личным именем (как 291).
function sexed504(v, p) { return v && typeof v === 'object' ? v[p?.sex38 === 'f' ? 'f' : 'm'] : v; }
function given504(X) { try { if (typeof given27536 === 'function') return given27536(X) || X?.name || ''; } catch (e) {} return X?.name || ''; }
function base504(c, p) { return { K: p?.name || '', M: months504(t504() - c.t0), Mc: cap504(months504(t504() - c.t0)), was: sexed504(T504.was[c.kind] || T504.was.cat, p), our: sexed504(T504.our[c.kind] || T504.our.cat, p) }; }
function partner504() {
 try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return P && P.alive !== false && typeof livesWith75 === 'function' && livesWith75(P) ? P : null; } catch (e) { return null; }
}
function kid504() {
 try { const L = typeof kidsHome298 === 'function' ? kidsHome298() : []; return L.filter(k => k && k.alive !== false && fin504(k.age) >= 4 && fin504(k.age) <= 17).sort((a, b) => fin504(a.age) - fin504(b.age))[0] || null; } catch (e) { return null; }
}
function group504(p) {
 try { if (typeof group475 === 'function') { const g = group475(p); if (T504.adapt[g]) return g; } } catch (e) {}
 const L = Object.keys(T504.adapt); return L[Math.floor(h504('grp|' + (p?.id || '')) * L.length) % L.length];
}

// ======================= Начало: «Забрать к себе» =======================
if (B504.streetDecision79) streetDecision79 = function (q, ...a) {
 if (!on504() || !q || q.type !== 'street79' || cur504() || typeof streetText27539 !== 'object') return B504.streetDecision79.call(this, q, ...a);
 const old = show; let done = false;
 show = function (title, text, opts, ...rest) {
  if (!done && Array.isArray(opts)) {
   done = true;
   opts = opts.map(o => o && o.label === streetText27539.take ? { ...o, hint: o.disabled ? o.hint : (o.hint ? o.hint + '; ' : '') + T504.take, fn: () => take504(q, o.fn) } : o);
  }
  return old.call(this, title, text, opts, ...rest);
 };
 try { return B504.streetDecision79.call(this, q, ...a); } finally { show = old; }
};
function take504(q, orig) {
 const ST = streetText27539.start, keep = ST.text;
 ST.text = T504.start;
 try { orig(); } finally { ST.text = keep; }
 try {
  const z = typeof petFamily79 === 'function' ? petFamily79() : null, f = z?.find;
  if (!f || f.id !== q.findId || !f.taken27539 || !f.petId27539 || f.status !== 'checking') return;
  const p = (s.pets || []).find(x => x.id === f.petId27539);
  if (!p) return;
  f.status = 'story504';
  const Z = st504(), t = t504(), C = cfg504;
  Z.cur = { id: f.id, pid: p.id, kind: p.kind, t0: t, cc: s.country, city: typeof residenceCity === 'function' ? residenceCity() : null,
   owner: !!q.owner, chip: !!q.owner && h504('chip|' + f.id) < C.owner.chip, og: h504('og|' + f.id) < C.owner.gender ? 'f' : 'm',
   stage: 'search', srch: null, done: {}, q: null, qt: null, ownT: null, ownHow: null,
   decideAt: t + C.decide.at + Math.floor(h504('dec|' + f.id) * C.decide.jit) };
  Z.n = fin504(Z.n) + 1;
  p.find504 = { t0: t };
 } catch (e) { console.error(e); }
}

// ======================= Месяц =======================
// Пока идёт история — новых находок 79 нет (как пауза 350).
if (B504.petFamilyMonth79) petFamilyMonth79 = function (...args) {
 let cc = null, was;
 try { if (on504() && cur504() && typeof streetAnimals79 === 'object') { cc = s.country; was = streetAnimals79[cc]; if (was != null) streetAnimals79[cc] = 0; else cc = null; } } catch (e) { cc = null; }
 try { return B504.petFamilyMonth79.apply(this, args); } finally { if (cc != null) streetAnimals79[cc] = was; }
};
// Животное не дома (поездка, передержка) — окна подождут.
function away504(p) { try { return !!(p.away57 || p.tripCare57?.status === 'active' || (typeof petAtHome183 === 'function' && !petAtHome183(p))); } catch (e) { return false; } }
function waits504(re) {
 return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || '')));
}
function queued504(c) {
 const is = q => q && q.type === 'find504' && q.fid === c.id;
 return (s?.pending || []).some(is) || (s?.director277?.g?.held || []).some(h => is(h?.q));
}
function famKind504(c, p) {
 const P = partner504();
 if (P) {
  let v = 'silent'; try { v = typeof petView291 === 'function' ? petView291(P, c.kind) || 'silent' : 'silent'; } catch (e) {}
  return { k: v === 'love' ? 'love' : v === 'silent' ? 'silent' : 'against', who: P };
 }
 const K = kid504();
 return K ? { k: 'kid', who: K } : null;
}
function month504() {
 const Z = s.find504, c = cur504(); if (!c) return;
 const t = t504();
 if (Z.mt === t) return; Z.mt = t;
 const p = pet504(c);
 // Животного больше нет с вами (умерло, отдали другим путём) — история кончается тихо.
 if (!p) { end504(c, 'gone'); return; }
 // 504 (проверка): история застряла (животное или вы долго не дома, окно так и не дошло) — тихо кончается, животное
 // остаётся у вас; иначе находки 79 не пришли бы больше никогда (streetAnimals79 = 0, пока история идёт).
 if (t - fin504(c.t0, t) >= cfg504.maxAge) { end504(c, 'quiet'); return; }
 if (c.stage === 'search') {
  // Переехали — по объявлениям в старом районе уже никто не позвонит.
  if (c.owner && (c.cc !== s.country || (c.city && typeof residenceCity === 'function' && c.city !== residenceCity()))) c.owner = false;
  if (c.owner && c.srch && t > c.t0 + 1) {
   const ads = c.srch === 'all' || c.srch === 'ads', pr = ads ? cfg504.owner.ads : cfg504.owner.self;
   if (h504('own|' + c.id + '|' + t) < pr) { c.stage = 'owner'; c.ownT = t; c.ownHow = ads ? (h504('how|' + c.id) < .5 ? 'flyer' : 'group') : 'self'; }
  }
  if (c.stage === 'search' && (c.srch || c.done.search) && t >= c.decideAt) c.stage = 'decide';
 }
 if (c.q) { if (queued504(c) || t - fin504(c.qt, t) < cfg504.stale) return; c.q = null; }
 if ((s.pending || []).length || waits504(cfg504.fam)) return;
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return; } catch (e) {}
 if (away504(p)) return;
 let k = null;
 if (c.stage === 'owner') k = 'owner';
 else if (!c.done.search && t >= c.t0 + cfg504.search.at) k = 'search';
 else if (!c.done.adapt && t >= c.t0 + cfg504.adapt.at) k = 'adapt';
 else if (!c.done.family && t >= c.t0 + cfg504.family.at) { if (famKind504(c, p)) k = 'family'; else c.done.family = 1; }
 if (!k && c.stage === 'decide') k = 'decide';
 if (!k) return;
 c.q = k; c.qt = t;
 s.pending.push({ type: 'find504', k, fid: c.id, t, node: 'find504|' + k + '|' + t });
}
if (B504.autonomousMonth) autonomousMonth = function (...a) {
 const out = B504.autonomousMonth.apply(this, a);
 try { if (on504() && s && !s.dead) month504(); } catch (e) { console.error(e); }
 return out;
};
// Конец истории: находка 79 закрывается, итог — в историю и реестр 475.
function end504(c, how) {
 const Z = st504(), t = t504();
 c.stage = 'done'; c.how = how; c.end = t;
 try {
  const f = typeof petFamily79 === 'function' ? petFamily79().find : null;
  if (f && f.id === c.id && f.status === 'story504') f.status = how === 'back' || how === 'backNo' ? 'returned' : how === 'shelter' ? 'shelter' : 'placed';
 } catch (e) {}
 Z.hist.push({ id: c.id, pid: c.pid, kind: c.kind, t0: c.t0, end: t, how, srch: c.srch || null, owner: c.ownHow || null });
 if (Z.hist.length > 10) Z.hist.splice(0, Z.hist.length - 10);
 Z.cur = null;
}
function reg504(p, how, X) {
 try { if (typeof addReg475 === 'function') { addReg475({ id: 'find504:' + p.id, name: p.name, kind: p.kind, sex38: p.sex38, art38: p.art38, trait189: p.trait189 }, how, X?.id || null, X?.name || '', null, 'street'); if (X) { const R = s.pets475?.reg; if (R?.length) R[R.length - 1].pid = p.id; } } } catch (e) { console.error(e); }
}
function unhome504(p) {
 const i = (s.pets || []).indexOf(p); if (i < 0) return false;
 s.pets.splice(i, 1);
 s.clock.tasks = (s.clock.tasks || []).filter(x => !(x && x.petId === p.id && (x.kind === 'petCare38' || !['completed', 'cancelled'].includes(x.state))));
 try { for (const tr of travel52().trips) { const j = tr.journey57; if (j && Array.isArray(j.pets) && !['completed', 'interrupted', 'cancelled', 'declined'].includes(tr.status)) j.pets = j.pets.filter(x => x?.pet !== p.id); } } catch (e) {}
 try { if (s.trips272?.pets) delete s.trips272.pets[p.id]; } catch (e) {}
 return true;
}
function promise504(c) {
 if (!c.promise) return '';
 const K = (s.people || []).find(x => x.id === c.promise && x.alive !== false);
 if (!K) return '';
 rel504(K, { strain: cfg504.kidStrain, trust: -2 });
 return fill504(T504.decide.kidSad, { C: given504(K) }, { who: K.gender === 'f' ? 'f' : 'm' });
}
// Животное уходит к хозяину: обещание «если не найдётся — оставим» не нарушено — без напряжения, строка к итогу.
function kidBye504(c, g) {
 const id = c.kid || c.promise; if (!id || !c.kids) return '';
 const K = (s.people || []).find(x => x.id === id && x.alive !== false);
 return K ? fill504(T504.owner.kidBye, { C: given504(K) }, { pet: g.pet, who: K.gender === 'f' ? 'f' : 'm' }) : '';
}

// ======================= Окна =======================
function skip504(q) {
 if (s.pending[0] === q) s.pending.shift();
 const c = cur504(); if (c && c.id === q.fid && c.q === q.k) c.q = null;
 try { save(); } catch (e) {}
 if (s.pending.length) return resolvePending();
 if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
 try { render(); } catch (e) {}
}
function openWin504(q) {
 const c = cur504(), p = pet504(c);
 if (!s || s.dead || !on504() || !c || !p || c.id !== q.fid || c.q !== q.k || away504(p)) return skip504(q);
 // 504 (проверка): окно, отложенное шлюзом, пришло, когда вас нет дома, — месяц поставит его снова.
 try { if (typeof heroAway416 === 'function' && heroAway416(t504())) return skip504(q); } catch (e) {}
 if (q.k === 'owner' && c.stage !== 'owner') return skip504(q);
 if (q.k === 'decide' && c.stage !== 'decide') return skip504(q);
 let fam = null;
 if (q.k === 'family') { fam = famKind504(c, p); if (!fam) { c.done.family = 1; return skip504(q); } }
 const v = vars504(q, c, p, fam);
 show(v.title, v.text, v.opts);
 try { if (typeof petInsert38 === 'function' && typeof petArtHTML38 === 'function') petInsert38(petArtHTML38(p, true)); } catch (e) {}
}
window.openWin504 = openWin504;
function vars504(q, c, p, fam) {
 const o = base504(c, p), g = g504(p);
 const act = fn => (...a) => {
  if (s.pending[0] !== q) return;
  const c2 = cur504(), p2 = pet504(c2);
  if (!c2 || c2 !== c || !p2) { s.pending.shift(); return; }
  const stay = fn(...a);
  if (stay) return;
  s.pending.shift(); c.q = null;
  try { save(); } catch (e) {}
 };
 if (q.k === 'search') return searchVars504(c, p, o, g, act);
 if (q.k === 'adapt') return adaptVars504(c, p, o, g, act);
 if (q.k === 'family') return familyVars504(c, p, o, g, act, fam);
 if (q.k === 'owner') return ownerVars504(c, p, o, g, act);
 return decideVars504(c, p, o, g, act, q);
}
function searchVars504(c, p, o, g, act) {
 const W = T504.search, vet = costVet504(), poor = fin504(s.cash) < vet;
 const go = key => act(() => {
  c.srch = key; c.done.search = 1;
  bond504(p, cfg504.bond.search);
  let chip = '';
  if (key === 'all' || key === 'vet') {
   try { spend231(vet, 'Ветеринар · ' + p.name); } catch (e) {}
   chip = c.chip ? W.chipYes : W.chipNo;
   if (c.chip && c.owner) { c.stage = 'owner'; c.ownT = t504(); c.ownHow = 'chip'; }
  }
  rec504(fill504(W.rec, o, g), fill504(W.recText[key], { ...o, chip: fill504(chip, o, g) }, g));
 });
 const money1 = { ...o, m: money(vet) };
 return { title: fill504(W.title, o, g), text: fill504(W.text, o, g), opts: [
  { label: fill504(W.all, money1, g), hint: poor ? W.noMoney : W.allHint, disabled: poor, why: poor ? W.noMoney : '', fn: go('all') },
  { label: W.ads, hint: W.adsHint, fn: go('ads') },
  { label: fill504(W.vet, money1, g), hint: poor ? W.noMoney : W.vetHint, disabled: poor, why: poor ? W.noMoney : '', fn: go('vet') },
  { label: W.none, hint: W.noneHint, fn: go('none') }
 ] };
}
const BOND504 = { wait: 4, treat: 6, buy: 7 };
function adaptVars504(c, p, o, g, act) {
 const gr = group504(p), S = T504.adapt[gr];
 const cost = gr === 'food' ? costVet504() : costSmall504(), poor = fin504(s.cash) < cost;
 const D = p.kind === 'dog' && S.dog ? S.dog : null;
 const R = k => (D?.r?.[k]) || S.r[k];
 const opts = S.o.map(([label0, key]) => {
  const buy = key === 'buy', label = D?.o?.[key] || label0;
  const tired = key === 'treat' && gr === 'play' ? fill504(T504.search.tired, { n: 2 }) : '';
  return { label: fill504(label, { ...o, m: money(cost) }, g), hint: buy && poor ? T504.search.noMoney : fill504(T504.search.bond, { n: BOND504[key] }) + tired, disabled: buy && poor, why: buy && poor ? T504.search.noMoney : '',
   fn: act(() => {
    c.done.adapt = 1; c.adapt = key;
    if (buy) { try { spend231(cost, (gr === 'food' ? 'Ветеринар · ' : 'Для питомца · ') + p.name); } catch (e) {} }
    bond504(p, BOND504[key]);
    if (key === 'treat' && gr === 'play') s.clock.fatigue = Math.max(0, Math.min(100, fin504(s.clock.fatigue) + 2));
    const r = fill504(R(key), o, g);
    try { (p.notes ??= []).push(r); } catch (e) {}
    rec504(fill504(S.title, o, g), r, 'find504s');
   }) };
 });
 return { title: fill504(S.title, o, g), text: fill504(S.text, o, g), opts };
}
function familyVars504(c, p, o, g, act, fam) {
 const S = T504.family[fam.k], X = fam.who, gn = given504(X), ox = { ...o, N: gn, C: gn }, gx = { pet: g.pet, who: X.gender === 'f' ? 'f' : 'm' };
 const tx = { ...ox, N: X.name, C: X.name }; // заголовок записи — полным именем, как у других записей
 const opts = S.o.map(([label, key]) => ({ label: fill504(label, ox, gx), fn: act(() => {
  c.done.family = 1; c.fam = fam.k + ':' + key;
  if (fam.k === 'love') rel504(X, key === 'yes' ? { affection: 2 } : { affection: 1 });
  else if (fam.k === 'silent') rel504(X, key === 'yes' ? { affection: 1 } : { trust: 1 });
  // 504 (проверка): «решить поскорее» — не позже прежнего срока (раньше могло и отодвинуть решение).
  else if (fam.k === 'against') { if (key === 'self') rel504(X, { strain: cfg504.partnerStrain }); else c.decideAt = Math.min(fin504(c.decideAt, Infinity), Math.max(t504() + 1, c.t0 + cfg504.decide.soon)); }
  else if (fam.k === 'kid') { c.kid = X.id; if (key === 'promise') { c.promise = X.id; c.kids = 1; rel504(X, { affection: 2 }); } else { c.kids = 1; rel504(X, { trust: 1 }); } }
  rec504(fill504(S.title, tx, gx), fill504(S.r[key], ox, gx), 'find504s');
 }) }));
 return { title: fill504(S.title, tx, gx), text: fill504(S.text, ox, gx), opts };
}
function keepOdds504(c, p) {
 const K = cfg504.keep, m = Math.max(0, t504() - c.t0);
 return Math.min(K.max, K.base + K.month * m + (c.kids ? K.kids : 0) + (fin504(p.bond) >= 50 ? K.bond : 0));
}
function ownerVars504(c, p, o, g, act) {
 const W = T504.owner, og = c.og;
 const oo = { ...o, O: W.O[og], o: (W.O2 || {})[og] || String(W.O[og]).toLowerCase() };
 oo.H = fill504(W.how[c.ownHow] || W.how.self, oo, { pet: g.pet, who: og });
 const go = { pet: g.pet, who: og };
 const give = (key) => {
  const text = fill504(W.recText[key], oo, go) + kidBye504(c, g);
  reg504(p, 'owner');
  if (typeof sendBack27539 === 'function') sendBack27539(p); else unhome504(p);
  end504(c, key === 'back' ? 'back' : 'backNo');
  rec504(fill504(W.rec[key], oo, go), text);
 };
 const pk = keepOdds504(c, p);
 return { title: fill504(W.title, oo, go), text: fill504(W.text, oo, go), opts: [
  { label: W.back, hint: fill504(W.backHint, oo, go), fn: act(() => give('back')) },
  (typeof chanceOpt436 === 'function' ? chanceOpt436 : (l, k, pr, fn, x) => ({ label: l, noTry351: true, hint: (x?.word || '') + ' — ' + Math.round(pr * 100) + '%', fn: () => fn(h504(k) < pr) }))(
   fill504(W.ask, oo, go), '504|keep|' + c.id + '|' + c.ownT, pk, act(ok => {
    if (!ok) { give('no'); return; }
    bond504(p, cfg504.bond.keep);
    end504(c, 'keepOwner');
    try { (p.notes ??= []).push(fill504(W.recText.keep, oo, go)); } catch (e) {}
    rec504(fill504(W.rec.keep, oo, go), fill504(W.recText.keep, oo, go));
   }), { word: W.askWord })
 ] };
}
function decideVars504(c, p, o, g, act, q) {
 const W = T504.decide, sk = c.srch || 'none';
 const od = { ...o, S: W.srch[sk], s: W.srchShort[sk] };
 const opts = [{ label: W.keep, hint: fill504(W.keepHint, od, g), fn: act(() => {
  end504(c, 'keep');
  rec504(fill504(W.rec.keep, od, g), fill504(W.recText.keep, od, g));
 }) }];
 const fr = typeof friends475 === 'function' ? friends475() : [];
 const ask = (s.find504.ask ??= {});
 for (const X of fr) {
  const key = c.id + '|' + X.id, a = ask[key], n = fin504(a?.n), wait = a && a.until > t504();
  const pr = typeof giveOdds475 === 'function' ? giveOdds475(X, { kind: c.kind }) : .4;
  const gx = { pet: g.pet, who: X.gender === 'f' ? 'f' : 'm' }, ox = { ...od, N: X.name };
  const dt = wait ? (typeof since436 === 'function' ? since436(a.until) : '') : '';
  const opt = (typeof chanceOpt436 === 'function' ? chanceOpt436 : (l, k, p2, fn, x) => ({ label: l, noTry351: true, hint: x?.why || (x?.word + ' — ' + Math.round(p2 * 100) + '%'), disabled: !!x?.why, fn: () => fn(h504(k) < p2) }))(
   fill504(W.give, ox, gx), '504|give|' + key + '|' + n, pr, act(ok => {
    if (!ok) {
     ask[key] = { n: n + 1, until: t504() + 6 };
     rec504(fill504(W.rec.giveNo, ox, gx), fill504(W.recText.giveNo, ox, gx), 'find504s');
     try { save(); } catch (e) {}
     openWin504(q);
     return true;
    }
    const text = fill504(W.recText.give, ox, gx) + promise504(c);
    reg504(p, 'friend', X);
    if (unhome504(p)) {
     try { const z = typeof estates58 === 'function' ? estates58() : s.estates58; if (z && Array.isArray(z.pets)) z.pets.push({ id: 'find504-rec:' + p.id, owner: X.id, pet: p, status: 'owned' }); } catch (e) { console.error(e); }
     try { (p.notes ??= []).push('Переехал' + (p.sex38 === 'f' ? 'а' : '') + ' к знакомым: ' + X.name + '.'); } catch (e) {}
    }
    rel504(X, { affection: 1 });
    end504(c, 'friend');
    rec504(fill504(W.rec.give, ox, gx), text);
   }), { word: W.giveWord, why: wait ? fill504(W.giveWait, { D: dt }) : '' });
  opts.push(opt);
 }
 if (!fr.length) opts.push({ label: W.give.replace(' · {N}', ''), disabled: true, why: W.noFriends, hint: W.noFriends, fn: () => {} });
 opts.push({ label: W.shelter, hint: W.shelterHint, fn: act(() => {
  const text = fill504(W.recText.shelter, od, g) + promise504(c);
  reg504(p, 'shelter');
  if (unhome504(p)) { p.rehomed39 = { tick: t504(), year: s.year, country: s.country, find504: true }; try { const f = finance39(); f.rehomed ??= []; f.rehomed.push(p); } catch (e) {} }
  end504(c, 'shelter');
  rec504(fill504(W.rec.shelter, od, g), text);
 }) });
 return { title: fill504(W.title, od, g), text: fill504(W.text, od, g), opts };
}

// Продолжение 274: история прежнего героя не переходит.
if (B504.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B504.transformLife274.call(this, F, O, ...r);
 try { if (F && F.find504) delete F.find504; } catch (e) {}
 return out;
};
// Окно 504 — семейное: его видят busy298…339 и 445–452 (cfg478.fam), а оно ждёт их.
try { if (typeof cfg478 === 'object' && cfg478.fam instanceof RegExp && !/find504/.test(cfg478.fam.source)) cfg478.fam = new RegExp(cfg478.fam.source.replace(/\)\$$/, '|find504)$')); } catch (e) {}
window.find504 = { cur: cur504, month: month504, keepOdds: keepOdds504, group: group504, famKind: famKind504 };
