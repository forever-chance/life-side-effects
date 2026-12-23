'use strict';
// 435 «Поездки и транспорт» (бэклог 3.16).
//  1. Временное жильё у близкого (housing42 acceptStay42): партнёр, с которым вы живёте, переезжает с вами — тем же
//     путём, что аренда в своём городе (rentTogether288: «живёте вместе» возвращается, дети — familyWithMove270).
//  2. Город после двоеточия, без склонения: приглашение в поездку (family-travel53 — «Имя зовёт в поездку: Город.»),
//     заметка питомца и история машины (journeys57) — точечно в старых файлах по on435().
//  3. Отдых как потребность: работающий без поездки, «Отпуска дома» и отпуска за свой счёт 302 больше cfg435.rest.gap
//     месяцев — усталость за месяц чуть выше (обёртка monthWeek276); мысль 277.1 rest435; раз в год близкий (партнёр,
//     мама, папа) зовёт в поездку прежним приглашением offerTravel53 и записью «Зовут отдохнуть · Имя».
//  4. Виды отдыха: дома, к родным, новая страна, у моря, город — множитель снятой усталости и настроение (cfg435.kinds).
//     Одна функция restFx435(d) — и подсказка у кнопки «Запланировать поездку», и итог возвращения (обёртка
//     travelEndMonth52 поверх 277.2 и 275.3).
//  5. Воспоминание о поездке через 12–60 месяцев: мысль 277.1 mem435 («Помнишь Лиссабон?», кнопка — встречи с тем,
//     с кем ездили); после поездки за границу иногда — move435 («а что, если жить там?», кнопка — «Как там живут»).
//     Обе мысли — темы целей 296 (поездка, другое жильё).
// Под navigator.webdriver ход жизни меняется только с window.__fix435On. Math.random не тратится (h2752), отрисовка
// и подсказка не пишут в s. Деньги не трогаются: прогноз не меняется.
const B435 = {};
for (const k of ['acceptStay42', 'loseAddress42', 'monthWeek276', 'autonomousMonth', 'travelEndMonth52', 'travelDraftMenu52', 'candidateList2771', 'still2771', 'acts2771', 'theme296', 'transformLife274'])
 B435[k] = typeof window[k] === 'function' ? window[k] : null;
