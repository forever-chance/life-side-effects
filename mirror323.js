// 323 «Зеркальность: симметрия глаголов» (#109а; числа и слова — mirror323-data.js; инвентаризация — docs/plans/mirror/inventory-323.md).
// Всё, что партнёр, ребёнок или родитель делают сами, герой может предложить тоже, и наоборот: одна проверка, одни ответы.
// 1. Съехаться. Одна проверка cohabitWhy323 — и в инициативе партнёра (initiativeWhy68 'cohabit'), и у героя
//    (requestHousehold54('cohabit', true) — «Предложить жить вместе», «Обсудить съезд»): ваше своё или съёмное жильё, в нём
//    больше никто не живёт, доверие от 55 и напряжение до 45 (раньше у партнёра — без доверия, у героя в «Быт и
//    договорённости» — без жилья); ответ партнёра героя — шанс на кнопке = исход (h2752, а не Math.random), итог — как у
//    инициативы: партнёр становится жильцом вашего жилья.
// 2. Съехаться издалека. Партнёр в другом городе или стране тоже предлагает сам (раньше — только в одном городе):
//    «Согласиться» — он сам собирается к вам три месяца и переезжает за свой счёт (прежнее дело inviteMove). Ваше
//    «Пригласить переехать к себе» (inviteFollow61) — та же проверка жилья и доверия, согласие числом на кнопке (h2752);
//    в «Быт и договорённости» для партнёра в другой стране — ещё «Переехать к партнёру · Город» (маршрут переезда).
// 3. «Позвать в гости · Имя» — ход, обратный «Съездить в гости»: человек из другого города или страны приезжает к вам на
//    неделю в ближайший месяц. Ответ — число на кнопке (доверие, близость, родня, дорога — можно оплатить), занятость —
//    where278 (busy278), угощение — сразу (spend231; при отмене до приезда возвращается — prepaid27573), дело в расписании
//    через окно недели (gate276); итог — близость, контакт, запись «Гости · Имя».
// 4. «Предложить год подготовки» (родительство) — та же проверка, что у инициативы партнёра 'children' (initiativeWhy68 со
//    всеми обёртками: ждёте ребёнка, младшему нет года, «больше детей не будет», разные города, тайна…), кроме желания:
//    хочет ещё — согласие сразу, не хочет — уговор 275.86 (числа на кнопке = исход); итог — как у инициативы.
// 5. Герой-ребёнок просится сам: в секцию (ответ родителя — близость, тип родителя 289, бедность 298, деньги на взнос),
//    к другу с ночёвкой (тот же ответ, что у приглашения на ночёвку 67), в лагерь (деньги семьи — как у решения родителей 307).
//    Исполнение — прежними путями: joinClub19, дело ночёвки childhood67, план смены 307.
// Случайные числа игры не тратятся (h2752; прежняя функция, которая бросала Math.random, получает число на один вызов —
// once323); отрисовка и окна не пишут; людям новых полей нет (кроме прежних — по кнопке); s.mirror323 продолжение не переносит.

const B323 = {};
for (const k of ['initiativeWhy68', 'respondInitiative68', 'initiativeMenu68', 'requestHousehold54', 'cohabitWhy27310', 'householdMenu54',
 'followWhy61', 'inviteFollow61', 'familyMoveMenu61', 'familyInviteHere270', 'familyHouseholdPerson270', 'finishTask', 'prepMenu65', 'sectionGroup67', 'childhoodMenu67', 'distanceMenu27543',
 'committed278', 'transformLife274', 'cancelTask', 'inviteAbroadMenu', 'offerChildEvent67', 'heroDecide307'])
 B323[k] = typeof window[k] === 'function' ? window[k] : null;
const C323 = mirror323Cfg, T323 = mirror323T;

function t323() { return s?.clock?.ticks ?? 0; }
function h323(k) { return typeof h2752 === 'function' ? h2752('323|' + k) : .5; }
function pick323(list, k) { return Array.isArray(list) && list.length ? list[Math.floor(h323(k) * list.length) % list.length] : (list || ''); }
function fin323(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl323(x, a, b) { return Math.max(a, Math.min(b, x)); }
function pct323(x) { return Math.round(cl323(fin323(x), 0, 1) * 100) + '%'; }
function nm323(x) { return x && typeof x === 'object' ? x.name || '' : x ?? ''; }
// {N} {P} — люди (именительный), {м|ж} — по {N}, <м|ж> — по {P}, [м|ж] — герой.
// {P} — родитель ролью («Мама», как {R} в 298/300), {p} — то же со строчной посреди фразы.
const roles323 = { 'Мать': 'Мама', 'Отец': 'Папа', 'Бабушка': 'Бабушка', 'Дедушка': 'Дедушка' };
function role323(P) { return P && typeof P === 'object' ? roles323[P.role] || nm323(P) : nm323(P); }
function fill323(text, o = {}) {
 const gN = o.N && typeof o.N === 'object' ? o.N.gender : null, gP = o.P && typeof o.P === 'object' ? o.P.gender : null;
 return String(text || '').replace(/\{p\}/g, () => { const r = role323(o.P); return roles323[o.P?.role] ? r.toLowerCase() : r; })
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] == null ? m : k === 'P' ? role323(o.P) : nm323(o[k]))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => gN === 'f' ? b : a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => gP === 'f' ? b : a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (m, a, b) => s?.gender === 'f' ? b : a);
}
function when323(t) { try { return typeof month273 === 'function' ? month273(t, monthOf273) : t + ' мес.'; } catch (e) { return ''; } }
function rd323() { return s?.mirror323 || {}; }
function st323() {
 const st = s.mirror323 ??= { v: 1 };
 st.guest ??= {}; st.kids ??= {}; st.club ??= {};
 return st;
}
function rec323(title, text, tag) {
 const head = s.log?.[0];
 log(title, text, tag);
 return s.log?.[0] !== head && s.log?.[0]?.title === title;
}
function calm323(fn) { return typeof calm282 === 'function' ? calm282(fn) : fn(); }
function rel323(p, d) { try { if (p && typeof rel === 'function') calm323(() => rel(p, d)); } catch (e) { console.error(e); } }
// Прежняя функция бросает Math.random один раз — на этот вызов первое число берётся из h2752 (поток игры не сдвигается).
function once323(v, fn) {
 const R = Math.random; let used = false;
 const f = function () { if (!used) { used = true; if (Math.random === f) Math.random = R; return v; } return R.apply(this, arguments); };
 Math.random = f;
 try { return fn(); } finally { if (Math.random === f) Math.random = R; }
}
// Подмена show на один вызов: окно по заголовку, варианты правит fn (как 273.10, 278.1).
function patchShow323(test, fn, run) {
 const old = show; let done = false;
 show = function (title, text, opts, ...more) {
  if (!done && test(title, opts)) {
   done = true; show = old;
   try { const r = fn(title, text, opts || []); if (r) { if (r.opts) opts = r.opts; if (r.text != null) text = r.text; } } catch (e) { console.error(e); }
  }
  return old.call(this, title, text, opts, ...more);
 };
 try { return run(); } finally { if (!done) show = old; }
}
function lab323(o) { return String(o?.label || ''); }

