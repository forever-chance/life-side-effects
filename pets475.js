'use strict';
// 475 «Питомцы II» (BACKLOG 3.12). Поверх 79 (помёт), 183, 260, 291, 273.8, 432:
//  1. Малыши помёта: при рождении у каждого — картинка (как было), пол и характер (черта 189 по зерну id); в окне помёта
//     у каждого малыша — своя кнопка «Кличка · самка» → окно «Малыш · Кличка»: оставить дома (прежняя кнопка со
//     всеми обёртками, согласие 432), отдать знакомым (согласие — число на кнопке = исход), в приют, продать по цене
//     страны (родословная 81, у беспородного — доля стоимости жизни).
//  2. Реестр пристроенных s.pets475.reg (малыши и найдёныши 79): кому, как, когда; «Весточка · Кличка» от новых хозяев —
//     зарисовка, о том же — раз в each мес., вообще — раз в gap; в карточке питомца-родителя — его пристроенные дети.
//  3. Старость: за 12–24 мес. до конца жизни своего питомца — «Пожилой»: окно «Кличка стареет» (лечить по совету
//     врача / только самое нужное), лекарства — строка «Лекарства · Кличка» (строки 282, monthlyBudget, списание после
//     месяца — одна функция medDue475 на тике расчёта: прогноз = факт), часов ухода меньше (petHours).
//  4. Сценки по характеру — своя доля набора на жизнь, каждая раз за жизнь (зарисовка).
//  5. Партнёр, с которым живёте, с аллергией (по зерну): тяжёлая — шерстяного питомца не завести (petReason38 с причиной),
//     лёгкая — таблетки: запись и немного напряжения, когда питомец появляется.
//  6. Питомец дома смягчает одиночество — слагаемое обычного уровня настроения и строка «Почему настроение такое» 351.
//  7. Кошелёк 308 людей знает о своих животных estates58 (как preMonth301 у родителей героя).
// Под navigator.webdriver — только с window.__pets475On. Math.random игры не тратится (h2752), отрисовка не пишет в s.
const B475 = {};
for (const k of ['petFamilyMonth79', 'litterMenu79', 'petMonth', 'petDetails', 'petHours', 'petReason38', 'completePet38', 'moodBase27545',
 'moodParts351', 'monthlyBudget', 'wallet308', 'transformLife274']) B475[k] = typeof window[k] === 'function' ? window[k] : null;
const M475 = { mute: false, cap: null };
function on475() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__pets475On; } catch (e) { return true; } }
function t475() { return s?.clock?.ticks ?? 0; }
function h475(k) { return typeof h2752 === 'function' ? h2752('475|' + k) : .5; }
function fin475(v, d = 0) { const n = Number(v); return Number.isFinite(n) ? n : d; }
function st475() { const z = s.pets475 ??= { v: 1, t0: t475() }; z.reg ??= []; z.sc ??= {}; z.ask ??= {}; z.al ??= {}; return z; }
function pick475(a, k) { return a[Math.floor(h475(k) * a.length) % a.length]; }
function fill475(text, o = {}, g = {}) {
 let t = String(text ?? '');
 for (const [k, v] of Object.entries(o)) if (v != null) t = t.split('{' + k + '}').join(String(v));
 const sw = (re, f) => { t = t.replace(re, (m, a, b) => f ? b : a); };
 sw(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, s?.gender === 'f');
 sw(/<([^<>|]*)\|([^<>|]*)>/g, g.pet === 'f');
 sw(/\{([^{}|]*)\|([^{}|]*)\}/g, g.who === 'f');
 return t;
}
function rel475(X, d) { if (!X || !d) return; const f = () => rel(X, d); if (typeof calm282 === 'function') calm282(f); else f(); }
function rec475(fn, title, text, tag = 'Животные') {
 const on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277), before = s.log?.[0];
 if (on) ctx277.push(fn);
 try { log(title, text, tag, fn === 'pets475'); } finally { if (on) { const i = ctx277.lastIndexOf(fn); if (i >= 0) ctx277.splice(i, 1); } }
 return s.log?.[0] !== before;
}
function since475(tk) { try { if (typeof since436 === 'function') return since436(tk); } catch (e) {} return 'позже'; }
function petG475(p) { return p?.sex38 === 'f' ? 'f' : 'm'; }
function mine475(p) { try { return typeof mine2738 === 'function' ? mine2738(p) : (p?.household183?.owner ?? 'player') === 'player'; } catch (e) { return false; } }
function home475(p) { try { return typeof petAtHome183 !== 'function' || !!petAtHome183(p); } catch (e) { return false; } }
function payerHero475(p) { try { return typeof petHousehold183 !== 'function' || petHousehold183(p).payer === 'player'; } catch (e) { return false; } }
function partner475() {
 try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return P && P.alive !== false && typeof livesWith75 === 'function' && livesWith75(P) ? P : null; } catch (e) { return null; }
}
function oneShow475(edit, fn) {
 const old = show; let done = false;
 show = function (title, text, opts, ...rest) {
  if (!done) { done = true; try { const r = edit(title, text, opts); if (r) { text = r.text ?? text; opts = r.opts ?? opts; } } catch (e) { console.error(e); } }
  return old.call(this, title, text, opts, ...rest);
 };
 try { return fn(); } finally { show = old; }
}