function on435() { try { return !!s && (!(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fix435On); } catch (e) { return false; } }
function fin435(x, d = 0) { x = Number(x); return Number.isFinite(x) ? x : d; }
function t435() { return fin435(s?.clock?.ticks); }
function h435(k) { return typeof h2752 === 'function' ? h2752('435|' + k) : .5; }
function pick435(L, k) { return L && L.length ? L[Math.floor(h435(k) * L.length) % L.length] : ''; }
function given435(p) { try { return typeof given27536 === 'function' ? given27536(p) : String(p?.name || '').split(' ')[0]; } catch (e) { return p?.name || ''; } }
// {а|б} — по полу человека, [а|б] — по полу героя; {N}, {C}… — подстановки.
function fill435(x, o = {}, g) {
 let r = String(x || '');
 r = r.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => g === 'f' ? b : a);
 r = r.replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (m, a, b) => s?.gender === 'f' ? b : a);
 return r.replace(/\{([A-Z])\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function ctx435(fn) {
 const on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('rest435');
 try { return fn(); } finally { if (on) { const i = ctx277.lastIndexOf('rest435'); if (i >= 0) ctx277.splice(i, 1); } }
}
function z435() { return s.fix435 ??= { v: 435, t0: t435(), lr: -1, inv: -999, mem: {} }; }
function rd435() { return s?.fix435 || null; }

// ---------- 1. Временное жильё у близкого и партнёр ----------
if (B435.acceptStay42) acceptStay42 = function (id, ...a) {
 if (!on435() || typeof rentTogether288 !== 'function' || typeof partnerHere2759 !== 'function') return B435.acceptStay42.call(this, id, ...a);
 let mate = null;
 try {
  const q = typeof housingState42 === 'function' ? housingState42().offers.find(q => q.id === id) : null;
  const P = typeof currentPartner === 'function' ? currentPartner() : null;
  // Живёте у партнёра (его жильё) — он остаётся дома, к другу едете вы.
  const atP = s.housing?.mode === 'host' && s.housing?.occupant === P?.id;
  if (q && !q.extension && P && P.id !== q.personId && s.age >= 18 && !atP) mate = partnerHere2759(P.id) || null;
 } catch (e) { mate = null; }
 const r = rentTogether288(mate, () => B435.acceptStay42.call(this, id, ...a));
 try { const f = housingState42(), tmp = f.temporary; if (r && mate && tmp && tmp.id === id && mate.cohabit) tmp.mate435 = mate.id; } catch (e) {}
 return r;
};
// Временное жильё кончилось (срок, хозяин уехал): пара, которая жила там вместе, не расходится молча — партнёр
// остаётся «с вами» (оба без адреса; следующая аренда возьмёт обоих — rentTogether288).
if (B435.loseAddress42) loseAddress42 = function (...a) {
 let mate = null;
 try {
  const tmp = on435() && typeof housingState42 === 'function' ? housingState42().temporary : null;
  const p = tmp && ['active', 'notice'].includes(tmp.status) && tmp.mate435 ? (s.people || []).find(x => x.id === tmp.mate435) : null;
  if (p && p.alive !== false && p.cohabit && p.id === (typeof currentPartner === 'function' ? currentPartner()?.id : null)) mate = p;
 } catch (e) { mate = null; }
 const r = B435.loseAddress42.apply(this, a);
 try { if (mate && mate.alive !== false) { mate.cohabit = true; mate.separateHome61 = false; mate.city18 = residenceCity(); } } catch (e) { console.error(e); }
 return r;
};

// ---------- 3. Отдых как потребность ----------
// Последний отдых: конец поездки (tripEnd2771), «Отпуск дома» (rest331) или месяц отпуска за свой счёт 302 (z.lr).
function lastRest435() {
 let e = -1;
 try { e = typeof rest331 === 'function' ? rest331() : typeof tripEnd2771 === 'function' ? tripEnd2771() : -1; } catch (er) { e = -1; }
 const z = rd435();
 // -1 — «не было»: тогда отсчёт со снимка первого месяца после 435.
 const A = [e, z?.lr].map(x => fin435(x, -1)).filter(x => x >= 0);
 return A.length ? Math.max(...A, fin435(z?.t0, -Infinity)) : fin435(z?.t0, t435());
}
function restGap435(t = t435()) { return rd435() ? t - lastRest435() : 0; }
function working435() {
 if (!s || s.dead || fin435(s.age) < cfg435.rest.age) return false;
 try { if (typeof heroAway416 === 'function') { const A = heroAway416(t435()); if (A && ['service', 'jail', 'hospital'].includes(A.why)) return false; } } catch (e) {}
 try { if (typeof decreeAt302 === 'function' && decreeAt302(t435())) return false; } catch (e) {}
 try { if (s.family54 && typeof parentalLeave54 === 'function' && parentalLeave54('player')) return false; } catch (e) {}
 if (s.job) { let lv = false; try { lv = typeof leaveNow302 === 'function' && !!leaveNow302(t435()); } catch (e) { lv = false; } if (!lv) return true; }
 try { return typeof owner283 === 'function' && owner283(); } catch (e) { return false; }
}
function slow435(t = t435()) {
 if (!on435() || !rd435() || !working435()) return 0;
 const g = restGap435(t), R = cfg435.rest;
 return g >= R.gap2 ? R.slow[1] : g >= R.gap ? R.slow[0] : 0;
}
if (B435.monthWeek276) monthWeek276 = function (...a) {
 const r = B435.monthWeek276.apply(this, a);
 try {
  // Неделя не сходится (m.short) — прибавки нет: перегрузку и её цену для здоровья считает 276 (strainMonth276 по F1).
  const m = typeof timeState276 === 'function' ? timeState276().month : null;
  const k = r && Number.isFinite(r.fatigue) && !(r.short || m?.short) ? slow435() : 0;
  if (k > 0) {
   r.fatigue = +(r.fatigue + k).toFixed(3);
   if (m && m.tick === t435()) m.rest435 = k;
  }
 } catch (e) { console.error(e); }
 return r;
};
// Близкий зовёт отдохнуть: партнёр, потом мама или папа — прежним приглашением offerTravel53.
function restInvite435(z, t) {
 if (typeof offerTravel53 !== 'function' || typeof hostEligible53 !== 'function') return;
 if (t - fin435(z.inv, -999) < cfg435.rest.inv || restGap435(t) < cfg435.rest.inv || !working435()) return;
 const P = typeof currentPartner === 'function' ? currentPartner() : null;
 const pool = [P, ...(s.people || []).filter(p => p && p.alive !== false && ['Мать', 'Отец'].includes(p.role)).sort((a, b) => fin435(b.bond) - fin435(a.bond))]
  .filter(p => p && p.alive !== false && hostEligible53(p));
 for (const host of pool) {
  const q = offerTravel53(host);
  if (!q) continue;
  z.inv = t; q.rest435 = 1;
  const [cls, head, text] = T435.inv, o = { N: given435(host), C: q.draft?.city || '' };
  ctx435(() => log(fill435(head, o, host.gender), fill435(text, o, host.gender), 'Отдых'));
  return;
 }
 z.inv = t; // не нашлось, кто позовёт, — через год снова
}

// ---------- 4. Виды отдыха ----------
function seaPlace435(cc, city) {
 try {
  const k = typeof citySeasons105 === 'object' ? citySeasons105[cc]?.[city] : null;
  // Страна игры (Аргентина, ОАЭ…) — только по месту (citySeasons105): сезон страны в abroadSeasons105 — для туризма вне игры.
  const game = typeof countries === 'object' && !!countries[cc];
  const a = !k && !game && typeof abroadSeasons105 === 'object' ? abroadSeasons105[cc] : null;
  return cfg435.seaSeasons.includes(k || a || '');
 } catch (e) { return false; }
}
function kinThere435(d) {
 const out = [];
 for (const p of s.people || []) {
  if (!p || p.alive === false || p.country !== d.country || p.city18 !== d.city) continue;
  let kin = false;
  try { kin = typeof kinTree27590 === 'function' ? !!kinTree27590(p) : typeof relative2757 === 'function' && relative2757(p); } catch (e) { kin = false; }
  if (kin) out.push(p);
 }
 return out;
}
function newPlace435(d) {
 if (!d || d.country === s.country || d.country === s.birthCountry || (s.citizenships || []).includes(d.country)) return false;
 const trips = s.travel52?.trips || [];
 if (trips.some(x => x && x !== d && x.id !== d.id && x.status === 'completed' && x.country === d.country)) return false;
 try { if ((typeof path16 === 'function' ? path16().residenceHistory || [] : []).some(r => r?.country === d.country)) return false; } catch (e) {}
 return true;
}
function kind435(d) {
 if (!d || d.business54) return null;
 if (d.stayHome86) return 'home';
 if (kinThere435(d).length) return 'kin';
 if (newPlace435(d)) return 'new';
 if (seaPlace435(d.country, d.city)) return 'sea';
 return 'city';
}
// Климатическая прибавка 277.2 для месяца m (как tripClimate2772, но без чтения s.clock.month).
function climate435(d, m) {
 try {
  if (typeof prefs2772 !== 'function' || typeof traitsOn2772 !== 'function' || !traitsOn2772()) return 0;
  const x = prefs2772(s); if (!x || x.climate !== 'hot') return 0;
  const south = typeof climateSouth2772 !== 'undefined' && climateSouth2772.has(s.country), winter = south ? [5, 6, 7].includes(m) : [11, 0, 1].includes(m);
  const cl = typeof climateOf288 === 'function' ? climateOf288(d.country, d.city) : (typeof climateCountry2772 === 'object' ? climateCountry2772[d.country] : null);
  return winter && cl === 'hot' ? 1 : 0;
 } catch (e) { return 0; }
}
// Что даст поездка: base — как прежний итог (275.3 без болезни, 277.2 по чертам), всего — с видом отдыха.
function restFx435(d, month) {
 const kind = kind435(d);
 if (!kind) return null;
 const C = (typeof travelComfort52 === 'object' && travelComfort52[d.comfort]) || (typeof travelComfort52 === 'object' ? travelComfort52.standard : { recovery: .8 });
 const days = fin435(d.days, 1), R0 = Math.round(days * C.recovery), got = Math.min(8, 2 + Math.floor(days / 3));
 let rec = R0, mood = got;
 try {
  if (!d.stayHome86 && typeof traitsOn2772 === 'function' && traitsOn2772()) {
   if (typeof tripRecovery2772 === 'function') rec = tripRecovery2772(d, R0).rec;
   const T = (k) => typeof trait2772 === 'function' ? trait2772(s, k) : 0;
   const nc = typeof has2772 === 'function' && has2772(s, 'trait-30') && newPlace435(d) ? 2 : 0;
   const m = Math.round(got * (T('trip.mood') || 1)) + fin435(T('trip.moodAdd')) + nc + climate435(d, month);
   mood = got + Math.max(-4, Math.min(4, m - got));
  }
 } catch (e) {}
 const K = cfg435.kinds[kind];
 return { kind, base: { rec, mood }, rec: Math.round(rec * K.rec), mood: mood + K.mood };
}
// Месяц отъезда по черновику: отпуск по согласованию — через два месяца, иначе в следующем.
function depMonth435(d) {
 let need = false;
 try { need = !d.stayHome86 && !!(s.job && typeof travelWorkDays52 === 'function' && travelWorkDays52(d.days)); } catch (e) {}
 return ((fin435(s.clock?.month) + (need ? 2 : 1)) % 12 + 12) % 12;
}
function hint435(d) {
 const f = restFx435(d, depMonth435(d));
 if (!f) return '';
 const R = f.rec > 0 ? fill435(T435.hintRec, { X: f.rec }) : f.rec < 0 ? fill435(T435.hintUp, { X: -f.rec }) : T435.hintSame;
 const M = f.mood > 0 ? fill435(T435.hintMood, { X: '+' + f.mood }) : f.mood < 0 ? fill435(T435.hintMood, { X: '−' + Math.abs(f.mood) }) : T435.hintMoodSame;
 return fill435(T435.hint, { K: T435.kinds[f.kind], R, M }) + (s.illness ? T435.hintIll : '');
}
const CONF435 = /^(Запланировать поездку|Запросить отпуск и запланировать поездку|Запросить отпуск и запланировать|Запланировать отдых|Согласиться и запланировать|Подтвердить новый план и бюджет)$/;
if (B435.travelDraftMenu52) travelDraftMenu52 = function (d, ...a) {
 if (!on435() || !d || d.business54) return B435.travelDraftMenu52.call(this, d, ...a);
 const old = show; let done = false;
 show = function (title, text, opts, ...rest) {
  if (!done && Array.isArray(opts)) {
   done = true;
   try {
    const h = hint435(d);
    if (h) opts = opts.map(o => o && CONF435.test(String(o.label || '')) ? { ...o, hint: o.hint ? o.hint + ' · ' + h : h } : o);
   } catch (e) { console.error(e); }
  }
  return old.call(this, title, text, opts, ...rest);
 };
 try { return B435.travelDraftMenu52.call(this, d, ...a); } finally { show = old; }
};
if (B435.travelEndMonth52) travelEndMonth52 = function (...a) {
 if (!on435()) return B435.travelEndMonth52.apply(this, a);
 const x = s.travel52, T = t435();
 const t = x && fin435(x.lastEnd, -1) < T ? (x.trips || []).find(q => q.status === 'away' && q.departed === T) : null;
 const n0 = s.log?.[0], month = fin435(s.clock?.month), f0 = fin435(s.clock?.fatigue);
 const out = B435.travelEndMonth52.apply(this, a);
 try { if (t && t.status === 'completed' && !t.business54) end435(t, n0, month, f0); } catch (e) { console.error(e); }
 return out;
};
function end435(t, n0, month, f0) {
 const f = restFx435(t, month);
 if (!f) return;
 const K = cfg435.kinds[f.kind], R = fin435(t.recovery), R1 = Math.round(R * K.rec), extra = R1 - R;
 // Как 277.2: от усталости до возвращения — база уже обрезала её у нуля.
 const df = clamp(f0 - R1) - clamp(f0 - R);
 if (df) s.clock.fatigue = clamp(fin435(s.clock.fatigue) + df);
 if (K.mood) s.mood = clamp(fin435(s.mood) + K.mood);
 t.recovery = R1; t.kind435 = f.kind;
 if (f.kind === 'kin' && K.bond) {
  const run = () => { for (const p of kinThere435(t)) rel(p, { affection: K.bond, trust: 1 }); };
  typeof calm282 === 'function' ? calm282(run) : run();
 }
 let add = '';
 if (f.kind === 'sea' && extra > 0) add = fill435(T435.end.sea, { X: extra });
 else if (f.kind === 'kin' && extra < 0) add = fill435(T435.end.kin, { X: -extra });
 else if (f.kind === 'new') add = fill435(extra < 0 ? T435.end.new : T435.end.new0, { X: -extra, Y: K.mood });
 else if (f.kind === 'home' && K.mood < 0) add = T435.end.home;
 // Запись о возвращении — среди записей этого хода (после неё могут прийти зарисовки 277.2 и дома 275.77).
 let e = null;
 for (const x of s.log || []) { if (x === n0) break; if (x && /^(Поездка осталась в памяти|Отпуск дома|Отпуск закончился)/.test(String(x.title || ''))) { e = x; break; } }
 if (add && e && typeof e.text === 'string') e.text = e.text.replace(/\s*$/, '') + ' ' + add;
}

// ---------- 3 и 5. Мысли 277.1 ----------
function memTrips435(T) {
 const C = cfg435.mem, z = rd435(), inv = new Map((s.familyTravel53?.invitations || []).map(q => [q?.id, q]));
 return (s.travel52?.trips || []).filter(t => {
  if (!t || t.status !== 'completed' || t.business54 || t.stayHome86 || t.occasion54 || t.funeral27523 || !Number.isFinite(t.closed)) return false;
  const q = t.invite53 ? inv.get(t.invite53) : null; if (q && (q.occasion54 || q.funeral27523)) return false;
  const age = T - t.closed; return age >= C.from && age <= C.to && !(z?.mem?.[t.id] != null);
 });
}
function mate435(t) {
 const ids = [t.memory, t.companion, ...(Array.isArray(t.party53) ? t.party53 : [])].filter(Boolean);
 for (const id of ids) { const p = (s.people || []).find(x => x.id === id); if (p && p.alive !== false) return p; }
 return null;
}
function thoughtCands435() {
 const out = [];
 if (!on435() || !rd435() || s.dead || fin435(s.age) < 14) return out;
 const T = t435();
 // Давно без отдыха.
 let vac = null; try { vac = typeof vacKind331 === 'function' ? vacKind331() : null; } catch (e) { vac = null; } // о том же — мысль 331
 if (!vac && working435() && restGap435(T) >= cfg435.rest.thought && !(typeof travelActive52 === 'function' && s.travel52 && travelActive52()))
  out.push({ src: 'rest435', key: 'rest435', w: cfg435.rest.w, make: () => ({ text: pick435(T435.th.rest, 'rest|' + T) }) });
 // Воспоминание — одна поездка за раз (по зерну месяца).
 const L = memTrips435(T);
 if (L.length) {
  const t = L[Math.floor(h435('mem|' + T) * L.length) % L.length], p = mate435(t);
  out.push({ src: 'mem435', key: 'mem435:' + t.id, w: cfg435.mem.w, make: () => ({ trip: t.id, pid: p ? p.id : null,
   text: p ? fill435(pick435(T435.th.mem, 'memt|' + t.id + '|' + T), { N: given435(p), C: t.city }, p.gender) : fill435(pick435(T435.th.memSolo, 'mems|' + t.id), { C: t.city }) }) });
  if (t.country !== s.country && h435('move|' + t.id) < cfg435.mem.move)
   out.push({ src: 'move435', key: 'move435:' + t.country, w: cfg435.mem.moveW, make: () => ({ trip: t.id, cc: t.country, text: fill435(pick435(T435.th.move, 'movet|' + t.id), { C: t.city }) }) });
 }
 return out;
}
if (B435.candidateList2771) candidateList2771 = function (...a) {
 const out = B435.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thoughtCands435()); } catch (e) { console.error(e); }
 return out;
};
if (B435.still2771) still2771 = function (cur, ...a) {
 const src = cur?.src;
 if (src !== 'rest435' && src !== 'mem435' && src !== 'move435') return B435.still2771.call(this, cur, ...a);
 try {
  if (!on435()) return false;
  if (src === 'rest435') return working435() && restGap435() >= cfg435.rest.thought && !(s.travel52 && typeof travelActive52 === 'function' && travelActive52());
  if (src === 'mem435') { if (cur.pid) { const p = (s.people || []).find(x => x.id === cur.pid); return !!p && p.alive !== false; } return true; }
  return s.country !== cur.cc;
 } catch (e) { return false; }
};
if (B435.acts2771) acts2771 = function (cur, ...a) {
 const src = cur?.src;
 if (src !== 'rest435' && src !== 'mem435' && src !== 'move435') return B435.acts2771.call(this, cur, ...a);
 const ans = () => { try { if (typeof answered27536 === 'function') answered27536(cur); } catch (e) {} };
 const travel = () => { try { return B435.acts2771.call(this, { ...cur, src: 'travel' }, ...a) || []; } catch (e) { return []; } };
 if (src === 'rest435') return travel();
 if (src === 'mem435') {
  const p = cur.pid ? (s.people || []).find(x => x.id === cur.pid && x.alive !== false) : null;
  const L = p && typeof meetingsMenu53 === 'function' ? [{ label: fill435(T435.th.meet, { N: given435(p) }), fn: () => { ans(); meetingsMenu53(p.id); } }] : [];
  return [...L, ...travel()];
 }
 const name = typeof travelName103 === 'function' ? travelName103(cur.cc) : cur.cc;
 return typeof countryLife391 === 'function' ? [{ label: fill435(T435.th.life, { S: name }), fn: () => { ans(); countryLife391(cur.cc, {}); } }] : [];
};
// Темы целей 296: воспоминание — «съездить», желание жить там — «другое жильё».
if (B435.theme296) theme296 = function (cur, ...a) {
 if (cur?.src === 'mem435' || cur?.src === 'rest435') return { key: 'travel', kind: 'travel', ctx: {} };
 if (cur?.src === 'move435') return null; // «а что, если жить там» — не цель «другое жильё» в своём городе
 return B435.theme296.call(this, cur, ...a);
};

// ---------- Месяц ----------
function month435() {
 const fresh = !rd435(), z = z435(), T = t435();
 if (fresh) return; // первый месяц — снимок: перерыв в отдыхе считается с него
 // Месяц не на работе (отпуск за свой счёт, без работы, учёба, декрет) — тоже передышка: перерыв считается с работы.
 try { if (!working435() || (typeof leaveNow302 === 'function' && leaveNow302(T))) z.lr = T; } catch (e) {}
 // Воспоминание показано — не повторять эту поездку.
 try { const cur = s.thoughts2771?.cur; if (cur && cur.src === 'mem435' && cur.trip && z.mem[cur.trip] == null) z.mem[cur.trip] = T; } catch (e) {}
 try { restInvite435(z, T); } catch (e) { console.error(e); }
}
if (B435.autonomousMonth) autonomousMonth = function (...a) {
 const out = B435.autonomousMonth.apply(this, a);
 try { if (on435() && s && !s.dead) month435(); } catch (e) { console.error(e); }
 return out;
};
if (B435.transformLife274) transformLife274 = function (...a) {
 const out = B435.transformLife274.apply(this, a);
 try { if (s) delete s.fix435; } catch (e) {}
 return out;
};
