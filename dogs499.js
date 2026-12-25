'use strict';
// 499 «Собачники и прогулки» (данные — dogs499-data.js). Только у собаки, которая живёт с вами (у кошки этого нет).
// 1. «Прогулка в собачьем парке» — дело на месяц (часы — неделя 276 через gate276): привязанность, настроение, форма 259;
//    в конце месяца — встреча со своими собачниками или знакомство с новым хозяином (h2752, человек — под calm499).
//    Взрослому без пары иногда — романтика: человек того же возраста, который подходит по ориентации (compatible),
//    с интересом к вам (inner.desire — его читает want87, а с ним spark316 и «Знакомства» 453).
// 2. Постоянные собачники района — свой круг: circles19 'dogpark499:<страна>:<город>' (метка «Собачники · Город»),
//    касания socialTouch17, чип «Собачники» в «Людях» (обёртка circleCats27527), окно «Собачники района».
// 3. «Погулять с собакой вместе» и «Свидание: прогулка с собакой» — встречи meeting53 (виды dog499, dogDate499 —
//    неперечисляемые: прежние списки встреч их не видят, в «Дружеские встречи» и «Свидания» они дописываются, только когда
//    собака дома); итог — 277m (сцена dogwalk), собаке — привязанность.
// 4. «Дрессировка с инструктором» — деньги кнопкой (spend231, предоплата 27573 — вернут при отмене до начала), два месяца;
//    послушание p.obey499 растёт (и прежнее p.training38).
// 5. Выставка и аджилити — когда собаку уже учили (послушание от cfg499.show/agility.obey): взнос кнопкой, шанс на
//    кнопке = исход (chance436), итог в конце месяца.
// Вход — кнопка «Собачий парк и прогулки» в карточке собаки (обёртки petOpts2738, petCard2738) и «Найти действие».
// 6. Клички подобрышей: животное с улицы (найдёныш 79 и «Забрать к себе, пока ищут хозяина» 275.39 — placePet79 'street',
//    «принёс ребёнок» 291 — makePet291 'street', любое новое s.pets с source38 'street' — снимок в месяце) получает пункт
//    «Ожидают ответа» «Дать кличку · вид» (name499) на 3 месяца: окно с полем клички (как в окне «завести» — petInsert38),
//    «Сохранить кличку» / «Оставить …»; без ответа — кличка, которую дала игра. Хранимый пол не меняется (369.1 —
//    только при выдаче). Найдёныш, которого забрал хозяин, из s.pets уходит — пункт гаснет сам.
// Под navigator.webdriver всё выключено без window.__dogs499On. Отрисовка не пишет в s, Math.random игры не тратится
// (h2752, chance436, calm499), верхних let/var нет. Продолжение 274 снимает s.dogs499.
const B499 = {};
for (const k of ['finishTask', 'petOpts2738', 'petCard2738', 'meetingWhy53', 'meetingList255', 'planMeeting53', 'sceneLine277m', 'tierLine277m',
 'settle277m', 'circleCats27527', 'actionCatalog24', 'transformLife274', 'placePet79', 'makePet291', 'decisionItems24', 'decisionRecord24',
 'decisionActive24', 'openDecision24', 'topic270', 'autonomousMonth'])
 B499[k] = typeof window[k] === 'function' ? window[k] : null;
