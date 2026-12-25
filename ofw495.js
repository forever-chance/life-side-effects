'use strict';
// 495 «Сам на заработках» (числа и тексты — ofw495-data.js, окно очереди — ofw495-win.js). Герой сам уезжает работать
// по контракту за границу — по тем же таблицам, что родня 410 (ofw410Country — откуда, ofw410Dest — куда,
// ofw410Jobs — кем и сколько платят): агентство, оформление (сразу со счёта или в долг агентству из заработка), два года
// (моряк — девять месяцев), отпуск дома, продление или возвращение насовсем. Семья остаётся дома.
// 1. Контракт — s.ofw495.c {o — страна, d — куда, j — работа, g, len, st wait/on/leave/done, go, t0, t1, v1, vac, n,
//    nAll, inc — заработок в месяц (в деньгах страны o), ri — к какому контракту он относится, incE/i0 — заработок в евро
//    и индекс зарплат страны работы на день подписи, dbt/dp/dm/dS — долг агентству, ren — решение о продлении (null —
//    по умолчанию: продлевают, пока номер меньше renewMax), age0, first, carer — с кем дети, help {id, amt}}.
//    Где вы — одна чистая seg495(c, t): 'home' / 'abroad' / 'leave' (проекция по хранимому — прогноз видит то же, что
//    сделает месяц, включая отпуск и новый контракт; заработок нового контракта — по индексу зарплат 294 страны работы,
//    как rewage410).
// 2. Деньги — прогноз = факт: на тиках «за границей» во внутренних строках 282 (регулярный доход для образа жизни)
//    «Заработок по контракту · Город» (заработок × (1 − own)), обязательные «Долг агентству» (первые месяцы) и «Помощь
//    родителям · Имя» (по кнопке); monthlyBudget — at27514(1, …); зачисление и списание — в начале
//    lifestyleBase282.monthlyFinance одним шагом (как довольствие 333), помощь — родителю в кошелёк по курсу.
//    Работа дома кончается в начале первого месяца за границей (снаружи monthlyFinance, до денег; прогноз —
//    contractEnds27530 и salarySim294, как 353); пособие и соцпомощь 283 за границей не идут (обёртка ben283).
// 3. Где вы (heroAt278 'ofw495', heroBlock278, heroAway278, tripNow278, heroAway416), неделя 276 (schedule23 —
//    часы контракта вместо работы и ухода за детьми), отклики и предложения работы дома закрыты, партнёр и тот, с кем
//    дети, не уезжают сами по 410, беременность пары не бросается.
// 4. Окна: «Работа по контракту» («Найти действие», агентство в окне 410 «Работа за границей»), подтверждение с оплатой
//    оформления, окно идущего контракта (помощь родителям, продлить или вернуться); сцены очереди через шлюз —
//    видеозвонок, коробка домой, «Контракт кончается»; записи отъезда, отпуска, нового контракта и возвращения.
// Отрисовка и окна не пишут; Math.random игры не тратится (h2752, rel — под calm495); верхних let/var нет.
// Под navigator.webdriver без window.__ofw495On всё выключено (s побайтово как без файлов). Продолжение 274 снимает s.ofw495.

const B495 = {};
for (const k of ['autonomousMonth', 'monthlyFinance', 'monthlyBudget', 'contractEnds27530', 'salarySim294', 'heroAt278', 'heroBlock278', 'heroAway278', 'tripNow278',
 'heroAway416', 'schedule23', 'week276', 'ben283', 'inboundOffer', 'backgroundJobSearch78', 'jobEligibility16', 'pregnancyChance', 'goOk410', 'offerBase410',
 'why410', 'decide410', 'actionCatalog24', 'transformLife274', 'mustFree277',
 /* 495 (рецензия) */ 'gapMonths299', 'idleNow305', 'startClaim283', 'elderCareAvailable58', 'joinClub19', 'start343', 'startEnterprise152', 'studyStart16', 'enterDorm68', 'queueMove68'])
 B495[k] = typeof window[k] === 'function' ? window[k] : null;
const C495 = cfg495, Z495 = { inM: 0 };

