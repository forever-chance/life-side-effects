'use strict';
// 410 «Родня на заработках» (числа и тексты — ofw410-data.js, окна очереди — ofw410-win.js). Филиппины и, где честно,
// другие страны массовой трудовой миграции по контракту (Индонезия, Индия, Египет — таблица ofw410Country; Марокко и
// Мексика — 0: оттуда уезжают надолго, а не по контракту).
// 1. Люди мира. Взрослая родня героя (родители, братья и сёстры, партнёр, взрослые дети, тёти и дяди — кровная родня
//    kinTree27590 с близостью от 30) с годовым шансом по стране, возрасту, работе и деньгам (income308) уезжает по
//    контракту: страна и работа — по таблице, срок 2 года (моряк — 9 месяцев), отпуск дома 2–3 месяца, новый контракт с
//    шансом renew, и так до возвращения насовсем. Всё по h2752 (Math.random игры не тратится). Контракт —
//    s.ofw410.c[id человека] {o — страна, d — куда, j — работа, n, st wait/ask/on/leave/done/no, go, t0, t1, ren, vac,
//    v1, inc — заработок в месяц, pay — переводы домой, dbt/dp/dm/dS — долг агентству, to — кому, hold/holdT — отложено}.
//    p.country человека не меняется: «где он» — для where278 (busy278: «Нина работает в Дубае — домработница,
//    вернётся в мае 2035»), для встреч, общения на расстоянии 275.43, помощи в быту и ухода за детьми (homeHelpers59,
//    elderHelpers58, relativeHelpers54 — через careInterruption145) и для опеки: careInterruption145 у человека на
//    заработках — 'work410', и прежние механики (reviewHealthCare144 → transferCare137 → placeChild140,
//    temporaryCare144, возвращение 'healthReturn') передают ребёнка второму родителю или бабушке и возвращают;
//    родитель, у которого живёт герой-ребёнок, не уезжает, если взять ребёнка некому (иначе была бы приёмная семья).
// 2. Деньги. Пока человек на заработках, его кошелёк 308 получает заработок там (обёртка wallet308: I — inc, нужды —
//    своё за границей и долг агентству, «ещё» — ближайший перевод), в конце хода он откладывает перевод на следующий
//    месяц (min(план, кошелёк) — как возврат долга 344). Кому: партнёр героя — герою; родитель — тому, у кого живёт
//    герой-ребёнок (второй родитель, бабушка — опекун), взрослому герою — второму родителю; брат или сестра без своих
//    детей — родителю дома; остальным — по договорённости (окно «Помощь · Имя»). Герою — строка «Перевод из-за границы
//    · Имя» во внешних lines27514, monthlyBudget at27514(1), зачисление внутри lifestyleBase282.monthlyFinance (как
//    344); взрослому дома — после familyMonthly17, и в прогнозе их денег (parentCredit27563, hostCredit27567).
// 3. Сцены — окна через шлюз 277b (ofw410-win.js, класс «ответ»): герой-ребёнок — видеозвонок, коробка, мама дома в
//    отпуске («Попросить не уезжать · останется N%»), проводы, выпускной без мамы; герой с партнёром на заработках —
//    видеозвонок, отпуск («Уговорить остаться»), «Контракт · Имя» (партнёр хочет уехать: «Отговорить»); взрослый —
//    «Агентство · Имя» (деньги на оформление), «Помощь · Имя», «Работа за границей» (агентство — через 402: try402).
//    Число на кнопке = исход (h2752), варианты с броском — noTry351.
// 4. Мысли 277.1 (источник ofw410, кнопка «Общение · Имя» 275.43), карточка человека — «На заработках».
// Отрисовка и окна не пишут; верхних let/var нет; продолжение 274 снимает s.ofw410.
// Под navigator.webdriver без window.__ofw410On всё выключено (s побайтово как без файлов).

const B410 = {};
for (const k of ['wallet308', 'familyMonthly17', 'parentCredit27563', 'hostCredit27567', 'careInterruption145', 'parentHealthNews143', 'transferCare137', 'reviewHealthCare144',
 'where278', 'far27543', 'placeLine27543', 'trip27543', 'homeHelpers59', 'elderHelpers58', 'autonomousMonth', 'advanceMonth', 'start', 'transformLife274', 'lines27514',
 'monthlyBudget', 'pregnancyChance', 'householdDeal54', 'household27514', 'candidateList2771', 'still2771', 'acts2771', 'personSections42', 'mustFree277', 'waitsRe342'])
 B410[k] = typeof window[k] === 'function' ? window[k] : null;
const C410 = ofw410Cfg, T410 = ofw410T, Z410 = { inM: 0, care: null, back: null, hh: null };