// ======================= 1–2. Съехаться =======================
function local323(P) { return !!P && P.country === s.country && (!P.city18 || P.city18 === residenceCity()); }
function houseOk323() { const h = s?.housing || {}; return !!h.active && ['own', 'rent'].includes(h.mode) && !h.listing41?.dorm68; }
function jailed323(P) { return P?.custody145?.status === 'serving'; }
function moving323(P) { return (s.clock?.tasks || []).some(t => t.kind === 'inviteMove' && t.personId === P.id && !['completed', 'cancelled'].includes(t.state)); }
// Одна проверка «съехаться» для обеих сторон. side 'npc' — предлагает партнёр (издалека — переезжает сам), 'hero' — вы
// (здесь — только в одном городе: издалека ваши ходы — «Пригласить переехать к себе» и «Переехать к партнёру»).
function farFee323(P) { const fx = typeof fxRate86 === 'function' ? fin323(fxRate86(s.country, P.country), 1) : 1; return { here: fin323(c().cost) * C323.far.fee, there: fin323(c().cost) * C323.far.fee * fx }; }
function occ323(P) { const occ = s.housing?.occupant && typeof living === 'function' ? living(s.housing.occupant) : null; return occ && occ.id !== P?.id ? occ : null; }
function cohabitWhy323(P, side, o = {}) {
 const T = T323.coh;
 if (!P || P.alive === false || !s || s.dead) return T.gone;
 if (s.age < 18 || P.age < 18) return T.minor;
 if (currentPartner()?.id !== P.id) return T.partner;
 if (P.cohabit || s.housing?.occupant === P.id) return T.together;
 if (jailed323(P)) return fill323(T.jail, { N: P });
 if (!o.noHouse) {
  if (!houseOk323()) return T.house;
  const occ = occ323(P);
  if (occ) return fill323(T.occupied, { N: occ });
 }
 const tr = Math.round(fin323(P.inner?.trust)), stn = Math.round(fin323(P.inner?.strain));
 if (tr < C323.cohabit.trust) return fill323(T.trust, { X: tr, Y: C323.cohabit.trust });
 if (stn > C323.cohabit.strain) return fill323(T.strain, { X: stn, Y: C323.cohabit.strain });
 if (!local323(P)) {
  if (P.npcMove) return fill323(T.ownMove, { N: P });
  if (moving323(P)) return T.moving;
  if (side === 'hero') return fill323(P.country !== s.country ? T.farAbroad : T.far, { N: P });
  // Партнёр переезжает к вам сам — за свои деньги (C323.far.fee); не хватает — не предлагает.
  if (side === 'npc' && !o.noHouse && fin323(P.privateCash) < farFee323(P).there) return fill323(T.farMoney, { N: P });
 }
 return '';
}
// Ваш ход «жить вместе» в одном городе: та же функция, что у инициативы партнёра (initiativeWhy68 со всеми обёртками —
// например, 275.85 «пока известна тайна»), плюс «далеко» и повтор разговора (2 мес., requestHousehold54).
function heroCohabitWhy323(P) {
 if (!local323(P)) { const w0 = cohabitWhy323(P, 'hero'); if (w0) return w0; }
 let w = '';
 try { w = initiativeWhy68(P, 'cohabit') || ''; } catch (e) { w = cohabitWhy323(P, 'npc'); }
 if (w) return w;
 if (!local323(P)) return fill323(P.country !== s.country ? T323.coh.farAbroad : T323.coh.far, { N: P });
 const at = fin323(s.family54?.retry?.[P.id + ':cohabit']);
 if (at > t323()) return fill323(T323.coh.retry, { D: when323(at) });
 return '';
}
function cohabitOdds323(P) {
 return typeof cohabitChance27310 === 'function' ? cohabitChance27310(P) : cl323(.45 + fin323(P?.inner?.trust) / 180 - fin323(P?.inner?.strain) / 200, .1, .95);
}
if (B323.initiativeWhy68) initiativeWhy68 = function (p, kind, ...r) {
 const w = B323.initiativeWhy68.call(this, p, kind, ...r);
 try {
  if (kind === 'cohabit' && p && s && !s.dead) {
   // Прежняя причина «подходящее жильё в одном городе» — наша проверка (издалека партнёр может предложить сам).
   if (w && !/жиль/i.test(w)) return w;
   const m = cohabitWhy323(p, 'npc');
   // 275.85 при прежней причине «жильё» свою не проверял — проверяем здесь (пока известна ваша тайна, съезжаться не предлагают).
   if (!m && typeof block85 === 'function' && block85(p)) return (typeof TX85 !== 'undefined' && TX85?.why?.block) || 'Недоступно';
   return m;
  }
 } catch (e) { console.error(e); }
 return w;
};
// Инициатива партнёра издалека: «Согласиться» — он сам собирается к вам (прежнее дело inviteMove, без вашей платы).
function farAccept323(q, P) {
 const fee = farFee323(P).there;
 if (fin323(P.privateCash) < fee) { if (typeof toast === 'function') toast(fill323(T323.coh.farMoney, { N: P })); return false; }
 q.status = 'accepted'; q.far323 = 1;
 P.privateCash = fin323(P.privateCash) - fee;
 const city = residenceCity();
 task16('inviteMove', 'Переезд · ' + P.name, C323.far.months, { personId: P.id, country: s.country, city, far323: 1, fee323: fee, feeCc323: P.country }, 0);
 if (typeof remember === 'function') remember(P, 'решили жить вместе: переезд к вам · ' + city);
 rec323(fill323(T323.coh.farTitle, { N: P }), fill323(T323.coh.farText, { N: P, C: city, M: C323.far.months }), 'Отношения');
 save(); render();
 return true;
}
if (B323.respondInitiative68) respondInitiative68 = function (id, accept, ...r) {
 try {
  const q = typeof initiatives68 === 'function' ? initiatives68().offers.find(x => x.id === id) : null, P = q && living(q.person);
  if (q && P && accept && q.kind === 'cohabit' && !local323(P) && initiativeValid68(q)) return farAccept323(q, P);
 } catch (e) { console.error(e); }
 return B323.respondInitiative68.call(this, id, accept, ...r);
};
if (B323.initiativeMenu68) initiativeMenu68 = function (id, ...r) {
 const q = typeof initiatives68 === 'function' ? initiatives68().offers.find(x => x.id === id) : null, P = q && living(q.person);
 if (!q || !P || q.kind !== 'cohabit' || local323(P)) return B323.initiativeMenu68.call(this, id, ...r);
 return patchShow323(t => String(t).startsWith(P.name + ' '), (t, text) => ({ text: fill323(T323.coh.farOffer, { N: P, C: residenceCity(), M: C323.far.months }) + '\n' + text }),
  () => B323.initiativeMenu68.call(this, id, ...r));
};
// Ваш ход в одном городе: проверка — та же, ответ — число на кнопке (h2752 вместо Math.random), итог — как у инициативы.
if (B323.requestHousehold54) requestHousehold54 = function (topic, value, ...r) {
 if (topic !== 'cohabit' || value !== true || !s || s.dead) return B323.requestHousehold54.call(this, topic, value, ...r);
 const P = currentPartner();
 if (!P) return B323.requestHousehold54.call(this, topic, value, ...r);
 const why = heroCohabitWhy323(P);
 if (why) { if (typeof toast === 'function') toast(why); return false; }
 const v = h323('coh|' + P.id + '|' + t323());
 const ok = once323(v, () => B323.requestHousehold54.call(this, topic, value, ...r));
 try { if (ok && P.cohabit && houseOk323() && !s.housing.occupant) { s.housing.occupant = P.id; P.separateHome61 = false; } } catch (e) { console.error(e); }
 return ok;
};
// Подсказки 273.10 («Предложить жить вместе» в разговоре): та же проверка.
if (B323.cohabitWhy27310) cohabitWhy27310 = function (p, talk = true, ...r) {
 const a = B323.cohabitWhy27310.call(this, p, talk, ...r);
 if (a || !p || p.cohabit || !s || s.dead) return a;
 try { return heroCohabitWhy323(p); } catch (e) { return a; }
};
// «Пригласить к себе» из карточки партнёра (family270, «Обсудить совместную жизнь»): партнёр в вашем городе — тот же
// разговор, что «Обсудить съезд» (проверка и ответ выше), а не мгновенный переезд при доверии 45.
function otherWife323(p) { return !!p && p.role === 'Партнер' && currentPartner()?.id !== p.id; }
function wifeWhy323() { return (typeof T88 !== 'undefined' && T88?.poly?.cohabitWhy) || T323.coh.partner; }
if (B323.familyInviteHere270) familyInviteHere270 = function (id, ...r) {
 const p = typeof living === 'function' ? living(id) : null;
 // Вторая жена (275.88) — общий дом только с первой: та же проверка, что у разговора, а не заселение при доверии 45.
 if (p && s && !s.dead && otherWife323(p)) { if (typeof toast === 'function') toast(wifeWhy323()); return false; }
 if (p && s && !s.dead && currentPartner()?.id === p.id && !p.cohabit && local323(p)) return requestHousehold54('cohabit', true);
 return B323.familyInviteHere270.call(this, id, ...r);
};
if (B323.familyHouseholdPerson270) familyHouseholdPerson270 = function (id, ...r) {
 const p = typeof living === 'function' ? living(id) : null;
 if (p && s && !s.dead && otherWife323(p)) return patchShow323(t => t === 'Обсудить совместную жизнь · ' + p.name, (t, text, opts) => ({
  opts: opts.map(o => /^Пригласить (к себе|переехать к себе)$/.test(lab323(o)) ? { ...o, disabled: true, why: wifeWhy323(), hint: wifeWhy323() } : o)
 }), () => B323.familyHouseholdPerson270.call(this, id, ...r));
 if (!p || !s || s.dead || currentPartner()?.id !== p.id || p.cohabit || !local323(p)) return B323.familyHouseholdPerson270.call(this, id, ...r);
 return patchShow323(t => t === 'Обсудить совместную жизнь · ' + p.name, (t, text, opts) => ({
  opts: opts.map(o => {
   if (lab323(o) !== 'Пригласить к себе') return o;
   const why = heroCohabitWhy323(p);
   return why ? { ...o, disabled: true, why, hint: why } : { ...o, disabled: false, hint: fill323(T323.coh.chance, { X: pct323(cohabitOdds323(p)) }) };
  })
 }), () => B323.familyHouseholdPerson270.call(this, id, ...r));
};
// «Пригласить переехать к себе» (family61): для партнёра — та же проверка жилья и доверия; согласие — число на кнопке.
// 275.90: «· нужно согласие» и сразу «· согласие N%» — повтор; число заменяет слова.
function noAsk323(h) { return String(h || '').replace(/ · нужно согласие/, ''); }
function followOdds323(p) { return cl323(.3 + fin323(p?.inner?.trust) * .004 + (p?.want === 'travel' ? .15 : p?.want === 'roots' ? -.2 : 0), .15, .95); }
if (B323.followWhy61) followWhy61 = function (p, d, ...r) {
 const w = B323.followWhy61.call(this, p, d, ...r);
 if (!w && p && s && !s.dead && otherWife323(p)) return wifeWhy323(); /* 275.90: вторая жена — общий дом только с первой */
 if (w || !p || !s || s.dead || currentPartner()?.id !== p.id) return w;
 // Вы готовите свой переезд (d.planned) — жильё смотрим не сейчас, а когда партнёр приедет (finishTask ниже).
 try { return cohabitWhy323(p, 'invite', { noHouse: !!d?.planned }); } catch (e) { return w; }
};
if (B323.inviteFollow61) inviteFollow61 = function (id, country, city, ...r) {
 if (!s || s.dead) return B323.inviteFollow61.call(this, id, country, city, ...r);
 return once323(h323('follow|' + id + '|' + t323()), () => B323.inviteFollow61.call(this, id, country, city, ...r));
};
if (B323.familyMoveMenu61) familyMoveMenu61 = function (id = null, ...r) {
 const p = id ? living(id) : currentPartner();
 if (!p || !s || s.dead) return B323.familyMoveMenu61.call(this, id, ...r);
 const label = 'Предложить переезд · ' + p.name;
 return patchShow323((t, o) => t === 'Переезд с семьёй' && (o || []).some(x => lab323(x) === label), (t, text, opts) => ({
  opts: opts.map(o => lab323(o) !== label || o.disabled ? o : { ...o, hint: noAsk323(o.hint) + fill323(T323.follow.chance, { X: pct323(followOdds323(p)) }) })
 }), () => B323.familyMoveMenu61.call(this, id, ...r));
};
// «Предложить переезд к себе» (family-school: inviteAbroadMenu → engine05 sendMoveInvite05, свой бросок Math.random): нынешний
// партнёр — та же проверка (followWhy61) и тот же ход «Пригласить переехать к себе» (familyMoveMenu61, число на кнопке).
if (B323.inviteAbroadMenu) inviteAbroadMenu = function (...a) {
 const P = typeof currentPartner === 'function' ? currentPartner() : null;
 if (!P || !s || s.dead) return B323.inviteAbroadMenu.apply(this, a);
 const lbl = P.name + ' · ' + (countries[P.country]?.name || '');
 return patchShow323(t => t === 'Предложить переезд к себе', (t, text, opts) => ({
  opts: opts.map(o => {
   if (lab323(o) !== lbl || o.hidden) return o;
   const why = followWhy61(P, familyDestination61());
   return why ? { ...o, disabled: true, why, hint: why } : { ...o, disabled: false, hint: fill323(T323.follow.chance, { X: pct323(followOdds323(P)) }).replace(/^ · /, ''), fn: () => familyMoveMenu61(P.id) };
  })
 }), () => B323.inviteAbroadMenu.apply(this, a));
};
// «Быт и договорённости»: «Обсудить съезд» — та же проверка; партнёр в другой стране — ещё «Переехать к партнёру».
if (B323.householdMenu54) householdMenu54 = function (...args) {
 const P = typeof currentPartner === 'function' ? currentPartner() : null;
 if (!P || !s || s.dead) return B323.householdMenu54.apply(this, args);
 const abroad = P.country !== s.country && !P.cohabit;
 return patchShow323(t => t === 'Быт и договорённости', (t, text, opts) => {
  let out = opts.map(o => {
   const l = lab323(o);
   if (l === 'Обсудить съезд' && !o.disabled) {
    const why = heroCohabitWhy323(P);
    return why ? { ...o, disabled: true, why, hint: why } : { ...o, hint: fill323(T323.coh.chance, { X: pct323(cohabitOdds323(P)) }) };
   }
   if (l === 'Пригласить переехать к себе') {
    const why = followWhy61(P, familyDestination61());
    return why ? { ...o, disabled: true, why, hint: why } : { ...o, hint: noAsk323(o.hint || 'Три месяца') + fill323(T323.follow.chance, { X: pct323(followOdds323(P)) }) };
   }
   return o;
  });
  if (abroad && !out.some(o => /^Переехать к партнёру/.test(lab323(o)))) {
   const C = (typeof personCity62 === 'function' ? personCity62(P) : P.city18) || countries[P.country]?.name || '', tr = Math.round(fin323(P.inner?.trust));
   const W = typeof inCountry27536 === 'function' ? inCountry27536(P.country) : countries[P.country]?.name || '';
   const why = s.age < 18 ? T323.coh.minor : tr < 50 ? fill323(T323.coh.toThemTrust, { X: tr }) : '';
   const add = { label: fill323(T323.coh.toThem, { C }), hint: why || fill323(T323.coh.toThemHint, { W }), disabled: !!why, why: why || undefined, fn: () => openPath16('mobility') };
   const i = out.findIndex(o => lab323(o) === 'Общение на расстоянии');
   out = i >= 0 ? [...out.slice(0, i), add, ...out.slice(i)] : [...out, add];
  }
  return { opts: out };
 }, () => B323.householdMenu54.apply(this, args));
};

