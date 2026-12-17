// 278 «Где сейчас люди» (where278-data.js — числа, каникулы по 25 странам и слова).
// Одна чистая функция where278(p, tick) → {at, until, why, text}: at — home / trip / camp / hospital / jail / away289 /
// far / moved / dead поверх того, что игра уже хранит (custody145, parentHealth143, лагерь family54/307, awayLong289,
// поездка героя с человеком travel52, передержка pets38 — хозяин уезжает, далеко far27543), и свой журнал s.where278:
// отпуска, командировки, поездки к родне, долгие поездки и больницы людей вашего круга (близкие, друзья, родня —
// не все люди мира), с возвращением. Журнал заводит и дописывает только месяц (по h2752, без Math.random), на
// horizon месяцев вперёд; отрисовка и окна ничего не пишут.
// Все выборки, которые зовут человека (приглашения social49, встречи meeting53, поводы events54, приглашения на
// свидание, каталог с другом, попутчики и гости поездки, присмотр за питомцем, хозяин визита), сначала смотрят
// where278: недоступного не зовут, у серой кнопки — причина («Нина в отпуске — Лиссабон, вернётся в апреле»).
// Пока вы на языковой программе (и в месяц поездки за границу) дома не зовут — кроме прощания и поводов родни (275.23).
// Местные события, заметки и каталог молчат только в месяц самой поездки, а не всё время, пока она в планах.
// 278.1 (возвращения записями, «не остаться ли с бабушкой») — следующей сборкой: точка — w278Return (сейчас пустая).

const B278 = {};
for (const k of ['socialHosts49', 'socialInvite49', 'socialAvailable49', 'friendDisappointed239', 'meetingWhy53', 'meetingValid53',
 'occasionHosts54', 'offerOccasion54', 'inviteOk27584', 'pendingValid05', 'catalogFriend245', 'catalogAvailable245', 'lifeNote105',
 'localEvent99', 'decisionActive24', 'travelWhy52', 'travelDepartureWhy52', 'petHelpers57', 'visitHostWhy62', 'autonomousMonth',
 'transformLife274', 'makeSittingOffer38', 'teenWhy68', 'personBuild2731', 'circleInvite48', 'circleAvailable48', 'hostEligible53',
 'offerTravel53'])
 B278[k] = typeof window[k] === 'function' ? window[k] : null;

const C278 = where278Cfg, T278 = where278T;

function now278() { return s?.clock?.ticks ?? 0; }
function h278(k) { return typeof h2752 === 'function' ? h2752('278|' + k) : .5; }
function pick278(list, k) { return list?.length ? list[Math.floor(h278(k) * list.length) % list.length] : undefined; }
// Календарь тика. Внутри хода месяца (autonomousMonth) тик уже новый, а s.clock.month ещё прежний (как в 307):
// обёртка ставит phase278 = 1, и месяц тика считается тем, что будет на экране после хода.
let phase278 = 0;
function phaseNow278() { let m = phase278; try { if (!m && typeof inMonth307 === 'function' && inMonth307()) m = 1; } catch (e) {} return m; }
function cal278(t) {
 const n = (s.year || 0) * 12 + (s.clock?.month || 0) + t - now278() + phaseNow278();
 return { year: Math.floor(n / 12), month: ((n % 12) + 12) % 12 };
}
function mname278(t, forms) {
 const d = cal278(t), m = typeof months !== 'undefined' ? months[d.month] : '';
 return (forms && forms[m] || String(m).toLowerCase()) + (d.year !== s.year ? ' ' + d.year : '');
}
function when278(t) { return 'в ' + mname278(t, typeof monthIn273 !== 'undefined' ? monthIn273 : null); }
function since278(t) { return 'с ' + mname278(t, typeof monthOf273 !== 'undefined' ? monthOf273 : null); }
function fill278(text, p, o = {}) {
 return String(text || '').replace(/\{N\}/g, p?.name || '').replace(/\{C\}/g, o.C || '').replace(/\{W\}/g, o.W || '').replace(/\{S\}/g, o.S || '')
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => p?.gender === 'f' ? b : a);
}
// Город героя без ensureHome (residenceCity его зовёт): where278 только читает.
function city278() { try { return typeof fallbackCity62 === 'function' ? fallbackCity62(s.country, s.housing?.city, c().city) : s?.housing?.city || c().city; } catch (e) { return s?.housing?.city || ''; } }