// ---------- Общее ----------
function lab410() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__ofw410On; } catch (e) { return true; } }
function on410() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && lab410(); }
function t410() { return s?.clock?.ticks ?? 0; }
function h410(k) { return typeof h2752 === 'function' ? h2752('410|' + k) : .5; }
function fin410(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function clamp410(x, a, b) { return Math.max(a, Math.min(b, x)); }
function cap410(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
function low410(t) { t = String(t || ''); return t.charAt(0).toLowerCase() + t.slice(1); }
function given410(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
function costM410() { try { return fin410(c().cost) / 12; } catch (e) { return 0; } }
function money410(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function nice410(v) { v = fin410(v); if (v <= 0) return 0; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.max(1, Math.round(v / p) * p); }
function fx410(a, b) { try { const v = fxRate86(a, b || s.country); return Number.isFinite(v) && v > 0 ? v : 1; } catch (e) { return 1; } }
function pick410(list, k) { return list?.length ? list[Math.floor(h410(k) * list.length) % list.length] : undefined; }
function person410(id) { return (s?.people || []).find(p => p && p.id === id) || null; }
function alive410(p) { return !!p && p.alive !== false; }
function yrs410(n) { return typeof years === 'function' ? years(n) : n + ' лет'; }
function mWords410(m) { return T410.months[m] || (m % 12 === 0 ? yrs410(m / 12) : m + ' мес.'); }
function when410(t) { try { if (typeof when278 === 'function') return when278(t); } catch (e) {} return 'через ' + Math.max(0, t - t410()) + ' мес.'; }
// Случайные числа прежних функций (rel) — своим зерном на время вызова.
function calm410(key, fn) {
 const keep = Math.random; let a = Math.floor(h410('calm|' + key) * 4294967296) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
// Разметка: [м|ж] — герой, <м|ж> — человек окна (g.n), {м|ж} — второй (g.m); потом подстановки {X}.
function fill410(t, o = {}, g = {}) {
 return String(t ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, a, b) => s?.gender === 'f' ? b : a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, a, b) => g.n === 'f' ? b : a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => g.m === 'f' ? b : a)
  .replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function rd410() { return s?.ofw410 || null; }
function st410() {
 const z = s.ofw410 ??= { v: 410, init: null, mt: null, c: {}, last: null, seen: {} };
 z.c ??= {}; z.seen ??= {};
 return z;
}
function jailed410(p) { try { return typeof custodyActive145 === 'function' && !!custodyActive145(p); } catch (e) { return false; } }
function row410(cc) { const r = ofw410Country[cc]; return r && r.start > 0 ? r : null; }
function dest410(c) { return ofw410Dest[c?.d] || ofw410Dest.ae; }
function job410(c) { const J = ofw410Jobs[c?.j] || ofw410Jobs.maid; return c?.g === 'f' ? J.f : J.m; }
function len410(c) { return fin410(c?.len, C410.len) || C410.len; }

// ---------- Контракт: где человек на тике t ----------
// 'abroad' — работает там, 'leave' — дома в отпуске между контрактами, 'home' — дома (ещё не уехал или вернулся).
// Чистая проекция по хранимому: месяц ставит то же самое, поэтому прогноз видит то, что сделает месяц.
function seg410(c, t) {
 if (!c) return 'home';
 const L = len410(c);
 if (c.st === 'wait') {
  if (t < c.go) return 'home';
  if (t < c.go + L) return 'abroad';
  if (!c.ren) return 'home';
  return t < c.go + L + c.vac ? 'leave' : t < c.go + 2 * L + c.vac ? 'abroad' : 'home';
 }
 if (c.st === 'on') {
  if (t < c.t0) return 'home';
  if (t < c.t1) return 'abroad';
  if (!c.ren) return 'home';
  return t < c.t1 + c.vac ? 'leave' : t < c.t1 + c.vac + L ? 'abroad' : 'home';
 }
 if (c.st === 'leave') return t < c.v1 ? 'leave' : t < c.v1 + L ? 'abroad' : 'home';
 return 'home';
}
// Конец текущего отрезка «за границей» (когда вернётся) — для текста «вернётся в …».
function until410(c, t) {
 const L = len410(c);
 if (c.st === 'wait') return t < c.go + L ? c.go + L : c.go + 2 * L + c.vac;
 if (c.st === 'on') return t < c.t1 ? c.t1 : c.t1 + c.vac + L;
 if (c.st === 'leave') return t < c.v1 ? c.v1 : c.v1 + L;
 return t;
}
function active410(c) { return !!c && ['wait', 'on', 'leave'].includes(c.st); }
function cOf410(p) { const z = rd410(); return p && z?.c ? z.c[p.id] || null : null; }
function abroad410(p, t = t410()) { const c = cOf410(p); return !!c && active410(c) && seg410(c, t) === 'abroad'; }
// Эпизод (на заработках или в отпуске между контрактами) — для опеки: ребёнок не переезжает туда-обратно на два месяца.
function episode410(p, t = t410()) { const c = cOf410(p); if (!c || !active410(c)) return false; const g = seg410(c, t); return g === 'abroad' || g === 'leave'; }
// Долг агентству: платёж в месяц m (первые dm месяцев с dS).
function inDebt410(c, m) { return fin410(c.dm) > 0 && m >= fin410(c.dS) && m < fin410(c.dS) + c.dm; }
// Перевод, который приходит на тике t (за месяц t−1), в деньгах страны c.o.
function pay410(c, t) {
 if (!c || !active410(c) || seg410(c, t - 1) !== 'abroad') return 0;
 const v = Math.max(0, fin410(c.pay) - (inDebt410(c, t - 1) ? fin410(c.dp) : 0));
 return v * fin410(c.part, 1);
}
// Сколько придёт получателю who на тике t (в деньгах c.o): отложенное — в свой месяц, дальше — по плану.
function remit410(c, who, t) {
 if (!c) return 0;
 const hT = fin410(c.holdT, -1);
 if (t === hT) return c.toH === who ? fin410(c.hold) : 0;
 if (t > hT && c.to === who) return pay410(c, t);
 return 0;
}
function dueHero410() {
 const z = rd410(); if (!z || !on410() || !(s.age >= 18)) return 0;
 const T = t410(); let v = 0;
 for (const c of Object.values(z.c)) v += remit410(c, 'player', T) * fx410(c.o, s.country);
 return v;
}
function incoming410(p, t) {
 const z = rd410(); if (!z || !p) return 0;
 let v = 0;
 for (const c of Object.values(z.c)) v += remit410(c, p.id, t) * fx410(c.o, p.country);
 return v;
}

// ---------- Кто кому ----------
function heroParents410() { return (s.people || []).filter(p => alive410(p) && ['Мать', 'Отец'].includes(p.role)); }
function isParent410(p) { return !!p && ['Мать', 'Отец'].includes(p.role); }
function isSib410(p) { return !!p && ['Брат', 'Сестра'].includes(p.role); }
function isPartner410(p) { try { return !!p && s.age >= 18 && typeof currentPartner === 'function' && currentPartner() === p; } catch (e) { return false; } }
function isKid410(p) { try { return !!p && !p.step363 && typeof ownChild53 === 'function' && ownChild53(p); } catch (e) { return false; } }
function kinOk410(p) {
 if (isParent410(p) || isSib410(p) || isPartner410(p) || isKid410(p)) return true;
 try { return typeof kinTree27590 === 'function' && kinTree27590(p) && fin410(p.bond) >= C410.closeKin; } catch (e) { return false; }
}
function close410(p) { return isParent410(p) || isSib410(p) || isPartner410(p) || isKid410(p) || fin410(p?.bond) >= C410.closeRec; }
function kinWord410(p) { let L = ''; try { L = typeof kinLabel2757 === 'function' ? kinLabel2757(p) : ''; } catch (e) { L = ''; } return low410(L || p?.role || ''); }
function minorKids410(p) { return (s.people || []).some(q => alive410(q) && fin410(q.age) < 18 && (q.bio27?.parents || []).includes(p.id)); }
function babyOf410(p) { return (s.people || []).some(q => alive410(q) && fin410(q.age) < C410.babyAge && (q.bio27?.parents || []).includes(p.id)) || (isParent410(p) && fin410(s.age) < C410.babyAge); }
// У кого живёт герой-ребёнок (опекун, хозяин жилья; иначе первый родитель рядом, как reviewHealthCare144).
function keeper410() {
 if (!s || s.age >= 18) return null;
 const care = s.family17?.care136 || s.family17?.separation132 || s.family17?.childhood131;
 const id = care?.caregiverId || s.housing?.occupant;
 let p = id ? person410(id) : null;
 if (!p && s.housing?.mode === 'parents') p = heroParents410().find(q => q.country === s.country) || null;
 return alive410(p) ? p : null;
}
function homeAdult410(p) { return alive410(p) && fin410(p.age) >= 18 && p.country === s.country && !episode410(p) && !jailed410(p); }
// Кому идёт перевод (null — своей семье, его деньги остаются у него).
function target410(c, p) {
 if (c.toFix === 'player') return s.age >= 18 ? 'player' : null;
 if (isPartner410(p)) return 'player';
 if (isParent410(p)) {
  if (s.age < 18) { const K = keeper410(); return K && K !== p && homeAdult410(K) ? K.id : null; }
  const O = heroParents410().find(q => q !== p && homeAdult410(q));
  return O ? O.id : null;
 }
 if (isSib410(p) && !minorKids410(p)) {
  if (s.age < 18) { const K = keeper410(); return K && K !== p && homeAdult410(K) ? K.id : null; }
  const O = heroParents410().find(q => homeAdult410(q));
  return O ? O.id : null;
 }
 return null;
}

// ---------- 1. Кто уезжает ----------
function ageW410(a) { for (const [to, w] of C410.ageW) if (a <= to) return w; return 0; }
function econ410(p) {
 let r = 1;
 try { const x = income308(p); r = x.N > 0 ? fin410(x.I) / x.N : 1; } catch (e) { r = 1; }
 for (const [to, w] of C410.econW) if (r <= to) return w;
 return .35;
}
function year410(p, again) {
 const R = row410(p.country); if (!R) return 0;
 let v = R.start * ageW410(fin410(p.age)) * econ410(p) * (p.gender === 'f' ? R.f : R.m);
 if (minorKids410(p)) v *= C410.kidsW;
 if (again) v *= C410.again;
 return clamp410(v, 0, .5);
}
function leave54_410(p) { try { return typeof family54 === 'function' && typeof leaveValid54 === 'function' && family54().leaves.some(l => l.person === p.id && leaveValid54(l)); } catch (e) { return false; } }
// Герой-ребёнок живёт с этим родителем: уехать можно, только если взять ребёнка есть кому (второй родитель, бабушка,
// дедушка, взрослые брат или сестра — те, кого найдёт transferCare137), иначе ребёнок попал бы в приёмную семью.
// 410 после проверки: не только родитель — любой, у кого сейчас живёт герой-ребёнок (сестра, брат, тётя, бабушка):
// transferCare137 ищет того же (второго родителя, бабушку, дедушку, взрослых брата или сестру), иначе — приёмную семью.
function carerOk410(p) {
 if (s.age >= 18) return true;
 const K = keeper410();
 if (K !== p && !(K == null && isParent410(p))) return true;
 const other = heroParents410().find(q => q !== p && typeof availableCareAdult144 === 'function' && availableCareAdult144(q));
 if (other) return true;
 return (s.people || []).some(q => q !== p && fin410(q.bond) >= 40 && ['Бабушка', 'Дедушка', 'Брат', 'Сестра'].includes(q.role) && typeof availableCareAdult144 === 'function' && availableCareAdult144(q));
}
function goOk410(p, T) {
 if (!alive410(p) || p.id === 'player' || p.died274 || p.id === s.continuedFrom274?.id || !row410(p.country)) return false;
 const a = fin410(p.age), c = cOf410(p);
 if (c && (active410(c) || c.st === 'ask')) return false;
 if (c && ['done', 'no'].includes(c.st) && T - fin410(c.end) < (c.st === 'no' ? C410.talk.cool : C410.cool)) return false;
 if (c && fin410(c.nAll) >= C410.max) return false;
 if (a < C410.age[0] || a > C410.age[1]) return false;
 if (!kinOk410(p) || jailed410(p) || p.npcMove || p.illness || (p.bio27?.health ?? 90) < C410.minHealth) return false;
 if (p.parentHealth143?.status === 'active' || leave54_410(p) || babyOf410(p)) return false;
 if (isPartner410(p) && s.familyLife?.birth) return false;
 return carerOk410(p);
}
// Куда и кем: страна по весам, работа по полу и стране (медсестра — только медсестре).
function nurse410(p) { return /медсест|медбрат|сестринск/i.test(String(p.occupation || p.bio27?.job?.title || p.agency55?.job?.title || '')); }
function plan410(p, key) {
 const R = row410(p.country), g = p.gender === 'f' ? 'f' : 'm';
 const order = R.dest.map(([d, w]) => ({ d, r: -Math.log(Math.max(1e-12, h410('d|' + key + '|' + d))) / Math.max(1e-9, w) })).sort((a, b) => a.r - b.r).map(x => x.d);
 for (const d of order) {
  const jobs = Object.entries(ofw410Jobs).filter(([, J]) => J.r[d] && fin410(J.w[g]) > 0 && (!J.nurse || nurse410(p)));
  if (!jobs.length) continue;
  const sum = jobs.reduce((n, [, J]) => n + J.w[g], 0);
  let r = h410('j|' + key) * sum, j = jobs[0][0];
  for (const [k, J] of jobs) { r -= J.w[g]; if (r < 0) { j = k; break; } }
  return { d, j };
 }
 return null;
}
function wageM410(cc) { return fin410(countries[cc]?.wage) / 12; }
function wageE410(cc) { try { return fin410(countries[cc].wage) * fin410(fxRate86(cc, 'nl'), 1); } catch (e) { return 1; } }
// Заработок в месяц (в деньгах страны): доля к средней зарплате Филиппин × пересчёт по зарплатам в евро.
function income410(o, d, j) {
 const J = ofw410Jobs[j], ref = countries.ph ? 'ph' : o;
 const k = ref === o ? 1 : wageE410(ref) / Math.max(1e-9, wageE410(o));
 return Math.round(wageM410(o) * fin410(J?.r?.[d], 1) * k);
}
// Заработок новым контрактом: в евро — по индексу зарплат 294 страны работы (Залив — ОАЭ, остальные без страны игры —
// США) от дня первого контракта, в деньги страны — по курсу на день контракта.
function workCc410(d) { const D = ofw410Dest[d]; return D?.cc || (['sa', 'kw', 'qa'].includes(d) ? 'ae' : 'us'); }
function idxW410(cc) { try { const v = typeof idx294 === 'function' ? idx294(cc, 'w') : 1; return Number.isFinite(v) && v > 0 ? v : 1; } catch (e) { return 1; } }
function wageMark410(c) { c.incE = fin410(c.inc) * fx410(c.o, 'nl'); c.i0 = idxW410(workCc410(c.d)); }
function rewage410(c) {
 if (!(fin410(c.incE) > 0) || !(fin410(c.i0) > 0)) { wageMark410(c); return; }
 c.inc = Math.round(c.incE * idxW410(workCc410(c.d)) / c.i0 * fx410('nl', c.o));
 c.pay = Math.round(c.inc * fin410(row410(c.o)?.send, .5));
}
function renew410(c, p, n, start) {
 const R = C410.renew, age = fin410(p.age) + Math.round(len410(c) / 12);
 let pr = R.base - R.perN * (n - 1) - (age >= R.ageFrom ? R.ageK * (age - R.ageFrom + 1) : 0) + (fin410(c.dbt) > 0 && n === 1 ? R.debt : 0);
 if (n >= C410.max || age >= C410.maxAge) pr = 0;
 c.ren = h410('ren|' + c.id + '|' + n + '|' + start) < Math.max(n >= C410.max || age >= C410.maxAge ? 0 : R.min, pr);
 c.vac = C410.vac[0] + Math.floor(h410('vac|' + c.id + '|' + n + '|' + start) * (C410.vac[1] - C410.vac[0] + 1));
}
function fee410(c) { return nice410(wageM410(c.o) * fin410(row410(c.o)?.feeK, 1)); }
function loan410(c, amt) {
 c.dbt = Math.round(Math.max(0, amt) * C410.debt.k);
 c.dm = c.dbt > 0 ? C410.debt.months : 0;
 c.dp = c.dm ? Math.round(c.dbt / c.dm) : 0;
 c.dS = c.go;
}
// Новый контракт: решение принято (кроме партнёра — его спрашивают окном «Контракт · Имя»).
function create410(p, T, st) {
 const z = st410(), key = p.id + '|' + T, pl = plan410(p, key);
 if (!pl) return null;
 const prev = z.c[p.id];
 const J = ofw410Jobs[pl.j];
 const c = { id: p.id, o: p.country, d: pl.d, j: pl.j, g: p.gender === 'f' ? 'f' : 'm', len: J.len || C410.len, n: 1, nAll: fin410(prev?.nAll), st, go: T + 1, t0: null, t1: null, ren: false, vac: 2, v1: null,
  inc: income410(p.country, pl.d, pl.j), dbt: 0, dp: 0, dm: 0, dS: T + 1, to: null, toH: null, hold: 0, holdT: -1, first: T + 1, tot: fin410(prev?.tot), ask: null, fee: null };
 c.pay = Math.round(c.inc * fin410(row410(p.country)?.send, .5));
 wageMark410(c);
 z.c[p.id] = c;
 return c;
}
// Оформление: свои деньги, иначе — просьба к герою (окно «Агентство · Имя») или долг агентству.
function prepare410(c, p, T) {
 c.go = T + 1; c.dS = c.go;
 const fee = fee410(c), have = Math.max(0, fin410(p.privateCash)) * fx410(p.country, c.o);
 c.fee = { amt: fee, by: 'self' };
 if (have >= fee * 1.2) p.privateCash = Math.max(0, fin410(p.privateCash) - fee * fx410(c.o, p.country));
 else if (askOk410(p, fee)) { c.fee.by = 'ask'; c.go = T + 2; c.dS = c.go; loan410(c, fee); pushQ410('ask', p, T, { ask: 1 }); }
 else { c.fee.by = 'loan'; loan410(c, fee); }
 renew410(c, p, 1, c.go);
}
function askOk410(p, fee) {
 if (!(s.age >= 18) || isPartner410(p) || !close410(p)) return false;
 let av = fin410(s.cash);
 try { if (typeof expenseAvailable231 === 'function') av = expenseAvailable231(); } catch (e) {}
 return av >= fee * fx410(p.country, s.country);
}

// ---------- Записи ----------
function rec410(title, text, must = false) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277), tag = must ? 'ofw410m' : 'ofw410';
 if (on) ctx277.push(tag);
 try { log(title, text, 'Семья', false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(tag); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function tok410(c, p, o = {}) {
 const D = dest410(c), R = T410.roles[p?.role] || null;
 return Object.assign({ N: given410(p), L: kinWord410(p), IN: D.in, FROM: D.from, TO: D.to || D.in /* 420 */, JOB: job410(c), M: mWords410(len410(c)), V: T410.vac[c.vac] || c.vac + ' мес.', A: c.n,
  R: R ? R.R : given410(p), r: R ? R.r : given410(p), g: R ? R.g : given410(p), X: money410(fin410(c.pay) * fin410(c.part, 1) * fx410(c.o, s.country)),
  Y: yrs410(Math.max(1, Math.round(fin410(c.tot) / 12))) }, o);
}
function recGo410(c, p, again) {
 if (!close410(p)) return;
 const R = T410.rec, o = tok410(c, p), g = { n: p.gender };
 if (again) { rec410(fill410(R.againT, o, g), fill410(pick410(R.again, 'ag|' + c.id + '|' + c.n), o, g)); return; }
 let text = fill410(pick410(R.go, 'go|' + c.id + '|' + c.go), o, g);
 if (c.to) text += fill410(R.send, o, g);
 if (fin410(c.dbt) > 0) text += fill410(R.loan, o, g);
 rec410(fill410(R.goT, o, g), text, isParent410(p) || isPartner410(p));
}

// ---------- Месяц ----------
function pushQ410(k, p, T, extra = {}) {
 if (!Array.isArray(s.pending)) return;
 if (s.pending.some(q => q?.type === 'ofw410' && q.k === k && q.n === (p?.id || null))) return;
 s.pending.push({ type: 'ofw410', k, n: p?.id || null, t: T, ...extra });
}
function kidHome410() { return s.age >= C410.kidAge[0] && s.age <= C410.kidAge[1]; }
// Переходы контрактов: уехал, приехал в отпуск, снова уехал, вернулся насовсем.
function step410(c, T) {
 const p = person410(c.id);
 if (!alive410(p)) { if (active410(c) || c.st === 'ask') { c.st = 'done'; c.end = T; } return; }
 if (c.st === 'ask' && T > fin410(c.askT) + C410.wait) { prepare410(c, p, T - 1); c.st = 'wait'; }
 if (c.st === 'wait' && T >= c.go) {
  c.st = 'on'; c.t0 = c.go; c.t1 = c.go + len410(c); c.n = 1; c.nAll = fin410(c.nAll) + 1;
  if (c.fee?.by === 'ask' && !c.fee.done) c.fee.done = 'loan';
  c.to = target410(c, p);
  recGo410(c, p, false);
  return;
 }
 if (c.st === 'on' && T >= c.t1) {
  c.tot = fin410(c.tot) + len410(c);
  if (c.ren && fin410(p.age) < C410.maxAge && !jailed410(p)) {
   c.st = 'leave'; c.v1 = c.t1 + c.vac;
   const kidP = isParent410(p) && kidHome410(), partner = isPartner410(p);
   if (kidP) pushQ410('home', p, T, { cn: c.nAll });
   else if (partner) pushQ410('phome', p, T, { cn: c.nAll });
   else if (close410(p)) { const o = tok410(c, p), g = { n: p.gender }; rec410(fill410(T410.rec.homeT, o, g), fill410(pick410(T410.rec.home, 'hm|' + c.id + '|' + c.nAll), o, g)); }
  } else end410(c, p, T, true);
  return;
 }
 if (c.st === 'leave') {
  if (T === c.v1 - 1 && isParent410(p) && kidHome410()) pushQ410('bye', p, T, { cn: c.nAll });
  if (T >= c.v1) {
   c.st = 'on'; c.n = fin410(c.n) + 1; c.nAll = fin410(c.nAll) + 1; c.t0 = c.v1; c.t1 = c.v1 + len410(c);
   rewage410(c);
   renew410(c, p, c.n, c.t0);
   recGo410(c, p, true);
  }
 }
}
function end410(c, p, T, rec) {
 c.st = 'done'; c.end = T;
 if (rec && close410(p)) { const o = tok410(c, p), g = { n: p.gender }; rec410(fill410(T410.rec.backT, o, g), fill410(pick410(T410.rec.back, 'bk|' + c.id + '|' + T), o, g), isParent410(p) || isPartner410(p)); }
}
// Кто из родни может уехать в этом месяце (по h2752 на человека и месяц).
function departures410(T) {
 const z = st410();
 for (const p of s.people || []) {
  if (!goOk410(p, T)) continue;
  const prev = z.c[p.id], yr = year410(p, !!prev);
  const m = 1 - Math.pow(1 - yr, 1 / 12);
  if (!(h410('go|' + p.id + '|' + T) < m)) continue;
  if (isPartner410(p)) {
   const c = create410(p, T, 'ask'); if (!c) continue;
   c.askT = T; renew410(c, p, 1, T + 1);
   pushQ410('pgo', p, T);
   continue;
  }
  const c = create410(p, T, 'wait'); if (!c) continue;
  prepare410(c, p, T);
 }
}
// Новая жизнь: часть родни уже на заработках (как в жизни), без записей.
function seed410(T) {
 const z = st410();
 for (const p of s.people || []) {
  if (!alive410(p) || !row410(p.country) || !kinOk410(p) || fin410(p.age) < C410.age[0] || fin410(p.age) > C410.maxAge - 2) continue;
  if (isParent410(p) && s.age < 18) continue;
  if (isPartner410(p) || jailed410(p) || babyOf410(p) || !carerOk410(p)) continue;
  const yr = year410(p, false), prev = clamp410(yr * 5 / (1 + yr * 5), 0, .45);
  if (!(h410('seed|' + p.id) < prev)) continue;
  const c = create410(p, T, 'on'); if (!c) continue;
  const L = len410(c), n = 1 + Math.floor(h410('sn|' + p.id) * 3);
  c.n = n; c.nAll = n; c.t0 = T - Math.floor(h410('st|' + p.id) * L); c.t1 = c.t0 + L; c.first = c.t0 - (n - 1) * (L + 2); c.tot = (n - 1) * L;
  c.fee = { amt: 0, by: 'self' }; c.seed = 1;
  renew410(c, p, n, c.t0);
  c.to = target410(c, p);
 }
}
function famWaits410() {
 const re = /(289|291|298|300|303|307|311|324|334|338|339|342|359|361|363|379|390)$|^(kid|move)2781$|^dx281$/;
 return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || '')));
}
function mine410() { return !!s && ((s.pending || []).some(q => q?.type === 'ofw410') || (s.director277?.g?.held || []).some(h => h?.q?.type === 'ofw410')); }
function freq410() { try { return typeof freq277 === 'function' ? freq277('ofw410') : 1; } catch (e) { return 1; } }
function gapOf410(z) { const g = C410.gap; return g[0] + Math.floor(h410('gap|' + fin410(z.nS)) * (g[1] - g[0] + 1)); }
function poorHome410() { try { return typeof pov298 === 'function' && fin410(pov298()?.step) >= 2; } catch (e) { return false; } }
function poorHero410() { return fin410(s.cash) < 3 * costM410(); }
function kidsHome410() { return (s.people || []).filter(q => alive410(q) && isKid410(q) && fin410(q.age) < 18 && q.country === s.country); }
function offerBase410() {
 const R = row410(s.country), O = C410.offer;
 if (!R || s.age < O.age[0] || s.age > O.age[1] || abroadHero410()) return false;
 try { if (typeof on402 !== 'function' || !on402() || typeof prof402 !== 'function' || !prof402() || (typeof busy402 === 'function' && busy402())) return false; } catch (e) { return false; }
 return !s.job || fin410(s.cash) < O.months * costM410();
}
function offerOk410(T) {
 const z = rd410();
 if (z?.offerT != null && T - z.offerT < C410.offer.gap) return false;
 return offerBase410();
}
function abroadHero410() { return !!s && !!s.birthCountry && s.country !== s.birthCountry; }
function helpOk410(c, p) {
 const H = C410.help;
 return s.age >= H.age[0] && s.age <= H.age[1] && !c.to && !c.helpAsked && active410(c) && seg410(c, t410()) === 'abroad' && !isPartner410(p) && fin410(p.bond) >= H.bond && kinOk410(p)
  && (!s.job || fin410(s.cash) < H.months * costM410());
}
// Обычные сцены: одна за раз, не чаще gap, шанс в месяц × темп.
function scenes410(T) {
 const z = st410();
 if ((s.pending || []).length || mine410() || famWaits410()) return;
 const list = [];
 const kid = kidHome410();
 for (const P of heroParents410()) {
  const c = cOf410(P); if (!c || !abroad410(P, T)) continue;
  if (kid) {
   list.push(['call', P]);
   if (!z.seen['box|' + P.id + '|' + c.nAll]) list.push(['box', P]);
   const G = C410.gradAge.find(a => a === s.age);
   if (G && C410.gradMonths.includes(s.clock?.month) && !z.seen['grad|' + G]) list.unshift(['grad', P, G]);
  }
 }
 if (s.age >= 18) {
  const P = typeof currentPartner === 'function' ? currentPartner() : null;
  if (P && abroad410(P, T)) list.push(['pcall', P]);
  for (const c of Object.values(z.c)) { const p = person410(c.id); if (p && helpOk410(c, p)) { list.push(['help', p]); break; } }
  if (offerOk410(T)) list.push(['offer', null]);
 }
 if (!list.length) return;
 // Выпускной — в свой месяц, без паузы и броска.
 if (list[0][0] === 'grad') { z.seen['grad|' + list[0][2]] = T; pushQ410('grad', list[0][1], T, { ga: list[0][2] }); return; }
 if (z.last != null && T - z.last < gapOf410(z)) return;
 const p = (kid ? C410.p.kid : C410.p.adult) * freq410();
 if (!(h410('m|' + T) < Math.min(.9, p))) return;
 const [k, P] = list[Math.floor(h410('pick|' + T) * list.length) % list.length];
 if (k === 'offer') z.offerT = T;
 if (k === 'help') { const c = cOf410(P); if (c) c.helpAsked = T; }
 pushQ410(k, P, T);
}
function month410() {
 if (!on410()) return;
 const z = st410(), T = t410();
 if (z.mt === T) return;
 z.mt = T;
 if (z.init == null) { z.init = T; if (z.fresh) { try { seed410(T); } catch (e) { console.error(e); } delete z.fresh; } return; }
 for (const c of Object.values(z.c)) { try { step410(c, T); } catch (e) { console.error(e); } }
 try { departures410(T); } catch (e) { console.error(e); }
 for (const c of Object.values(z.c)) { if (active410(c) && c.toFix !== 'player') { const p = person410(c.id); if (p) c.to = target410(c, p); } }
 try { scenes410(T); } catch (e) { console.error(e); }
}
if (B410.autonomousMonth) autonomousMonth = function (...a) {
 const out = B410.autonomousMonth.apply(this, a);
 try { month410(); } catch (e) { window.__err410 = String(e && e.stack || e); console.error(e); }
 return out;
};

// ---------- 2. Деньги ----------
// Кошелёк человека на заработках: заработок там, своё за границей и долг агентству, «ещё» — ближайший перевод.
if (B410.wallet308) wallet308 = function (p, cash, I, need, more = 0, ...a) {
 if (!on410() || !p) return B410.wallet308.call(this, p, cash, I, need, more, ...a);
 const c = cOf410(p);
 if (!c || !active410(c)) return hh410(p, B410.wallet308.call(this, p, cash, I, need, more, ...a));
 const T = t410(), g = seg410(c, T), fx = fx410(c.o, p.country);
 if (g === 'abroad') {
  const inc = fin410(c.inc) * fx, own = inc * C410.need + (inDebt410(c, T) ? fin410(c.dp) * fx : 0);
  const next = c.to ? pay410(c, T + 1) * fx : 0;
  return hh410(p, B410.wallet308.call(this, p, cash, inc, own, fin410(more) + next, ...a));
 }
 if (g === 'leave') return hh410(p, B410.wallet308.call(this, p, cash, 0, need, more, ...a));
 return hh410(p, B410.wallet308.call(this, p, cash, I, need, more, ...a));
};
// Доля родителя за ваше жильё у него (household27514, fixes27530): его доход месяца — отдельным wallet308; перевод
// этого месяца месяц зачисляет сразу после familyMonthly17 (credit410('home')) — до того, как родитель платит долю.
// Поэтому на время household27514 wallet308 этого родителя — с переводом (тем же порядком, что месяц).
function hh410(p, v) { const h = Z410.hh; return h && h.p === p && h.add > 0 ? v + h.add : v; }
// Конец хода: человек откладывает перевод на следующий месяц (как возврат долга 344).
function holds410() {
 const z = rd410(); if (!z || !on410()) return;
 const T = t410();
 for (const c of Object.values(z.c)) {
  if (!active410(c) || !c.to || fin410(c.holdT, -1) > T) continue;
  const p = person410(c.id); if (!alive410(p)) continue;
  const v = pay410(c, T + 1);
  const h = Math.min(v, Math.max(0, fin410(p.privateCash)) * fx410(p.country, c.o));
  c.hold = h; c.holdT = T + 1; c.toH = c.to; c.want = v;
  if (h > 0) p.privateCash = Math.max(0, fin410(p.privateCash) - h * fx410(c.o, p.country));
 }
}
if (B410.advanceMonth) advanceMonth = function (...a) {
 if (!on410()) return B410.advanceMonth.apply(this, a);
 let out; Z410.inM++;
 try { out = B410.advanceMonth.apply(this, a); } finally { Z410.inM--; }
 try { if (on410()) holds410(); } catch (e) { console.error(e); }
 return out;
};
// Зачисление: герою (внутри lifestyleBase282.monthlyFinance, до образа жизни 282) и тем, кто дома (после familyMonthly17).
function credit410(who) {
 const z = rd410(); if (!z) return;
 const T = t410();
 for (const c of Object.values(z.c)) {
  if (fin410(c.holdT, -1) !== T || !(c.hold > 0) || c.toH == null) continue;
  if (who === 'player' ? c.toH !== 'player' : c.toH === 'player') continue;
  const v = c.hold; c.hold = 0; c.got = fin410(c.got) + v;
  if (c.toH === 'player') {
   if (!(s.age >= 18)) { const p = person410(c.id); if (p) p.privateCash = fin410(p.privateCash) + v * fx410(c.o, p.country); continue; }
   const x = v * fx410(c.o, s.country);
   s.cash += x; s.clock.income = fin410(s.clock.income) + x;
   if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance += x;
  } else {
   const P = person410(c.toH), back = alive410(P) ? P : person410(c.id);
   if (back) back.privateCash = fin410(back.privateCash) + v * fx410(c.o, back.country);
  }
 }
}
const lsb410 = typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function';
if (lsb410) {
 const bm = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { const out = bm.apply(this, a); try { if (on410() && Z410.inM && rd410()) credit410('player'); } catch (e) { console.error(e); } return out; };
}
if (B410.familyMonthly17) familyMonthly17 = function (...a) {
 const out = B410.familyMonthly17.apply(this, a);
 try { if (on410() && Z410.inM && rd410()) credit410('home'); } catch (e) { console.error(e); }
 return out;
};
// Прогноз денег родителя и опекуна (fcPar27563, fcPocket67, fcHost67): та же сумма на тот же тик.
if (B410.parentCredit27563) parentCredit27563 = function (p, cash, ...a) {
 const v = B410.parentCredit27563.call(this, p, cash, ...a);
 try { if (on410() && rd410() && p && Z410.hh?.p !== p && (s.family17?.lastMonth ?? -1) !== t410()) return v + incoming410(p, t410()); } catch (e) { console.error(e); }
 return v;
};
if (B410.hostCredit27567) hostCredit27567 = function (p, cash, t, ...a) {
 const v = B410.hostCredit27567.call(this, p, cash, t, ...a);
 try { if (on410() && rd410() && p && p.bio27?.walletTick !== t) return v + incoming410(p, t); } catch (e) { console.error(e); }
 return v;
};
if (B410.household27514) household27514 = function (...a) {
 if (!on410() || !rd410() || Z410.hh) return B410.household27514.apply(this, a);
 let p = null, add = 0;
 try {
  const t = t410(), deal = (s.family17?.lastMonth ?? -1) !== t && typeof parentLiving17 === 'function' ? parentLiving17() : null;
  p = deal ? person410(deal.parentId) : null;
  add = p ? incoming410(p, t) : 0;
 } catch (e) { p = null; }
 if (!p || !(add > 0)) return B410.household27514.apply(this, a);
 Z410.hh = { p, add };
 try { return B410.household27514.apply(this, a); } finally { Z410.hh = null; }
};
// Партнёр за границей не платит долю общих расходов (householdDeal54 — нет договорённости на это время): его вклад —
// перевод; кошелёк ведёт adultWallet55 (wallet308 с заработком там). Дома в отпуске — как раньше. Одна проверка для
// месяца, строк «Финансов», прогноза (partnerStep27514 на сдвинутом тике) и monthlyBudget.
if (B410.householdDeal54) householdDeal54 = function (...a) {
 const d = B410.householdDeal54.apply(this, a);
 try { if (d && on410() && rd410()) { const P = typeof currentPartner === 'function' ? currentPartner() : null; if (P && abroad410(P)) return null; } } catch (e) { console.error(e); }
 return d;
};
// Строка «Перевод из-за границы · Имя» — во внешней lines27514 (как возврат долга 344: образ жизни 282 её не тратит).
function lines410(L) {
 try {
  if (!L || L.minor || !on410() || !(s.age >= 18) || !Array.isArray(L.inc)) return L;
  const z = rd410(); if (!z) return L;
  const T = t410();
  for (const c of Object.values(z.c)) {
   const v = remit410(c, 'player', T) * fx410(c.o, s.country); if (!(v >= .5)) continue;
   const p = person410(c.id);
   L.inc.push({ id: 'ofw410', cid: c.id, label: fill410(T410.line, { N: given410(p) }), v, note: fill410(T410.lineNote, { N: given410(p), IN: dest410(c).in }) });
  }
 } catch (e) { console.error(e); }
 return L;
}
if (B410.lines27514) lines27514 = function (...a) { return lines410(B410.lines27514.apply(this, a)); };
if (B410.monthlyBudget) monthlyBudget = function (...a) {
 const b = B410.monthlyBudget.apply(this, a);
 try {
  if (b && on410() && rd410() && s.age >= 18 && !(typeof quiet282 !== 'undefined' && quiet282 > 0) && !Z410.inM && typeof at27514 === 'function') {
   const v = at27514(1, dueHero410);
   if (v > 0) { b.income += v; if (Number.isFinite(b.free)) b.free += v; b.ofw410 = v; }
  }
 } catch (e) { console.error(e); }
 return b;
};

// ---------- 1б. Где человек, опека, помощь ----------
if (B410.where278) where278 = function (p, tick, ...a) {
 if (!on410() || !p || p === s || p.id === 'player') return B410.where278.call(this, p, tick, ...a);
 try {
  const c = cOf410(p), t = tick == null ? t410() : tick;
  if (c && active410(c) && p.alive !== false && seg410(c, t) === 'abroad') {
   const D = dest410(c), u = until410(c, t);
   return { at: 'trip', kind: 'ofw410', until: u, cc: D.cc || null, city: D.city, why: 'ofw410', text: fill410(T410.where, { N: p.name, IN: D.in, JOB: job410(c), W: when410(u) }, { n: p.gender }) };
  }
 } catch (e) { console.error(e); }
 return B410.where278.call(this, p, tick, ...a);
};
if (B410.careInterruption145) careInterruption145 = function (p, ...a) {
 const r = B410.careInterruption145.call(this, p, ...a);
 if (r || !p || !on410()) return r;
 try { return episode410(p) ? 'work410' : r; } catch (e) { return r; }
};
// Слова опеки: «Временный уход на время лечения» → «Пока мама на заработках»; второй родитель — без пункта.
if (B410.transferCare137) transferCare137 = function (dead, reason, ...a) {
 if (reason !== 'work410' || !on410()) return B410.transferCare137.call(this, dead, reason, ...a);
 const keep = Z410.care; Z410.care = dead;
 try { return B410.transferCare137.call(this, dead, reason, ...a); } finally { Z410.care = keep; }
};
if (B410.reviewHealthCare144) reviewHealthCare144 = function (...a) {
 const tmp = s?.family17?.temporaryCare144, keep = Z410.back;
 Z410.back = tmp && tmp.reason === 'work410' && on410() ? { pid: tmp.parentId, was: s.family17?.care136?.caregiverId } : null;
 try { return B410.reviewHealthCare144.apply(this, a); } finally { Z410.back = keep; }
};
if (B410.parentHealthNews143) parentHealthNews143 = function (p, title, text, ...a) {
 try {
  if (Z410.care && on410()) {
   const P = Z410.care, c = cOf410(P);
   if (isParent410(p)) return; // второй родитель: о том, что мама уехала, — запись «На заработках»
   const R = T410.roles[P.role] || { R: given410(P), r: given410(P) }, K = T410.keep[p.role] || kinWord410(p);
   const o = { R: R.R, r: R.r, K, IN: c ? dest410(c).in : '' }, g = { n: P.gender, m: p.gender };
   return B410.parentHealthNews143.call(this, p, fill410(T410.care.awayT, o, g), fill410(T410.care.away, o, g), ...a);
  }
  if (Z410.back && on410() && p?.id === Z410.back.pid) {
   const was = person410(Z410.back.was);
   if (isParent410(was)) return; // жили со вторым родителем — хватит записи «Дома насовсем»
   const c = cOf410(p), R = T410.roles[p.role] || { R: given410(p) }, o = { R: R.R, FROM: c ? dest410(c).from : '' }, g = { n: p.gender };
   return B410.parentHealthNews143.call(this, p, fill410(T410.care.backT, o, g), fill410(T410.care.back, o, g), ...a);
  }
 } catch (e) { console.error(e); }
 return B410.parentHealthNews143.call(this, p, title, text, ...a);
};
if (B410.homeHelpers59) homeHelpers59 = function (...a) {
 const out = B410.homeHelpers59.apply(this, a);
 try { if (on410() && rd410() && Array.isArray(out)) return out.filter(p => !abroad410(p)); } catch (e) {}
 return out;
};
if (B410.elderHelpers58) elderHelpers58 = function (...a) {
 const out = B410.elderHelpers58.apply(this, a);
 try { if (on410() && rd410() && Array.isArray(out)) return out.filter(p => !abroad410(p)); } catch (e) {}
 return out;
};
// Общение на расстоянии 275.43: человек на заработках — «Общение · Имя» (написать, созвониться), без поездки в гости.
if (B410.far27543) far27543 = function (p, ...a) {
 if (on410() && p && rd410() && abroad410(p)) return true;
 return B410.far27543.call(this, p, ...a);
};
if (B410.placeLine27543) placeLine27543 = function (p, ...a) {
 try {
  if (on410() && p && rd410() && abroad410(p)) {
   const c = cOf410(p), D = dest410(c), L = cap410(B410.placeLine27543 && typeof role27543 === 'function' ? role27543(p) : kinWord410(p));
   return fill410(T410.placeLine, { L, IN: D.in, JOB: job410(c), W: when410(until410(c, t410())) }, { n: p.gender });
  }
 } catch (e) { console.error(e); }
 return B410.placeLine27543.call(this, p, ...a);
};
if (B410.trip27543) trip27543 = function (p, ...a) {
 if (on410() && p && rd410() && abroad410(p)) return null;
 return B410.trip27543.call(this, p, ...a);
};

// Партнёр за границей — месячный шанс беременности пары не бросается (в отпуске — как обычно).
if (B410.pregnancyChance) pregnancyChance = function (p, explicit = false, ...a) {
 if (!explicit && on410() && p && rd410() && abroad410(p)) return;
 return B410.pregnancyChance.call(this, p, explicit, ...a);
};

// ---------- 3. Окна ----------
function roll410(q, o) { return h410('roll|' + q.k + '|' + (q.n || '') + '|' + q.t + '|' + o.id); }
function odds410(q, d, o) {
 const p = d.p, c = d.c;
 if (q.k === 'pgo') {
  const T = C410.talk;
  let v = T.base + (fin410(p?.bond) >= 70 ? T.close : 0) + (kidsHome410().length ? T.kids : 0) + (poorHero410() ? T.poor : 0);
  return clamp410(v, T.min, T.max);
 }
 const S = C410.stay;
 let v = S.base + (fin410(c?.nAll) >= 3 ? S.n3 : 0) + (fin410(p?.bond) >= 70 ? S.close : 0) + (fin410(c?.dbt) > 0 ? S.debt : 0);
 if (q.k === 'home') { if (s.age < 10) v += S.young; if (poorHome410()) v += S.poor; }
 else if (poorHero410()) v += S.poor;
 return clamp410(v, S.min, S.max);
}
// Повод окна ещё в силе (при показе): null — окно тихо снимается.
function data410(q) {
 const z = rd410(); if (!z || !on410()) return null;
 const T = t410(), k = q.k;
 if (k === 'offer') return q.shown410 != null || offerBase410() ? { p: null, c: null } : null;
 const p = person410(q.n); if (!alive410(p)) return null;
 const c = cOf410(p); if (!c) return null;
 const ok = (() => {
  switch (k) {
   case 'call': case 'box': case 'grad': return isParent410(p) && kidHome410() && abroad410(p, T);
   case 'home': case 'phome': return c.st === 'leave' && (q.cn == null || q.cn === c.nAll);
   case 'bye': return c.st === 'leave' && T < c.v1;
   case 'pcall': return isPartner410(p) && abroad410(p, T);
   case 'pgo': return c.st === 'ask' && isPartner410(p);
   case 'ask': return c.st === 'wait' && c.fee?.by === 'ask' && !c.fee.done && T < c.go;
   case 'help': return !c.to && active410(c) && abroad410(p, T) && s.age >= 18;
  }
  return false;
 })();
 if (!ok) return null;
 return { p, c, K: keeper410() };
}
function opt410(q, d, o) {
 const p = d.p, c = d.c, tk = c ? tok410(c, p) : {}, g = { n: p?.gender, m: d.K?.gender };
 if (d.K) tk.K = T410.keep[d.K.role] || kinWord410(d.K);
 if (c && q.k === 'ask') { tk.X = money410(fin410(c.fee?.amt) * fx410(c.o, s.country)); tk.H = money410(nice410(fin410(c.fee?.amt) / 2) * fx410(c.o, s.country)); }
 if (c && q.k === 'help') tk.X = money410(fin410(c.pay) * .5 * fx410(c.o, s.country));
 if (o?.roll) tk.P = Math.round(odds410(q, d, o) * 100);
 return { tk, g };
}
function why410(q, d, o) {
 if (o.need === 'kids' && !kidsHome410().length) return 'hide';
 if (o.money && d.c) {
  const amt = (o.money === 'half' ? nice410(fin410(d.c.fee?.amt) / 2) : fin410(d.c.fee?.amt)) * fx410(d.c.o, s.country);
  let av = fin410(s.cash); try { if (typeof expenseAvailable231 === 'function') av = expenseAvailable231(); } catch (e) {}
  if (av < amt) return T410.why.money;
 }
 if (q.k === 'offer' && o.id === 'go') { try { if (typeof prof402 !== 'function' || !prof402()) return T410.why.none; } catch (e) { return T410.why.none; } }
 return '';
}
function fx410rel(p, e, key) {
 if (!e) return;
 const d = {}; if (e.a) d.affection = e.a; if (e.t) d.trust = e.t; if (e.s) d.strain = e.s;
 if (p && Object.keys(d).length) calm410('rel|' + key + '|' + p.id, () => { try { rel(p, d); } catch (er) {} });
 if (e.mood) s.mood = clamp410(fin410(s.mood, 50) + e.mood, 0, 100);
}
// «Сходить в агентство»: предложение — прежним путём 402 (вакансия своей профессии в стране игры из списка «куда»).
function agency410(T) {
 const R = row410(s.country); if (!R || typeof try402 !== 'function' || typeof prof402 !== 'function') return null;
 const p = prof402(); if (!p) return null;
 const key = 'ofw410|' + T;
 const order = R.dest.filter(([d]) => ofw410Dest[d]?.cc && countries[ofw410Dest[d].cc] && ofw410Dest[d].cc !== s.country)
  .map(([d, w]) => ({ E: ofw410Dest[d].cc, r: -Math.log(Math.max(1e-12, h410('ag|' + T + '|' + d))) / Math.max(1e-9, w) })).sort((a, b) => a.r - b.r).map(x => x.E);
 const live = typeof liveCountries357 === 'function' ? new Set(liveCountries357(order)) : null;
 for (const E of order) {
  if (live && !live.has(E)) continue;
  let v = null;
  try { v = typeof calm282 === 'function' ? calm282(() => try402(E, p, key)) : try402(E, p, key); } catch (e) { v = null; }
  if (!v) continue;
  const e = jobEligibility16(v); if (e.why.length) continue;
  const x = path16();
  x.jobApplications.push({ id: id16('inbound'), vacancy: v, status: 'interview', probability: e.probability, interviewRoll: h410('iv|' + v.id), expires: T + (typeof C402 !== 'undefined' ? C402.expires : 3), abroad402: 1 });
  try { if (typeof z402 === 'function') { const Z = z402(); Z.last = T; Z.n = fin410(Z.n) + 1; } } catch (e2) {}
  return { IN: typeof in402 === 'function' ? in402(E) : '', JOB: typeof title402 === 'function' ? low410(title402(v.title)) : low410(v.title) };
 }
 return null;
}
function decide410(q, d, o) {
 const k = q.k, S = T410.sc[k], T = t410(), z = st410(), p = d.p, c = d.c;
 const { tk, g } = opt410(q, d, o);
 let text = o.out || '', ok = true;
 if (o.roll) { ok = roll410(q, o) < odds410(q, d, o); text = ok ? o.yes : o.no; }
 switch (k) {
  case 'home': case 'phome':
   if (o.id === 'stay' && ok && c) { c.tot = fin410(c.tot); c.st = 'done'; c.end = T; }
   break;
  case 'pgo':
   if (o.id === 'talk' && ok) { c.st = 'no'; c.end = T; }
   else { prepare410(c, p, T); c.st = 'wait'; }
   break;
  case 'ask': {
   const amt = o.money === 'all' ? fin410(c.fee.amt) : o.money === 'half' ? nice410(fin410(c.fee.amt) / 2) : 0;
   if (amt > 0) {
    const x = amt * fx410(c.o, s.country);
    const paid = typeof spend231 === 'function' ? spend231(x, 'Помочь с агентством', 'ofw410:' + c.id + ':' + T) : (s.cash -= x, true);
    if (paid === false) return;
    loan410(c, fin410(c.fee.amt) - amt);
   }
   c.fee.done = o.id;
   renew410(c, p, 1, c.go);
   break;
  }
  case 'help':
   if (o.id === 'yes' && c) { c.toFix = 'player'; c.part = .5; c.to = 'player'; }
   break;
  case 'offer':
   if (o.id === 'go') { const r = agency410(T); text = r ? fill410(o.yes, r, g) : o.no; }
   break;
 }
 if (k === 'grad') z.seen['grad|' + (q.ga || s.age)] = T;
 if (k === 'box' && c) z.seen['box|' + p.id + '|' + c.nAll] = T;
 fx410rel(p, ok ? o.fx : (o.fxNo || {}), k + '|' + T);
 if (o.fx?.ka && d.K && d.K !== p) fx410rel(d.K, { a: o.fx.ka }, k + '|K|' + T);
 if (o.fx?.kids) for (const x of kidsHome410()) fx410rel(x, { a: o.fx.kids }, k + '|kid|' + T);
 if (text) rec410(fill410(S.rec, tk, g), cap410(fill410(text, tk, g)));
}
function build410(q, d) {
 const k = q.k, S = T410.sc[k], { tk, g } = opt410(q, d, null);
 const opts = [];
 for (const o of S.o) {
  const w = why410(q, d, o);
  if (w === 'hide') continue;
  const x = opt410(q, d, o);
  opts.push({ label: fill410(o.l, x.tk, x.g), hint: w || (o.h ? fill410(o.h, x.tk, x.g) : ''), disabled: !!w, why: w || undefined, noTry351: true, id410: o.id,
   fn: () => { if (s.pending[0] !== q) return; s.pending.shift(); decide410(q, d, o); } });
 }
 const text = cap410(fill410(pick410(S.text, 'tx|' + k + '|' + (q.n || '') + '|' + q.t), tk, g));
 return { title: fill410(S.head, tk, g), text, opts };
}
function show410(v) {
 const vis = v.opts.filter(o => !o.disabled).map(o => o.label);
 if (typeof nextCard273 !== 'undefined' && vis.length) {
  nextCard273 = { kind: 'ofw410', area: 'Семья', build: () => ({ rows: [], need: [], more: [], main: vis.slice(0, 2), foot: v.opts.map(o => o.label).filter(l => !vis.slice(0, 2).includes(l)), text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
// Не ответили за wait месяцев: по умолчанию партнёр уезжает, деньги на агентство — в долг.
function expire410(q) {
 const p = person410(q.n), c = p ? cOf410(p) : null;
 if (!c) return;
 if (q.k === 'pgo' && c.st === 'ask') { prepare410(c, p, t410()); c.st = 'wait'; }
 if (q.k === 'ask' && c.fee && !c.fee.done) c.fee.done = 'loan';
}
function openWin410(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !on410()) return skip();
 if (t410() - fin410(q.t) > C410.wait + 1) { try { expire410(q); } catch (e) { console.error(e); } return skip(); }
 let d = null;
 try { d = data410(q); } catch (e) { console.error(e); d = null; }
 if (!d) return skip();
 const z = st410();
 if (q.shown410 == null) { q.shown410 = t410(); if (!['home', 'phome', 'bye', 'pgo', 'ask', 'grad'].includes(q.k)) { z.last = t410(); z.nS = fin410(z.nS) + 1; } }
 return show410(build410(q, d));
}

// ---------- Семейные окна ждут окна 410 (и наоборот — famWaits410) ----------
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || (on410() && mine410()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}

// ---------- 4. Мысли 277.1 ----------
function thoughtCands410() {
 const out = [], z = rd410();
 if (!on410() || !z || fin410(s.age) < C410.thoughtMin) return out;
 const T = t410();
 for (const c of Object.values(z.c)) {
  const p = person410(c.id);
  if (!p || !abroad410(p, T) || !close410(p)) continue;
  const R = T410.roles[p.role];
  let L = null, o = tok410(c, p), g = { n: p.gender };
  if (R && s.age < 18) { L = T410.th.kid; o = { ...o, R: R.R, r: R.r }; }
  else if (isPartner410(p)) L = T410.th.partner;
  else if (s.age >= 14) L = T410.th.adult;
  if (!L) continue;
  out.push({ src: 'ofw410', key: 'ofw410:' + p.id, w: C410.thoughtW, make: () => ({ pid: p.id, text: fill410(L[Math.floor(h410('th|' + p.id + '|' + T) * L.length) % L.length], o, g) }) });
 }
 return out;
}
if (B410.candidateList2771) candidateList2771 = function (...a) {
 const out = B410.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thoughtCands410()); } catch (e) { console.error(e); }
 return out;
};
if (B410.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'ofw410') return B410.still2771.call(this, cur, ...a);
 try { return on410() && abroad410(person410(cur.pid)); } catch (e) { return false; }
};
if (B410.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'ofw410') return B410.acts2771.call(this, cur, ...a);
 const p = person410(cur.pid);
 if (!p || typeof meetingsMenu53 !== 'function') return [];
 return [{ label: fill410(T410.th.btn, { N: given410(p) }), fn: () => { try { if (typeof answered27536 === 'function') answered27536(cur); } catch (e) {} meetingsMenu53(p.id); } }];
};

// ---------- Карточка человека ----------
if (B410.personSections42) personSections42 = function (p, ...a) {
 const out = B410.personSections42.call(this, p, ...a);
 try {
  const c = on410() && p ? cOf410(p) : null;
  if (Array.isArray(out) && c && active410(c) && typeof section20 === 'function' && typeof fact20 === 'function') {
   const T = t410(), D = dest410(c), g = seg410(c, T), rows = [];
   if (g === 'leave') rows.push(fact20(T410.cardWhere, fill410(T410.cardLeave, { W: when410(c.v1) })));
   else if (g === 'abroad') rows.push(fact20(T410.cardWhere, cap410(D.in)), fact20(T410.cardUntil, cap410(when410(until410(c, T)))));
   if (g !== 'home') {
    rows.push(fact20(T410.cardJob, cap410(job410(c))), fact20(T410.cardN, fill410(T410.nth, { A: c.n })));
    const to = c.to === 'player' ? T410.sendYou : c.to ? kinWord410(person410(c.to)) : T410.sendNone;
    rows.push(fact20(T410.cardSend, money410(fin410(c.pay) * fin410(c.part, 1) * fx410(c.o, s.country)) + ' · ' + to));
    out.push(section20(T410.cardTitle, rows));
   }
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Новая жизнь, продолжение, записи ----------
if (B410.start) start = function (...a) {
 const out = B410.start.apply(this, a);
 try { if (lab410() && s && !s.dead) { s.ofw410 = { v: 410, init: null, mt: null, c: {}, last: null, seen: {}, fresh: 1 }; } } catch (e) { console.error(e); }
 return out;
};
if (B410.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B410.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.ofw410) delete F.ofw410; } catch (e) { console.error(e); }
 return out;
};
if (B410.mustFree277) mustFree277 = function (title, ...a) {
 try { if (typeof ctx277 !== 'undefined' && Array.isArray(ctx277) && ctx277.includes('ofw410m')) return true; } catch (e) {}
 return B410.mustFree277.call(this, title, ...a);
};
if (B410.waitsRe342) waitsRe342 = function (re, ...a) {
 const out = B410.waitsRe342.call(this, re, ...a);
 try { if (!out && typeof famRe342 !== 'undefined' && re === famRe342 && on410() && mine410()) return true; } catch (e) {}
 return out;
};

// ---------- Стенд долей (тест 410, раздел 2): чистая модель тех же формул на условных людях ----------
// Доля людей 25–45 лет, которые сейчас работают за границей: помесячно с 21 года — годовой шанс year410 (без деления
// по доходу: доход — равномерно по ступеням econW), контракт 24 месяца, отпуск 2, продление renew, перерыв cool.
function share410(cc, n = 4000) {
 const R = row410(cc), RN = C410.renew; if (!R) return 0;
 let on = 0;
 for (let i = 0; i < n; i++) {
  const k = cc + '|' + i, g = h410('sg|' + k) < .5 ? 'f' : 'm', econ = C410.econW[1 + Math.floor(h410('se|' + k) * 4)][1];
  const target = (25 + Math.floor(h410('sa|' + k) * 21)) * 12;
  let st = 'home', left = 0, end = -999, cn = 0, nAll = 0;
  for (let m = 21 * 12; m < target; m++) {
   const age = m / 12;
   if (st !== 'home') {
    if (--left > 0) continue;
    if (st === 'leave') { st = 'abroad'; left = C410.len; cn++; nAll++; continue; }
    const pr = nAll >= C410.max ? 0 : Math.max(RN.min, RN.base - RN.perN * (cn - 1) - (age >= RN.ageFrom ? RN.ageK * (age - RN.ageFrom + 1) : 0));
    if (h410('sr|' + k + '|' + m) < pr) { st = 'leave'; left = 2; } else { st = 'home'; end = m; }
    continue;
   }
   if (age > C410.age[1] || m - end < C410.cool || nAll >= C410.max) continue;
   const yr = clamp410(R.start * ageW410(age) * econ * (g === 'f' ? R.f : R.m) * (nAll ? C410.again : 1), 0, .5);
   if (h410('sh|' + k + '|' + m) < 1 - Math.pow(1 - yr, 1 / 12)) { st = 'abroad'; left = C410.len; cn = 1; nAll++; }
  }
  if (st === 'abroad') on++;
 }
 return n ? on / n : 0;
}