// ---------- 1. Характер малыша ----------
function traitOf475(q) {
 const pool = (typeof petTraits189 === 'object' && petTraits189[q.kind]) || [];
 if (!pool.length) return null;
 const n = typeof petHash38 === 'function' ? petHash38(q.id) : Math.floor(h475('tr|' + q.id) * 1e9);
 return pool[n % pool.length];
}
function group475(p) {
 const id = Array.isArray(p?.trait189) ? p.trait189[0] : null;
 return cfg475.traitGroup[id] || pick475(cfg475.groups, 'grp|' + (p?.id ?? ''));
}
function traitText475(q) {
 const tr = Array.isArray(q.trait189) ? q.trait189[1] : (q.trait || traitOf475(q)?.[1] || '');
 return String(tr || '').trim();
}
if (B475.petFamilyMonth79) petFamilyMonth79 = function (...args) {
 const z0 = on475() && s && !s.dead && typeof petFamily79 === 'function' ? petFamily79() : null;
 const f0 = z0?.find ? { id: z0.find.id, st: z0.find.status } : null;
 const out = B475.petFamilyMonth79.apply(this, args);
 try { if (z0 && s && !s.dead) family475(f0); } catch (e) { console.error(e); }
 return out;
};
function family475(f0) {
 const z = petFamily79(), Z = st475(), t = t475();
 for (const L of z.litters || []) {
  if (L.status !== 'born') continue;
  for (const q of L.young || []) {
   if (!q.trait189 && L.v475 == null && (L.ready ?? -1) - 2 === t) { const tr = traitOf475(q); if (tr) { q.trait189 = tr; q.trait = tr[1]; } }
  }
  if (L.v475 == null && (L.ready ?? -1) - 2 === t) L.v475 = t;
  // Волонтёры забрали оставшихся (79) — в реестр.
  // Помёт чужой самки (малышей забрал её хозяин) и помёт героя до 18 (решали родители) — не через волонтёров.
  if (L.externalMother || L.kids2738) continue;
  if (L.v475 != null) for (const q of L.young || []) if (q.status === 'rehomed' && !Z.reg.some(r => r.k === q.id)) addReg475(q, 'volunteer', null, '', L);
 }
 // Найдёныши 79: хозяин нашёлся или животное ушло в приют.
 const f = z.find;
 if (f && f0 && f0.id === f.id && f0.st !== f.status) {
  const k = 'find:' + f.id;
  if (!Z.reg.some(r => r.k === k)) {
   // 79: хозяин нашёлся (checking → owner); 275.39: взятого к себе забрал хозяин (checking → returned).
   if ((f.status === 'owner' || f.status === 'returned') && f0.st === 'checking') addReg475({ id: k, name: f.name || (f.kind === 'cat' ? 'Кошка со двора' : 'Собака со двора'), kind: f.kind, sex38: f.sex38, art38: f.art38 }, 'owner', null, '', null, 'street');
   else if (f.status === 'shelter' && f0.st === 'available') addReg475({ id: k, name: f.name || (f.kind === 'cat' ? 'Кошка со двора' : 'Собака со двора'), kind: f.kind, sex38: f.sex38, art38: f.art38 }, 'shelter', null, '', null, 'street');
  }
 }
}
function addReg475(q, how, to, who, L, src = 'litter') {
 const Z = st475();
 Z.reg.push({ k: q.id, n: q.name, kind: q.kind, sex: q.sex38 || null, tr: traitText475(q) || null, art: q.art38 || null, how, to: to || null, who: who || '',
  t: t475(), y: s.year, am: L ? Math.max(0, t475() - (fin475(L.ready, t475()) - 2)) : (src === 'street' ? 36 : 2), par: L ? [L.mother, L.father].filter(Boolean) : [], src, last: null });
 if (Z.reg.length > 60) Z.reg.splice(0, Z.reg.length - 60);
}