// ---------- Где человек ----------
function heroTripAt278(tr, t) { return !!tr && (tr.status === 'away' && tr.departed === t || ['planned', 'approved'].includes(tr.status) && tr.departure === t); }
function camp278(p, t) {
 for (const cp of s.family54?.camps || []) {
  if (!cp || cp.child !== p.id || cp.v307?.fmt === 'day') continue;
  const a = cp.departed ?? cp.departure, b = cp.ends ?? (a != null ? a + 1 : null);
  if (a != null && b != null) { if (['planned', 'documents', 'away'].includes(cp.status) && a <= t && t < b) return { cp, b }; }
  else if (cp.status === 'away' && cp.ends > t) return { cp, b: cp.ends };
 }
 return null;
}
// Передержка: хозяин уезжает на срок передержки (принята — с её начала; отказ или срок ответа вышел — всё равно уезжает).
function sitWin278(q) {
 if (!q) return null;
 if (q.start != null && q.end != null) return [q.start, q.end];
 if (q.status === 'declined' || q.status === 'expired') { const a = (q.decided ?? q.expires ?? q.created) + 1; return [a, a + (q.duration || 1)]; }
 return null;
}
function sitDest278(q, p) {
 const abroad = h278('sitabr|' + q.id) < .4, own = p.country || s.country;
 const cc = abroad ? pick278(liveCountries357(Object.keys(countries)).filter(c => c !== own && cities[c]?.length), 'sitcc|' + q.id) || own : own;
 const list = (cities[cc] || []).filter(c => cc !== own || c !== p.city18);
 return { cc, city: pick278(list, 'sitcity|' + q.id) || countries[cc]?.name || '' };
}
function sit278(p, t) {
 for (const q of s.pet38?.sitting || []) {
  if (!q || q.owner !== p.id) continue;
  const w = sitWin278(q);
  if (w && w[0] <= t && t < w[1]) return { q, a: w[0], b: w[1], ...sitDest278(q, p) };
 }
 return null;
}
function entry278(id, t) {
 for (const e of s.where278?.list || []) if (e.id === id && e.k !== 'mv' && e.a <= t && t < e.b) return e;
 return null;
}
function moved278(id, t) {
 for (const e of s.where278?.list || []) if (e.id === id && e.k === 'mv' && e.a <= t && t < e.b) return e;
 return null;
}
function far278(p) {
 if (p.country !== s.country) return true;
 return !!p.city18 && p.city18 !== city278();
}
function raw278(p, t) {
 if (p.alive === false) return { at: 'dead', until: null, why: 'dead' };
 const cu = p.custody145;
 if (cu && cu.status === 'serving' && (cu.life || cu.ends > t)) return { at: 'jail', until: cu.life ? null : cu.ends, why: 'custody145' };
 const ph = p.parentHealth143;
 if (ph && ph.careUnavailableUntil > t) return { at: 'hospital', until: ph.careUnavailableUntil, why: 'parentHealth143' };
 const cm = camp278(p, t);
 if (cm) return { at: 'camp', until: cm.b, why: 'camp' };
 const aw = p.teen289?.away;
 if (aw && aw.long && t < aw.until) return { at: 'away289', until: aw.until, why: 'childhood289', gid: aw.at === 'grandma' ? aw.gid : null };
 // Передержка и свой отъезд из журнала — раньше поездки с вами: попутчик, который сам уезжает, занят (partyBusy278).
 const st = sit278(p, t);
 if (st) return { at: 'trip', kind: 'sit', until: st.b, cc: st.cc, city: st.city, why: 'pets38' };
 // Журнал уступает уже назначенному с вами (встреча, приглашение, поездка вместе, передержка, каталог):
 // человек, с которым договорились, свой отпуск на эти месяцы не ставит и не уезжает посреди договорённости.
 const e = entry278(p.id, t);
 if (e && !committed278(p, e.a, e.b)) return e.k === 'hosp' ? { at: 'hospital', kind: 'hosp', until: e.b, why: 'where278' } : { at: 'trip', kind: e.k, until: e.b, cc: e.cc, city: e.city, why: 'where278' };
 for (const tr of s.travel52?.trips || []) {
  if (!heroTripAt278(tr, t)) continue;
  let ids = [];
  try { ids = partyIds53(tr); } catch (e) { ids = [tr.companion].filter(Boolean); }
  if (ids.includes(p.id)) return { at: 'trip', withHero: tr.id, until: t + 1, cc: tr.country, city: tr.city, why: 'travel52' };
 }
 if (far278(p)) {
  const mv = moved278(p.id, t);
  return mv ? { at: 'moved', until: mv.b, cc: p.country, city: p.city18, why: 'moved' } : { at: 'far', until: null, cc: p.country, city: p.city18, why: 'far' };
 }
 return { at: 'home', until: null, why: '' };
}
function text278(p, w) {
 const T = T278, o = { C: w.city || countries[w.cc]?.name || '', W: w.until != null ? when278(w.until) : '' };
 switch (w.at) {
  case 'dead': return T.dead;
  case 'jail': return fill278(w.until != null ? T.jailUntil : T.jail, p, o);
  case 'hospital': return fill278(w.until != null ? T.hospUntil : T.hosp, p, o);
  case 'camp': return fill278(T.camp, p, o);
  case 'away289': { const g = w.gid && s.people.find(x => x.id === w.gid); return fill278(w.gid ? (g?.gender === 'm' ? T.grandpa : T.grandma) : T.awayKid, p, o); }
  case 'trip': return fill278(w.withHero ? T.withHero : T[w.kind] || T.sit, p, o);
  case 'moved': return fill278(T.moved, p, o);
  case 'far': { /* 275.90: страна — с предлогом («живёт во Франции») */ let S = 'в другой стране'; try { if (w.cc !== s.country && typeof inCountry27536 === 'function' && countries[w.cc]) S = inCountry27536(w.cc) || S; } catch (e) {} return fill278(w.cc !== s.country ? T.farCountry : T.farCity, p, { ...o, S }); }
 }
 return '';
}
// Герой: языковая программа, поездка (месяц отъезда), лагерь, под стражей.
function heroAt278(tick) {
 const t = tick == null ? now278() : tick, T = T278;
 if (!s || s.dead) return { at: 'dead', until: null, text: '' };
 if (t === now278() && typeof courtCustody94 === 'function' && courtCustody94()) return { at: 'jail', until: null, text: T.heroJail };
 for (const x of s.languageStays53?.trips || []) {
  if (x && x.status === 'away' && x.departed != null && x.departed <= t && t < x.ends)
   return { at: 'lang', until: x.ends, cc: x.country, abroad: true, text: fill278(T.heroLang, null, { C: countries[x.country]?.name || '', W: when278(x.ends) }) };
 }
 for (const tr of s.travel52?.trips || []) {
  if (heroTripAt278(tr, t)) return { at: 'trip', until: t + 1, cc: tr.country, city: tr.city, abroad: tr.country !== (tr.home || s.country), text: fill278(T.heroTrip, null, { C: tr.city || countries[tr.country]?.name || '' }) };
 }
 for (const pl of s.camps307?.hero?.plans || []) {
  if (pl && pl.status === 'away' && (pl.departed === t || pl.departed <= t && t < pl.ends)) return { at: 'camp', until: pl.ends, text: T.heroCamp };
 }
 return { at: 'home', until: null, text: '' };
}
function where278(p, tick) {
 if (!p || !s) return null;
 const t = tick == null ? now278() : tick;
 if (p === s || p.id === 'player') return heroAt278(t);
 const w = raw278(p, t);
 w.text = text278(p, w);
 return w;
}
const busyAt278 = ['dead', 'jail', 'hospital', 'camp', 'away289', 'trip'];
// Человек недоступен, чтобы его позвать: текст причины или ''. Поездка с вами — не помеха.
function busy278(p, tick) {
 if (!p || !s || p.id === 'player') return '';
 const w = where278(p, tick);
 if (!w || !busyAt278.includes(w.at) || w.withHero) return '';
 return w.text;
}
// Когда сможет: первый месяц с tick, когда человек не занят (в пределах scan).
function free278(p, tick) {
 const t0 = tick == null ? now278() : tick;
 for (let t = t0; t <= t0 + C278.scan; t++) if (!busy278(p, t)) return t;
 return null;
}
function busyFree278(p, tick) {
 const b = busy278(p, tick);
 if (!b) return '';
 const w = where278(p, tick);
 if (['dead', 'jail'].includes(w.at)) return b;
 const f = free278(p, tick);
 return f != null && f > tick && w.at === 'trip' ? b + '; ' + fill278(T278.can, p, { S: since278(f) }) : b;
}
// Герой не дома: для встреч (языковая программа, лагерь, под стражей) и для приглашений (ещё месяц поездки за границу).
function heroBlock278(tick) { const h = heroAt278(tick); return ['lang', 'jail', 'camp'].includes(h.at) ? h.text : ''; }
function heroAway278(tick) { const h = heroAt278(tick); return ['lang', 'jail', 'camp'].includes(h.at) || h.at === 'trip' && h.abroad ? h.text : ''; }
// Для местных событий: герой уехал сейчас (месяц поездки или языковая программа), а не «поездка в планах».
function tripNow278() { const h = heroAt278(); return h.at === 'trip' || h.at === 'lang'; }
function withTripNow278(fn) {
 return function (...a) {
  const T = travelActive52;
  travelActive52 = function () { if (!tripNow278()) return null; const r = T(); return r || { status: 'away', where278: true }; };
  try { return fn.apply(this, a); } finally { travelActive52 = T; }
 };
}
// 278.1: запись о возвращении человека (сейчас не пишется — точка для следующей сборки).
function w278Return(e) { return null; }