// ======================= 3. Позвать в гости =======================
function far323(p) { try { return typeof far27543 === 'function' ? far27543(p) : p.country !== s.country || !!p.city18 && p.city18 !== residenceCity(); } catch (e) { return false; } }
function kin323(p) { try { if (typeof kinTree27590 === 'function') return p?.role === 'Партнер' || kinTree27590(p); /* 275.90: родня — по древу */ return p?.role === 'Партнер' || (typeof relative2757 === 'function' ? !!relative2757(p) : ['Мать', 'Отец', 'Брат', 'Сестра'].includes(p?.role)); } catch (e) { return false; } }
function guestTask323(id) { return (s?.clock?.tasks || []).find(t => t.kind === 'guest323' && (!id || t.guest323 === id) && !['completed', 'cancelled'].includes(t.state)) || null; }
function hosp323() { return Math.round(fin323(c().cost) * C323.guest.hosp); }
// Дорога туда и обратно — как билет переезда moveQuote68 (relocation68.js), только из страны человека к вам.
function fare323(p) {
 const cost = fin323(c().cost);
 if (p.country === s.country) return Math.round(cost * .003 * 2);
 const fx = typeof fxRate86 === 'function' ? fin323(fxRate86(p.country, s.country), 1) : 1;
 return Math.round((cost * .015 + fin323(countries[p.country]?.cost) * fx * .01) * 2);
}
function guestWhy323(p) {
 const T = T323.guest;
 if (!p || p.alive === false || !s || s.dead) return T323.coh.gone;
 if (s.age < 18) return T.minor;
 if (fin323(p.age) < 18) return fill323(T.kid, { N: p });
 if (!far323(p)) return fill323(T.near, { N: p });
 try { const b = typeof busyFree278 === 'function' ? busyFree278(p, t323()) : typeof busy278 === 'function' ? busy278(p, t323()) : ''; if (b) return b; } catch (e) {}
 const home = heroHomeWhy323();
 if (home) return home;
 if (guestTask323()) return T.busy;
 const g = rd323().guest?.[p.id];
 if (g && fin323(g.until) > t323()) return fill323(T.retry, { D: when323(g.until) });
 const S = hosp323();
 if (typeof expenseAvailable231 === 'function' && expenseAvailable231() < S) return fill323(T.money, { S: money(S) });
 return '';
}
// Герой дома и может принять гостя: не в отъезде (where278), своё или съёмное жильё.
function heroHomeWhy323() {
 try { const a = typeof heroAway278 === 'function' ? heroAway278() : ''; if (a) return a; } catch (e) {}
 if (!houseOk323()) return T323.guest.house;
 // 275.90: подано уведомление о выезде (275.76), и выезд — до конца визита: принять гостя будет негде.
 const L = s.lease27576;
 if (L && Number.isFinite(L.at) && L.at <= t323() + C323.guest.months + 1) return fill323(T323.guest.leaving, { D: when323(L.at) });
 return '';
}
// Дорогу без вашей оплаты гость платит сам — из своих денег (в его валюте).
function fxTo323(cc) { return typeof fxRate86 === 'function' && cc && cc !== s.country ? fin323(fxRate86(s.country, cc), 1) : 1; }
function guestFare323(p) { return fare323(p) * fxTo323(p.country); }
function payWhy323(p, pay) {
 const T = T323.guest, S = hosp323(), F = fare323(p);
 if (pay) return typeof expenseAvailable231 === 'function' && expenseAvailable231() < S + F ? fill323(T.money, { S: money(S + F) }) : '';
 return fin323(p.privateCash) < guestFare323(p) ? fill323(T.noFare, { N: p }) : '';
}
function guestOdds323(p, pay) {
 const G = C323.guest, I = p?.inner || {};
 const x = G.base + fin323(I.trust) * G.trust + fin323(p?.bond) * G.bond + (kin323(p) ? G.kin : 0) + (p?.country !== s.country ? G.abroad : 0) + fin323(I.strain) * G.strain + (pay ? G.pay : 0);
 return cl323(x, G.lo, G.hi);
}
function guestMenu323(id, back) {
 const p = living(id); if (!p || !s || s.dead) return;
 const T = T323.guest, why = guestWhy323(p), S = hosp323(), F = fare323(p), x0 = guestOdds323(p, false), x1 = guestOdds323(p, true);
 const w0 = why || payWhy323(p, false), w1 = why || payWhy323(p, true);
 const goBack = back || (() => meetingsMenu53(id));
 const opts = [
  { label: fill323(T.btn, { N: p }), hint: w0 || fill323(T.hint, { X: pct323(x0), S: money(S) }), disabled: !!w0, why: w0 || undefined, fn: () => guestAsk323(id, false, goBack) },
  { label: fill323(T.btnPay, { S: money(F) }), hint: w1 || fill323(T.hintPay, { X: pct323(x1), S: money(S + F) }), disabled: !!w1, why: w1 || undefined, fn: () => guestAsk323(id, true, goBack) },
  { label: T.back, fn: goBack }
 ];
 let place = '';
 try { place = typeof placeLine27543 === 'function' ? placeLine27543(p) : ''; } catch (e) { place = ''; }
 if (typeof nextCard273 !== 'undefined') nextCard273 = { kind: 'guest323', area: T.area, title: fill323(T.title, { N: p }), h2: 'hide', build: () => ({ text: false, sub: fill323(T.intro, { N: p }) /* 275.90: вводный текст — наверху, а не за двумя раскрытиями */,
  rows: [{ label: T.rowWho, value: place || p.name }, { label: T.rowStay, value: fill323(T.rowStayV, { S: money(S) }) },
   { label: T.rowRoad, value: fill323(T.rowRoadV, { S: money(F), N: p }) }, { label: T.rowWeek, value: fill323(T.rowWeekV, { X: C323.guest.hours }) }],
  main: [lab323(opts[0]), lab323(opts[1])], foot: [T.back] }) };
 try { show(fill323(T.title, { N: p }), typeof nextCard273 !== 'undefined' ? '' : fill323(T.intro, { N: p }), opts); } finally { if (typeof nextCard273 !== 'undefined') nextCard273 = null; } /* 275.90: текст — подписью карточки */
}
// Ответ — число на кнопке (h2752 по человеку, месяцу и номеру попытки). Номер попытки растёт только с ответом «нет» или с
// записанным делом: «Отказаться» в окне недели не перебрасывает ответ.
function guestAsk323(id, pay, back) {
 const p = living(id);
 const why = guestWhy323(p) || (p ? payWhy323(p, pay) : '');
 if (why) { if (typeof toast === 'function') toast(why); return false; }
 const T = T323.guest, st = st323(), g = st.guest[id] || { n: 0 }, tk = t323(), n = fin323(g.n);
 const x = guestOdds323(p, pay), ok = h323('guest|' + id + '|' + tk + '|' + n) < x;
 if (!ok) {
  st.guest[id] = { t: tk, n: n + 1, until: tk + C323.guest.retry };
  rec323(fill323(T.noTitle, { N: p }), fill323(pick323(T.no, 'no|' + id + '|' + tk), { N: p }), 'Общение');
  save(); render(); return false;
 }
 const S = hosp323(), F = pay ? fare323(p) : 0, label = 'Гости · ' + p.name;
 const go = () => {
  if (guestTask323() || payWhy323(p, pay)) return;
  if (!spend231(S + F, 'Гости · угощение')) return;
  const gf = pay ? 0 : guestFare323(p);
  if (gf > 0) p.privateCash = fin323(p.privateCash) - gf;
  task16('guest323', label, C323.guest.months, { guest323: p.id, cost323: S + F, fare323: F, gfare323: gf, gcc323: p.country, t0323: t323(), cc323: s.country }, C323.guest.hours);
  st323().guest[id] = { t: tk, n: n + 1, until: 0 };
  rec323(fill323(T.yesTitle, { N: p }), fill323(pick323(T.yes, 'yes|' + id + '|' + tk), { N: p }), 'Общение');
 };
 const again = () => guestMenu323(id, back);
 if (typeof gate276 === 'function' && !gate276({ label, hours: C323.guest.hours, area: 'plans', go, back: again })) return false;
 go(); save(); render();
 return true;
}
// Угощение и дорога заплачены при записи: отмена до приезда возвращает их (275.73).
try { if (typeof prepaid27573 !== 'undefined' && prepaid27573 && !prepaid27573.guest323) prepaid27573.guest323 = { back: true, pay: ['Гости · угощение'] }; } catch (e) {}
// Возврат: гостю — его дорога (в его валюте, по курсу, если он переехал); вам (если не через отмену 275.73) — угощение и
// оплаченная дорога по курсу страны, где платили (как refund27573).
function guestRefund323(t, viaCancel) {
 if (!t || t.back323) return;
 t.back323 = 1;
 const p = (s.people || []).find(x => x.id === t.guest323);
 const gf = fin323(t.gfare323);
 if (gf > 0 && p && p.alive !== false) p.privateCash = fin323(p.privateCash) + gf * (t.gcc323 && t.gcc323 !== p.country && typeof fxRate86 === 'function' ? fin323(fxRate86(t.gcc323, p.country), 1) : 1);
 if (viaCancel) return;
 const back = fin323(t.cost323);
 if (back > 0) s.cash = fin323(s.cash) + back * (t.cc323 && t.cc323 !== s.country && typeof fxRate86 === 'function' ? fin323(fxRate86(t.cc323, s.country), 1) : 1);
}
function guestKind323(p) { return p.role === 'Партнер' ? 'partner' : kin323(p) ? 'kin' : 'friend'; }
function guestFinish323(t) {
 const T = T323.guest, p = living(t.guest323);
 let busy = '';
 try { busy = p && typeof busy278 === 'function' ? busy278(p, t323()) : ''; } catch (e) { busy = ''; }
 const away = heroHomeWhy323();
 if (!p || busy || away) {
  guestRefund323(t, false);
  archiveTask05(t, 'cancelled');
  const who = p || (s.people || []).find(x => x.id === t.guest323);
  // 275.90: умер — свой текст; «не дома» — названной причиной (в отъезде или жилья нет), а не «или».
  let homeWhy = T.offHome;
  try { homeWhy = typeof heroAway278 === 'function' && heroAway278() ? T.offAway : T.offNoHome; } catch (e) {}
  if (who) rec323(fill323(T.offTitle, { N: who }), fill323(!p ? T.offDead : away && !busy ? homeWhy : T.off, { N: who, R: T.offBusy }), 'Общение');
  return;
 }
 rel323(p, { affection: C323.guest.aff, trust: C323.guest.tr });
 try { if (typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {}
 if (!(p.lastVisit >= s.year)) p.lastVisit = s.year;
 if (typeof remember === 'function') remember(p, (p.gender === 'f' ? 'приезжала' : 'приезжал') + ' к вам в гости · ' + residenceCity());
 s.mood = clamp(fin323(s.mood) + C323.guest.mood);
 archiveTask05(t, 'completed');
 // 275.90: вы болеете — гость всё равно приехал, но неделя другая.
 const doneList = s.illness && T.doneIll ? T.doneIll : T.done[guestKind323(p)];
 rec323(fill323(T.doneTitle, { N: p }), fill323(pick323(doneList, 'done|' + p.id + '|' + t323()), { N: p }), 'Общение');
}
// Человек, которого вы ждёте в гости, свой отпуск на эти месяцы не ставит (журнал 278 уступает назначенному).
if (B323.committed278) committed278 = function (p, a, b, ...r) {
 if (B323.committed278.call(this, p, a, b, ...r)) return true;
 try { const t = p && guestTask323(p.id); if (t) { const t0 = fin323(t.t0323, t323()); return t0 < b && a < t0 + 2; } } catch (e) {}
 return false;
};
if (B323.distanceMenu27543) distanceMenu27543 = function (id, ...r) {
 const p = living(id);
 if (!p || !s || s.dead || s.age < 18 || fin323(p.age) < 18) return B323.distanceMenu27543.call(this, id, ...r);
 return patchShow323((t, o) => Array.isArray(o) && String(t).endsWith(p.name), (t, text, opts) => {
  const why = guestWhy323(p);
  // 275.90: окно и так о человеке — на кнопке без имени; вводный текст знает, что можно позвать к себе.
  const add = { label: T323.guest.btnHere, hint: why || fill323(T323.guest.hint, { X: pct323(guestOdds323(p, false)), S: money(hosp323()) }), disabled: !!why, why: why || undefined, fn: () => guestMenu323(id, () => distanceMenu27543(id)) };
  const i = opts.findIndex(o => /^Обсудить, кто к кому|^Съехаться/.test(lab323(o)));
  let tx = String(text || '');
  if (!why) tx = /можно [^.\n]* или [^.\n]*\./.test(tx) ? tx.replace(/(можно [^.\n]*) или ([^.\n]*)\./, '$1, $2 ' + T323.guest.verbOr) : tx.replace(/(можно [^.\n]*)\./, '$1 ' + T323.guest.verbOr);
  return { text: tx, opts: i >= 0 ? [...opts.slice(0, i), add, ...opts.slice(i)] : [...opts, add] };
 }, () => B323.distanceMenu27543.call(this, id, ...r));
};

// ======================= 4. Предложить год подготовки =======================
function prepActive323() { try { return ['preparing', 'ready'].includes(parentState65().prep?.status); } catch (e) { return false; } }
// Та же проверка, что у инициативы партнёра 'children' (initiativeWhy68 со всеми обёртками), кроме желания: «детей столько,
// сколько хочется» и «не хочет детей» — это ответ, его можно услышать или уговорить.
// Причины считаются явно, в порядке цепочки инициативы партнёра 'children' (social68 → 2755 → 27547 → 27561 → 27585 → 275.80),
// но без желания партнёра: «не хочет» и «детей столько, сколько хочется» — это ответ (уговор), а не причина.
function kidsWhy323(P) {
 const T = T323.kids, tk = t323();
 if (!P || P.alive === false || !s || s.dead) return T323.coh.gone;
 if (s.age < 18 || fin323(P.age) < 18) return T323.coh.minor;
 if (currentPartner()?.id !== P.id) return T323.coh.partner;
 try { if (typeof noKids27561 === 'function' && noKids27561(P)) return T.noKids; } catch (e) {}
 if ((typeof fertilityBusy === 'function' && fertilityBusy()) || prepActive323()) return T.busy;
 if (!local323(P)) return T.apart;
 try { if (typeof kidsBusy2772 === 'function' && kidsBusy2772()) return T.going; } catch (e) {}
 try { if (typeof expecting27547 === 'function' && expecting27547(P)) return T.expecting; } catch (e) {}
 try { if (typeof kidsAgeOver2772 === 'function' && (kidsAgeOver2772(s) || kidsAgeOver2772(P))) return T.late; } catch (e) {}
 if (fin323(P.inner?.strain) > 60) return T.strain;
 try { const y = typeof youngest27547 === 'function' ? youngest27547(P) : null; if (y != null && y < 12) return T.young; } catch (e) {}
 try { if (typeof block85 === 'function' && block85(P)) return (typeof TX85 !== 'undefined' && TX85?.why?.block) || T.busy; } catch (e) {}
 const w = (s.initiatives68?.wait27580 || []).find(x => x && x.id === P.id && x.kind === 'children' && fin323(x.until) > tk);
 if (w) return fill323(T.wait, { D: when323(w.until) });
 const k = rd323().kids?.[P.id];
 if (k && fin323(k.until) > tk) return fill323(T.retry, { D: when323(k.until) });
 return '';
}
function kidsSure323(P) {
 if (P.childConsent) return true;
 if (P.childrenWish === 'no') return false;
 try { return typeof wantKids27547 === 'function' && typeof kidsOf27547 === 'function' ? wantKids27547(P).n > kidsOf27547(P).length : P.childrenWish === 'yes'; } catch (e) { return P.childrenWish === 'yes'; }
}
function kidsRes323(P) {
 if (kidsSure323(P) || typeof persuade27586 !== 'function') return { sure: true, out: 'yes', yes: 1, comp: 0, no: 0 };
 return persuade27586(P, 'kids323', { imp: C323.kids.imp + (P.childrenWish === 'no' ? C323.kids.no : 0), comp: C323.kids.comp });
}
function kidsHint323(P) {
 const r = kidsRes323(P);
 if (r.sure) return T323.kids.sure;
 const y = Math.round(r.yes * 100), w = Math.round(r.comp * 100);
 return fill323(T323.kids.chance, { X: y + '%', Y: Math.max(0, w) + '%', Z: Math.max(0, 100 - y - w) + '%' });
}
function kidsAsk323(id) {
 const P = living(id), why = kidsWhy323(P);
 if (why) { if (typeof toast === 'function') toast(why); return false; }
 const r = kidsRes323(P), tk = t323(), T = T323.kids;
 if (!r.sure && typeof commitPersuade27586 === 'function') commitPersuade27586(P, r);
 if (r.out === 'yes') {
  P.childConsent = true; P.childrenWish = 'yes'; P.wishKnown = true; P.sceneFlags ??= {}; P.sceneFlags.childTalk = true;
  try {
   if (!r.sure && typeof prefsOwn2772 === 'function' && typeof traitsOn2772 === 'function' && traitsOn2772()) {
    const n = typeof kidsOf27547 === 'function' ? kidsOf27547(P).length : 0, y = prefsOwn2772(P);
    if (!(fin323(y.kids, -1) > n)) { y.kids = n + 1; y.kidsSince = tk; }
   }
  } catch (e) { console.error(e); }
  if (rd323().kids?.[P.id]) delete s.mirror323.kids[P.id];
  return beginParentPrep65(P.id);
 }
 const st = st323();
 st.kids[P.id] = { t: tk, until: tk + (r.out === 'comp' ? C323.kids.retryComp : C323.kids.retryNo) };
 let more = false; /* 275.90: «ещё одного» — только если общие дети уже есть */
 try { more = typeof kidsOf27547 === 'function' && kidsOf27547(P).length > 0; } catch (e) { more = false; }
 rec323(fill323(r.out === 'comp' ? T.compTitle : T.noTitle, { N: P }), fill323(pick323(r.out === 'comp' ? T.comp : T.no[more ? 'more' : 'none'], 'k|' + P.id + '|' + tk), { N: P }), 'Семья');
 save();
 return false;
}
if (B323.prepMenu65) prepMenu65 = function (...a) {
 const P = typeof currentPartner === 'function' ? currentPartner() : null;
 if (!P || !s || s.dead) return B323.prepMenu65.apply(this, a);
 return patchShow323(t => t === 'Подготовка к родительству', (t, text, opts) => ({
  opts: opts.map(o => {
   if (lab323(o) !== 'Предложить год подготовки' || o.hidden) return o;
   const why = kidsWhy323(P);
   return why ? { ...o, disabled: true, why, hint: why } : { ...o, disabled: false, hint: kidsHint323(P), fn: () => { kidsAsk323(P.id); prepMenu65(); } };
  })
 }), () => B323.prepMenu65.apply(this, a));
};

// ======================= 5. Герой-ребёнок просится сам =======================
function parentNow323() { try { return typeof main298 === 'function' ? main298() : (typeof homeParents298 === 'function' ? homeParents298()[0] : null) || null; } catch (e) { return null; } }
function heroKid323() { return !!s && !s.dead && s.age >= 6 && s.age < 18 && !!parentNow323(); }
function ill323() { try { return !!(s.illness || (typeof incidents56 === 'function' && incidents56().injury)); } catch (e) { return !!s.illness; } }
function povStep323() { try { return typeof pov298 === 'function' ? fin323(pov298().step) : 0; } catch (e) { return 0; } }
function ptype323(P) { try { return typeof parentType289 === 'function' ? parentType289(P) : 'calm'; } catch (e) { return 'calm'; } }

// --- секция ---
function clubFee323(type) { return Math.round(fin323(c().cost) * fin323(clubsCatalog19[type]?.fee)); }
// 275.90: дома «тяжело» (298, ступень 2+) и в этом году родители уже сказали «нет денег на взнос» — та же причина, что у 298.
function poorNo323(type) {
 try {
  if (povStep323() < 2 || typeof paidClub298 !== 'function' || !paidClub298(type)) return '';
  if (typeof fundValid298 === 'function' && fundValid298(type)) return '';
  const a = s.child298?.clubAsk?.[type];
  return a && t323() - fin323(a.t) < 12 && !['yes', 'fund'].includes(a.out) ? (typeof extra298 !== 'undefined' && extra298?.clubNoMoney) || T323.club.money : '';
 } catch (e) { return ''; }
}
function clubWhy323(type) {
 const T = T323.club;
 if (ill323()) return T.ill;
 const S = clubFee323(type);
 if (typeof expenseAvailable231 === 'function' && expenseAvailable231() < S) return T.money;
 const poor = poorNo323(type);
 if (poor) return poor;
 const g = rd323().club?.[type];
 if (g && fin323(g.until) > t323()) return fill323(T.retry, { D: when323(g.until) });
 return '';
}
function clubOdds323(type, P) {
 const K = C323.club, act = (s.clubs19?.memberships || []).filter(m => m.status === 'active').length;
 return cl323(K.base + (fin323(P?.bond, 50) - 50) * K.bond + (K.type[ptype323(P)] || 0) - povStep323() * K.pov - act * K.per, K.lo, K.hi);
}
function clubAsk323(type) {
 const P = parentNow323(), why = P ? clubWhy323(type) : T323.noParent;
 if (why) { if (typeof toast === 'function') toast(why); return false; }
 const tk = t323(), ok = h323('club|' + type + '|' + tk) < clubOdds323(type, P), st = st323();
 st.club[type] = { t: tk, until: ok ? 0 : tk + C323.club.retry };
 if (!ok) {
  rec323(fill323(T323.club.noTitle, { K: clubsCatalog19[type].name }), fill323(pick323(T323.club.no, 'cn|' + type + '|' + tk), { P }), 'Детство');
  save(); render(); return false;
 }
 if (typeof toast === 'function') toast(fill323(T323.club.yesToast, { P }));
 // 275.90: родитель уже сказал «да» — окно 298 «Взнос до пятницы» второй раз не спрашивает (число на кнопке = исход).
 try { if (povStep323() >= 2 && typeof paidClub298 === 'function' && paidClub298(type) && typeof clubOut298 === 'function') clubOut298(type, 'yes'); } catch (e) { console.error(e); }
 return joinClub19(type);
}
if (B323.sectionGroup67) sectionGroup67 = function (min, max, personId = null, ...r) {
 if (personId || !heroKid323()) return B323.sectionGroup67.call(this, min, max, personId, ...r);
 const P = parentNow323(), byName = new Map(Object.entries(clubsCatalog19).map(([id, cfg]) => [cfg.name, id]));
 return patchShow323(t => String(t).startsWith('Секции · '), (t, text, opts) => ({
  opts: opts.map(o => {
   const type = byName.get(lab323(o));
   if (!type || o.disabled || (s.clubs19?.memberships || []).some(m => m.type === type && m.status !== 'left')) return o;
   const why = clubWhy323(type);
   return why ? { ...o, disabled: true, why, hint: String(o.hint || '') + ' · ' + why } : { ...o, hint: String(o.hint || '') + fill323(T323.club.chance, { P, X: pct323(clubOdds323(type, P)) }), fn: () => clubAsk323(type) };
  })
 }), () => B323.sectionGroup67.call(this, min, max, personId, ...r));
};

// --- к другу с ночёвкой (ответ — как у приглашения childhood67: родитель с наибольшей близостью, min(0,95; 0,4 + близость/160)) ---
// 275.90: родитель, с которым живёте (homeParents298 — не под стражей), не в отъезде и не в больнице (where278).
function sleepParent323() {
 try {
  const list = typeof homeParents298 === 'function' ? homeParents298() : parents17().filter(childLocal55);
  return list.filter(p => !(typeof busy278 === 'function' && busy278(p))).sort((a, b) => fin323(b.bond) - fin323(a.bond))[0] || null;
 } catch (e) { return null; }
}
function sleepOdds323(P) { return Math.min(.95, .4 + (P?.bond || 40) / 160); }
function friends323() {
 return (s.people || []).filter(f => f && f.alive !== false && ['Друг', 'Знакомый', 'Знакомство'].includes(f.role) && f.age >= 6 && f.age < 18 &&
  Math.abs(f.age - s.age) <= 2 && typeof childLocal55 === 'function' && childLocal55(f))
  .sort((a, b) => fin323(b.bond) - fin323(a.bond) || String(a.id).localeCompare(String(b.id))).slice(0, C323.friend.show);
}
function friendWhy323(f) {
 const T = T323.friend;
 if (!f || f.alive === false) return T323.coh.gone;
 if (ill323()) return T.ill;
 if ((s.clock?.tasks || []).some(t => t.kind === 'childEvent67' && t.person67 === 'player' && !['completed', 'cancelled'].includes(t.state))) return T.busy;
 const w = (s.childhood67?.offers || []).find(q => q && q.kind === 'sleepover' && q.person === 'player' && typeof eventValid67 === 'function' && eventValid67(q));
 if (w) return fill323(T.wait, { N: living(w.friend) || '' });
 const at = fin323(rd323().friend, -999) + C323.friend.retry;
 if (at > t323()) return fill323(T.retry, { D: when323(at) });
 try { const b = typeof busy278 === 'function' ? busy278(f) : ''; if (b) return b; } catch (e) {}
 return '';
}
function friendMenu323() {
 if (!s || s.dead) return;
 const T = T323.friend, P = sleepParent323(), list = friends323();
 const opts = list.map(f => { const why = friendWhy323(f); return { label: fill323(T.btn, { N: f }), hint: why || fill323(T.chance, { P, X: pct323(sleepOdds323(P)) }), disabled: !!why, why: why || undefined, fn: () => friendAsk323(f.id) }; });
 if (!opts.length) opts.push({ label: T.none, disabled: true, fn: () => {} });
 opts.push({ label: T.back, fn: () => childhoodMenu67() });
 show(T.title, fill323(T.text, { P: P || '' }), opts);
}
function friendAsk323(fid) {
 const f = living(fid), P = sleepParent323(), why = !P ? T323.noParent : friendWhy323(f);
 if (why) { if (typeof toast === 'function') toast(why); return false; }
 const z = childhood67(), tk = t323();
 st323().friend = tk;
 const q = { id: id16('child-event67'), kind: 'sleepover', person: 'player', friend: f.id, title: 'Ночёвка в гостях · ' + f.name, min: 7, max: 17,
  country: s.country, city: residenceCity(), created: tk, expires: tk + 3, status: 'offered', roll: h323('friend|' + fid + '|' + tk), ask323: 1 };
 z.offers.push(q); z.offers = z.offers.slice(-80);
 // 275.90: отвечает тот же родитель, чей шанс на кнопке (sleepParent323: с кем живёте, не в отъезде) — число = исход.
 const P17 = parents17;
 parents17 = function () { return [P]; };
 try { return respondChildEvent67(q.id, true); } finally { parents17 = P17; }
}

// --- в лагерь (деньги семьи — как у решения родителей heroDecide307) ---
function campWhy323(sh) {
 const T = T323.camp, K = C323.camp;
 if (typeof heroOk307 !== 'function' || !heroOk307()) return T.age;
 if (heroPlan307()) return T.planned;
 // 275.90: после смены — следующая не раньше чем через camps307Cfg.gap месяцев (как у ребёнка героя-родителя, 307).
 const last = s.camps307?.hero?.last, gap = typeof camps307Cfg === 'object' ? fin323(camps307Cfg.gap, 6) : 6;
 if (last && Number.isFinite(last.t) && t323() - last.t < gap) return fill323(T.gap, { D: when323(last.t + gap) });
 const at = fin323(rd323().camp, -999);
 if (at > t323()) return fill323(T.retry, { D: when323(at) });
 const pov = povStep323();
 if (pov >= 2) return T.poor;
 if (sh.fmt === 'abroad' && (s.background !== 'high' || s.age < 12 || pov > 0)) return s.age < 12 ? T.young : T.rich;
 if (sh.fmt === 'stay' && (s.age < 8 || pov > 0)) return s.age < 8 ? T.young : T.rich;
 const free = Math.max(0, fin323(typeof expenseAvailable231 === 'function' ? expenseAvailable231() : 0));
 if (free < (K.need[sh.fmt] || 2) * price307(sh)) return T.rich;
 return '';
}
function campOdds323(P) {
 const K = C323.camp, last = s.camps307?.hero?.last;
 return cl323(K.base + (fin323(P?.bond, 50) - 50) * K.bond + (K.bg[s.background] || 0) + (K.type[ptype323(P)] || 0) - povStep323() * K.pov + (last?.out === 'bad' ? K.bad : 0), K.lo, K.hi);
}
function campShifts323() {
 try {
  const all = upcoming307(s.country, t323() + 1).filter(x => x && x.t > t323());
  const seen = new Set(), out = [];
  for (const x of all.sort((a, b) => a.t - b.t || String(a.id).localeCompare(String(b.id)))) {
   const k = x.kind + '|' + x.fmt;
   if (seen.has(k)) continue;
   seen.add(k); out.push(x);
   if (out.length >= C323.camp.show) break;
  }
  return out;
 } catch (e) { return []; }
}
function campMenu323() {
 if (!s || s.dead) return;
 const T = T323.camp, P = parentNow323(), list = campShifts323();
 const opts = list.map(sh => {
  const why = campWhy323(sh);
  const M = typeof mo307 === 'function' ? mo307(sh.t).label : when323(sh.t);
  return { label: fill323(T.btn, { K: sh.name }), hint: why || fill323(T.hint, { M, F: T.fmt[sh.fmt] || '', S: money(price307(sh)), P, X: pct323(campOdds323(P)) }), disabled: !!why, why: why || undefined, fn: () => campAsk323(sh.id) };
 });
 if (!opts.length) opts.push({ label: T.none, disabled: true, fn: () => {} });
 opts.push({ label: T.back, fn: () => childhoodMenu67() });
 show(T.title, fill323(T.text, { P: P || '' }), opts);
}
function campAsk323(sid) {
 const sh = campShifts323().find(x => x.id === sid), P = parentNow323(), why = !sh || !P ? T323.camp.none : campWhy323(sh);
 if (why) { if (typeof toast === 'function') toast(why); return false; }
 const T = T323.camp, tk = t323(), ok = h323('camp|' + sh.id + '|' + tk) < campOdds323(P);
 st323().camp = ok ? 0 : tk + C323.camp.retry;
 const M = typeof mo307 === 'function' ? mo307(sh.t).label : when323(sh.t), S = price307(sh);
 if (!ok) { rec323(T.noTitle, fill323(pick323(T.no, 'cm|' + sh.id + '|' + tk), { P }), 'Детство'); save(); render(); return false; }
 const st = st307();
 st.hero.plans.push({ id: 'hero307-ask323-' + tk, sid: sh.id, kind: sh.kind, fmt: sh.fmt, name: sh.name, dest: sh.dest, season: sh.season, dep: sh.t, fee: S,
  status: 'planned', made: tk, par: P.id, forced: false, friend: null, ask323: 1 });
 st.hero.plans = st.hero.plans.slice(-12);
 rec323(T.yesTitle, fill323(T.yes, { P, K: sh.name, M, S: money(S) }), 'Детство');
 save(); render();
 return true;
}
// После отказа в лагерь родители в тот же сезон сами не отправляют (решение 307 ждёт, пока не пройдёт срок повтора).
if (B323.heroDecide307) heroDecide307 = function (st, t, ...r) {
 if (fin323(rd323().camp) > fin323(t)) return;
 return B323.heroDecide307.call(this, st, t, ...r);
};
// Ваша просьба к другу (ask323) — не приглашение: она не сдвигает полугодовую паузу конкурсов и ночёвок 67.
if (B323.offerChildEvent67) offerChildEvent67 = function (...a) {
 const z = typeof childhood67 === 'function' ? childhood67() : null;
 if (!z || !Array.isArray(z.offers) || !z.offers.some(q => q && q.ask323)) return B323.offerChildEvent67.apply(this, a);
 const mine = z.offers.filter(q => q && q.ask323);
 z.offers = z.offers.filter(q => !(q && q.ask323));
 try { return B323.offerChildEvent67.apply(this, a); }
 finally { z.offers = [...mine, ...z.offers].slice(-80); }
};
if (B323.childhoodMenu67) childhoodMenu67 = function (...a) {
 if (!heroKid323()) return B323.childhoodMenu67.apply(this, a);
 return patchShow323(t => t === 'Детство и семья', (t, text, opts) => {
  const add = [];
  if (s.age >= 7 && sleepParent323()) add.push({ label: T323.friend.menu, hint: T323.friend.menuHint, fn: friendMenu323 });
  try { if (typeof heroOk307 === 'function' && heroOk307()) add.push({ label: T323.camp.menu, hint: heroPlan307() ? T323.camp.planned : T323.camp.menuHint, fn: campMenu323 }); } catch (e) {}
  const i = opts.findIndex(o => lab323(o) === 'Секции по возрастам');
  return { opts: i >= 0 ? [...opts.slice(0, i), ...add, ...opts.slice(i)] : [...opts, ...add] };
 }, () => B323.childhoodMenu67.apply(this, a));
};

// ======================= Месяц, дела, продолжение =======================
if (B323.finishTask) finishTask = function (t, ...r) {
 if (t && t.kind === 'guest323') {
  if (['completed', 'cancelled', 'paused'].includes(t.state) || fin323(t.progress) < fin323(t.duration, 1)) return;
  try { guestFinish323(t); } catch (e) { console.error(e); }
  save();
  return;
 }
 // Партнёр переезжает к вам (любым путём: far323, «Пригласить переехать к себе» follow61, старое приглашение engine05): к концу
 // сборов — жильё на двоих должно быть у вас; нет — «Переезд не состоялся» (сбор партнёра far323 возвращается ему).
 if (t && t.kind === 'inviteMove' && !['completed', 'cancelled', 'paused'].includes(t.state) && fin323(t.progress) >= fin323(t.duration)) {
  try {
   const P = living(t.personId), T = T323.coh, partner = !!P && currentPartner()?.id === P.id;
   if (t.far323 && partner) { t.country = s.country; t.city = residenceCity(); }
   const arrives = s.country === t.country && (!t.follow61 || residenceCity() === t.city);
   // 275.90: вторая жена (275.88) жильцом не въезжает; за время сборов отношения испортились — переезд не состоялся.
   const wife = !!P && otherWife323(P), cool = (t.far323 || partner) && !!P && cooled323(P);
   const stop = wife ? T.offWife : t.far323 && !partner ? T.offGone : cool ? T.offCool : (t.far323 || partner) && arrives && (!houseOk323() || occ323(P)) ? T.offHouse : '';
   if (stop) {
    archiveTask05(t, 'cancelled');
    farRefund323(t);
    const who = P || (s.people || []).find(x => x.id === t.personId);
    if (who) rec323(fill323(T.offTitle, { N: who }), fill323(T.offText, { N: who, R: stop }), 'Отношения');
    save();
    return;
   }
  } catch (e) { console.error(e); }
 }
 return B323.finishTask.call(this, t, ...r);
};
// 275.90: к концу сборов — та же проверка доверия и напряжения, что при согласии (cohabitWhy323), и тайна 275.85.
function cooled323(P) {
 if (jailed323(P)) return true;
 if (fin323(P.inner?.trust) < C323.cohabit.trust || fin323(P.inner?.strain) > C323.cohabit.strain) return true;
 try { return typeof block85 === 'function' && !!block85(P); } catch (e) { return false; }
}
// Сбор партнёра за переезд издалека (far323) — вернуть ему, если переезд отменили или он не состоялся.
function farRefund323(t) {
 if (!t || !t.far323 || !(fin323(t.fee323) > 0) || t.feeBack323) return;
 const p = (s.people || []).find(x => x.id === t.personId);
 if (!p || p.alive === false) return;
 const fx = t.feeCc323 && t.feeCc323 !== p.country && typeof fxRate86 === 'function' ? fin323(fxRate86(t.feeCc323, p.country), 1) : 1;
 p.privateCash = fin323(p.privateCash) + fin323(t.fee323) * fx;
 t.feeBack323 = 1;
}
if (B323.cancelTask) cancelTask = function (id, ...r) {
 const t = (s?.clock?.tasks || []).find(x => x.id === id);
 const out = B323.cancelTask.call(this, id, ...r);
 try { if (t && t.far323 && t.state === 'cancelled') farRefund323(t); if (t && t.kind === 'guest323' && t.state === 'cancelled' && !(fin323(t.progress) > 0) && t.startedAtTick == null) guestRefund323(t, true); /* 275.90: визит начался — гость уже приехал, дорогу не возвращаем */ } catch (e) { console.error(e); }
 return out;
};
// Продолжение 274: просьбы и повторы прежнего героя не переходят.
if (B323.transformLife274) transformLife274 = function (F, O, ...rest) {
 try { return B323.transformLife274.call(this, F, O, ...rest); }
 finally { try { if (F && F !== O && F.mirror323) delete F.mirror323; } catch (e) { console.error(e); } }
};
window.can323 = function (kind, from, to) {
 // Одна точка для проверок обеих сторон (для тестов и следующих сборок): from/to — 'player' или человек.
 const P = from && from !== 'player' ? (typeof from === 'object' ? from : living(from)) : to && to !== 'player' ? (typeof to === 'object' ? to : living(to)) : null;
 switch (kind) {
  case 'cohabit': return from === 'player' ? heroCohabitWhy323(P) : cohabitWhy323(P, 'npc');
  case 'guest': return guestWhy323(P);
  case 'children': return from === 'player' ? kidsWhy323(P) : (typeof initiativeWhy68 === 'function' ? initiativeWhy68(P, 'children') : '');
  default: return '';
 }
};