// Окно помёта: у каждого малыша одна кнопка → окно «Малыш · Кличка».
function litterOwn475(L) { return !!L && !L.externalMother && L.status === 'born' && s && !s.dead && s.age >= 18; }
function youngLabel475(q) { return fill475(T475.litter.young, { K: q.name, S: T475.sex[q.sex38 === 'f' ? 'f' : 'm'] }); }
if (B475.litterMenu79) litterMenu79 = function (litter, ...args) {
 if (!on475() || !litterOwn475(litter) || M475.cap) return B475.litterMenu79.call(this, litter, ...args);
 const avail = (litter.young || []).filter(q => q.status === 'available');
 if (!avail.length) return B475.litterMenu79.call(this, litter, ...args);
 return oneShow475((title, text, opts) => {
  const out = [], seen = new Set();
  for (const o of opts || []) {
   if (!o || typeof o.label !== 'string') { out.push(o); continue; }
   const m = /^(Оставить дома|Пристроить|Передать по объявлению) · (.+?)( · .*)?$/.exec(o.label);
   const q = m && avail.find(x => x.name === m[2]);
   if (!q) { out.push(o); continue; }
   if (seen.has(q.id)) continue;
   seen.add(q.id);
   out.push({ label: youngLabel475(q), hint: traitText475(q) || T475.litter.youngHint, fn: () => youngMenu475(litter.id, q.id) });
  }
  if (typeof nextCard273 !== 'undefined' && nextCard273 && nextCard273.kind === 'litter2738' && typeof nextCard273.build === 'function') {
   const b = nextCard273.build;
   nextCard273 = { ...nextCard273, build: () => { const c = b(); return { ...c, main: [/ · (самка|самец)$/] }; } };
  }
  const lines = avail.map(q => fill475(T475.litter.line, { K: q.name, S: T475.sex[q.sex38 === 'f' ? 'f' : 'm'], T: traitText475(q) }));
  return { opts: out, text: String(text || '') + '\n' + T475.litter.head + '\n' + lines.join('\n') };
 }, () => B475.litterMenu79.call(this, litter, ...args));
};
// Прежняя кнопка «Оставить дома · Кличка» со всеми обёртками (согласие 432, причины 273.8) — без показа окна.
function keepOpt475(L, q) {
 const oldShow = show, oldIns = typeof petInsert38 === 'function' ? petInsert38 : null, oldCard = typeof nextCard273 !== 'undefined' ? nextCard273 : null;
 let got = null;
 M475.cap = true;
 show = function (title, text, opts) { if (!got) got = (opts || []).find(o => o && o.label === 'Оставить дома · ' + q.name) || null; };
 if (oldIns) petInsert38 = function () {};
 try { litterMenu79(L); } catch (e) { console.error(e); }
 finally { show = oldShow; if (oldIns) petInsert38 = oldIns; M475.cap = null; try { if (typeof nextCard273 !== 'undefined') nextCard273 = oldCard; } catch (e) {} }
 return got;
}
function litterBy475(id) { try { return petFamily79().litters.find(l => l.id === id) || null; } catch (e) { return null; } }
function sellPrice475(L, q) {
 const p = typeof litterPrice81 === 'function' ? fin475(litterPrice81(L)) : 0;
 if (p > 0) return p;
 return Math.round(fin475(c().cost) * fin475(petKinds[q.kind]?.adopt, .012) * cfg475.young.sellMixed);
}
// Знакомые, которым можно отдать малыша: родня и друзья в вашем городе, взрослые, не партнёр под одной крышей.
function friends475() {
 const city = typeof residenceCity === 'function' ? residenceCity() : null, P = partner475();
 const ok = p => {
  if (!p || p.alive === false || p.id === 'player' || p === P || (p.age ?? 0) < 18 || p.country !== s.country) return false;
  if (p.city18 && city && p.city18 !== city) return false;
  try { if (typeof archived27527 === 'function' && archived27527(p)) return false; } catch (e) {}
  // Не тот, с кем живёте (малыш остался бы дома), не под стражей и не в отъезде.
  if (s.housing?.occupant === p.id) return false;
  try { if (typeof livesWith75 === 'function' && livesWith75(p)) return false; } catch (e) {}
  try { if (typeof homeWith303 === 'function' && homeWith303(p)) return false; } catch (e) {}
  try { if (typeof jailed303 === 'function' && jailed303(p)) return false; } catch (e) {}
  try { if (typeof busy278 === 'function' && busy278(p)) return false; } catch (e) {}
  const kin = typeof relative2757 === 'function' ? relative2757(p) : false;
  return kin || p.role === 'Друг' || (p.bond ?? 0) >= 50;
 };
 return (s.people || []).filter(ok).sort((a, b) => (b.bond ?? 0) - (a.bond ?? 0) || String(a.id).localeCompare(String(b.id))).slice(0, cfg475.young.giveMax);
}
function giveOdds475(X, q) {
 const C = cfg475.young;
 let v = 'silent'; try { v = typeof petView291 === 'function' ? petView291(X, q.kind) || 'silent' : 'silent'; } catch (e) {}
 const pets = (s.estates58?.pets || []).filter(a => a.owner === X.id && a.status === 'owned' && a.pet?.alive).length;
 const pr = fin475(C.give[v], .5) + (fin475(X.inner?.trust, 50) - 50) * C.giveTrust - pets * .15;
 return Math.max(C.giveMin, Math.min(C.giveMax2, pr));
}
function giveKey475(q, X) { return q.id + '|' + X.id; }
function youngMenu475(litterId, yid) {
 const L = litterBy475(litterId), q = L?.young?.find(x => x.id === yid);
 if (!L || !q || q.status !== 'available' || !litterOwn475(L)) { try { L ? litterMenu79(L) : petMenu(); } catch (e) {} return; }
 const W = T475.youngWin, g = { pet: petG475(q) }, ready = t475() >= (L.ready ?? Infinity);
 const o = { K: q.name, S: T475.sex[q.sex38 === 'f' ? 'f' : 'm'], T: traitText475(q) };
 const opts = [];
 const keep = keepOpt475(L, q);
 if (keep) opts.push({ ...keep, label: W.keep });
 // Знакомые.
 const fr = friends475();
 for (const X of fr) {
  const k = giveKey475(q, X), a = s.pets475?.ask?.[k];
  const wait = a && a.until > t475();
  const n = a?.n || 0;
  const pr = giveOdds475(X, q);
  opts.push(chanceOpt475(fill475(W.give, { N: X.name }), '475|give|' + k + '|' + n, pr, ok => {
   const L2 = litterBy475(litterId), q2 = L2?.young?.find(x => x.id === yid);
   if (!q2 || q2.status !== 'available' || t475() < (L2.ready ?? Infinity)) return;
   const og = { who: X.gender, pet: petG475(q2) };
   if (!ok) {
    st475().ask[k] = { n: n + 1, until: t475() + cfg475.young.giveRetry };
    rec475('pets475', fill475(W.recGiveNo[0], o, og), fill475(W.recGiveNo[1], { ...o, N: X.name }, og));
    try { save(); } catch (e) {}
    return youngMenu475(litterId, yid);
   }
   q2.status = 'rehomed';
   const pet = npcPet475(q2, X, L2);
   addReg475(q2, 'friend', X.id, X.name, L2);
   if (pet) st475().reg[st475().reg.length - 1].pid = pet.id;
   rel475(X, { affection: 1 });
   rec475('pets475', fill475(W.recGive[0], o, og), fill475(W.recGive[1], { ...o, N: X.name }, og));
   try { save(); } catch (e) {}
   try { litterMenu79(L2); } catch (e) {}
  }, { word: W.giveWord, why: !ready ? W.notReady : wait ? fill475(W.giveWait, { D: since475(a.until) }) : '' }));
 }
 if (!fr.length) opts.push({ label: fill475(W.give, { N: '…' }).replace(' · …', ''), disabled: true, why: W.noFriends, hint: W.noFriends, fn: () => {} });
 opts.push({ label: W.shelter, hint: W.shelterHint, disabled: !ready, why: ready ? '' : W.notReady, fn: () => {
  const L2 = litterBy475(litterId), q2 = L2?.young?.find(x => x.id === yid);
  if (!q2 || q2.status !== 'available' || t475() < (L2.ready ?? Infinity)) return;
  q2.status = 'rehomed';
  addReg475(q2, 'shelter', null, '', L2);
  rec475('pets475', fill475(W.recShelter[0], o, g), fill475(W.recShelter[1], o, g));
  try { save(); } catch (e) {}
  try { litterMenu79(L2); } catch (e) {}
 } });
 const price = sellPrice475(L, q);
 opts.push({ label: fill475(W.sell, { m: money(price) }), hint: W.sellHint, disabled: !ready, why: ready ? '' : W.notReady, fn: () => {
  const L2 = litterBy475(litterId), q2 = L2?.young?.find(x => x.id === yid);
  if (!q2 || q2.status !== 'available' || t475() < (L2.ready ?? Infinity)) return;
  const v = sellPrice475(L2, q2), list = L2.listing80;
  const named = !!(list?.active && list.waiting?.length), who = named ? list.waiting.shift() : '';
  q2.status = 'rehomed';
  s.cash += v; s.clock.income = fin475(s.clock.income) + v;
  addReg475(q2, 'sell', null, who, L2);
  const RS = named ? W.recSell : W.recSellAnon;
  rec475('pets475', fill475(RS[0], o, g), fill475(RS[1], { ...o, N: who, m: money(v) }, g));
  try { save(); } catch (e) {}
  try { litterMenu79(L2); } catch (e) {}
 } });
 opts.push({ label: W.back, fn: () => litterMenu79(L) });
 const text = fill475(W.text, o, g) + (ready ? '' : '\n' + W.notReady);
 if (typeof petShow38 === 'function') petShow38(fill475(W.title, o, g), text, opts, { title: 'Помёт', open: () => litterMenu79(L) });
 else show(fill475(W.title, o, g), text, opts);
 try { if (typeof petInsert38 === 'function' && typeof petArtHTML38 === 'function') petInsert38(petArtHTML38(q, true)); } catch (e) {}
}
function chanceOpt475(label, key, p, fn, o) {
 if (typeof chanceOpt436 === 'function') return chanceOpt436(label, key, p, fn, o);
 const ok = h475(key) < p, n = Math.round(p * 100);
 const opt = { label, hint: (o?.word || 'согласится') + ' — ' + n + '%', noTry351: true, fn: () => fn(ok) };
 if (o?.why) { opt.disabled = true; opt.why = o.why; opt.hint = o.why; }
 return opt;
}
// Малыш у знакомого — животное в estates58 (его деньги, его месяцы и смерть — прежний npcAssetsMonth58).
function npcPet475(q, X, L) {
 try {
  const z = typeof estates58 === 'function' ? estates58() : s.estates58;
  if (!z || !Array.isArray(z.pets)) return null;
  const [a, b] = petKinds[q.kind]?.life || [132, 192];
  const life = a + Math.floor(h475('life|' + q.id) * (b - a + 1));
  const born = L ? fin475(L.ready, t475()) - 2 : t475() - 2;
  const pet = { id: 'pets475:' + q.id, kind: q.kind, name: q.name, sex38: q.sex38, months: Math.max(2, t475() - born), withYou: 0, life,
   alive: true, bond: 35, trait: traitText475(q), trait189: q.trait189 || null, art38: q.art38, breed38: q.breed38 || null, notes: ['Родился в помёте у знакомых.'], lastCare: -1 };
  z.pets.push({ id: 'pets475-rec:' + q.id, owner: X.id, pet, status: 'owned' });
  return pet;
 } catch (e) { console.error(e); return null; }
}