// ---------- Журнал: свои отъезды людей круга ----------
function lives278(p) {
 try { if (typeof sv27575 !== 'undefined' && sv27575.livesWith) return !!sv27575.livesWith(p); } catch (e) {}
 const h = s.housing || {};
 return ['parents', 'host'].includes(h.mode) && h.occupant === p.id || p.role === 'Партнер' && !!p.cohabit;
}
function circle278() {
 const out = [], city = city278();
 for (const p of s.people || []) {
  if (!p || p.alive === false || p.id === 'player' || !(p.age >= 18) || p.country !== s.country || p.city18 && p.city18 !== city) continue;
  // Дешёвое — первым: роль и близость, потом родство, архив 275.27, и последним — живёт ли с вами.
  if (!(['Друг', 'Партнер'].includes(p.role) || (p.bond || 0) >= C278.bond)) {
   let kin = false;
   try { kin = typeof kinTree27590 === 'function' ? kinTree27590(p) : typeof relative2757 === 'function' && !!relative2757(p); } catch (e) {} // 275.90: родня — по древу
   if (!kin) continue;
  }
  out.push(p);
 }
 // Архив 275.27 и «живёт с вами» — дорогие: проверяем по порядку близости, пока круг не наберётся.
 out.sort((a, b) => (b.bond || 0) - (a.bond || 0) || String(a.id).localeCompare(String(b.id)));
 const res = [];
 for (const p of out) {
  if (res.length >= C278.circle) break;
  try { if (typeof archived27527 === 'function' && archived27527(p)) continue; } catch (e) {}
  if (lives278(p)) continue;
  res.push(p);
 }
 return res;
}
function work278(p) {
 if (!(p.age >= 18) || p.age >= C278.retireAge) return false;
 if (p.bio27?.job) return true;
 const o = String(p.occupation || '');
 return !!o && !/поиск|не работа|учится|учёба|учеба|пенсия|школ|детский сад|студент/i.test(o);
}
function study278(p) { const o = String(p.occupation || ''); return !!p.bio27?.study || /учится|учёба|учеба|студент/i.test(o); }
function schoolKids278() {
 const set = new Set();
 for (const k of s.people || []) if (k && k.alive !== false && k.age >= 6 && k.age < 18) for (const id of k.bio27?.parents || []) set.add(id);
 return set;
}
function hol278(cc) {
 const h = where278Holidays[cc];
 if (h) return h;
 return where278South.includes(cc) ? { school: [0, 11], peak: [0, 11], c: 'C' } : { school: [6, 7], peak: [6, 7], c: 'C' };
}
function hospRate278(age) { let r = 0; for (const [a, v] of C278.hosp) if (age >= a) r = v; return r; }
// Вероятности отъезда, начинающегося в месяц u.
function odds278(p, u, kids) {
 const m = cal278(u).month, H = hol278(p.country), work = work278(p);
 let vac = work ? C278.vac : C278.vacRet;
 if (kids || study278(p)) vac = H.school.includes(m) ? vac / H.school.length : 0;
 else vac = H.peak.includes(m) ? vac * C278.peakShare / H.peak.length : vac * (1 - C278.peakShare) / (12 - H.peak.length);
 // Родители героя в больницу журнала не ложатся: у них своя parentHealth143 и окна 311.
 const parent = ['Мать', 'Отец'].includes(p.role);
 return [['hosp', parent ? 0 : hospRate278(p.age || 0) / 12], ['vac', vac], ['biz', work && p.age >= 22 && p.age < 65 ? C278.biz / 12 : 0], ['kin', C278.kin / 12], ['long', kids ? 0 : C278.long / 12]];
}
function dest278(p, k, u) {
 const own = p.country || s.country, key = p.id + '|' + u;
 if (k === 'hosp') return { cc: own, city: p.city18 || '' };
 const abroad = k === 'long' || k === 'vac' && h278('abr|' + key) < C278.abroad || k === 'biz' && h278('babr|' + key) < C278.bizAbroad;
 const cc = abroad ? pick278(liveCountries357(Object.keys(countries)).filter(c => c !== own && cities[c]?.length), 'cc|' + key) || own : own;
 const list = (cities[cc] || []).filter(c => cc !== own || c !== p.city18);
 return { cc, city: pick278(list, 'city|' + key) || countries[cc]?.name || '' };
}
// Что у вас с человеком уже назначено на эти месяцы: туда свой отъезд не ставится.
function committed278(p, a, b) {
 const id = p.id, open = st => !['completed', 'cancelled', 'archived'].includes(st);
 for (const t of s.clock?.tasks || []) {
  if (!t || !open(t.state)) continue;
  if ([t.person53, t.person54, t.person, t.personId, t.host, t.candidateId, t.person49].includes(id)) return true;
 }
 for (const q of s.social49?.invitations || []) if (['offered', 'active'].includes(q.status) && (q.host === id || (q.members || []).includes(id))) return true;
 for (const q of s.events54?.invitations || []) if (['offered', 'active', 'accepted'].includes(q.status) && q.host === id) return true;
 for (const q of s.familyTravel53?.invitations || []) if (q.status === 'offered' && q.host === id) return true;
 for (const q of s.initiatives68?.offers || []) if (q.status === 'offered' && q.person === id) return true;
 for (const q of s.pending || []) if (q && (q.id === id || q.personId === id)) return true;
 for (const tr of s.travel52?.trips || []) {
  if (!['planned', 'requested', 'approved', 'away'].includes(tr.status)) continue;
  let ids = [];
  try { ids = partyIds53(tr); } catch (e) { ids = [tr.companion].filter(Boolean); }
  if (ids.includes(id) && tr.departure >= a - 1 && tr.departure < b + 1) return true;
 }
 for (const q of s.pet38?.sitting || []) if (q.owner === id && ['offered', 'active'].includes(q.status)) return true;
 for (const q of s.catalog245?.events || []) if (q && q.status === 'scheduled' && (q.person === id || q.personId === id)) return true;
 return false;
}
function overlap278(id, a, b) {
 for (const e of s.where278?.list || []) if (e.id === id && e.k !== 'mv' && e.a < b && a < e.b) return true;
 return false;
}
function busyRange278(p, a, b) {
 for (let t = a; t < b; t++) { const w = raw278(p, t); if (w.at !== 'home' && w.at !== 'far') return true; }
 return false;
}
function plan278(p, st, T, kids) {
 const from = Math.max(T + 1, (st.done[p.id] ?? T) + 1), to = T + C278.horizon;
 for (let u = from; u <= to; u++) {
  if (overlap278(p.id, u, u + 1)) continue;
  const r = h278('m|' + p.id + '|' + u);
  let acc = 0, k = null;
  for (const [kind, pr] of odds278(p, u, kids)) { acc += pr; if (r < acc) { k = kind; break; } }
  if (!k) continue;
  const d = h278('d|' + p.id + '|' + u), dur = k === 'long' ? (d < .5 ? 2 : 3) : k === 'vac' && !work278(p) && p.age >= C278.retireAge && d < .3 ? 2 : 1;
  const a = u, b = u + dur;
  if (overlap278(p.id, a, b) || busyRange278(p, a, b) || committed278(p, a, b)) continue;
  const dst = dest278(p, k, u);
  st.list.push({ id: p.id, k, a, b, cc: dst.cc, city: dst.city });
 }
 st.done[p.id] = to;
}
function state278() { return s.where278 ??= { v: 1, t: -1, list: [], done: {}, loc: {} }; }
function month278() {
 if (!s || s.dead || !Array.isArray(s.people)) return;
 const T = now278(), st = state278();
 if (st.t >= T) return;
 st.t = T;
 const alive = new Set(s.people.filter(p => p && p.alive !== false).map(p => p.id));
 st.list = (st.list || []).filter(e => e && e.b > T - C278.keep && alive.has(e.id));
 st.done ??= {}; st.loc ??= {};
 const circle = circle278(), ids = new Set(circle.map(p => p.id)), kids = schoolKids278();
 // Переехал: был в кругу у вас в городе, теперь далеко.
 for (const id of Object.keys(st.loc)) {
  const p = s.people.find(x => x.id === id && x.alive !== false), was = st.loc[id];
  if (p && !ids.has(id) && far278(p) && (p.country !== was[0] || p.city18 !== was[1]) && !st.list.some(e => e.id === id && e.k === 'mv' && e.b > T))
   st.list.push({ id, k: 'mv', a: T, b: T + C278.moved, cc: p.country, city: p.city18 || '' });
  if (!ids.has(id)) delete st.loc[id];
 }
 for (const p of circle) { st.loc[p.id] = [p.country, p.city18 || '']; plan278(p, st, T, kids.has(p.id)); }
 for (const id of Object.keys(st.done)) if (!ids.has(id)) delete st.done[id];
 if (st.list.length > C278.list) st.list = st.list.sort((x, y) => x.a - y.a).slice(-C278.list);
}

