'use strict';
// 390 «Семьи с Севера» (числа и тексты — nk390-data.js, окна очереди — nk390-win.js). План — docs/plans/nk/plan-389.md,
// тексты одобрены владелицей 20.12. Без страны КНДР в реестре: происхождение 'северокорейское' в Корее и пометка у
// человека p.nk389 {arr — год приезда (null — родился уже здесь), age — возраст при приезде, acc — заметность говора
// 0..2, kin: {st none|rare|yes, last}}.
//  1. Происхождение: в demography165.kr — вес 0,07 (около 0,07% людей, как в жизни), добавляется на время вызова
//     demographicOrigin165 (таблица не меняется). Герой, родившийся в Корее (режим «местная семья» или «меньшинство»),
//     сверх этого с шансом 0,9% получает маму (или папу) с Севера — около 1% жизней. Гражданство — от родителей, как у
//     всех в Корее. Новый взрослый знакомый в Корее (socialPerson115: коллега, сосед, знакомство) — с Севера с шансом 0,6%.
//  2. Пометка p.nk389 ставится только в ходе месяца (людям — ничего при открытии и в отрисовке).
//  3. Сцены — окнами через шлюз 277b (nk390-win.js, класс «ответ»): у героя-ребёнка 6–17 с родителем с Севера дома —
//     «Говор», «Анкета», «Родные, которых нет», «Новости по телевизору», «Платить телефоном», «Родительское собрание»,
//     «Кладовка», «Фотография в книге», «Третья чашка», «Весточка»; у взрослого — «Звонок», «Бумаги», «Передать через
//     человека» (деньги — spend231 по кнопке, шанс на кнопке = исход), «Язык врача», «Поздний разговор»; люди вокруг —
//     новый коллега, «Вы не поймёте», «Банковское приложение», новая одноклассница вашего ребёнка, партнёр с Севера
//     («Своя история», «Передать через человека» — его часть из его кошелька), его родители. Каждая сцена — раз за жизнь
//     (на человека), между сценами 8–14 месяцев; лимиты — при показе; окно проверяет повод при показе.
//  4. Мысли 277.1 (источник nk390), карточка человека — раздел «История семьи» и кнопка «Об истории семьи», досье —
//     строка в «Семье, в которой вы родились», справка о происхождении.
// Семейные окна 289…342 ждут окна 390, и оно ждёт их. Отрисовка и окна не пишут; случайные числа игры не тратятся
// (h2752, rel — своим зерном). Продолжение 274 снимает s.nk390 (пометки людей остаются — это их история).
// Под navigator.webdriver без window.__nk390On всё выключено (s побайтово как без файлов).

const B390 = {};
for (const k of ['demographicOrigin165', 'initializeIdentity17', 'createGrandparents145', 'parents17', 'dossierParentCards207', 'originReference190', 'socialPerson115', 'autonomousMonth', 'transformLife274',
 'candidateList2771', 'still2771', 'acts2771', 'personSections42', 'personDetail', 'dossierBirthStory87', 'waitsRe342'])
 B390[k] = typeof window[k] === 'function' ? window[k] : null;
const C390 = nk390Cfg, T390 = nk390T, O390 = nk390Cfg.origin;