// ---------- 2. Весточки и память ----------
function regAlive475(r) {
 if (r.how === 'friend') {
  const X = typeof living === 'function' ? living(r.to) : null;
  if (!X) return false;
  const rec = (s.estates58?.pets || []).find(a => a.pet?.id === r.pid);
  return !rec || (rec.status === 'owned' && rec.pet.alive);
 }
 const [, b] = petKinds[r.kind]?.life || [132, 192];
 return t475() - r.t < b - 6;
}
function ageNews475(r, t) {
 const C = cfg475.news, m = fin475(r.am, 2) + (t - fin475(r.t, t));
 return m < C.young ? 'young' : m >= C.old ? 'old' : 'adult';
}
function news475() {
 const Z = st475(), C = cfg475.news, t = t475();
 if (Z.nT != null && t - Z.nT < C.gap) return;
 for (const r of Z.reg) {
  if (!C.hows.includes(r.how) || t - r.t < C.from || (r.last != null && t - r.last < C.each) || fin475(r.nn) >= C.max) continue;
  if (!regAlive475(r)) continue;
  if (h475('news|' + r.k + '|' + t) >= C.p) continue;
  const X = r.how === 'friend' && typeof living === 'function' ? living(r.to) : null;
  const kind = r.how === 'owner' ? 'owner' : X ? (h475('nk|' + r.k + '|' + t) < .6 ? 'photo' : 'help') : 'far';
  const L0 = T475.news[kind], L = Array.isArray(L0) ? L0 : L0[ageNews475(r, t)] || L0.adult;
  const text = L.length > 2 ? L[1 + Math.floor(h475('nt|' + r.k + '|' + t) * (L.length - 1)) % (L.length - 1)] : L[1];
  const g = { who: X?.gender, pet: r.sex === 'f' ? 'f' : 'm' };
  if (typeof sketchOpen277 === 'function' && !sketchOpen277()) return;
  if (rec475('pets475s', fill475(L[0], { K: r.n }, g), fill475(text, { K: r.n, N: X?.name || r.who || '' }, g))) { r.last = t; r.nn = fin475(r.nn) + 1; Z.nT = t; }
  return;
 }
}
function regLine475(r) {
 const R = T475.reg;
 const W = r.how === 'friend' ? fill475(R.at, { N: r.who || '' }) : r.how === 'shelter' ? R.shelter : r.how === 'volunteer' ? R.volunteer : r.how === 'owner' ? R.owner : R.sold;
 return fill475(R.item, { K: r.n, W, Y: r.y });
}