// ---------- Общее ----------
function lab495() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__ofw495On; } catch (e) { return true; } }
function on495() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && lab495(); }
function t495() { return s?.clock?.ticks ?? 0; }
function h495(k) { return typeof h2752 === 'function' ? h2752('495|' + k) : .5; }
function fin495(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function money495(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function nice495(v) { v = fin495(v); if (v <= 0) return 0; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.max(1, Math.round(v / p) * p); }
function fx495(a, b) { try { const v = fxRate86(a, b || s.country); return Number.isFinite(v) && v > 0 ? v : 1; } catch (e) { return 1; } }
function person495(id) { return (s?.people || []).find(p => p && p.id === id) || null; }
function alive495(p) { return !!p && p.alive !== false; }
function given495(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
function cap495(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
function yrs495(n) { return typeof years === 'function' ? years(n) : n + ' лет'; }
function mWords495(m) { return (typeof ofw410T !== 'undefined' && ofw410T.months?.[m]) || (m % 12 === 0 ? yrs495(m / 12) : m + ' мес.'); }
function vWords495(m) { return (typeof ofw410T !== 'undefined' && ofw410T.vac?.[m]) || m + ' мес.'; }
function when495(t) { try { if (typeof when278 === 'function') return when278(t); } catch (e) {} return 'через ' + Math.max(0, t - t495()) + ' мес.'; }
function untilWord495(t) { try { if (typeof month273 === 'function' && typeof monthOf273 !== 'undefined') return month273(t, monthOf273); } catch (e) {} return String(t); }
function since495(t) { try { if (typeof sinceMonth273 === 'function') return sinceMonth273(t); } catch (e) {} return 'через ' + Math.max(0, t - t495()) + ' мес.'; }
// Случайные числа прежних функций (rel) — своим зерном на время вызова.
function calm495(key, fn) {
 const keep = Math.random; let a = Math.floor(h495('calm|' + key) * 4294967296) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
function fill495(t, o = {}, g = {}) {
 return String(t ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, a, b) => s?.gender === 'f' ? b : a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, a, b) => g.n === 'f' ? b : a)
  .replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function pick495(list, k) { list = [].concat(list || []); return list.length ? list[Math.floor(h495(k) * list.length) % list.length] : ''; }
function rd495() { return s?.ofw495 || null; }
function st495() { const z = s.ofw495 ??= { v: 495, c: null, hist: [], mt: null, last: null, seen: {} }; z.hist ??= []; z.seen ??= {}; return z; }
function cur495() { const z = rd495(); return z?.c || null; }

// ---------- Контракт: где вы на тике t ----------
function len495(c) { return fin495(c?.len, 24) || 24; }
function dest495(c) { return (typeof ofw410Dest !== 'undefined' && ofw410Dest[c?.d]) || { city: '', in: 'за границей', from: 'из-за границы', to: 'за границу' }; }
function job495(c) { const J = typeof ofw410Jobs !== 'undefined' ? ofw410Jobs[c?.j] : null; return J ? (c.g === 'f' ? J.f : J.m) : ''; }
function city495(c) { return dest495(c).city || ''; }
function active495(c) { return !!c && ['wait', 'on', 'leave'].includes(c.st); }
// Решение о продлении: своё или по умолчанию (номер контракта меньше renewMax и возраст к концу нового — не больше maxAge).
function ren495(c) {
 if (c.ren === true || c.ren === false) return c.ren;
 return fin495(c.n, 1) < C495.renewMax && renAge495(c);
}
// Возраст к концу нового контракта — не больше maxAge (и для «Продлить» по кнопке: агентство старше не берёт).
function renAge495(c) {
 const L = len495(c), ageEnd = fin495(c.age0) + (fin495(c.t1, c.go + L) + fin495(c.vac, 2) + L - fin495(c.first, c.go)) / 12;
 return ageEnd <= C495.maxAge;
}
// Проекция: 'home' — ещё не уехали или вернулись насовсем, 'abroad' — работаете там, 'leave' — дома в отпуске.
// Номер контракта на тике — num495 (для заработка нового контракта).
function seg495(c, t) {
 if (!active495(c)) return 'home';
 const L = len495(c), V = fin495(c.vac, 2);
 if (c.st === 'wait') {
  if (t < c.go) return 'home';
  if (t < c.go + L) return 'abroad';
  if (!ren495({ ...c, n: 1, t1: c.go + L })) return 'home';
  return t < c.go + L + V ? 'leave' : t < c.go + 2 * L + V ? 'abroad' : 'home';
 }
 if (c.st === 'on') {
  if (t < c.t0) return 'home';
  if (t < c.t1) return 'abroad';
  if (!ren495(c)) return 'home';
  return t < c.t1 + V ? 'leave' : t < c.t1 + V + L ? 'abroad' : 'home';
 }
 if (c.st === 'leave') return t < c.v1 ? 'leave' : t < c.v1 + L ? 'abroad' : 'home';
 return 'home';
}
function num495(c, t) {
 const L = len495(c), V = fin495(c.vac, 2);
 if (c.st === 'wait') return t < c.go + L + V ? 1 : 2;
 if (c.st === 'on') return t < c.t1 + V ? fin495(c.n, 1) : fin495(c.n, 1) + 1;
 if (c.st === 'leave') return t < c.v1 ? fin495(c.n, 1) : fin495(c.n, 1) + 1;
 return fin495(c.n, 1);
}
// Контракт из страны, где вы живёте (переехали кнопкой — до хода месяца, который его снимет, — уже не ваш контракт).
function mine495c(c) { return !!c && c.o === s.country; }
function abroadAt495(t) { const c = cur495(); return on495() && mine495c(c) && seg495(c, t) === 'abroad'; }
function liveAt495(t) { const c = cur495(); return on495() && mine495c(c) && active495(c) && seg495(c, t) !== 'home'; }
// Контракт держит героя (подписан, идёт или отпуск между контрактами) — новые дела с часами дома не начать.
function held495(t) { const c = cur495(); if (!on495() || !mine495c(c) || !active495(c)) return null; return c.st === 'wait' || seg495(c, t) !== 'home' || seg495(c, t + 1) !== 'home' ? c : null; }
// Когда вернётесь (первый тик дома) — для «вернётесь в …».
function until495(c, t) {
 const L = len495(c), V = fin495(c.vac, 2);
 if (c.st === 'wait') return t < c.go + L ? c.go + L : c.go + 2 * L + V;
 if (c.st === 'on') return t < c.t1 ? c.t1 : c.t1 + V + L;
 if (c.st === 'leave') return t < c.v1 ? c.v1 : c.v1 + L;
 return t;
}
// Первый тик «за границей» с t (работа дома кончается в его начале).
function nextGo495(c, t) {
 if (!active495(c)) return null;
 if (c.st === 'wait') return c.go;
 if (c.st === 'leave') return c.v1;
 if (c.st === 'on') return t < c.t1 ? Math.max(t, c.t0) : ren495(c) ? c.t1 + fin495(c.vac, 2) : null;
 return null;
}

// ---------- Заработок ----------
function wageM495(cc) { try { return fin495(countries[cc]?.wage) / 12; } catch (e) { return 0; } }
function workCc495(d) { const D = typeof ofw410Dest !== 'undefined' ? ofw410Dest[d] : null; return D?.cc || (['sa', 'kw', 'qa'].includes(d) ? 'ae' : 'us'); }
function idxW495(cc) { try { const v = typeof idx294 === 'function' ? idx294(cc, 'w') : 1; return Number.isFinite(v) && v > 0 ? v : 1; } catch (e) { return 1; } }
// Заработок контракта на тике t (в деньгах страны c.o): нынешний контракт — c.inc; следующий — по индексу зарплат страны
// работы на год тика (та же формула, что ставит месяц в начале нового контракта).
function incAt495(c, t) {
 const k = num495(c, t);
 if (k === fin495(c.ri, 1) || !(fin495(c.incE) > 0) || !(fin495(c.i0) > 0)) return fin495(c.inc);
 return Math.round(c.incE * idxW495(workCc495(c.d)) / c.i0 * fx495('nl', c.o));
}
function netOf495(inc) { return Math.round(fin495(inc) * (1 - C495.own)); }
function inDebt495(c, t) { return fin495(c.dm) > 0 && t >= fin495(c.dS) && t < fin495(c.dS) + c.dm; }
function helpTo495(c) { const h = c?.help; const p = h ? person495(h.id) : null; return p && alive495(p) && fin495(h.amt) > 0 && !lives495(p) ? p : null; }
function lives495(p) { try { return typeof livesWith75 === 'function' && livesWith75(p); } catch (e) { return false; } }
// Деньги месяца t (в деньгах страны героя): {inc — на руки, debt, help}.
function money495t(t) {
 const z = { inc: 0, debt: 0, help: 0, c: null };
 const c = cur495(); if (!on495() || !mine495c(c) || !(s.age >= 18) || seg495(c, t) !== 'abroad') return z;
 const fx = fx495(c.o, s.country);
 z.c = c;
 z.inc = Math.round(netOf495(incAt495(c, t)) * fx);
 if (inDebt495(c, t)) z.debt = Math.round(fin495(c.dp) * fx);
 if (helpTo495(c)) z.help = Math.round(fin495(c.help.amt) * fx);
 return z;
}
function dueSum495() { const m = money495t(t495()); return { inc: m.inc, out: m.debt + m.help }; }

// ---------- Кто может уехать ----------
function row495(cc) { const R = typeof ofw410Country !== 'undefined' ? ofw410Country[cc] : null; return R && R.start > 0 && Array.isArray(R.dest) ? R : null; }
function kidsHome495() { return (s.people || []).filter(q => alive495(q) && !q.step363 && typeof ownChild53 === 'function' && ownChild53(q) && fin495(q.age) < 18 && q.country === s.country); }
// 495 (рецензия): дети, которых правда не с кем оставить, — живут с вами: не у второго родителя (275.81 — обёртка
// childLocal55) и не у бабушки надолго (289). Только чтение: childLocal55 сверяет город без записи.
function local495(q) { try { return typeof childLocal55 === 'function' ? !!childLocal55(q) : q.country === s.country && (!q.city18 || q.city18 === residenceCity()); } catch (e) { return false; } }
function kidsCare495() { return kidsHome495().filter(q => local495(q) && !(typeof awayLong289 === 'function' && awayLong289(q))); }
function partnerHome495() { try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return P && alive495(P) && (lives495(P) || P.cohabit) ? P : null; } catch (e) { return null; } }
function avail495(p) { try { return typeof availableCareAdult144 === 'function' ? availableCareAdult144(p) : alive495(p) && fin495(p.age) >= 18; } catch (e) { return false; } }
// С кем остаются дети: партнёр, с которым вы живёте (если он сам здесь: не на заработках 410, не под стражей, не
// в больнице, не переезжает — availableCareAdult144); иначе мама, папа, брат или сестра в вашем городе.
function carer495() {
 const P = partnerHome495(); if (P && avail495(P)) return P;
 return (s.people || []).find(q => alive495(q) && ['Мать', 'Отец', 'Сестра', 'Брат'].includes(q.role) && local495(q) && fin495(q.age) >= 18 && fin495(q.age) < 75 && avail495(q)) || null;
}
function studying495() { try { const t = s.path16?.study; return !!t && t.status !== 'paused'; } catch (e) { return false; } }
function why495() {
 const W = T495.why, T = t495();
 if (!row495(s.country)) return ofw410Country?.[s.country]?.why || W.country;
 const c = cur495();
 if (c && active495(c)) return W.active;
 const last = (rd495()?.hist || []).at(-1);
 if (last && T - fin495(last.end) < C495.cool) return fill495(W.cool, { D: since495(fin495(last.end) + C495.cool) });
 if (s.age < C495.age[0] || s.age > C495.age[1]) return W.age;
 try { if (typeof retired283 === 'function' && retired283()) return W.retired; } catch (e) {}
 if (studying495()) return W.study;
 try { if (typeof owner283 === 'function' && owner283()) return W.biz; } catch (e) {}
 if (s.practice343?.cur) return W.practice;
 if (['trainee', 'artist', 'show'].includes(s.idol?.stage)) return W.idol;
 try { const A = typeof heroAway416 === 'function' ? heroAway416(T) || heroAway416(T + 1) : null; if (A) return fill495(W.away, { W: A.text || '' }); } catch (e) {}
 if (s.illness) return W.ill;
 if (s.familyLife?.birth) return W.baby;
 const kids = kidsCare495();
 if (kids.some(q => fin495(q.age) < 1)) return W.infant;
 if (kids.length && !carer495()) return W.kids;
 return '';
}
// Предложения агентства: стабильны полгода (зерно — герой и полугодие), до offers разных пар «куда — кем».
function nurseHero495() { try { return /медсест|медбрат/i.test(String(s.job?.title || '')) || fin495(s.path16?.experience?.jobs?.nurse) > 0; } catch (e) { return false; } }
function offers495() {
 const R = row495(s.country); if (!R) return [];
 const g = s.gender === 'f' ? 'f' : 'm', key = Math.floor(t495() / C495.offerSpan), out = [], seen = new Set();
 const order = R.dest.map(([d, w]) => ({ d, r: -Math.log(Math.max(1e-12, h495('d|' + key + '|' + d))) / Math.max(1e-9, w) })).sort((a, b) => a.r - b.r).map(x => x.d);
 for (const d of order) {
  const jobs = Object.entries(ofw410Jobs).filter(([, J]) => J.r[d] && fin495(J.w[g]) > 0.05 && (!J.nurse || nurseHero495()));
  if (!jobs.length) continue;
  const sum = jobs.reduce((n, [, J]) => n + J.w[g], 0);
  let r = h495('j|' + key + '|' + d) * sum, j = jobs[0][0];
  for (const [k, J] of jobs) { r -= J.w[g]; if (r < 0) { j = k; break; } }
  if (seen.has(d + '|' + j)) continue;
  seen.add(d + '|' + j);
  const inc = typeof income410 === 'function' ? income410(s.country, d, j) : Math.round(wageM495(s.country) * fin495(ofw410Jobs[j].r[d], 1));
  out.push({ d, j, inc, len: fin495(ofw410Jobs[j].len, 24) || 24 });
  if (out.length >= C495.offers) break;
 }
 return out;
}
function fee495() { const R = row495(s.country); return nice495(fin495(R?.feeK, 1) * wageM495(s.country)); }
function loanPlan495(fee, inc) {
 const dbt = Math.round(fee * C495.debt.k), net = netOf495(inc);
 const dm = Math.max(C495.debt.months, Math.ceil(dbt / Math.max(1, net * C495.debt.maxShare)));
 return { dbt, dm, dp: Math.ceil(dbt / dm) };
}
function cash495() { let v = fin495(s.cash); try { if (typeof expenseAvailable231 === 'function') v = expenseAvailable231(); } catch (e) {} return v; }
function jk495(j) { return j ? [j.professionId || j.profession || '', j.title || '', fin495(j.start, fin495(j.tenure))].join('|') : ''; }

// ---------- Записи ----------
function rec495(title, text, must = false, tag = 'Работа') {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277), cx = must ? 'ofw495m' : 'ofw495';
 if (on) ctx277.push(cx);
 try { log(title, text, tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(cx); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function keepWord495(c) { const K = person495(c?.carer); if (!K) return ''; return (T495.keep[K.role] || '') + (K.role === 'Партнер' ? '' : ' — ' + given495(K)); }
function tok495(c, o = {}) {
 const D = dest495(c), T = t495();
 return Object.assign({ IN: D.in, TO: D.to || D.in, FROM: D.from, CITY: D.city || '', JOB: job495(c), M: mWords495(len495(c)), V: vWords495(fin495(c.vac, 2)),
  X: money495(netOf495(fin495(c.inc)) * fx495(c.o, s.country)), K: keepWord495(c), A: fin495(c.n, 1), Y: yrs495(Math.max(1, Math.round(fin495(c.tot) / 12))), D: when495(T) }, o);
}
function fxRel495(p, e, key) {
 if (!e) return;
 const d = {}; if (e.a) d.affection = e.a; if (e.t) d.trust = e.t; if (e.s) d.strain = e.s;
 if (p && Object.keys(d).length) calm495('rel|' + key + '|' + p.id, () => { try { rel(p, d); } catch (er) {} });
}
function fxHero495(e) {
 if (!e) return;
 if (e.mood) s.mood = Math.max(0, Math.min(100, fin495(s.mood, 50) + e.mood));
 if (e.fat && s.clock) s.clock.fatigue = Math.max(0, Math.min(100, fin495(s.clock.fatigue) + e.fat));
}

// ---------- Подпись ----------
function go495(o, how) {
 if (!on495() || why495()) return false;
 const T = t495(), fee = fee495(), L = o.len;
 const c = { o: s.country, d: o.d, j: o.j, g: s.gender === 'f' ? 'f' : 'm', len: L, st: 'wait', go: T + C495.prep, n: 0, nAll: 0, inc: o.inc, ri: 1, ren: null,
  vac: C495.vac[0] + Math.floor(h495('vac|' + T) * (C495.vac[1] - C495.vac[0] + 1)), age0: fin495(s.age), first: T + C495.prep, tot: 0, t0: T, sign: T,
  carer: kidsCare495().length ? carer495()?.id || null : null, jk: s.job ? jk495(s.job) : '', dbt: 0, dp: 0, dm: 0, dS: T + C495.prep, fee, how, help: null };
 c.incE = c.inc * fx495(c.o, 'nl'); c.i0 = idxW495(workCc495(c.d));
 if (how === 'now') {
  const ok = typeof spend231 === 'function' ? spend231(fee, 'Оформление контракта', 'ofw495:' + T) : (s.cash -= fee, true);
  if (ok === false) return false;
 } else { const lp = loanPlan495(fee, c.inc); c.dbt = lp.dbt; c.dm = lp.dm; c.dp = lp.dp; }
 const z = st495(); z.c = c;
 return true;
}

// ---------- Месяц ----------
function step495(c, T) {
 if (c.st === 'wait' && T >= c.go) {
  c.st = 'on'; c.t0 = c.go; c.t1 = c.go + len495(c); c.n = 1; c.nAll = fin495(c.nAll) + 1;
  const o = tok495(c, { D: when495(c.t1) });
  let text = fill495(pick495(T495.rec.go, 'go|' + T), o);
  if (c.carer) text += fill495(T495.rec.goKids, o);
  if (c.dbt > 0) text += fill495(T495.rec.goLoan, o);
  if (c.quit) text += fill495(T495.rec.goJob, o);
  rec495(fill495(T495.rec.goT, o), text, true);
  const P = partnerHome495(); if (P) fxRel495(P, C495.fx.depart, 'go|' + T);
 }
 if (c.st === 'on' && T >= c.t1) {
  c.tot = fin495(c.tot) + len495(c);
  if (ren495(c)) {
   c.st = 'leave'; c.v1 = c.t1 + fin495(c.vac, 2);
   rec495(T495.rec.homeT, fill495(pick495(T495.rec.home, 'home|' + T), tok495(c)));
  } else {
   c.st = 'done'; c.end = T;
   rec495(T495.rec.backT, fill495(pick495(T495.rec.back, 'back|' + T), tok495(c)), true);
   fxHero495(C495.fx.back);
   for (const q of kidsHome495()) fxRel495(q, C495.fx.back, 'back|' + T);
   const z = st495(); z.hist.push({ d: c.d, j: c.j, n: c.nAll, tot: c.tot, end: T, sign: c.sign }); z.hist = z.hist.slice(-10); z.c = null;
  }
 }
 if (c.st === 'leave' && T >= c.v1) {
  const inc = incAt495(c, T);
  c.st = 'on'; c.n = fin495(c.n, 1) + 1; c.nAll = fin495(c.nAll) + 1; c.t0 = c.v1; c.t1 = c.v1 + len495(c); c.inc = inc; c.ri = c.n; c.ren = null;
  rec495(fill495(T495.rec.againT, tok495(c)), fill495(pick495(T495.rec.again, 'again|' + T), tok495(c)));
 }
}
function famWaits495() {
 const re = /(289|291|298|300|303|307|311|324|334|338|339|342|359|361|363|379|390|410)$|^(kid|move)2781$|^dx281$/;
 return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || '')));
}
function mine495() { return !!s && ((s.pending || []).some(q => q?.type === 'ofw495') || (s.director277?.g?.held || []).some(h => h?.q?.type === 'ofw495')); }
function freq495() { try { return typeof freq277 === 'function' ? freq277('ofw495') : 1; } catch (e) { return 1; } }
function callWho495() {
 const kids = kidsHome495().filter(q => fin495(q.age) >= C495.scene.kidAge[0] && fin495(q.age) <= C495.scene.kidAge[1]);
 if (kids.length) return kids[Math.floor(h495('who|' + t495()) * kids.length) % kids.length];
 return partnerHome495() || (typeof currentPartner === 'function' ? currentPartner() : null);
}
function scenes495(T) {
 const z = st495(), c = z.c;
 if (!c || seg495(c, T) !== 'abroad') return;
 if (mine495() || famWaits495()) return;
 // «Контракт кончается» — за renewAsk месяцев до конца, если ещё не решили; без паузы.
 if (c.st === 'on' && c.ren == null && c.t1 - T <= C495.renewAsk && c.t1 - T >= 1 && !z.seen['renew|' + c.nAll]) {
  z.seen['renew|' + c.nAll] = T; s.pending.push({ type: 'ofw495', k: 'renew', t: T, cn: c.nAll }); return;
 }
 const G = C495.scene.gap, gap = G[0] + Math.floor(h495('gap|' + fin495(z.nS)) * (G[1] - G[0] + 1));
 if (z.last != null && T - z.last < gap) return;
 if (!(h495('m|' + T) < Math.min(.9, C495.scene.p * freq495()))) return;
 const list = [];
 const W = callWho495(); if (W && alive495(W)) list.push(['call', W]);
 if (!z.seen['box|' + c.nAll] && (kidsHome495().length || partnerHome495())) list.push(['box', null]);
 if (!list.length) return;
 const [k, P] = list[Math.floor(h495('pick|' + T) * list.length) % list.length];
 s.pending.push({ type: 'ofw495', k, n: P?.id || null, t: T, cn: c.nAll });
}
function month495() {
 if (!on495()) return;
 const z = rd495(); if (!z) return;
 const T = t495();
 if (z.mt === T) return;
 z.mt = T;
 // Переехали в другую страну (любым путём) — контракт отсюда кончается без записи: родина контракта уже не дом.
 if (z.c && active495(z.c) && z.c.o !== s.country) { z.hist.push({ d: z.c.d, j: z.c.j, n: z.c.nAll, tot: z.c.tot, end: T, sign: z.c.sign, moved: 1 }); z.c = null; }
 if (z.c) { try { step495(z.c, T); } catch (e) { console.error(e); } }
 try { scenes495(T); } catch (e) { console.error(e); }
}
if (B495.autonomousMonth) autonomousMonth = function (...a) {
 const out = B495.autonomousMonth.apply(this, a);
 try { month495(); } catch (e) { window.__err495 = String(e && e.stack || e); console.error(e); }
 return out;
};

// ---------- Работа дома кончается с вылетом ----------
function begin495() {
 const c = cur495(); if (!on495() || !c || !s.job) return;
 const T = t495(); if (seg495(c, T) !== 'abroad') return;
 const j = s.job, co = j.company18 || null;
 try { path16().experience.employment.push({ employerId: co?.id, title: j.title, profession: j.professionId, end: T, reason: 'ofw495', companyHistory: co?.history }); } catch (e) { console.error(e); }
 s.job = null; c.quit = 1;
 try { if (typeof log === 'function') log('Вы покинули компанию', 'Вы уезжаете работать по контракту за границу. История, дипломы и опыт сохранены.', 'Карьера'); } catch (e) {}
}
if (B495.monthlyFinance) monthlyFinance = function (...a) {
 if (!on495() || !rd495()) return B495.monthlyFinance.apply(this, a);
 try { begin495(); } catch (e) { console.error(e); }
 Z495.inM++;
 try { return B495.monthlyFinance.apply(this, a); } finally { Z495.inM--; }
};
if (B495.contractEnds27530) contractEnds27530 = function (...a) {
 return B495.contractEnds27530.apply(this, a) || (!!s?.job && abroadAt495(t495()));
};
if (B495.salarySim294) salarySim294 = function (j, t, ...r) {
 try { const c = cur495(); if (on495() && c && j && j === s.job) { const g = nextGo495(c, t495()); if (g != null && t >= g) return B495.salarySim294.call(this, j, g - 1, ...r); } } catch (e) { console.error(e); }
 return B495.salarySim294.call(this, j, t, ...r);
};

// ---------- Деньги ----------
function credit495() {
 const c = cur495(); if (!on495() || !c) return;
 const T = t495(); if (c.paid === T) return;
 const m = money495t(T); c.paid = T;
 if (!(m.inc > 0)) return;
 const net = m.inc - m.debt - m.help;
 s.cash += net;
 s.clock.income = fin495(s.clock.income) + m.inc;
 s.clock.spent = fin495(s.clock.spent) + m.debt + m.help;
 if (Number.isFinite(s.clock.receiptFinance)) s.clock.receiptFinance += net;
 c.got = fin495(c.got) + m.inc;
 if (m.debt > 0) c.dPaid = fin495(c.dPaid) + m.debt;
 if (m.help > 0) { const p = helpTo495(c); if (p) p.privateCash = fin495(p.privateCash) + m.help * fx495(s.country, p.country); c.hTot = fin495(c.hTot) + m.help; }
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.monthlyFinance === 'function') {
 const b = lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance = function (...a) { try { credit495(); } catch (e) { window.__err495 = String(e && e.stack || e); console.error(e); } return b.apply(this, a); };
}
function lines495(L) {
 try {
  if (!L || L.minor || !on495() || !Array.isArray(L.inc) || !Array.isArray(L.out)) return L;
  const m = money495t(t495()); if (!m.c) return L;
  const c = m.c, o = tok495(c);
  if (m.inc >= .5) L.inc.push({ id: 'ofw495', label: fill495(T495.line, o), v: m.inc, note: T495.lineNote });
  if (m.debt >= .5) L.out.push({ id: 'ofw495debt', label: T495.lineDebt, v: m.debt, note: T495.lineDebtNote });
  if (m.help >= .5) L.out.push({ id: 'ofw495help', label: fill495(T495.lineHelp, { N: given495(helpTo495(c)) }), v: m.help, note: '' });
 } catch (e) { console.error(e); }
 return L;
}
if (typeof lifestyleBase282 === 'object' && lifestyleBase282 && typeof lifestyleBase282.lines27514 === 'function') {
 const b = lifestyleBase282.lines27514;
 lifestyleBase282.lines27514 = function (...a) { return lines495(b.apply(this, a)); };
}
if (B495.monthlyBudget) monthlyBudget = function (...a) {
 const b = B495.monthlyBudget.apply(this, a);
 try {
  if (b && on495() && cur495() && typeof at27514 === 'function') {
   const v = at27514(1, dueSum495);
   if (v && (v.inc > 0 || v.out > 0)) { b.income = fin495(b.income) + v.inc; b.cost = fin495(b.cost) + v.out; if (Number.isFinite(b.free)) b.free += v.inc - v.out; b.ofw495 = v.inc; }
  }
 } catch (e) { console.error(e); }
 return b;
};
// Пособие и социальная помощь 283 за границей не идут (пенсия и вдовья — как были).
if (B495.ben283) ben283 = function (...a) {
 const z = B495.ben283.apply(this, a);
 try { if (z && abroadAt495(t495()) && (z.ub > 0 || z.assist > 0)) { z.ub = 0; z.assist = 0; z.claim = null; z.own = fin495(z.pension); } } catch (e) {}
 return z;
};

// ---------- Где вы, неделя, работа дома ----------
function heroRow495(t) {
 const c = cur495(); if (!c) return null;
 const D = dest495(c), u = until495(c, t);
 return { at: 'ofw495', until: u, cc: D.cc || null, city: D.city, abroad: true, text: fill495(T495.where, { IN: D.in, W: when495(u) }) };
}
if (B495.heroAt278) heroAt278 = function (tick, ...a) {
 try { const t = tick == null ? (typeof now278 === 'function' ? now278() : t495()) : tick; if (abroadAt495(t)) return heroRow495(t); } catch (e) {}
 return B495.heroAt278.call(this, tick, ...a);
};
if (B495.heroBlock278) heroBlock278 = function (tick, ...a) { try { const h = heroAt278(tick); if (h && h.at === 'ofw495') return h.text; } catch (e) {} return B495.heroBlock278.call(this, tick, ...a); };
if (B495.heroAway278) heroAway278 = function (tick, ...a) { try { const h = heroAt278(tick); if (h && h.at === 'ofw495') return h.text; } catch (e) {} return B495.heroAway278.call(this, tick, ...a); };
if (B495.tripNow278) tripNow278 = function (...a) { try { if (abroadAt495(t495())) return true; } catch (e) {} return B495.tripNow278.apply(this, a); };
if (B495.heroAway416) heroAway416 = function (t, ...a) {
 try { const T = Number.isFinite(t) ? t : t495(); if (abroadAt495(T)) { const r = heroRow495(T); return { why: 'ofw495', until: r.until, text: r.text }; } } catch (e) {}
 return B495.heroAway416.call(this, t, ...a);
};
function shown495() { return typeof shownTick284 === 'function' ? shownTick284() : t495() + 1; }
if (B495.schedule23) schedule23 = function (...a) {
 const q = B495.schedule23.apply(this, a);
 try {
  if (q && abroadAt495(shown495())) {
   const cut = fin495(q.work) + fin495(q.road) + fin495(q.care);
   q.work = 0; q.road = 0; q.care = 0; q.ofw495 = C495.hours;
   if (Number.isFinite(q.total)) q.total += C495.hours - cut;
  }
 } catch (e) { console.error(e); }
 return q;
};
if (B495.week276) week276 = function (...a) {
 const w = B495.week276.apply(this, a);
 try {
  if (w && Array.isArray(w.lines) && abroadAt495(shown495())) {
   const h = C495.hours, i = w.lines.findIndex(l => l.key === 'other');
   if (i >= 0) { const rest = fin495(w.lines[i].hours) - h; if (Math.abs(rest) < .05) w.lines.splice(i, 1); else w.lines[i].hours = rest; }
   const j = w.lines.findIndex(l => l.kind === 'commitment' && l.key !== 'work' && l.key !== 'study');
   w.lines.splice(j < 0 ? w.lines.length : j, 0, { key: 'ofw495', label: fill495(T495.week, { CITY: city495(cur495()) }), hours: h, kind: 'commitment', lighten: '', area: 'work' });
  }
 } catch (e) { console.error(e); }
 return w;
};
function jobWhy495() {
 const c = cur495(); if (!on495() || !mine495c(c) || !active495(c)) return '';
 const T = t495();
 if (c.st === 'wait') return T495.jobWhyWait;
 if (seg495(c, T) === 'leave') return fill495(T495.jobWhyLeave, { D: when495(nextGo495(c, T) ?? T) });
 return fill495(T495.jobWhy, { D: untilWord495(until495(c, T) - 1) });
}
if (B495.jobEligibility16) jobEligibility16 = function (...a) {
 const r = B495.jobEligibility16.apply(this, a);
 try { const w = jobWhy495(); if (w && r && Array.isArray(r.why) && !r.why.includes(w)) r.why.push(w); } catch (e) {}
 return r;
};
if (B495.inboundOffer) inboundOffer = function (...a) { try { if (jobWhy495()) return null; } catch (e) {} return B495.inboundOffer.apply(this, a); };
if (B495.backgroundJobSearch78) backgroundJobSearch78 = function (...a) { try { if (jobWhy495()) return; } catch (e) {} return B495.backgroundJobSearch78.apply(this, a); };
// Партнёр за границей вместе с вами не «в паре дома»: месячный шанс беременности пары не бросается.
if (B495.pregnancyChance) pregnancyChance = function (p, explicit = false, ...a) {
 if (!explicit && abroadAt495(t495())) return;
 return B495.pregnancyChance.call(this, p, explicit, ...a);
};
// 410: партнёр и тот, с кем ваши дети, сами на заработки не уезжают, пока вы там; агентство 410 не зовёт.
if (B495.goOk410) goOk410 = function (p, T, ...a) {
 try { const c = cur495(); if (on495() && c && active495(c) && p && (p.id === c.carer || p === partnerHome495())) return false; } catch (e) {}
 return B495.goOk410.call(this, p, T, ...a);
};
if (B495.offerBase410) offerBase410 = function (...a) { try { if (liveAt495(t495())) return false; } catch (e) {} return B495.offerBase410.apply(this, a); };
// Окно 410 «Работа за границей»: вариант «Уехать по контракту» — окно 495.
if (typeof ofw410T !== 'undefined' && ofw410T.sc?.offer?.o && !ofw410T.sc.offer.o.some(o => o.id === 'c495'))
 ofw410T.sc.offer.o.splice(1, 0, { id: 'c495', l: T495.offerBtn || 'Уехать по контракту', h: T495.offerBtnHint || '', fx: {}, out: '' });
if (B495.why410) why410 = function (q, d, o, ...a) {
 if (o?.id === 'c495') { if (!on495()) return 'hide'; const w = why495(); return w || ''; }
 return B495.why410.call(this, q, d, o, ...a);
};
if (B495.decide410) decide410 = function (q, d, o, ...a) {
 const out = B495.decide410.call(this, q, d, o, ...a);
 try { if (o?.id === 'c495' && on495()) menu495(); } catch (e) { console.error(e); }
 return out;
};

// ---------- 495 (рецензия): перерыв в работе, «первая работа», пособие, уход «сам», дела дома, свои планы ----------
// Контракт за границей — работа: перерыв 299 (резюме 337, шанс отклика) — 0, пока контракт идёт (и в отпуске между
// контрактами), после возвращения — от конца контракта (как 354 у артиста).
if (B495.gapMonths299) gapMonths299 = function (...a) {
 const m = B495.gapMonths299.apply(this, a);
 try {
  const z = rd495(); if (!on495() || !z || !Number.isFinite(m) || m <= 0) return m;
  const c = z.c, T = t495();
  if (mine495c(c) && active495(c) && (c.st !== 'wait' || T >= c.go)) return 0;
  const last = (z.hist || []).at(-1);
  if (last && Number.isFinite(last.end)) return Math.min(m, Math.max(0, T - last.end));
 } catch (e) {}
 return m;
};
// «Поиск первой работы» 305 — не тому, кто подписал контракт или уже работал по контракту за границей.
if (B495.idleNow305) idleNow305 = function (...a) {
 try { const z = rd495(); if (on495() && z && (active495(z.c) || (z.hist || []).length)) return false; } catch (e) {}
 return B495.idleNow305.apply(this, a);
};
// Работа дома кончилась вылетом: запись «Без пособия по безработице» / «Пособие по безработице» 283 не пишется — вы на
// контракте, пособие за границей и так не идёт (ben283).
if (B495.startClaim283) startClaim283 = function (st, ...r) {
 if (!liveAt495(t495())) return B495.startClaim283.call(this, st, ...r);
 const L = log;
 log = function (title, ...x) { if (title === 'Без пособия по безработице' || title === 'Пособие по безработице') return; return L.call(this, title, ...x); };
 try { return B495.startClaim283.call(this, st, ...r); } finally { if (log !== L) log = L; }
};
// Помогать пожилому близкому «самому» из-за границы нельзя — как в поездке (договорённость встаёт на паузу, 58).
if (B495.elderCareAvailable58) elderCareAvailable58 = function (p, care, ...a) {
 const r = B495.elderCareAvailable58.apply(this, arguments);
 try { if (r && abroadAt495(t495())) { const cr = care !== undefined ? care : p?.aging58?.care; if (cr?.mode === 'self') return false; } } catch (e) {}
 return r;
};
// Запасной замок (как 417): пока контракт держит, дела с часами дома не начать (учёба, своё дело, практика, клуб);
// без часов (общежитие, переезд) — только пока вы за границей. Аренда и покупка жилья — можно: семья живёт дома.
function lockNote495() { try { if (typeof quiet403 === 'function' && quiet403()) return; const w = jobWhy495(); if (w) toast(w + '.'); } catch (e) {} }
for (const k of ['joinClub19', 'start343', 'startEnterprise152', 'studyStart16', 'enterDorm68', 'queueMove68']) {
 const f = B495[k]; if (!f) continue;
 const now = k === 'enterDorm68' || k === 'queueMove68';
 window[k] = function (...a) {
  try { if (now ? abroadAt495(t495()) : held495(t495())) { lockNote495(); return false; } } catch (e) { console.error(e); }
  return f.apply(this, a);
 };
}
// Свои планы 385/412 не задумываются, если их шаг придётся на месяцы контракта (как служба и стража 420).
try { if (typeof cfg420 !== 'undefined' && Array.isArray(cfg420.awayWhy) && !cfg420.awayWhy.includes('ofw495')) cfg420.awayWhy.push('ofw495'); } catch (e) {}

// ---------- Окна ----------
function offerLabel495(o) { return fill495(T495.offer, { JOB: cap495(job495({ j: o.j, g: s.gender === 'f' ? 'f' : 'm' })), IN: dest495(o).in, X: money495(netOf495(o.inc)) }); }
function menu495() {
 if (!on495()) return;
 const c = cur495();
 if (c && active495(c)) return status495();
 const w = why495(), offers = w ? [] : offers495(), fee = fee495();
 const opts = offers.map((o, i) => ({ label: offerLabel495(o), hint: fill495(T495.offerHint, { M: mWords495(o.len), F: money495(fee) }), fn: () => conf495(i) }));
 if (!offers.length) opts.push({ label: T495.close, hint: w || T495.why.none, disabled: false, fn: () => {} });
 else opts.push({ label: T495.close, fn: () => {} });
 return show(T495.head, (w ? w + '. ' : '') + T495.intro, opts);
}
function conf495(i) {
 const o = offers495()[i]; if (!o || why495()) return menu495();
 const fee = fee495(), lp = loanPlan495(fee, o.inc), T = t495(), g = s.gender === 'f' ? 'f' : 'm';
 const c0 = { d: o.d, j: o.j, g, len: o.len, inc: o.inc, o: s.country, vac: 2 };
 const tk = tok495(c0, { D: when495(T + C495.prep), K: '' });
 let text = fill495(T495.conf, tk);
 const kids = kidsCare495();
 if (kids.length) { const K = carer495(); tk.K = K ? (T495.keep[K.role] || '') + (K.role === 'Партнер' ? '' : ' — ' + given495(K)) : ''; text += fill495(T495.confKids, tk); }
 if (s.job) text += T495.confJob;
 const enough = cash495() >= fee;
 return show(fill495(T495.confHead, { JOB: cap495(job495(c0)), IN: dest495(c0).in }), text, [
  { label: fill495(T495.payNow, { X: money495(fee) }), hint: enough ? T495.payNowHint : T495.why.money, disabled: !enough, why: enough ? undefined : T495.why.money, fn: () => { if (go495(o, 'now')) after495(); } },
  { label: fill495(T495.payLoan, { N: lp.dm, X: money495(lp.dp) }), hint: T495.payLoanHint, fn: () => { if (go495(o, 'loan')) after495(); } },
  { label: T495.back, fn: () => menu495() }
 ]);
}
function after495() { try { if (typeof save === 'function') save(); } catch (e) {} }
function status495() {
 const c = cur495(); if (!c) return menu495();
 const T = t495(), R = T495.stRows, g = seg495(c, T), rows = [];
 const add = (k, v) => rows.push(k + ': ' + v);
 add(R.where, g === 'leave' ? fill495(T495.stLeave, { D: when495(c.v1) }) : c.st === 'wait' ? when495(c.go) + ' — вылет' : cap495(dest495(c).in));
 add(R.job, cap495(job495(c)));
 if (c.st === 'on') add(R.until, untilWord495(c.t1 - 1));
 add(R.n, fill495(T495.stNth, { A: Math.max(1, fin495(c.n, 1)) }));
 add(R.net, money495(netOf495(fin495(c.inc)) * fx495(c.o, s.country)) + '/мес.');
 if (fin495(c.dm) > 0 && T < fin495(c.dS) + c.dm) add(R.debt, fill495(T495.stDebt, { X: money495(fin495(c.dp) * fx495(c.o, s.country)), D: untilWord495(fin495(c.dS) + c.dm - 1) }));
 const hp = helpTo495(c);
 add(R.help, hp ? money495(fin495(c.help.amt) * fx495(c.o, s.country)) + '/мес. · ' + given495(hp) : T495.stHelpNone);
 if (c.carer) add(R.kids, keepWord495(c));
 if (fin495(c.tot) > 0) add(R.tot, yrs495(Math.max(1, Math.round(fin495(c.tot) / 12))));
 const opts = [];
 const net = netOf495(fin495(c.inc));
 for (const p of (s.people || []).filter(q => alive495(q) && ['Мать', 'Отец'].includes(q.role) && !lives495(q))) {
  if (hp === p) { opts.push({ label: fill495(T495.helpStop, { R: T495.roles[p.role] || given495(p) }), fn: () => { c.help = null; } }); continue; }
  for (const k of C495.help) {
   const v = nice495(net * k);
   opts.push({ label: fill495(T495.helpBtn, { R: T495.roles[p.role] || given495(p), X: money495(v * fx495(c.o, s.country)) }), hint: T495.helpBtnHint, fn: () => {
    c.help = { id: p.id, amt: v };
    rec495(fill495(T495.rec.helpT, { N: given495(p) }), fill495(T495.rec.help, { R: T495.roles[p.role] || given495(p), X: money495(v * fx495(c.o, s.country)) }));
   } });
  }
 }
 if (c.st === 'on' && c.ren == null) {
  const old = !renAge495(c), w = old ? fill495(T495.why.renewAge, { A: C495.maxAge }) : '';
  opts.push({ label: fill495(T495.renewYes, { M: mWords495(len495(c)) }), hint: w || T495.renewYesHint, disabled: old, why: w || undefined, fn: () => renew495(true) });
  opts.push({ label: T495.renewNo, hint: T495.renewNoHint, fn: () => renew495(false) });
 } else if (c.st === 'on') rows.push(fill495(T495.renewSet, { T: c.ren ? T495.renewSetYes : T495.renewSetNo }));
 opts.push({ label: T495.close, fn: () => {} });
 return show(fill495(T495.stHead, { CITY: city495(c) || cap495(dest495(c).in) }), rows.join(' · '), opts);
}
function renew495(yes) {
 const c = cur495(); if (!c || c.st !== 'on') return;
 if (yes && !renAge495(c)) return;
 c.ren = !!yes;
 const o = tok495(c);
 rec495(yes ? T495.rec.renewYesT : T495.rec.renewNoT, fill495(yes ? T495.rec.renewYes : T495.rec.renewNo, o));
}
// Сцены (окно очереди 'ofw495').
function data495(q) {
 const c = cur495(); if (!on495() || !c || seg495(c, t495()) !== 'abroad') return null;
 if (q.cn != null && q.cn !== c.nAll) return null;
 if (q.k === 'renew') return c.st === 'on' && c.ren == null ? { c, p: null } : null;
 if (q.k === 'call') { const p = person495(q.n); return alive495(p) ? { c, p } : null; }
 if (q.k === 'box') return { c, p: null };
 return null;
}
function boxCost495(c) { return nice495(netOf495(fin495(c.inc)) * C495.scene.box * fx495(c.o, s.country)); }
function openWin495(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !on495()) return skip();
 let d = null; try { d = data495(q); } catch (e) { console.error(e); d = null; }
 if (!d) return skip();
 const z = st495();
 if (q.shown495 == null) { q.shown495 = t495(); if (q.k !== 'renew') { z.last = t495(); z.nS = fin495(z.nS) + 1; } }
 const S = T495.sc[q.k], c = d.c, p = d.p, g = { n: p?.gender };
 const tk = tok495(c, { N: given495(p), X: money495(boxCost495(c)) });
 const opts = S.o.map(o => {
  const cost = q.k === 'box' && o.id === 'send' ? boxCost495(c) : 0;
  const w = cost > 0 && cash495() < cost ? T495.why.boxMoney : q.k === 'renew' && o.id === 'yes' && !renAge495(c) ? fill495(T495.why.renewAge, { A: C495.maxAge }) : '';
  const no = !!w;
  return { label: fill495(o.l, tk, g), hint: no ? w : fill495(o.h, tk, g), disabled: no, why: no ? w : undefined, noTry351: true,
   fn: () => { if (s.pending[0] !== q) return; s.pending.shift(); decideWin495(q, d, o, cost); } };
 });
 const text = cap495(fill495(pick495(S.text, 'tx|' + q.k + '|' + q.t), tk, g));
 return show(fill495(S.head, tk, g), text, opts);
}
function decideWin495(q, d, o, cost) {
 const c = d.c, p = d.p, S = T495.sc[q.k], T = t495(), z = st495(), tk = tok495(c, { N: given495(p), X: money495(cost) }), g = { n: p?.gender };
 if (q.k === 'renew') { renew495(o.id === 'yes'); return; }
 if (q.k === 'call') {
  const e = o.id === 'long' ? C495.fx.callLong : C495.fx.callShort;
  fxRel495(p, e, 'call|' + T); fxHero495(e);
 }
 if (q.k === 'box') {
  z.seen['box|' + c.nAll] = T;
  if (o.id === 'send') {
   const ok = typeof spend231 === 'function' ? spend231(cost, 'Коробка домой', 'ofw495box:' + T) : (s.cash -= cost, true);
   if (ok === false) return;
   for (const x of kidsHome495()) fxRel495(x, C495.fx.box, 'box|' + T);
   const P = partnerHome495(); if (P) fxRel495(P, C495.fx.box, 'boxP|' + T);
   fxHero495({ mood: C495.fx.box.mood });
  } else { for (const x of kidsHome495()) fxRel495(x, C495.fx.noBox, 'nobox|' + T); }
 }
 if (o.out && S.rec) rec495(fill495(S.rec, tk, g), cap495(fill495(o.out, tk, g)), false, 'Семья');
}

// ---------- Семейные окна ждут окна 495 ----------
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || (on495() && mine495()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}

// ---------- «Найти действие», продолжение, записи ----------
if (B495.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B495.actionCatalog24.apply(this, a);
 try {
  if (on495() && s.age >= 18 && (row495(s.country) || cur495())) {
   const c = cur495(), w = c && active495(c) ? '' : why495();
   list.push({ id: 'ofw495', group: 'Работа', label: T495.act, keywords: T495.actKeys, reason: w, fn: () => menu495() });
  }
 } catch (e) { console.error(e); }
 return list;
};
if (B495.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B495.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.ofw495) delete F.ofw495; } catch (e) { console.error(e); }
 return out;
};
if (B495.mustFree277) mustFree277 = function (title, ...a) {
 try { if (typeof ctx277 !== 'undefined' && Array.isArray(ctx277) && ctx277.includes('ofw495m')) return true; } catch (e) {}
 return B495.mustFree277.call(this, title, ...a);
};