// ---------- Общее ----------
function lab390() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__nk390On; } catch (e) { return true; } }
function on390() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && lab390(); }
function t390() { return s?.clock?.ticks ?? 0; }
function h390(k) { return typeof h2752 === 'function' ? h2752('390|' + k) : .5; }
function fin390(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function clamp390(x, a, b) { return Math.max(a, Math.min(b, x)); }
function cap390(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
function given390(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
function money390(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function nice390(v) { v = fin390(v); if (v <= 0) return 0; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.max(1, Math.round(v / p) * p); }
function cost390() { return fin390(typeof c === 'function' ? c()?.cost : 0); }
function yrs390(n) { return typeof years === 'function' ? years(n) : n + ' лет'; }
// Случайные числа прежних функций (rel) — своим зерном на время вызова.
function calm390(key, fn) {
 const keep = Math.random; let a = Math.floor(h390('calm|' + key) * 4294967296) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
// Разметка: [м|ж] — герой, <м|ж> — человек окна (g.n), {м|ж} — второй (g.m); потом подстановки {X}.
function fill390(t, o = {}, g = {}) {
 return String(t ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, a, b) => s?.gender === 'f' ? b : a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, a, b) => g.n === 'f' ? b : a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => g.m === 'f' ? b : a)
  .replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function rd390() { return s?.nk390 || null; }
function st390() {
 const z = s.nk390 ??= { v: 390, init: null, mt: null, n: 0, last: null, seen: {}, lt: null };
 z.seen ??= {};
 return z;
}
function korean390(p) { return Array.isArray(p?.origins) && p.origins.length === 1 && p.origins[0] === 'корейское'; }
function isNk390(p) { return !!p && Array.isArray(p.origins) && p.origins.includes(O390); }
function jailed390(p) { try { return typeof custodyActive145 === 'function' && !!custodyActive145(p); } catch (e) { return false; } }
function roles390(p) { return T390.roles[p?.role] || null; }

// ---------- 1. Происхождение ----------
if (lab390()) {
 // Фамилии и имена — как у корейской семьи (культура kr), без своего пула.
 try { if (typeof familyNameCountries166 === 'object') familyNameCountries166[O390] = 'kr'; } catch (e) {}
}
try { if (typeof ethnic190 === 'object') ethnic190[O390] = T390.ref.slice(); } catch (e) {}
if (B390.demographicOrigin165) demographicOrigin165 = function (country, ...a) {
 if (country !== 'kr' || !lab390() || typeof demography165 !== 'object' || !demography165.kr) return B390.demographicOrigin165.call(this, country, ...a);
 const keep = demography165.kr;
 demography165.kr = { base: { ...keep.base, [O390]: C390.weight }, cities: keep.cities };
 try { return B390.demographicOrigin165.call(this, country, ...a); } finally { demography165.kr = keep; }
};
// Герой, родившийся в Корее: мама (или папа) с Севера — добор жизни до ~1%.
if (B390.initializeIdentity17) initializeIdentity17 = function (mode = 'local', ...a) {
 const out = B390.initializeIdentity17.call(this, mode, ...a);
 try {
  const birth = s.birthCountry || s.country;
  if (lab390() && birth === 'kr' && ['local', 'minority'].includes(mode)) {
   const ps = (s.people || []).filter(p => ['Мать', 'Отец'].includes(p.role));
   if (ps.length && !ps.some(isNk390) && h390('hero') < C390.hero) {
    // Только корейская семья (происхождение ровно ['корейское']) и только если приезд сходится по годам.
    const fit = p => !!p && korean390(p) && (r => r.hi >= r.lo)(arrRange390(p));
    const mom = ps.find(p => p.role === 'Мать'), dad = ps.find(p => p.role === 'Отец');
    const first = fit(mom) ? mom : fit(dad) ? dad : null;
    if (first) first.origins = [O390];
    if (first === mom && fit(dad) && h390('heroDad') < C390.heroDad) dad.origins = [O390];
    s.origins = [...new Set(ps.flatMap(p => p.origins || []))];
    s.nationality = s.origins.join(' / ');
   }
  }
 } catch (e) { console.error(e); }
 return out;
};
// Люди вокруг: новый взрослый знакомый в Корее — иногда с Севера.
if (B390.socialPerson115) socialPerson115 = function (role, age, country = s.country, ...a) {
 const p = B390.socialPerson115.call(this, role, age, country, ...a);
 try {
  if (p && on390() && country === 'kr' && !p.migration129 && fin390(p.age) >= C390.aroundAge && korean390(p) && h390('around|' + p.id) < C390.around) p.origins = [O390];
 } catch (e) { console.error(e); }
 return p;
};

// Родня родителя с Севера осталась там: бабушек и дедушек по этой линии в мире нет (а без них kin339 не заводит
// тёть и двоюродных). На время createGrandparents145 parents17() не видит родителя с Севера.
if (B390.createGrandparents145 && B390.parents17) createGrandparents145 = function (...a) {
 if (!lab390() || typeof s === 'undefined' || !s || !(s.people || []).some(p => ['Мать', 'Отец'].includes(p?.role) && isNk390(p))) return B390.createGrandparents145.apply(this, a);
 const keep = parents17;
 parents17 = function (...b) { return keep.apply(this, b).filter(p => !isNk390(p)); };
 try { return B390.createGrandparents145.apply(this, a); } finally { parents17 = keep; }
};
// Место рождения родителя с Севера на экране — «на Севере» (в сохранении город Кореи остаётся: игре нужна страна).
function northPlace390(fn, self, args) {
 const list = [...(s?.people || []), ...(s?.dossier87?.birth?.parents || [])].filter(p => p && isNk390(p) && (s.people || []).find(q => q.id === p.id)?.nk389?.arr !== null);
 const keep = list.map(p => [p, Object.hasOwn(p, 'birthCity'), p.birthCity, Object.hasOwn(p, 'birthCountry'), p.birthCountry]);
 for (const p of list) { p.birthCity = T390.northCity; p.birthCountry = undefined; }
 try { return fn.apply(self, args); } finally { for (const [p, hc, c0, hk, k0] of keep) { if (hc) p.birthCity = c0; else delete p.birthCity; if (hk) p.birthCountry = k0; else delete p.birthCountry; } }
}
if (B390.dossierParentCards207) dossierParentCards207 = function (...a) { return lab390() ? northPlace390(B390.dossierParentCards207, this, a) : B390.dossierParentCards207.apply(this, a); };
if (B390.originReference190) originReference190 = function (...a) { return lab390() ? northPlace390(B390.originReference190, this, a) : B390.originReference190.apply(this, a); };

// ---------- 2. Пометка человека (только в ходе месяца) ----------
function heroBY390() { return fin390(s.birthYear, s.year - fin390(s.age)); }
function by390(p) { return p === s ? heroBY390() : fin390(p.birthYear, s.year - fin390(p.age)); }
// Годы, в которые человек мог приехать: не раньше 1997 года и 12 лет, не позже года до рождения старшего ребёнка.
function arrRange390(p) {
 const pBY = by390(p);
 let hi = s.year - 1;
 const kids = (s.people || []).filter(q => q && q !== p && ((q.bio27?.parents || []).includes(p.id) || q.parentId === p.id));
 if (['Мать', 'Отец'].includes(p.role)) kids.push(s, ...(s.people || []).filter(q => ['Брат', 'Сестра'].includes(q?.role)));
 for (const k of kids) hi = Math.min(hi, by390(k) - 1);
 return { lo: Math.max(C390.arrFrom, pBY + 12), hi, pBY };
}
function tag390(p) {
 const { lo, hi, pBY } = arrRange390(p);
 let arr = null;
 if (hi >= lo) arr = lo + Math.floor(h390('arr|' + p.id) * (hi - lo + 1));
 const age = arr == null ? null : Math.max(0, arr - pBY);
 const r = h390('kin|' + p.id); let acc = 0, st = 'none', sum = 0;
 for (const [k, w] of C390.kin) { sum += w; if (r < sum) { st = k; break; } }
 if (age != null) acc = age >= 16 ? 2 : age >= 8 ? 1 : 0;
 return { arr, age, acc, kin: { st, last: null } };
}
function tagAll390() { for (const p of s.people || []) if (p && isNk390(p) && !p.nk389) p.nk389 = tag390(p); }

// ---------- 3. Кто в сцене ----------
function nkParents390() {
 return (s.people || []).filter(p => p && p.alive !== false && ['Мать', 'Отец'].includes(p.role) && p.nk389 && !jailed390(p));
}
function homeParent390(p) {
 try { if (typeof homeParents298 === 'function') return homeParents298().includes(p); } catch (e) {}
 return p.country === s.country;
}
function busy390(p) { try { return typeof busy278 === 'function' && !!busy278(p, t390()); } catch (e) { return false; } }
function archived390(p) { try { return typeof archived27527 === 'function' && !!archived27527(p); } catch (e) { return false; } }
function heroHome390() { try { return typeof heroAt278 !== 'function' || heroAt278().at === 'home'; } catch (e) { return true; } }
function near390(p) { return !!p && p.country === s.country && (!p.city18 || p.city18 === residenceCity()); }
function kinOf390(p) {
 if (['Мать', 'Отец', 'Партнер', 'Брат', 'Сестра'].includes(p.role) || ownKid390(p)) return true;
 try { if (typeof relative2757 === 'function' && relative2757(p)) return true; } catch (e) {}
 return false;
}
function colleague390(p) { const id = s.job?.company18?.id; return !!id && p.contexts48?.['work:' + id] === 'colleague'; }
function partner390() { try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return P && P.alive !== false && fin390(P.age) >= 18 ? P : null; } catch (e) { return null; } }
function pParents390(P) {
 const ids = new Set(P.bio27?.parents || []);
 return (s.people || []).filter(q => q && q.alive !== false && q !== P && q.id !== 'player' && (ids.has(q.id) || (q.bio27?.children || []).includes(P.id)));
}
function ownKid390(p) { try { return !!p && p.alive !== false && !p.step363 && typeof ownChild53 === 'function' && ownChild53(p); } catch (e) { return false; } }
function seenN390(z, key) { return fin390(z.seen[key]); }
function keyOf390(k, who) { const W = T390.sc[k]?.who; return W === 'par' ? k : k + '|' + (who?.id || ''); }
// Повод сцены k: null или {p — человек окна, p2 — второй (второй родитель или ребёнок героя)}. pid — уже выбранный человек.
function cand390(k, pid, noLimit) {
 const S = T390.sc[k]; if (!S) return null;
 if (s.country !== 'kr') return null;
 const age = fin390(s.age), z = rd390() || { seen: {} };
 if (S.age === 'kid' && (age < Math.max(C390.kidAge[0], S.min || 0) || age > C390.kidAge[1])) return null;
 if (age < 18 && !heroHome390()) return null;
 if (S.age === 'adult' && age < C390.adultAge) return null;
 if (S.age === 'any' && age < (S.min || 0)) return null;
 try { if (typeof courtCustody94 === 'function' && courtCustody94()) return null; } catch (e) {}
 const ok = p => !pid || p.id === pid;
 let out = null;
 switch (S.who) {
  case 'par': {
   const ps = nkParents390().filter(p => ok(p) && (age >= 18 || homeParent390(p)) && fin390(p.age) >= 18);
   const fit = ps.filter(p => (!S.doctor || fin390(p.age) >= C390.doctorAge || p.parentHealth143?.status === 'active') && (!S.late || fin390(p.age) >= C390.lateAge));
   if (!fit.length) return null;
   const p = fit[Math.floor(h390('par|' + k) * fit.length) % fit.length];
   const other = (s.people || []).find(q => q && q !== p && q.alive !== false && ['Мать', 'Отец'].includes(q.role) && homeParent390(q));
   out = { p, p2: other || null };
   break;
  }
  case 'coll': case 'ppl': {
   if (s.country !== 'kr' && S.who === 'coll') return null;
   const list = (s.people || []).filter(p => p && p.alive !== false && ok(p) && p.nk389 && isNk390(p) && !kinOf390(p) && fin390(p.age) >= 18 && near390(p) && !jailed390(p) && !busy390(p) && !archived390(p)
    && (S.who === 'coll' ? !!s.job && colleague390(p) : fin390(p.bond) >= (S.bond || C390.closeColl)) && (noLimit || seenN390(z, k + '|' + p.id) < 1));
   if (!list.length) return null;
   out = { p: list[Math.floor(h390('who|' + k) * list.length) % list.length] };
   break;
  }
  case 'kid': {
   if (s.country !== 'kr') return null;
   const list = (s.people || []).filter(p => ownKid390(p) && ok(p) && fin390(p.age) >= C390.classAge[0] && fin390(p.age) <= C390.classAge[1] && near390(p) && h390('class|' + p.id) < C390.classShare && (noLimit || seenN390(z, k + '|' + p.id) < 1));
   if (!list.length) return null;
   out = { p: list[0], kid: 1 };
   break;
  }
  case 'partner': case 'pdad': case 'pmom': {
   const P = partner390();
   if (!P || !P.nk389 || !isNk390(P) || jailed390(P) || busy390(P)) return null;
   if (S.who === 'partner') { if (!ok(P) || fin390(P.bond) < (S.bond || 0)) return null; out = { p: P }; break; }
   const want = S.who === 'pdad' ? 'm' : 'f';
   const q = pParents390(P).find(x => x.gender === want && ok(x) && !jailed390(x) && near390(x) && !busy390(x));
   if (!q) return null;
   out = { p: q, P };
   break;
  }
 }
 if (!out) return null;
 const key = keyOf390(k, out.p), max = S.max || 1;
 if (!noLimit && seenN390(z, key) >= max) return null;
 if (!noLimit && k === 'kLetter' && z.lt != null && t390() - z.lt < C390.letterGap) return null;
 return out;
}
// Подстановки окна.
function tok390(k, d) {
 const o = {}, p = d.p, S = T390.sc[k];
 if (S.who === 'par') {
  const R = roles390(p) || { R: given390(p), r: given390(p), g: given390(p), d: given390(p), a: given390(p), i: given390(p) };
  Object.assign(o, R);
  if (d.p2) o.O = (roles390(d.p2) || {}).R || given390(d.p2);
 } else if (S.who === 'kid') o.C = given390(p);
 else if (S.who === 'pdad' || S.who === 'pmom') { let L = ''; try { L = typeof kinLabel2757 === 'function' ? kinLabel2757(p) : ''; } catch (e) { L = ''; } if (!/^(Свёкор|Свекровь|Тесть|Тёща)$/i.test(String(L).trim())) L = d.P?.gender === 'f' ? (S.who === 'pdad' ? 'Тесть' : 'Тёща') : (S.who === 'pdad' ? 'Свёкор' : 'Свекровь'); o.L = cap390(L); o.N = given390(d.P); }
 else o.N = given390(p);
 return o;
}
function g390(k, d) {
 const S = T390.sc[k];
 if (S.who === 'kid') return { n: null, m: d.p.gender };
 return { n: d.p.gender, m: d.p2?.gender };
}
// Сумма варианта: передача — доля месяца расходов страны, помощник — тоже.
function sum390(o) {
 const m = cost390() / 12;
 if (o.money === 'send') return nice390(m * C390.send.hero);
 if (o.money === 'sendP') return nice390(m * C390.send.partner);
 if (o.money === 'papers') return nice390(m * C390.papers);
 return 0;
}
// Шанс варианта: база ± близость человека. Бросок — тот же ключ при показе и выборе: число на кнопке = исход.
function odds390(k, d, o) {
 // «Дойдёт» не зависит от того, как к вам относятся: ровная база. Близость — только у «расскажет», «согласится».
 if (T390.sc[k]?.send) return o.roll;
 const b = fin390(d.p?.bond, 50);
 return clamp390(o.roll + (b - 50) / 250, .15, .9);
}
function roll390(q, o) { return h390('roll|' + q.k + '|' + (q.n || '') + '|' + q.t + '|' + o.id); }

// ---------- Окно ----------
function rec390(title, text, tag = 'Семья') {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('nk390');
 try { log(title, text, tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('nk390'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function fx390(p, e, key) {
 if (!e) return;
 const d = {}; if (e.a) d.affection = e.a; if (e.t) d.trust = e.t; if (e.s) d.strain = e.s;
 if (p && Object.keys(d).length) calm390('rel|' + key + '|' + p.id, () => { try { rel(p, d); } catch (er) {} });
 if (e.mood) s.mood = clamp390(fin390(s.mood, 50) + e.mood, 0, 100);
}
function why390(k, d, o, tk) {
 const S = T390.sc[k];
 if (o.need === 'other' && !d.p2) return 'hide';
 if (o.need === 'near' && !near390(d.p)) return fill390(T390.why.near, tk, g390(k, d));
 if (o.money) { const X = sum390(o); if (!(X > 0) || fin390(s.cash) < X) return T390.why.money; }
 return '';
}
function decide390(q, d, o) {
 const k = q.k, S = T390.sc[k], z = st390(), tk = tok390(k, d), g = g390(k, d), t = t390();
 tk.X = money390(sum390(o));
 let text = o.out || '', ok = true;
 if (o.roll != null) { ok = roll390(q, o) < odds390(k, d, o); text = ok ? o.yes : o.no; }
 // Деньги: ваша часть — со счёта сразу (spend231), часть родителя или партнёра — из его денег.
 const X = sum390(o);
 if (X > 0 && typeof spend231 === 'function') spend231(X, k === 'aPapers' ? 'Помощник с бумагами' : 'Передать родным', 'nk390:' + k + ':' + t);
 if (S.send && o.id !== 'stop' && o.id !== 'wait') {
  const who = S.who === 'partner' ? d.p : d.p;
  // Деньги человека — в валюте его страны.
  const cc = countries[who.country] ? who.country : s.country;
  const part = Math.min(nice390(fin390(countries[cc]?.cost) / 12 * C390.send.own), Math.max(0, fin390(who.privateCash)));
  if (part > 0) who.privateCash = fin390(who.privateCash) - part;
 }
 fx390(S.who === 'kid' ? d.p : d.p, ok ? o.fx : (o.fxNo || {}), k + '|' + t);
 if (o.fx?.kidA && S.who === 'kid') fx390(d.p, { a: o.fx.kidA }, k + '|kid|' + t);
 const P = d.p;
 if (o.kin && ok && P?.nk389?.kin) { if (P.nk389.kin.st === 'none') P.nk389.kin.st = o.kin; P.nk389.kin.last = t; }
 if (k === 'kLetter') z.lt = t;
 rec390(fill390(S.rec, tk, g), cap390(fill390(text, tk, g)));
}
function build390(q, d) {
 const k = q.k, S = T390.sc[k], tk = tok390(k, d), g = g390(k, d);
 const opts = [];
 for (const o of S.o) {
  const w = why390(k, d, o, tk);
  if (w === 'hide') continue;
  const X = sum390(o), o2 = { ...tk, X: money390(X) };
  if (o.roll != null) o2.P = Math.round(odds390(k, d, o) * 100);
  const hint = o.h ? fill390(o.h, o2, g) : '';
  opts.push({ label: fill390(o.l, o2, g), hint: w ? w : hint, disabled: !!w, why: w || undefined, noTry351: true, id390: o.id, fn: () => { if (s.pending[0] !== q) return; s.pending.shift(); decide390(q, d, o); } });
 }
 return { title: fill390(S.head, tk, g), text: cap390(fill390(S.text, tk, g)), opts };
}
function show390(v) {
 const vis = v.opts.filter(o => !o.disabled).map(o => o.label);
 if (typeof nextCard273 !== 'undefined' && vis.length) {
  nextCard273 = { kind: 'nk390', area: 'Семья', build: () => ({ rows: [], need: [], more: [], main: vis.slice(0, 2), foot: v.opts.map(o => o.label).filter(l => !vis.slice(0, 2).includes(l)), text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
function shown390(z, q, d) {
 const t = t390(), key = keyOf390(q.k, d.p);
 z.seen[key] = fin390(z.seen[key]) + 1;
 z.n = fin390(z.n) + 1; z.last = t;
}
function openWin390(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !on390()) return skip();
 const z = st390();
 let d = null;
 // Окно уже показано (закрыли «×»): повод проверяется заново, лимит — нет.
 try { d = q.shown390 != null ? cand390(q.k, q.n, true) : cand390(q.k, q.n); } catch (e) { console.error(e); d = null; }
 if (!d) return skip();
 if (q.shown390 == null) { q.shown390 = t390(); shown390(z, q, d); }
 return show390(build390(q, d));
}

// ---------- Месяц ----------
function famWaits390() {
 const re = /(289|291|298|300|303|307|311|324|334|338|339|342|359|361|363|379|410)$|^(kid|move)2781$|^dx281$/; /* 410: и окна «Родни на заработках» (ofw410), как 410 ждёт 390 */
 return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || '')));
}
function nkWaits390() { return !!s && ((s.pending || []).some(q => q?.type === 'nk390') || (s.director277?.g?.held || []).some(h => h?.q?.type === 'nk390')); }
function freq390() { try { return typeof freq277 === 'function' ? freq277('nk390') : 1; } catch (e) { return 1; } }
function gapOf390(z) { const g = C390.gap; return g[0] + Math.floor(h390('gap|' + fin390(z.n)) * (g[1] - g[0] + 1)); }
function pOf390(k) { const S = T390.sc[k]; return S.age === 'kid' ? C390.p.kid : ['coll', 'ppl', 'kid'].includes(S.who) ? C390.p.ppl : C390.p.adult; }
function month390() {
 if (!on390()) return;
 const z = st390(), t = t390();
 if (z.mt === t) return;
 z.mt = t;
 tagAll390();
 // Мягкий вход: первый месяц (новая жизнь, старое сохранение, продолжение 274) — только снимок.
 if (z.init == null) { z.init = t; return; }
 if ((s.pending || []).length || nkWaits390() || famWaits390()) return;
 if (z.last != null && t - z.last < gapOf390(z)) return;
 const list = [];
 for (const k of nk390Order) { let d = null; try { d = cand390(k); } catch (e) { d = null; } if (d) list.push([k, d]); }
 if (!list.length) return;
 const p = Math.max(...list.map(([k]) => pOf390(k))) * freq390();
 if (h390('m|' + t) >= Math.min(.9, p)) return;
 const [k, d] = list[Math.floor(h390('pick|' + t) * list.length) % list.length];
 s.pending.push({ type: 'nk390', k, n: d.p.id, t });
}
if (B390.autonomousMonth) autonomousMonth = function (...a) {
 const out = B390.autonomousMonth.apply(this, a);
 try { month390(); } catch (e) { window.__err390 = String(e && e.stack || e); console.error(e); }
 return out;
};

// ---------- Семейные окна ждут окна 390 (и наоборот — famWaits390) ----------
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || (on390() && nkWaits390()); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}
if (B390.waitsRe342) waitsRe342 = function (re, ...a) {
 const out = B390.waitsRe342.call(this, re, ...a);
 try { if (!out && typeof famRe342 !== 'undefined' && re === famRe342 && on390() && nkWaits390()) return true; } catch (e) {}
 return out;
};

// ---------- Мысли 277.1 ----------
function thoughtCands390() {
 const out = [];
 if (!on390() || fin390(s.age) < C390.thoughtMin) return out;
 for (const p of nkParents390()) {
  const R = roles390(p); if (!R) continue;
  const L = fin390(s.age) <= 25 ? [...T390.th.par, T390.th.school] : T390.th.par;
  out.push({ src: 'nk390', key: 'nk390:par:' + p.id, w: C390.thoughtW, make: () => ({ pid: p.id, text: cap390(fill390(L[Math.floor(h390('th|' + p.id + '|' + t390()) * L.length) % L.length], R, { n: p.gender })) }) });
 }
 if (fin390(s.age) >= 18) for (const p of (s.people || []).filter(p => p && p.alive !== false && p.nk389 && isNk390(p) && !kinOf390(p) && fin390(p.age) >= 18 && near390(p) && fin390(p.bond) >= C390.closeCard)) {
  out.push({ src: 'nk390', key: 'nk390:ppl:' + p.id, w: C390.thoughtW * .5, make: () => ({ pid: p.id, text: fill390(T390.th.ppl[Math.floor(h390('thp|' + p.id + '|' + t390()) * T390.th.ppl.length) % T390.th.ppl.length], { N: given390(p) }, { n: p.gender }) }) });
 }
 return out;
}
if (B390.candidateList2771) candidateList2771 = function (...a) {
 const out = B390.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thoughtCands390()); } catch (e) { console.error(e); }
 return out;
};
if (B390.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'nk390') return B390.still2771.call(this, cur, ...a);
 try { return on390() && !!(s.people || []).find(p => p.id === cur.pid && p.alive !== false); } catch (e) { return false; }
};
if (B390.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'nk390') return B390.acts2771.call(this, cur, ...a);
 const p = (s.people || []).find(x => x.id === cur.pid);
 if (!p || typeof meetingsMenu53 !== 'function') return [];
 const R = roles390(p);
 const label = R ? fill390(T390.talkBtnR, R) : fill390(T390.talkBtn, { N: given390(p) });
 return [{ label, fn: () => { try { if (typeof answered27536 === 'function') answered27536(cur); } catch (e) {} meetingsMenu53(p.id); } }];
};

// ---------- 4. Карточка человека, досье ----------
function cardRows390(p) {
 const n = p.nk389, g = { n: p.gender }, rows = [];
 rows.push(fact20(T390.cardArrL, n.arr != null ? fill390(T390.cardArr, { Y: n.arr }, g) : T390.cardBorn));
 rows.push(fact20(T390.cardKin, T390.kinWord[n.kin?.st] || T390.kinWord.none));
 return rows;
}
function cardOk390(p) { return !!p?.nk389 && isNk390(p) && lab390() && (['Мать', 'Отец'].includes(p.role) || fin390(p.bond) >= C390.closeCard); }
if (B390.personSections42) personSections42 = function (p, ...a) {
 const out = B390.personSections42.call(this, p, ...a);
 try { if (Array.isArray(out) && cardOk390(p) && typeof section20 === 'function') out.push(section20(T390.cardTitle, cardRows390(p))); } catch (e) { console.error(e); }
 return out;
};
function storyMenu390(id) {
 const p = (s.people || []).find(x => x.id === id); if (!p?.nk389) return;
 const n = p.nk389, g = { n: p.gender }, o = { N: given390(p), Y: n.arr, A: n.age != null ? yrs390(n.age) : '' };
 const text = fill390(n.arr != null ? T390.story : T390.storyBorn, o, g) + ' ' + fill390(T390.storyNote, o, g);
 return show(fill390(T390.storyHead, o, g), text, [{ label: T390.close, fn: () => {} }]);
}
if (B390.personDetail) personDetail = function (id, ...a) {
 const out = B390.personDetail.call(this, id, ...a);
 try {
  const p = (s.people || []).find(x => x.id === id), m = typeof $ === 'function' ? $('#modal') : null;
  if (p && m && cardOk390(p) && p.alive !== false && !m.querySelector('[data-k390]')) {
   const close = ['Мать', 'Отец', 'Партнер'].includes(p.role) || fin390(p.bond) >= C390.closeTalk;
   const g = { n: p.gender }, o = { N: given390(p), Y: p.nk389.arr };
   const hint = close ? fill390(p.nk389.arr != null ? T390.btnHint : T390.btnHintBorn, o, g) : fill390(T390.btnWhy, o, g);
   const h = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
   m.insertAdjacentHTML('beforeend', '<button class="secret27585" data-k390="1"' + (close ? ' onclick="storyMenu390(\'' + h(id) + '\')"' : ' disabled') + '><strong>' + h(T390.btn) + '</strong><small>' + h(hint) + '</small></button>');
  }
 } catch (e) { console.error(e); }
 return out;
};
function bornLine390(b) {
 const base = Array.isArray(b?.parents) && b.parents.length ? b.parents : (s.people || []).filter(p => ['Мать', 'Отец'].includes(p.role));
 const nk = [];
 for (const p0 of base) {
  const p = (s.people || []).find(q => q.id === p0.id) || p0;
  if ((isNk390(p0) || isNk390(p)) && roles390(p) && p.nk389?.arr !== null) nk.push(p);
 }
 if (!nk.length) return '';
 // Приехал один родитель — «Мама приехала…», оба — «Родители приехали…».
 if (nk.length === 1) {
  const p = nk[0], R = roles390(p), y = p.nk389?.arr != null ? fill390(T390.bornSoloY, { Y: p.nk389.arr, A: yrs390(p.nk389.age) }) : '';
  return fill390(T390.bornSolo, { R: R.R, L: y }, { m: p.gender });
 }
 const parts = nk.map(p => { const R = roles390(p); return p.nk389?.arr != null ? fill390(T390.bornOne, { r: R.r, Y: p.nk389.arr, A: yrs390(p.nk389.age) }) : R.r; });
 return fill390(T390.born, { L: parts.join('; ') });
}
if (B390.dossierBirthStory87) dossierBirthStory87 = function (b, ...a) {
 const html = B390.dossierBirthStory87.call(this, b, ...a);
 try { if (!lab390()) return html; const line = bornLine390(b); return line ? html + '<p class="nk390">' + esc(line) + '</p>' : html; } catch (e) { console.error(e); return html; }
};

// ---------- Продолжение 274: состояние сцен прежнего героя новому не переходит ----------
if (B390.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B390.transformLife274.call(this, F, O, ...r);
 try {
  if (F && F !== O && F.nk390) delete F.nk390;
  // Умерший прежний герой родился в Корее — не «приехал».
  if (F && F !== O) for (const p of F.people || []) if (p && isNk390(p) && !p.nk389 && (p.died274 || p.id === F.continuedFrom274?.id)) p.nk389 = { arr: null, age: null, acc: 0, kin: { st: 'none', last: null } };
 } catch (e) { console.error(e); }
 return out;
};