// ---------- 3. Старость ----------
function oldK475(p) { const C = cfg475.old; return C.from + Math.floor(h475('old|' + p.id) * (C.to - C.from + 1)); }
// Месяцы питомца до прибавки месяца на тике t (по якорю, который ставит месяц после petMonth).
function mPre475(p, t) { const a = p.a475; if (!a) return null; return fin475(a.m) + (t - fin475(a.t) - 1); }
function oldAt475(p, t) {
 if (!p || p.alive === false || !cfg475.old.kinds.includes(p.kind)) return false;
 const m = mPre475(p, t); if (m == null) return false;
 const life = fin475(p.life, Infinity);
 return m >= life - oldK475(p) && m < life;
}
function medFee475(p) { return Math.round(fin475(typeof petMonthly98 === 'function' ? petMonthly98(p.kind) : c().cost * petKinds[p.kind].monthly / 12) * cfg475.old.med); }
// Окно «стареет» уже ставили этому герою (нет поля asked — 475 до правки: ставили всегда).
function asked475(p) { return !!p?.old475 && p.old475.asked !== false; }
// Осталось меньше, чем окно конца жизни 432 и срез «только самое нужное», — своего окна нет.
function nearEnd475(p) {
 const lead = fin475(typeof cfg432 === 'object' && cfg432?.end?.lead, 2);
 return fin475(p.life, Infinity) - fin475(p.months) <= lead + cfg475.old.noMedLife;
}
// Лекарства пожилого питомца на тике t: свой, платите вы, лечите по совету врача (по умолчанию — да). Окна ещё не было —
// его поставит ближайший месяц (якорь a475.t — последний обработанный), лекарства — со следующего за ним месяца:
// так же считает и прогноз (at27514 якорь не двигает).
function medDue475(p, t) {
 if (!oldAt475(p, t) || !mine475(p) || !payerHero475(p)) return 0;
 if (asked475(p)) return p.old475.med === false ? 0 : medFee475(p);
 return t >= fin475(p.a475?.t, Infinity) + 2 ? medFee475(p) : 0;
}
function meds475(t) {
 if (!on475() || !s || s.dead || s.age < 18) return [];
 const out = [];
 for (const p of s.pets || []) { const v = medDue475(p, t); if (v >= .5) out.push({ p, v }); }
 return out;
}
function oldNow475(p) { return oldAt475(p, t475() + 1); }
if (B475.petMonth) petMonth = function (...args) {
 const out = B475.petMonth.apply(this, args);
 try { if (on475() && s && !s.dead) month475(); } catch (e) { console.error(e); }
 return out;
};
function month475() {
 const t = t475(), Z = st475();
 for (const p of s.pets || []) {
  if (!p.alive) continue;
  p.a475 = { t, m: fin475(p.months) };
  // Вход в пожилой возраст: со следующего месяца питомец «пожилой». Окно — только своему питомцу, за которого платите вы;
  // начали платить позже (съехали с ним) или питомец перешёл к наследнику 274 — окно в этот месяц.
  if (!asked475(p) && s.age >= 18 && mine475(p) && payerHero475(p) && cfg475.old.kinds.includes(p.kind) && oldAt475(p, t + 1)) {
   if (nearEnd475(p)) {
    // До конца жизни — считанные месяцы (придёт окно 432): без своего окна и без «только самое нужное», лечение по умолчанию.
    p.old475 = { t, med: true, asked: true, quiet: 1 };
   } else {
    p.old475 = { ...(p.old475 || {}), t, med: p.old475?.med ?? true, asked: true };
    if (!(s.pending || []).some(q => q.type === 'old475' && q.petId === p.id)) s.pending.push({ type: 'old475', petId: p.id });
   }
  }
 }
 if (s.age >= 18) { scenes475(); news475(); }
}
function openOld475(q) {
 const p = (s.pets || []).find(x => x.id === q.petId && x.alive);
 if (!p || s.dead || !p.old475 || !payerHero475(p)) { s.pending.shift(); return resolvePending(); }
 const O = T475.old, o = { K: p.name, X: O.what[p.kind] || O.what.other }, g = { pet: petG475(p) }, fee = medFee475(p);
 const done = (med, key) => {
  if (s.pending[0] !== q) return;
  p.old475.med = med; p.old475.ans = t475();
  if (!med && !p.old475.cut) { p.old475.cut = 1; p.life = Math.max(fin475(p.months) + 1, fin475(p.life) - cfg475.old.noMedLife); }
  rec475('pets475', fill475(O[key][0], o, g), fill475(O[key][1], o, g));
  s.pending.shift(); try { save(); render(); } catch (e) {}
  if (s.pending.length) resolvePending();
 };
 show(fill475(O.title, o, g), fill475(O.text, o, g), [
  { label: fill475(O.med, { m: money(fee) }), hint: O.medHint, fn: () => done(true, 'recMed') },
  { label: O.noMed, hint: fill475(O.noMedHint, o, g), fn: () => done(false, 'recNoMed') }
 ]);
 try { if (typeof petInsert38 === 'function' && typeof petArtHTML38 === 'function') petInsert38(petArtHTML38(p, true)); } catch (e) {}
}
window.openOld475 = openOld475;
// Часы ухода: пожилой питомец гуляет меньше.
if (B475.petHours) petHours = function (...args) {
 const v = B475.petHours.apply(this, args);
 try {
  if (!on475() || !s || s.dead || !Array.isArray(s.pets)) return v;
  const old = s.pets.filter(p => p.alive && p.old475 && oldNow475(p) && home475(p));
  if (!old.length) return v;
  let cut = 0;
  const all = s.pets;
  for (const p of old) {
   // Часы именно этого питомца: цепочка с ним минус цепочка без питомцев (гости на передержке считаются в обеих).
   let h = 0;
   try { s.pets = [p]; const a = fin475(B475.petHours.apply(this, args)); s.pets = []; h = Math.max(0, a - fin475(B475.petHours.apply(this, args))); } finally { s.pets = all; }
   cut += h * (1 - cfg475.old.hours);
  }
  return Math.max(0, v - cut);
 } catch (e) { console.error(e); return v; }
};
// Строки «Финансов» (обязательные для 282), monthlyBudget, списание после месяца.
function medLines475(L) {
 try {
  if (!L || !Array.isArray(L.out)) return L;
  for (const { p, v } of meds475(t475())) L.out.push({ id: 'old475:' + p.id, label: fill475(T475.old.line, { K: p.name }), v, note: T475.old.lineNote });
 } catch (e) { console.error(e); }
 return L;
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.lines27514 === 'function') {
 const b = lifestyleBase282.lines27514;
 lifestyleBase282.lines27514 = function (...a) { return medLines475(b.apply(this, a)); };
} else if (typeof lines27514 === 'function') { const b = lines27514; lines27514 = function (...a) { return medLines475(b.apply(this, a)); }; }
if (B475.monthlyBudget) monthlyBudget = function (...a) {
 const b = B475.monthlyBudget.apply(this, a);
 try {
  if (b && on475() && s && !s.dead && typeof at27514 === 'function' && !(typeof quiet282 !== 'undefined' && quiet282 > 0)) {
   const v = at27514(1, () => meds475(t475()).reduce((n, x) => n + x.v, 0));
   if (v >= .5) { b.cost = fin475(b.cost) + v; if (Number.isFinite(b.free)) b.free -= v; b.meds475 = v; }
  }
 } catch (e) { console.error(e); }
 return b;
};
function charge475() {
 if (!on475() || !s || s.dead) return;
 const t = t475();
 for (const { p, v } of meds475(t)) {
  if (!p.old475 || p.old475.paid === t) continue;
  p.old475.paid = t;
  const pay = Math.min(v, Math.max(0, fin475(s.cash)));
  s.cash -= pay; s.clock.spent = fin475(s.clock.spent) + pay;
  if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance -= pay;
 }
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function') {
 const b = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { const out = b.apply(this, a); try { charge475(); } catch (e) { console.error(e); } return out; };
} else if (typeof monthlyFinance === 'function') {
 const b = monthlyFinance;
 monthlyFinance = function (...a) { const out = b.apply(this, a); try { charge475(); } catch (e) { console.error(e); } return out; };
}