// ---------- Выборки: недоступного не зовут ----------
if (B278.autonomousMonth) autonomousMonth = function (...a) {
 const ph = phase278;
 phase278 = 1;
 try {
  const r = B278.autonomousMonth.apply(this, a);
  try { month278(); } catch (e) { console.error(e); }
  return r;
 } finally { phase278 = ph; }
};
// Продолжение 274: журнал прежнего героя к новому не переходит (id людей меняются местами).
if (B278.transformLife274) transformLife274 = function (F, O, ...rest) {
 try { return B278.transformLife274.call(this, F, O, ...rest); }
 finally { try { if (F && F !== O && F.where278) delete F.where278; } catch (e) { console.error(e); } }
};
// Приглашения знакомых (social49): кто в отъезде — не зовёт; вы далеко — не зовут; не дошло — никто не обижается.
if (B278.socialHosts49) socialHosts49 = function (...a) {
 const r = B278.socialHosts49.apply(this, a);
 return Array.isArray(r) ? r.filter(p => !busy278(p)) : r;
};
if (B278.socialInvite49) socialInvite49 = function (host, ...a) {
 if (s && heroAway278()) return null;
 if (host && busy278(host)) return null;
 return B278.socialInvite49.call(this, host, ...a);
};
if (B278.socialAvailable49) socialAvailable49 = function (q, ...a) {
 if (!B278.socialAvailable49.call(this, q, ...a)) return false;
 return !heroBlock278() && !busy278(q && living(q.host));
};
if (B278.friendDisappointed239) friendDisappointed239 = function (q, ...a) {
 if (s && (heroAway278() || heroBlock278() || q && busy278(living(q.host)))) return;
 return B278.friendDisappointed239.call(this, q, ...a);
};
// Встречи (meeting53; свидание-инициатива 68 и «Предложить другое» 275.5 смотрят сюда же).
const awaySoc278 = ['Сейчас под стражей', 'Сейчас в больнице'];
if (B278.meetingWhy53) meetingWhy53 = function (p, kind, ...a) {
 const why = B278.meetingWhy53.call(this, p, kind, ...a);
 if (!Array.isArray(why) || !p || !s || s.dead) return why;
 // Встреча идёт в следующем месяце: человек, который уезжает (или ложится в больницу) в следующем, — тоже занят.
 const add = [], h = heroBlock278(), b = p.alive !== false ? busy278(p) || busy278(p, now278() + 1) : '';
 if (h) add.push(h);
 if (b) add.push(b);
 if (!add.length) return why;
 return [...why.filter(w => !(b && awaySoc278.includes(w)) && !add.includes(w)), ...add];
};
if (B278.meetingValid53) meetingValid53 = function (t, ...a) {
 return B278.meetingValid53.call(this, t, ...a) && !busy278(t && living(t.person53));
};
if (B278.teenWhy68) teenWhy68 = function (p, ...a) {
 const why = B278.teenWhy68.call(this, p, ...a);
 if (why || !p || !s) return why;
 return heroBlock278() || busy278(p) || '';
};
// Поводы близких: хозяин в отъезде праздник не устраивает; вы далеко — зовут только родня и на прощание.
let occ278 = 0;
if (B278.occasionHosts54) occasionHosts54 = function (...a) {
 const r = B278.occasionHosts54.apply(this, a);
 if (!Array.isArray(r) || occ278 === 2 || typeof extraHost27523 !== 'undefined' && extraHost27523) return r;
 return r.filter(p => !busy278(p) && (occ278 !== 1 || kin278(p)));
};
function kin278(p) { try { return typeof relative2757 === 'function' ? !!relative2757(p) : ['Мать', 'Отец', 'Брат', 'Сестра', 'Ребенок', 'Сын', 'Дочь'].includes(p?.role); } catch (e) { return false; } }
if (B278.offerOccasion54) offerOccasion54 = function (host, kind, ...a) {
 const o = occ278;
 if (kind === 'funeral') { occ278 = 2; try { return B278.offerOccasion54.call(this, host, kind, ...a); } finally { occ278 = o; } }
 if (s && heroAway278()) {
  if (host && !kin278(host)) return null;
  occ278 = 1; try { return B278.offerOccasion54.call(this, host, kind, ...a); } finally { occ278 = o; }
 }
 return B278.offerOccasion54.call(this, host, kind, ...a);
};
// Приглашение на свидание (очередь romance): кто в отъезде — не зовёт, вы далеко — тоже.
if (B278.inviteOk27584) inviteOk27584 = function (p, ...a) {
 return B278.inviteOk27584.call(this, p, ...a) && !busy278(p) && !heroAway278();
};
if (B278.pendingValid05) pendingValid05 = function (q, ...a) {
 const r = B278.pendingValid05.call(this, q, ...a);
 if (!r || !q || q.type !== 'romance' || !s) return r;
 const p = q.id && living(q.id);
 return !heroAway278() && !(p && busy278(p));
};
if (B278.catalogFriend245) catalogFriend245 = function (p, ...a) {
 return B278.catalogFriend245.call(this, p, ...a) && !busy278(p);
};
// Коллеги и однокурсники (circles48): кто в отъезде, не зовёт поговорить или в проект (на время выбора он «не на месте»).
if (B278.circleInvite48) circleInvite48 = function (...a) {
 if (s && heroAway278()) return null;
 // На время выбора нового коллегу не заводить: circleEncounter48 молчит, circleMember48 — только из тех, кто на месте.
 const L = living, E = typeof circleEncounter48 === 'function' ? circleEncounter48 : null, M = typeof circleMember48 === 'function' ? circleMember48 : null;
 // 275.95: хозяин вашего жилья (родитель, опекун) не «пропадает»: внутри выбора path16 → ensureHome сверяет жильца,
 // и без него вы «снимали жильё» («Жилищная договоренность закончилась»).
 const keep95 = s?.housing?.occupant || null;
 living = function (id) { const p = L(id); return p && id !== keep95 && busy278(p) ? undefined : p; };
 if (E) circleEncounter48 = function () { return null; };
 if (M) circleMember48 = function (sc, mentor = false) {
  const rec = circleRecord48(sc), members = rec.roster.map(id => living(id)).filter(Boolean);
  if (mentor) return members.find(p => p.contexts48?.[sc.key] === 'mentor') || members.find(p => p.age >= s.age + 5) || null;
  return members[rec.meetings % Math.max(1, members.length)] || null;
 };
 try { return B278.circleInvite48.apply(this, a); } finally { living = L; if (E) circleEncounter48 = E; if (M) circleMember48 = M; }
};
if (B278.circleAvailable48) circleAvailable48 = function (q, ...a) {
 return B278.circleAvailable48.call(this, q, ...a) && !busy278(q && living(q.person));
};
// Позвать в поездку (family-travel53): хозяин в отъезде не зовёт, вы далеко — тоже.
// Хозяин поездки: не зовёт, если сам занят сейчас или в ближайшие два месяца (месяц отъезда приглашения).
if (B278.hostEligible53) hostEligible53 = function (p, ...a) { return B278.hostEligible53.call(this, p, ...a) && !busy278(p) && !busy278(p, now278() + 1) && !busy278(p, now278() + 2); };
if (B278.offerTravel53) offerTravel53 = function (...a) { if (s && heroAway278()) return null; return B278.offerTravel53.apply(this, a); };
// Присмотр за питомцем: хозяин, который сам в отъезде или в больнице, не просит.
// Хозяин, у которого с вами уже назначена поездка, тоже не просит.
function tripWith278(id) {
 for (const tr of s.travel52?.trips || []) {
  if (!['planned', 'requested', 'approved', 'away'].includes(tr.status)) continue;
  let ids = [];
  try { ids = partyIds53(tr); } catch (e) { ids = [tr.companion].filter(Boolean); }
  if (ids.includes(id)) return true;
 }
 return false;
}
if (B278.makeSittingOffer38) makeSittingOffer38 = function (owner, ...a) {
 if (owner && (busy278(owner) || tripWith278(owner.id))) return null;
 return B278.makeSittingOffer38.call(this, owner, ...a);
};
// Местные события, заметки и каталог: молчат только в месяц поездки и на языковой программе.
if (B278.catalogAvailable245) catalogAvailable245 = withTripNow278(B278.catalogAvailable245);
if (B278.lifeNote105) lifeNote105 = withTripNow278(B278.lifeNote105);
if (B278.localEvent99) localEvent99 = withTripNow278(B278.localEvent99);
if (B278.decisionActive24) {
 const local278 = withTripNow278(B278.decisionActive24);
 decisionActive24 = function (ref, ...a) { return ref?.kind === 'local99' ? local278.call(this, ref, ...a) : B278.decisionActive24.call(this, ref, ...a); };
}
// Попутчики и гости поездки: свои даты. Черновик — на месяц отъезда, отъезд — на сегодня.
function dep278(d) {
 if (!d) return now278() + 1;
 if (d.departure != null) return d.departure;
 if (d.departure86 != null) return d.departure86;
 try { if (typeof departureMin86 === 'function') return departureMin86(d); } catch (e) {}
 return now278() + 1;
}
function partyBusy278(d, t, trip) {
 let ids = [];
 try { ids = partyIds53(d); } catch (e) { ids = [d.companion].filter(Boolean); }
 const out = [];
 for (const id of ids) {
  const p = living(id);
  if (!p) continue;
  const w = where278(p, t);
  if (!w || !busyAt278.includes(w.at) || w.withHero && (!trip || w.withHero === trip)) continue;
  out.push(busyFree278(p, t));
 }
 return out.filter(Boolean);
}
if (B278.travelWhy52) travelWhy52 = function (d, ...a) {
 const why = B278.travelWhy52.call(this, d, ...a);
 if (!Array.isArray(why) || !d || !s) return why;
 const add = partyBusy278(d, dep278(d), d.editTrip57 || null).filter(w => !why.includes(w));
 return add.length ? [...why, ...add] : why;
};
if (B278.travelDepartureWhy52) travelDepartureWhy52 = function (t, ...a) {
 const why = B278.travelDepartureWhy52.call(this, t, ...a);
 if (why || !t || !s) return why;
 return partyBusy278(t, now278(), t.id)[0] || '';
};
if (B278.petHelpers57) petHelpers57 = function (d, ...a) {
 const r = B278.petHelpers57.call(this, d, ...a);
 if (!Array.isArray(r)) return r;
 const t = dep278(d);
 return r.filter(p => !busy278(p, t));
};
if (B278.visitHostWhy62) visitHostWhy62 = function (d, ...a) {
 const why = B278.visitHostWhy62.call(this, d, ...a);
 if (why || !d?.visit62) return why;
 const p = living(d.visit62);
 return p ? busyFree278(p, dep278(d)) : why;
};
// Карточка человека: где он сейчас — примечанием к строке «Сейчас» (верх карточки на телефоне не растёт).
function short278(p, w) {
 const t = String(w?.text || '').replace(p?.name || '\u0000', '').trim();
 return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
}
if (B278.personBuild2731) personBuild2731 = function (p, ...a) {
 const card = B278.personBuild2731.call(this, p, ...a);
 try {
  if (!card || !Array.isArray(card.rows) || !p || p.alive === false) return card;
  const w = where278(p);
  if (!w || !busyAt278.includes(w.at) || w.at === 'dead' || w.at === 'away289') return card;
  const txt = short278(p, w);
  if (!txt) return card;
  const now = card.rows.find(r => r.label === 'Сейчас');
  if (now) now.note = [txt.charAt(0).toLowerCase() + txt.slice(1), now.note].filter(Boolean).join(' · ');
  else card.rows.push({ label: 'Сейчас', value: txt });
 } catch (e) { console.error(e); }
 return card;
};