const Z499 = { dog: null };
function on499() { try { return !!s && (!(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__dogs499On); } catch (e) { return false; } }
function fin499(x, d = 0) { x = Number(x); return Number.isFinite(x) ? x : d; }
function cl499(x, a, b) { return Math.max(a, Math.min(b, x)); }
function t499() { return fin499(s?.clock?.ticks); }
function h499(k) { return typeof h2752 === 'function' ? h2752('499|' + k) : .5; }
function pick499(L, k) { return L && L.length ? L[Math.floor(h499(k) * L.length) % L.length] : ''; }
function st499r() { return s && s.dogs499 && typeof s.dogs499 === 'object' ? s.dogs499 : null; }
function st499() { if (!s) return null; return s.dogs499 && typeof s.dogs499 === 'object' ? s.dogs499 : (s.dogs499 = { v: 499 }); }
function money499(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function nice499(v) { v = fin499(v); if (v <= 0) return 0; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.max(1, Math.round(v / p) * p); }
function calm499(key, fn) {
 const keep = Math.random; let a = (Math.floor(h499('calm|' + key) * 4294967296) ^ 0x499) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
// {м|ж} — человек o.p, <м|ж> — собака o.dog, [м|ж] — герой; {X} — подстановки.
function fill499(text, o = {}) {
 const P = o.p || null, D = o.dog || null;
 return String(text ?? '')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/<([^<>|]*)\|([^<>]*)>/g, (_, m, f) => D?.sex38 === 'f' ? f : m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, m, f) => P?.gender === 'f' ? f : m)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
// o.src — источник режиссёра: dog499 (прогулки и знакомства — обычное), dog499a (итог оплаченного — ответ).
function rec499(head, text, o = {}) {
 const n0 = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277), src = o.src || 'dog499';
 if (on) ctx277.push(src);
 try { log(fill499(head, o), fill499(text, o), T499.area, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(src); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== n0;
}
function away499() { try { return typeof heroAway416 === 'function' ? heroAway416(t499()) : null; } catch (e) { return null; } }

// ======================= Собака =======================
function dog499(id) { return (s?.pets || []).find(p => p && p.id === id && p.alive && p.kind === 'dog') || null; }
function dogHome499(p) {
 if (!p || !p.alive || p.kind !== 'dog') return false;
 try { if (typeof home2738 === 'function' ? !home2738(p) : (typeof petAtHome183 === 'function' && !petAtHome183(p))) return false; } catch (e) { return false; }
 return !(p.away57 || p.tripCare57?.status === 'active' || p.lang2738);
}
function mine499(p) { try { return typeof mine2738 === 'function' ? !!mine2738(p) : true; } catch (e) { return true; } }
function dogsHome499() { return (s?.pets || []).filter(dogHome499); }
// Послушание: своё поле или оценка по прежним занятиям (только чтение).
function obey499(p) { return Number.isFinite(p?.obey499) ? p.obey499 : cl499(Math.round(fin499(p?.training38) * 6), 0, 60); }
function obeyWord499(o) { const W = T499.rows.obeyWords; return W[Math.min(W.length - 1, Math.floor(o / 20))]; }
function busyDog499(p) { return (s.clock?.tasks || []).some(t => t && t.petId === p.id && /^dog(Park|Train|Show)499$/.test(t.kind) && !['cancelled', 'completed'].includes(t.state)); }
function free499() { try { return capacity() - totalHours(); } catch (e) { return 0; } }

// ======================= Круг собачников =======================
function regKey499(cc = s.country, city = residenceCity()) { return 'dogpark499:' + cc + ':' + city; }
function regs499() {
 const key = regKey499(), T = t499();
 return (s?.people || []).filter(p => p && p.alive && p.dog499 && (p.circles19 || []).some(c => c && c.key === key)
  && ['Друг', 'Знакомый', 'Знакомство'].includes(p.role) && T - fin499(p.social17?.last, fin499(p.dog499.t)) <= 36)
  .sort((a, b) => fin499(b.bond) - fin499(a.bond) || String(a.id).localeCompare(String(b.id)));
}
function joinReg499(p) {
 const key = regKey499(), label = fill499(T499.regLabel, { C: residenceCity() });
 p.circles19 ??= [];
 if (!p.circles19.some(c => c && c.key === key)) p.circles19.push({ key, label, since: t499() });
 try { if (typeof socialTouch17 === 'function') socialTouch17(p, label); } catch (e) { console.error(e); }
}
function single499() { try { return !(typeof currentPartner === 'function' && currentPartner()); } catch (e) { return false; } }
function langOk499() { try { return typeof level16 !== 'function' || level16(country16[s.country][0]) >= cfg499.meet.lang; } catch (e) { return true; } }
function newOwner499(key, dog) {
 const M = cfg499.meet, L = cfg499.love, A = fin499(s.age), T = t499(), city = residenceCity();
 const love = A >= L.age[0] && A <= L.age[1] && single499() && h499(key + '|love') < L.p;
 let lo, hi;
 if (love) { lo = Math.max(18, A - L.gap); hi = A + L.gap; }
 else if (A < M.teen) { lo = Math.max(10, A - 2); hi = Math.min(M.teenAge[1], A + 3); }
 else { lo = Math.max(M.adultAge[0], A - 15); hi = Math.min(M.adultAge[1], A + 20); }
 const age = Math.round(lo + h499(key + '|age') * Math.max(0, hi - lo));
 const P = calm499(key, () => {
  const x = socialPerson115('Знакомый', age, s.country, city);
  x.id = 'dog499-' + T + '-' + Math.floor(h499(key + '|id') * 1e8).toString(36);
  x.city18 = city; x.bond = 35 + Math.round(h499(key + '|bond') * 10);
  s.people.push(x);
  try { enrichPerson(x); } catch (e) { console.error(e); }
  return x;
 });
 P.dog499 = { dog: pick499(T499.dogNames, key + '|dn'), breed: pick499(T499.dogs, key + '|db'), cc: s.country, city, t: T };
 calm499(key + '|touch', () => joinReg499(P));
 try { remember(P, 'познакомились в собачьем парке, когда гуляли с собаками'); } catch (e) {}
 let spark = false;
 try { spark = love && typeof compatible === 'function' && compatible(P) && fin499(P.age) >= 18; } catch (e) { spark = false; }
 if (spark) {
  P.inner ??= {};
  P.inner.desire = Math.max(fin499(P.inner.desire), Math.round(L.desire[0] + h499(key + '|des') * (L.desire[1] - L.desire[0])));
  P.dog499.spark = 1;
 }
 const o = { p: P, dog, N: P.name, D: P.dog499.dog, B: P.dog499.breed, K: dog.name };
 let text = fill499(pick499(T499.meet, key + '|t'), o);
 if (spark) text += pick499(T499.spark, key + '|s');
 else if (A < 18 && fin499(P.age) < 18) text += T499.teenMeet;
 rec499(T499.recMeet, text, o);
 return P;
}
function parkEncounter499(t, dog) {
 const M = cfg499.meet, key = 'park|' + t.id, R = regs499(), A = fin499(s.age);
 const pNew = M.newP[Math.min(M.newP.length - 1, Math.floor(R.length / 2))];
 const canNew = A >= cfg499.age && langOk499() && R.length < M.regMax + 2;
 if (canNew && h499(key + '|new') < pNew) return { kind: 'new', p: newOwner499(key, dog) };
 if (R.length && h499(key + '|touch') < M.touchP) {
  const P = R[Math.floor(h499(key + '|who') * R.length) % R.length];
  calm499(key + '|t', () => joinReg499(P));
  try { if (typeof touchContact27527 === 'function') touchContact27527(P, true); } catch (e) {}
  const o = { p: P, dog, N: P.name, D: P.dog499?.dog || '', K: dog.name };
  rec499(T499.recPark, pick499(T499.parkReg, key + '|tx'), o);
  return { kind: 'reg', p: P };
 }
 rec499(T499.recPark, pick499(T499.parkAlone, key + '|tx'), { dog, K: dog.name });
 return { kind: 'alone' };
}

// ======================= Дела =======================
function parkWhy499(p) {
 const W = T499.why, o = { K: p?.name || '' };
 if (fin499(s.age) < cfg499.age) return W.age;
 if (away499()) return W.away;
 if (!dogHome499(p)) return fill499(W.notHome, o);
 if (fin499(p.months) < cfg499.dogMonths) return W.young;
 if (busyDog499(p)) return W.planned;
 if (free499() < cfg499.park.hours && !(typeof gate276 === 'function')) return W.time;
 return '';
}
function startPark499(id) {
 const p = dog499(id); if (!p || parkWhy499(p) || !on499()) return false;
 const label = T499.park + ' · ' + p.name, H = cfg499.park.hours;
 if (typeof gate276 === 'function' && !gate276({ label, hours: H, area: 'plans', go: () => startPark499(id) })) return false;
 task16('dogPark499', label, cfg499.park.months, { petId: id, cc499: s.country, city499: residenceCity() }, H);
 st499().last = t499();
 try { save(); } catch (e) {}
 return true;
}
function trainFee499() { return nice499(fin499(c().cost) * cfg499.train.fee); }
function eventFee499(kind) { return nice499(fin499(c().cost) * cfg499[kind].fee); }
function ownWhy499(p) {
 const W = T499.why;
 if (!mine499(p)) return W.own;
 if (fin499(s.age) < cfg499.ownAge) return W.ownAge;
 if (away499()) return W.away;
 if (!dogHome499(p)) return fill499(W.notHome, { K: p.name });
 if (busyDog499(p)) return fill499(W.busy, { K: p.name });
 return '';
}
function trainWhy499(p) {
 const w = ownWhy499(p); if (w) return w;
 if (obey499(p) >= cfg499.train.max) return fill499(T499.why.trained, { K: p.name });
 if (typeof expenseAvailable231 === 'function' && expenseAvailable231() + 1e-6 < trainFee499()) return T499.why.money;
 return '';
}
function startTrain499(id) {
 const p = dog499(id); if (!p || trainWhy499(p) || !on499()) return false;
 const M = trainFee499(), C = cfg499.train, label = 'Дрессировка · ' + p.name;
 if (typeof gate276 === 'function' && !gate276({ label, hours: C.hours, area: 'plans', go: () => startTrain499(id) })) return false;
 if (!spend231(M, 'Дрессировка собаки')) return false;
 task16('dogTrain499', label, C.months, { petId: id, cc499: s.country, city499: residenceCity() }, C.hours);
 try { save(); } catch (e) {}
 return true;
}
function eventP499(kind, p) {
 const C = cfg499[kind], o = obey499(p);
 if (kind === 'show') return cl499(C.base + C.k * o + (p.breed38 ? C.breed : 0), .05, C.max);
 return cl499(C.base + C.k * (o - C.obey), .05, C.max);
}
function eventWhy499(kind, p) {
 const w = ownWhy499(p); if (w) return w;
 const C = cfg499[kind];
 if (obey499(p) < C.obey) return fill499(T499.why.obey, { O: C.obey });
 if (fin499(p.months) < C.dogAge[0] || fin499(p.months) > C.dogAge[1]) return T499.why.dogAge;
 if (typeof expenseAvailable231 === 'function' && expenseAvailable231() + 1e-6 < eventFee499(kind)) return T499.why.money;
 return '';
}
function eventOn499(kind, p) { return mine499(p) && obey499(p) >= cfg499[kind].obey; }
function startEvent499(kind, id, ok) {
 const p = dog499(id); if (!p || eventWhy499(kind, p) || !on499()) return false;
 const M = eventFee499(kind), C = cfg499[kind], label = (kind === 'show' ? 'Выставка собак · ' : 'Аджилити · ') + p.name;
 if (typeof gate276 === 'function' && !gate276({ label, hours: C.hours, area: 'plans', go: () => startEvent499(kind, id, ok) })) return false;
 if (!spend231(M, kind === 'show' ? 'Выставка собак' : 'Соревнования по аджилити')) return false;
 task16('dogShow499', label, C.months, { petId: id, ev499: kind, ok499: ok ? 1 : 0, cc499: s.country, city499: residenceCity() }, C.hours);
 try { save(); } catch (e) {}
 return true;
}
function eventOpt499(kind, p) {
 const M = eventFee499(kind), label = fill499(kind === 'show' ? T499.show : T499.agility, { M: money499(M) });
 const why = eventWhy499(kind, p), key = '499|' + kind + '|' + p.id + '|' + t499() + '|' + fin499(p.awards499) + '|' + fin499(p.tries499);
 if (typeof chanceOpt436 === 'function')
  return chanceOpt436(label, key, eventP499(kind, p), ok => { if (startEvent499(kind, p.id, ok)) { const q = dog499(p.id); if (q) q.tries499 = fin499(q.tries499) + 1; } dogMenuSoon499(p.id); }, { word: T499.showWord, why: why || undefined });
 return { label, noTry351: true, disabled: !!why, why, hint: why, fn: () => startEvent499(kind, p.id, false) };
}
function dogMenuSoon499(id) { try { if (!$('#modal')?.open && dog499(id)) dogMenu499(id); } catch (e) {} }

if (B499.finishTask) finishTask = function (t, ...a) {
 if (!t || !/^dog(Park|Train|Show)499$/.test(String(t.kind || ''))) {
  const out = B499.finishTask.call(this, t, ...a);
  try { if (t && t.kind === 'meeting53' && t.dog499 && t.state === 'completed') { const p = dog499(t.dog499); if (p) p.bond = cl499(fin499(p.bond) + cfg499.walk.bond, 0, 100); } } catch (e) { console.error(e); }
  return out;
 }
 if (['cancelled', 'completed', 'paused'].includes(t.state) || fin499(t.progress) < fin499(t.duration, 1)) return;
 try { if (typeof archiveTask05 === 'function') archiveTask05(t, 'completed'); else t.state = 'completed'; } catch (e) { t.state = 'completed'; }
 const p = dog499(t.petId);
 if (!p || s.dead) return;
 // 499 (рецензия): прогулка — только если вы оба дома и там же, где начинали; оплаченные дрессировка и соревнования
 // доводятся до итога, где бы ни была собака в последний месяц (деньги уже потрачены кнопкой, исход выставки решён на кнопке).
 if (t.kind === 'dogPark499' && (!dogHome499(p) || away499() || t.cc499 !== s.country || t.city499 !== residenceCity())) return;
 try {
  if (t.kind === 'dogPark499') {
   const C = cfg499.park;
   p.bond = cl499(fin499(p.bond) + C.bond, 0, 100);
   s.mood = cl499(fin499(s.mood) + C.mood, 0, 100);
   if (s.clock) s.clock.fatigue = cl499(fin499(s.clock.fatigue) + C.fat, 0, 100);
   if (s.health259 && fin499(s.health259.fitness, 30) < C.fitCap) s.health259.fitness = Math.round(Math.min(C.fitCap, fin499(s.health259.fitness, 30) + C.fit) * 1000) / 1000;
   const z = st499(); z.n = fin499(z.n) + 1; z.last = t499();
   parkEncounter499(t, p);
  } else if (t.kind === 'dogTrain499') {
   const C = cfg499.train;
   p.obey499 = Math.min(C.max, obey499(p) + C.obey);
   p.training38 = fin499(p.training38) + 2;
   p.bond = cl499(fin499(p.bond) + C.bond, 0, 100);
   rec499(T499.recTrain, T499.trainDone, { dog: p, K: p.name, src: 'dog499a' });
  } else if (t.kind === 'dogShow499') {
   const show = t.ev499 === 'show', key = 'ev|' + t.id;
   if (t.ok499) { p.awards499 = fin499(p.awards499) + 1; s.mood = cl499(fin499(s.mood) + 3, 0, 100); p.bond = cl499(fin499(p.bond) + 2, 0, 100); }
   const L = show ? (t.ok499 ? T499.showOk : T499.showNo) : (t.ok499 ? T499.agilityOk : T499.agilityNo);
   rec499(show ? T499.recShow : T499.recAgility, pick499(L, key), { dog: p, K: p.name, src: 'dog499a' });
  }
 } catch (e) { console.error(e); }
};

// ======================= Окно =======================
function walkWho499(kind) {
 const out = [];
 for (const p of s.people || []) {
  if (!p || !p.alive || p.id === 'player') continue;
  if (!['Друг', 'Знакомый', 'Знакомство', 'Партнер', 'Брат', 'Сестра', 'Мать', 'Отец'].includes(p.role)) continue;
  if (p.country !== s.country || p.city18 && p.city18 !== residenceCity()) continue;
  let why = [];
  try { why = meetingWhy53(p, kind); } catch (e) { why = ['—']; }
  if (Array.isArray(why) && why.some(w => /Нужен один город|Нужны живой собеседник|доступны взрослым/.test(w))) continue;
  out.push({ p, why: Array.isArray(why) ? why : [] });
 }
 out.sort((a, b) => fin499(b.p.bond) - fin499(a.p.bond) || String(a.p.id).localeCompare(String(b.p.id)));
 return out.slice(0, 10);
}
function walkMenu499(id) {
 const p = dog499(id); if (!p) return;
 const L = walkWho499('dog499'), o = { K: p.name, dog: p };
 const opts = L.map(x => ({ label: x.p.name, hint: x.why.join('; ') || (typeof kinLabel2757 === 'function' ? kinLabel2757(x.p) : x.p.role), disabled: !!x.why.length, why: x.why.join('; '),
  fn: () => { planMeeting53(x.p.id, 'dog499'); dogMenuSoon499(id); } }));
 opts.push({ label: fill499(T499.back, o), fn: () => dogMenu499(id) });
 show(fill499(T499.walkPick, o), L.length ? T499.walkPickText : T499.walkNone, opts);
}
function regsMenu499(id) {
 const p = dog499(id), R = regs499(), o = { K: p?.name || '', dog: p };
 const opts = R.map(x => ({ label: x.name, hint: (x.dog499?.dog ? x.dog499.dog + ', ' + x.dog499.breed : '') + (typeof socialStage17 === 'function' ? ' · ' + socialStage17(x) : ''), fn: () => personDetail(x.id) }));
 if (p) opts.push({ label: fill499(T499.back, o), fn: () => dogMenu499(id) });
 show(T499.regsHead, R.length ? T499.regsText : T499.rows.none, opts);
}
function dogMenu499(id) {
 const p = dog499(id); if (!p || !s || s.dead) return;
 const o = { K: p.name, dog: p, H: cfg499.park.hours }, R = regs499(), z = st499r(), ob = obey499(p);
 const parkW = parkWhy499(p), trainW = trainWhy499(p);
 const opts = [
  { label: T499.park, hint: parkW || fill499(T499.parkHint, o), disabled: !!parkW, why: parkW, fn: () => { startPark499(id); dogMenuSoon499(id); } },
  { label: T499.walkWith, hint: fill499(T499.walkWithHint, o), disabled: !dogHome499(p), why: dogHome499(p) ? '' : fill499(T499.why.notHome, o), fn: () => walkMenu499(id) }
 ];
 if (mine499(p)) opts.push({ label: fill499(T499.train, { M: money499(trainFee499()) }), hint: trainW || fill499(T499.trainHint, { H: cfg499.train.hours, X: T499.trainMonths, O: Math.min(cfg499.train.max, ob + cfg499.train.obey) }), disabled: !!trainW, why: trainW, noTry351: true, fn: () => { startTrain499(id); dogMenuSoon499(id); } });
 if (eventOn499('show', p)) opts.push(eventOpt499('show', p));
 if (eventOn499('agility', p)) opts.push(eventOpt499('agility', p));
 if (R.length) opts.push({ label: fill499(T499.regsBtn, { X: R.length }), fn: () => regsMenu499(id) });
 opts.push({ label: fill499(T499.back, o), fn: () => petDetails(id) });
 const rows = [{ label: T499.rows.obey, value: ob + ' · ' + obeyWord499(ob) },
  { label: T499.rows.regs, value: R.length ? R.slice(0, 4).map(x => x.name).join(', ') + (R.length > 4 ? '…' : '') : T499.rows.none },
  { label: T499.rows.last, value: z?.last != null && typeof month273 === 'function' && typeof monthOf273 === 'function' ? month273(z.last, monthOf273) : z?.last != null ? '—' : T499.rows.never }];
 if (typeof nextCard273 !== 'undefined') {
  const live = opts.filter(x => !x.disabled);
  nextCard273 = { kind: 'dog499', area: T499.area, build: () => ({ rows, need: [], more: [], main: live.slice(0, 2).map(x => x.label), foot: [fill499(T499.back, o)], text: false, sub: fill499(T499.sub, o), moreHint: '' }) };
  try { return show(fill499(T499.head, o), '', opts); } finally { nextCard273 = null; }
 }
 return show(fill499(T499.head, o), fill499(T499.sub, o), opts);
}
window.dogMenu499 = dogMenu499;

// Кнопка в карточке собаки — в конце (индексы прежних вариантов не сдвигаются).
if (B499.petOpts2738) petOpts2738 = function (p, opts, ...r) {
 const out = B499.petOpts2738.call(this, p, opts, ...r);
 try {
  if (on499() && Array.isArray(out) && p && p.kind === 'dog' && p.alive && !s.dead && fin499(s.age) >= cfg499.age && !out.some(x => x && x.label === T499.btn))
   out.push({ label: T499.btn, hint: T499.btnHint, fn: () => dogMenu499(p.id) });
 } catch (e) { console.error(e); }
 return out;
};
if (B499.petCard2738) petCard2738 = function (p, ...r) {
 const card = B499.petCard2738.call(this, p, ...r);
 try {
  if (on499() && card && typeof card.build === 'function' && p?.kind === 'dog') {
   const b = card.build;
   card.build = function (...a) { const c = b.apply(this, a); try { if (c && Array.isArray(c.main) && dogHome499(p)) c.main = [...c.main, new RegExp('^' + T499.btn + '$')]; } catch (e) {} return c; };
  }
 } catch (e) { console.error(e); }
 return card;
};

// ======================= Встречи с собакой =======================
try {
 if (typeof meetingKinds53 === 'object' && meetingKinds53) {
  if (!Object.prototype.hasOwnProperty.call(meetingKinds53, 'dog499')) Object.defineProperty(meetingKinds53, 'dog499', { value: { name: 'Погулять с собакой вместе', fee: 0, hours: cfg499.walk.hours, minAge: cfg499.age }, enumerable: false, configurable: true });
  if (!Object.prototype.hasOwnProperty.call(meetingKinds53, 'dogDate499')) Object.defineProperty(meetingKinds53, 'dogDate499', { value: { name: 'Свидание: прогулка с собакой', fee: 0, hours: cfg499.walk.hours, romantic: true }, enumerable: false, configurable: true });
 }
 if (typeof meetScene277m === 'object' && meetScene277m) { meetScene277m.dog499 = 'dogwalk'; meetScene277m.dogDate499 = 'dogwalk'; }
} catch (e) { console.error(e); }
const dogKinds499 = new Set(['dog499', 'dogDate499']);
if (B499.meetingWhy53) meetingWhy53 = function (p, kind, ...r) {
 const why = B499.meetingWhy53.call(this, p, kind, ...r);
 try {
  if (dogKinds499.has(kind)) {
   const L = Array.isArray(why) ? [...why] : [];
   if (!on499()) L.push(T499.actionNone);
   else if (!dogsHome499().length) L.push(T499.actionNone);
   else if (away499()) L.push(T499.why.away);
   return L;
  }
 } catch (e) { console.error(e); }
 return why;
};
if (B499.meetingList255) meetingList255 = function (id, romantic, ...r) {
 if (!on499() || !dogsHome499().length) return B499.meetingList255.call(this, id, romantic, ...r);
 const p = typeof living === 'function' ? living(id) : null, kind = romantic ? 'dogDate499' : 'dog499';
 if (!p || (romantic && !(fin499(s.age) >= 18 && fin499(p.age) >= 18))) return B499.meetingList255.call(this, id, romantic, ...r);
 const old = show; let done = false;
 show = function (title, text, opts, ...rest) {
  if (!done && Array.isArray(opts)) {
   done = true;
   try {
    const cfg = meetingKinds53[kind], why = meetingWhy53(p, kind), add = { label: cfg.name, hint: why.join('; ') || cfg.hours + ' ч/нед. · без расходов', disabled: !!why.length, why: why.join('; '), fn: () => planMeeting53(id, kind) };
    const i = opts.findIndex(x => x && /^Назад/.test(String(x.label || '')));
    opts = i >= 0 ? [...opts.slice(0, i), add, ...opts.slice(i)] : [...opts, add];
   } catch (e) { console.error(e); }
  }
  return old.call(this, title, text, opts, ...rest);
 };
 try { return B499.meetingList255.call(this, id, romantic, ...r); } finally { show = old; }
};
if (B499.planMeeting53) planMeeting53 = function (id, kind, ...r) {
 const n0 = (s?.clock?.tasks || []).length;
 const out = B499.planMeeting53.call(this, id, kind, ...r);
 try {
  if (dogKinds499.has(kind) && (s.clock.tasks || []).length > n0) {
   const t = s.clock.tasks[s.clock.tasks.length - 1], d = dogsHome499()[0];
   if (t && t.kind === 'meeting53' && d) t.dog499 = d.id;
  }
 } catch (e) { console.error(e); }
 return out;
};
if (B499.settle277m) settle277m = function (t, ...a) {
 const keep = Z499.dog;
 Z499.dog = t && t.dog499 ? dog499(t.dog499) : null;
 try { return B499.settle277m.call(this, t, ...a); } finally { Z499.dog = keep; }
};
if (B499.sceneLine277m) sceneLine277m = function (scene, p, c, ...r) {
 if (scene !== 'dogwalk') return B499.sceneLine277m.call(this, scene, p, c, ...r);
 const d = Z499.dog, o = { p, dog: d, N: p?.name || '', K: d?.name || 'собака' };
 return fill499(pick499(T499.walkScene, 'ws|' + (c?.key || '')), o);
};
if (B499.tierLine277m) tierLine277m = function (scene, ...r) { return B499.tierLine277m.call(this, scene === 'dogwalk' ? 'walk' : scene, ...r); };

// ======================= Прочее =======================
if (B499.circleCats27527) circleCats27527 = function (p, ...r) {
 const out = B499.circleCats27527.call(this, p, ...r);
 try {
  if (on499() && p && (p.circles19 || []).some(c => c && typeof c.key === 'string' && c.key.startsWith('dogpark499:')))
   return [...new Set([...(out || []).filter(x => x !== 'Другое'), T499.chip])];
 } catch (e) { console.error(e); }
 return out;
};
if (B499.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B499.actionCatalog24.apply(this, a);
 try {
  if (on499() && s && !s.dead && Array.isArray(list)) {
   const d = dogsHome499()[0];
   list.push({ id: 'dog499', group: 'Семья', label: T499.action, keywords: T499.actionKw, reason: d ? '' : T499.actionNone, fn: () => { const x = dogsHome499()[0]; if (x) dogMenu499(x.id); } });
  }
 } catch (e) { console.error(e); }
 return list;
};
try {
 if (typeof prepaid27573 === 'object' && prepaid27573) {
  if (!prepaid27573.dogTrain499) prepaid27573.dogTrain499 = { back: true, pay: ['Дрессировка собаки'] };
  if (!prepaid27573.dogShow499) prepaid27573.dogShow499 = { back: false, pay: ['Выставка собак', 'Соревнования по аджилити'], why: 'стартовый взнос не возвращают' };
 }
} catch (e) {}
if (B499.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B499.transformLife274.call(this, F, O, ...r);
 try { if (F && F.dogs499) delete F.dogs499; } catch (e) {}
 return out;
};

// ======================= Клички подобрышей =======================
function nm499(id) { return st499r()?.nm?.[id] || null; }
function stray499(p) { return !!p && p.alive && p.source38 === 'street' && !p.named499; }
function nameReg499(p) {
 if (!on499() || !stray499(p) || s.dead) return;
 const z = st499(); z.nm ??= {};
 if (z.nm[p.id]) return;
 z.nm[p.id] = { t: t499(), until: t499() + T499.name.months, st: 'open', was: p.name };
}
function nameOpen499(id) {
 const r = nm499(id); if (!r || r.st !== 'open' || t499() > fin499(r.until)) return null;
 const p = (s.pets || []).find(x => x && x.id === id);
 return p && stray499(p) ? p : null;
}
function kindWord499(p, male) { const N = T499.name; return (male ? N.kindsM : N.kinds)[p.kind] || petKinds[p.kind]?.label?.toLowerCase() || ''; }
function nameItems499() {
 const z = st499r(), out = []; if (!z?.nm || !on499()) return out;
 for (const [id, r] of Object.entries(z.nm)) {
  const p = nameOpen499(id); if (!p) continue;
  const o = { K: p.name, V: kindWord499(p, p.sex38 !== 'f') };
  out.push({ ref: { kind: 'name499', id }, q: r, title: fill499(T499.name.item, o), note: fill499(T499.name.note, o), expires: r.until });
 }
 return out;
}
function nameOk499(v) { return /^[\p{L}][\p{L}\p{M} '\-’]*$/u.test(v) && v.length <= 35; }
function nameMenu499(id) {
 const p = nameOpen499(id); if (!p) return;
 const N = T499.name, o = { K: p.name, V: kindWord499(p, p.sex38 !== 'f'), dog: p };
 const save499 = () => {
  const P = nameOpen499(id); if (!P) return;
  const v = String(document.getElementById('petName499')?.value || '').trim().replace(/\s+/g, ' ');
  if (!v || v === P.name) { nameKeep499(id); return; }
  if (!nameOk499(v)) { try { toast(N.bad); } catch (e) {} setTimeout(() => nameMenu499(id), 0); return; }
  const old = P.name; P.name = v; P.named499 = t499();
  const r = nm499(id); if (r) { r.st = 'named'; r.to = v; }
  rec499(N.recHead, N.rec, { dog: P, K: v, O: old });
 };
 show(fill499(N.head, o), fill499(N.text, o), [{ label: N.save, noTry351: true, fn: save499 }, { label: fill499(N.keep, o), noTry351: true, fn: () => nameKeep499(id) }]);
 try { petInsert38((typeof petArtHTML38 === 'function' ? petArtHTML38(p, true) : '') + '<label class="field">' + esc(N.field) + '<input id="petName499" maxlength="35" value="' + esc(p.name) + '"></label>'); } catch (e) { console.error(e); }
}
function nameKeep499(id) { const r = nm499(id); if (r && r.st === 'open') r.st = 'kept'; }
window.nameMenu499 = nameMenu499;
if (B499.placePet79) placePet79 = function (q, source, ...r) {
 const n0 = (s?.pets || []).length;
 const out = B499.placePet79.call(this, q, source, ...r);
 try { if (out && source === 'street') { const p = s.pets.find(x => x && x.command38 === 'placement79:' + q.id); if (p) nameReg499(p); } } catch (e) { console.error(e); }
 return out;
};
if (B499.makePet291) makePet291 = function (o, ...r) {
 const p = B499.makePet291.call(this, o, ...r);
 try { if (p && p.source38 === 'street') nameReg499(p); } catch (e) { console.error(e); }
 return p;
};
function nameMonth499() {
 const z = st499(), T = t499(); z.nm ??= {};
 if (z.nmT == null) { z.nmT = T; z.nmSeen = (s.pets || []).filter(p => p && p.source38 === 'street').map(p => p.id); return; }
 const seen = new Set(z.nmSeen || []);
 for (const p of s.pets || []) if (p && p.source38 === 'street' && !seen.has(p.id)) { seen.add(p.id); nameReg499(p); }
 z.nmSeen = [...seen].filter(id => (s.pets || []).some(p => p && p.id === id)).slice(-40);
 for (const [id, r] of Object.entries(z.nm)) {
  if (r.st === 'open' && T > fin499(r.until)) r.st = 'kept';
  if (!(s.pets || []).some(p => p && p.id === id && p.alive)) delete z.nm[id];
 }
}
if (B499.autonomousMonth) autonomousMonth = function (...a) {
 const out = B499.autonomousMonth.apply(this, a);
 try { if (on499() && s && !s.dead) nameMonth499(); } catch (e) { console.error(e); }
 return out;
};
if (B499.decisionItems24) decisionItems24 = function (...a) {
 const list = B499.decisionItems24.apply(this, a);
 try {
  const add = nameItems499().filter(i => !(typeof snoozed270 === 'function' && snoozed270(i.ref, i.q)));
  if (!Array.isArray(list) || !add.length) return list;
  const i = list.findIndex(x => x?.ref?.kind === 'thought2771');
  return i >= 0 ? [...list.slice(0, i), ...add, ...list.slice(i)] : [...list, ...add];
 } catch (e) { console.error(e); return list; }
};
if (B499.decisionRecord24) decisionRecord24 = function (ref, ...a) { return ref?.kind === 'name499' ? (nameOpen499(ref.id) ? nm499(ref.id) : null) : B499.decisionRecord24.call(this, ref, ...a); };
if (B499.decisionActive24) decisionActive24 = function (ref, ...a) { return ref?.kind === 'name499' ? !!nameOpen499(ref.id) : B499.decisionActive24.call(this, ref, ...a); };
if (B499.openDecision24) openDecision24 = function (kind, id, ...a) { return kind === 'name499' ? nameMenu499(id) : B499.openDecision24.call(this, kind, id, ...a); };
if (B499.topic270) topic270 = function (ref, q, ...a) { return ref?.kind === 'name499' ? 'name499:' + ref.id : B499.topic270.call(this, ref, q, ...a); };