// ---------- 4. Сценки по характеру ----------
// Набор жизни: в каждой группе — первые ceil(n·share) сценок по зерну (не меньше одной).
function sceneSet475(gr) {
 const n = (T475.scenes[gr] || []).length, k = Math.max(1, Math.min(n, Math.ceil(n * cfg475.scene.share)));
 return Array.from({ length: n }, (_, i) => gr + ':' + i).sort((a, b) => h475('set|' + a) - h475('set|' + b) || (a < b ? -1 : 1)).slice(0, k);
}
function scenes475() {
 const Z = st475(), t = t475(), C = cfg475.scene;
 if (Z.scT != null && t - Z.scT < C.gap) return;
 if (typeof heroAway416 === 'function') { try { if (heroAway416(t)) return; } catch (e) {} }
 const pets = (s.pets || []).filter(p => p.alive && mine475(p) && home475(p) && fin475(p.withYou) >= 3);
 for (const p of pets) {
  if (h475('scp|' + p.id + '|' + t) >= C.p) continue;
  const gr = group475(p), list = T475.scenes[gr] || [];
  const set = sceneSet475(gr);
  const cand = list.map((x, i) => ({ x, key: gr + ':' + i })).filter(c => !Z.sc[c.key] && set.includes(c.key));
  if (!cand.length) continue;
  const c = cand[Math.floor(h475('scn|' + p.id + '|' + t) * cand.length) % cand.length];
  if (typeof sketchOpen277 === 'function' && !sketchOpen277()) return;
  const g = { pet: petG475(p) };
  if (rec475('pets475s', c.x[0] + ' · ' + p.name, fill475(c.x[1], { K: p.name }, g))) { Z.sc[c.key] = t; Z.scT = t; }
  return;
 }
}

// ---------- 5. Аллергия партнёра ----------
function allergy475(P) {
 if (!P) return null;
 const C = cfg475.allergy;
 if (h475('alg|' + P.id) >= C.p) return null;
 return h475('algs|' + P.id) < C.severe ? 'severe' : 'mild';
}
if (B475.petReason38) petReason38 = function (kind, ...args) {
 const w = B475.petReason38.call(this, kind, ...args);
 try {
  if (w || !on475() || !s || s.dead || s.age < 18 || !cfg475.allergy.kinds.includes(kind)) return w;
  const P = partner475();
  if (allergy475(P) === 'severe') return fill475(T475.allergy.severe, { N: P.name }, { who: P.gender });
 } catch (e) { console.error(e); }
 return w;
};
if (B475.completePet38) completePet38 = function (...args) {
 const n0 = (s?.pets || []).length;
 const out = B475.completePet38.apply(this, args);
 try {
  if (out && on475() && s && !s.dead && s.age >= 18 && (s.pets || []).length > n0) {
   const p = s.pets[s.pets.length - 1], P = partner475();
   if (p && cfg475.allergy.kinds.includes(p.kind) && allergy475(P) === 'mild' && mine475(p)) {
    const Z = st475();
    if (!Z.al[p.id]) {
     Z.al[p.id] = t475();
     { const f = () => rel475(P, { strain: cfg475.allergy.strain }); if (typeof withCause27547 === 'function') withCause27547('home', f, null, []); else f(); }
     rec475('pets475', fill475(T475.allergy.rec[0], { N: P.name }), fill475(T475.allergy.rec[1], { N: P.name, K: p.name }, { who: P.gender, pet: petG475(p) }));
    }
   }
  }
 } catch (e) { console.error(e); }
 return out;
};

// План 412 «снова питомец»: аллергия партнёра — своя причина, а не «дома и так хватает забот».
if (typeof petWhy412 === 'function') {
 const b412 = petWhy412;
 petWhy412 = function (kind, ...a) {
  const w = b412.call(this, kind, ...a);
  try {
   if (w && w !== 'week' && w !== 'partner' && on475() && s && s.age >= 18 && cfg475.allergy.kinds.includes(kind) && allergy475(partner475()) === 'severe') return 'allergy';
  } catch (e) { console.error(e); }
  return w;
 };
 try { if (typeof T412 === 'object' && T412?.fail && !T412.fail.allergy) T412.fail.allergy = T475.allergy.plan; } catch (e) {}
}
// Партнёр с тяжёлой аллергией не привозит с собой шерстяного питомца (291: переезд партнёра к вам).
if (typeof moveInMonth291 === 'function' && typeof pets291N === 'object') {
 const b291 = moveInMonth291;
 moveInMonth291 = function (...a) {
  let P = null; try { P = on475() && typeof cohabPartner291 === 'function' ? cohabPartner291() : null; } catch (e) { P = null; }
  if (!P || allergy475(P) !== 'severe') return b291.apply(this, a);
  const share = pets291N.moveIn.share; pets291N.moveIn.share = 0;
  try { return b291.apply(this, a); } finally { pets291N.moveIn.share = share; }
 };
}

// ---------- 6. Одиночество ----------
function lonelyPart475() {
 if (M475.mute || !on475() || !s || s.dead || !(s.age >= 18)) return 0;
 const C = cfg475.lonely;
 const pets = (s.pets || []).filter(p => p.alive && mine475(p) && home475(p) && fin475(p.bond) >= C.bond);
 if (!pets.length) return 0;
 let base = 0;
 if (typeof lonely2811 === 'function' && lonely2811()) base = C.lonely;
 else {
  const alone = !partner475() && s.housing?.mode !== 'parents' && !(s.people || []).some(k => { try { return k.alive !== false && ownChild53(k) && childLocal55(k) && k.age < 18; } catch (e) { return false; } });
  if (alone) base = C.alone;
 }
 if (!base) return 0;
 return base + (pets.some(p => p.kind === 'dog') ? C.dog : 0);
}
if (B475.moodBase27545) moodBase27545 = function (...a) {
 const T = B475.moodBase27545.apply(this, a);
 try { return T + lonelyPart475(); } catch (e) { console.error(e); return T; }
};
if (B475.moodParts351) moodParts351 = function (...a) {
 const R1 = B475.moodParts351.apply(this, a);
 try {
  if (!R1 || !Array.isArray(R1.rows)) return R1;
  const v = lonelyPart475(); if (!v) return R1;
  M475.mute = true; let R0; try { R0 = B475.moodParts351.apply(this, a); } finally { M475.mute = false; }
  if (!R0 || !Array.isArray(R0.rows)) return R1;
  const rows = R0.rows.filter(r => r.k !== 'rest');
  rows.push({ k: 'pets475', label: T475.mood.pet, v });
  const sum = rows.reduce((n, r) => n + r.v, 0), rest = fin475(R1.T) - sum;
  if (Math.abs(rest) > 1e-9) rows.push({ k: 'rest', label: (R0.rows.find(r => r.k === 'rest') || {}).label || 'Прочее', v: rest });
  return { T: R1.T, rows };
 } catch (e) { console.error(e); return R1; }
};

// ---------- 7. Кошелёк 308 знает о своих животных ----------
function npcPetDue475(p) {
 try {
  if (!p || !on475()) return 0;
  const z = s?.estates58; if (!z || !Array.isArray(z.pets)) return 0;
  let v = 0;
  for (const r of z.pets) {
   if (r.status !== 'owned' || !r.pet?.alive || r.owner !== p.id || fin475(r.pet.months) + 1 >= fin475(r.pet.life, Infinity)) continue;
   v += fin475(countries[p.country]?.cost) * fin475(petKinds[r.pet.kind]?.monthly) / 12;
  }
  return v;
 } catch (e) { return 0; }
}
if (B475.wallet308) wallet308 = function (p, cash, I, need, more = 0, ...a) {
 let x = 0; try { x = npcPetDue475(p); } catch (e) { x = 0; }
 return B475.wallet308.call(this, p, cash, I, need, fin475(more) + x, ...a);
};

// ---------- Карточка питомца: старость, дети, аллергия ----------
if (B475.petDetails) petDetails = function (id, ...args) {
 const p = (s?.pets || []).find(x => x.id === id);
 if (!on475() || !p) return B475.petDetails.call(this, id, ...args);
 const lines = [];
 try {
  if (p.alive && p.old475 && oldNow475(p)) {
   lines.push(fill475(T475.old.card, { x: T475.old.cardWhat[p.kind] || T475.old.cardWhat.other }));
   if (p.old475.med !== false && payerHero475(p)) lines.push(fill475(T475.old.cardMed, { m: money(medFee475(p)) }));
  }
  const kids = (s.pets475?.reg || []).filter(r => (r.par || []).includes(p.id));
  if (kids.length) lines.push(T475.reg.head + ' ' + kids.map(regLine475).join('; ') + '.');
  const P = partner475();
  if (p.alive && P && allergy475(P) === 'mild' && cfg475.allergy.kinds.includes(p.kind)) lines.push(fill475(T475.allergy.card, { N: P.name }, { who: P.gender }));
 } catch (e) { console.error(e); }
 if (!lines.length) return B475.petDetails.call(this, id, ...args);
 return oneShow475((title, text) => ({ text: String(text || '') + '\n' + lines.join('\n') }), () => B475.petDetails.call(this, id, ...args));
};

// ---------- Продолжение 274 ----------
if (B475.transformLife274) transformLife274 = function (F, O, ...rest) {
 const out = B475.transformLife274.call(this, F, O, ...rest);
 try {
  if (F && F !== O) {
   delete F.pets475;
   // Окно «стареет» новому герою ещё не показывали: месяц поставит его заново (лекарства — после него).
   for (const p of F.pets || []) if (p?.old475) p.old475.asked = false;
  }
 } catch (e) { console.error(e); }
 return out;
};
window.pets475 = { medDue: medDue475, meds: meds475, oldAt: oldAt475, allergy: allergy475, lonely: lonelyPart475, young: youngMenu475, friends: friends475,
 giveOdds: giveOdds475, sceneSet: sceneSet475, nearEnd: nearEnd475, asked: asked475, ageNews: ageNews475, sellPrice: sellPrice475, group: group475, npcDue: npcPetDue475, regLine: regLine475, charge: charge475, keepOpt: keepOpt475 };
