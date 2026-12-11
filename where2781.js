// 278.1 «Отъезды, возвращения, переезд родителей» (where2781-data.js — числа и слова; окна очереди — where2781-win.js).
// 1. Возвращения людей из журнала 278 (s.where278): человек вашего круга, который правда был в отъезде или в больнице
//    (where278 на месяц отъезда), вернулся — через точку w278Return короткая запись «Вернулась · Нина» («Нина вернулась из
//    отпуска — Лиссабон»): только близкие (родня, партнёр, друзья и знакомые от близости bond), не каждое возвращение
//    (chance), не чаще раза в gap месяцев на человека и gapAll вообще (сверх лимита зарисовок 277), иногда с привезённым —
//    текстом, без денег. Мысль 277.1 «позвать» (источник back2781) — о том, с кем вы виделись за полгода до отъезда, в
//    месяце возвращения и следующем, пока с ним ничего не назначено.
// 2а. Языковая программа героя-родителя: ребёнка 6–17, который живёт с вами, спрашивают заранее — окно «Пока вас не
//    будет · Имя» (после заявки и из «Курсы в стране языка»): остаться дома или пожить у родных в вашем городе; что
//    хочет ребёнок — по возрасту и чертам (h2752); согласие родных — тот же kidsAnswer27577, что в 275.77; ребёнку
//    младше 12 у родных — это и есть «с кем останутся дети» 275.77 (setKids27577), а «дома» без взрослого — серая с
//    кнопкой в окно 275.77. Пока вы на программе, where278 ребёнка — «живёт у бабушки — Мина»; при возвращении —
//    дописка к записи о возвращении и отношения.
// 2б. Переезд семьи героя-ребёнка (275.29, beginFamilyMove17): с 10 лет, если в вашем городе есть родные, — окно
//    «Семья переезжает · Страна»: поехать с семьёй или попроситься остаться у бабушки, дедушки, тёти, дяди, взрослого
//    брата или сестры; ответ родителя — шанс на кнопке (тип родителя 289, напряжение, близость, возраст; h2752 = исход).
//    Отпустили — в день переезда семья уезжает, а вы остаётесь у родных (placeChild140 'relative', reason 'stay2781').
// Деньги не трогаются; отрисовка не пишет; случайные числа игры не тратятся; людям новых полей нет.

const B2781 = {};
for (const k of ['autonomousMonth', 'where278', 'w278Return', 'languageStayMonth53', 'cancelLanguageStay53', 'languageStayMenu53', 'applyLanguageStay53',
 'beginFamilyMove', 'completeFamilyMove17', 'candidateList2771', 'still2771', 'acts2771', 'transformLife274', 'transferCare137', 'relocateWithFamily', 'rec300',
 'committed278'])
 B2781[k] = typeof window[k] === 'function' ? window[k] : null;
const C2781 = where2781Cfg, T2781 = where2781T;

function t2781() { return s?.clock?.ticks ?? 0; }
function h2781(k) { return typeof h2752 === 'function' ? h2752('2781|' + k) : .5; }
function pick2781(list, k) { return Array.isArray(list) && list.length ? list[Math.floor(h2781(k) * list.length) % list.length] : (list || ''); }
function fin2781(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
// {N} {G} {P} — имена (именительный), {C} {M} {W} {X} {Rg} {Rn} — подстановки; {м|ж} — по {N}, <м|ж> — по {P} (нет — по {G}), [м|ж] — герой.
// 275.90: {P} — родитель ролью («Мама», как {P} 323 и {R} 298/300), {p} — то же со строчной посреди фразы.
const roles2781 = { 'Мать': 'Мама', 'Отец': 'Папа' };
function role2781(P) { return P && typeof P === 'object' ? roles2781[P.role] || P.name || '' : P || ''; }
function fill2781(text, o = {}) {
 const nm = x => x && typeof x === 'object' ? x.name || '' : x || '';
 const gN = o.N && typeof o.N === 'object' ? o.N.gender : null, g2 = (o.P && typeof o.P === 'object' ? o.P : o.G && typeof o.G === 'object' ? o.G : null)?.gender; /* 278.1: <м|ж> — {P}, без него — {G} */
 return String(text || '')
  .replace(/\{N\}/g, nm(o.N)).replace(/\{G\}/g, nm(o.G)).replace(/\{P\}/g, role2781(o.P)).replace(/\{p\}/g, () => { const r = role2781(o.P); return roles2781[o.P?.role] ? r.toLowerCase() : r; }).replace(/\{C\}/g, o.C ?? '').replace(/\{M\}/g, o.M ?? '')
  .replace(/\{W\}/g, o.W ?? '').replace(/\{X\}/g, o.X ?? '').replace(/\{Rg\}/g, o.Rg ?? '').replace(/\{Rn\}/g, o.Rn ?? '')
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => gN === 'f' ? b : a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => g2 === 'f' ? b : a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (m, a, b) => s?.gender === 'f' ? b : a);
}
// 275.90: страна посреди фразы — «переезжает в Германию», а не «переезжает — Германия».
function into2781(cc) { try { return typeof intoCountry27536 === 'function' ? intoCountry27536(cc) : 'в ' + (countries[cc]?.name || ''); } catch (e) { return countries[cc]?.name || ''; } }
function pct2781(x) { return Math.round(Math.max(0, Math.min(1, x)) * 100) + '%'; }
function rd2781() { return s?.where2781 || {}; }
function st2781() {
 const st = s.where2781 ??= { v: 1 };
 st.away ??= {}; st.told ??= {}; st.back ??= {}; st.kids ??= {}; st.asked ??= {};
 return st;
}
function calm2781(fn) { return typeof calm282 === 'function' ? calm282(fn) : fn(); }
function rel2781(p, d) { try { if (p && typeof rel === 'function') calm2781(() => rel(p, d)); } catch (e) { console.error(e); } }
function rec2781(title, text, tag) {
 const head = s.log?.[0];
 log(title, text, tag);
 return s.log?.[0] !== head && s.log?.[0]?.title === title;
}
// 275.90: родня — только по древу (kinTree27590): партнёры друзей и знакомых («Партнёр близкого») — по близости.
function kin2781(p) { try { if (typeof kinTree27590 === 'function') return kinTree27590(p); return typeof relative2757 === 'function' ? !!relative2757(p) : ['Мать', 'Отец', 'Брат', 'Сестра'].includes(p?.role); } catch (e) { return false; } }

// ======================= 1. Возвращения =======================
function close2781(p) {
 if (!p || p.alive === false) return false;
 if (p.role === 'Партнер' || kin2781(p)) return true;
 return fin2781(p.bond) >= C2781.bond;
}
// Виделись ли вы с человеком за полгода до его отъезда (иначе его отсутствие было незаметно — «позвать» не к чему).
function seen2781(p, a) {
 try { return typeof contactTick27527 === 'function' ? contactTick27527(p) >= a - C2781.seen : true; } catch (e) { return true; }
}
// Месяц: кто сейчас правда в отъезде по журналу (как его видит where278) и кто вернулся.
function track2781() {
 if (!s || s.dead || !Array.isArray(s.people)) return;
 const st = st2781(), T = t2781();
 for (const e of s.where278?.list || []) {
  if (!e || e.k === 'mv' || !(e.a <= T && T < e.b)) continue;
  const p = living(e.id);
  if (!p) continue;
  const w = where278(p, T);
  if (w && w.why === 'where278') st.away[e.id] = { k: e.k, a: e.a, b: e.b, cc: e.cc, city: e.city };
 }
 for (const id of Object.keys(st.away)) {
  const a = st.away[id];
  if (T < a.b) continue;
  delete st.away[id];
  const p = living(id);
  if (!p || T - a.b > 1) continue;
  const w = where278(p, T);
  if (!w || w.at !== 'home') continue;
  try { w278Return({ p, id, k: a.k, a: a.a, b: a.b, cc: a.cc, city: a.city }); } catch (e) { console.error(e); }
 }
 for (const id of Object.keys(st.back)) if (T - st.back[id].t > C2781.call + 1 || !living(id)) delete st.back[id];
}
// 278: точка возвращения. Запись — только близким, не каждая, иногда с привезённым; мысль «позвать».
w278Return = function (e) {
 const p = e?.p;
 if (!p || !s || s.dead || !close2781(p)) return null;
 const st = st2781(), T = t2781(), key = p.id + '|' + T;
 let away = '';
 try { away = typeof heroAway278 === 'function' ? heroAway278() : ''; } catch (er) {}
 if (s.age >= 14 && !away && seen2781(p, e.a)) st.back[p.id] = { t: T, k: e.k, cc: e.cc, city: e.city };
 if (T - fin2781(st.told[p.id], -9999) < C2781.gap || T - fin2781(st.last, -9999) < C2781.gapAll) return null;
 if (fin2781(st.n?.[p.id]) >= C2781.max) return null; // 275.90: не больше max записей о возвращениях одного человека
 if (h2781('rec|' + key) >= C2781.chance) return null;
 const C = e.city || countries[e.cc]?.name || '', B = T2781.back;
 let text = fill2781(pick2781(B[e.k] || B.vac, 'b|' + key), { N: p, C });
 if (e.k !== 'hosp') {
  const giftOk = !away && (kin2781(p) || p.role === 'Партнер' || fin2781(p.bond) >= C2781.giftBond) && h2781('g|' + key) < C2781.gift;
  if (giftOk) text += ' ' + fill2781(pick2781(e.k === 'biz' ? T2781.gift.biz : T2781.gift.trip, 'gi|' + key), { N: p });
  else if (!away && e.k !== 'biz' && h2781('t|' + key) < .5) text += ' ' + fill2781(pick2781(T2781.tale, 'ta|' + key), { N: p }); // 275.90: вы далеко — и рассказ не при вас
 }
 const title = fill2781(e.k === 'hosp' ? T2781.title.hosp : T2781.title.trip, { N: p });
 const ok = rec2781(title, text, 'Общение');
 if (ok) { st.told[p.id] = T; st.last = T; (st.n ??= {})[p.id] = fin2781(st.n[p.id]) + 1; }
 return ok ? s.log[0] : null;
};

// Мысль 277.1 «позвать» — источник back2781.
function backOk2781(id) {
 const b = rd2781().back?.[id], p = b && living(id), T = t2781();
 if (!b || !p || T - b.t > C2781.call || s.age < 14) return null;
 try { if (typeof heroAway278 === 'function' && heroAway278()) return null; } catch (e) {}
 try { if (typeof busy278 === 'function' && busy278(p)) return null; } catch (e) {}
 try { if (typeof far278 === 'function' && far278(p)) return null; } catch (e) {}
 try { if (typeof committed278 === 'function' && committed278(p, T, T + 2)) return null; } catch (e) {}
 return { b, p };
}
function given2781(p) { const g = typeof given27536 === 'function' ? given27536(p) : ''; return { name: g || p?.name || '', gender: p?.gender }; }
function thoughtCands2781() {
 const out = [];
 for (const id of Object.keys(rd2781().back || {})) {
  const x = backOk2781(id);
  if (!x) continue;
  const { b, p } = x;
  out.push({ src: 'back2781', key: 'back2781:' + id, w: 1.2,
   make: () => ({ text: fill2781(b.k === 'hosp' ? T2781.think.hosp : T2781.think.trip, { N: given2781(p), C: b.city || countries[b.cc]?.name || '' }), pid: p.id }) });
 }
 return out;
}
if (B2781.candidateList2771) candidateList2771 = function (...a) {
 const out = B2781.candidateList2771.apply(this, a);
 try { if (Array.isArray(out) && s && !s.dead && s.where2781 && typeof meetingsMenu53 === 'function') out.push(...thoughtCands2781()); } catch (e) { console.error(e); }
 return out;
};
if (B2781.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'back2781') return B2781.still2771.call(this, cur, ...a);
 return !!backOk2781(cur.pid);
};
if (B2781.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'back2781') return B2781.acts2771.call(this, cur, ...a);
 const p = cur.pid != null && living(cur.pid);
 return p && typeof meetingsMenu53 === 'function' ? [{ label: fill2781(T2781.call, { N: given2781(p) }), fn: () => meetingsMenu53(p.id) }] : [];
};

// ======================= 2а. Языковая программа: ребёнок 6–17 =======================
// Программа впереди — или уехали только что, в этом месяце (окно, отложенное до хода месяца, ещё к месту).
function open2781(tr) { return !!tr && (['visa', 'ready'].includes(tr.status) || tr.status === 'away' && tr.departed === t2781()); }
function langTrip2781() { try { return typeof langStayOf27577 === 'function' ? langStayOf27577() : null; } catch (e) { return null; } }
function kidHome2781(p) {
 if (!p || p.alive === false || !(p.age >= C2781.kids.min && p.age <= C2781.kids.max)) return false;
 if (!(typeof ownChild53 === 'function' ? ownChild53(p) : p.role === 'Ребенок')) return false;
 if (typeof childLocal55 === 'function' && !childLocal55(p)) return false;
 try { if (typeof awayLong289 === 'function' && awayLong289(p)) return false; } catch (e) {}
 return !(s.family54?.camps || []).some(c => c.child === p.id && c.status === 'away' && c.ends > t2781());
}
function kids2781() { return !s || s.dead || s.age < 18 ? [] : (s.people || []).filter(kidHome2781); }
// Кто из родных в вашем городе может взять ребёнка к себе, пока вас нет.
function rels2781(kid) {
 const city = typeof residenceCity === 'function' ? residenceCity() : s.housing?.city;
 return (s.people || []).filter(p => p && p.alive !== false && p.id !== kid.id && p.age >= 21 && p.age < 80 && p.role !== 'Партнер' && kin2781(p) &&
  p.country === s.country && (p.city18 || city) === city && !(typeof lives278 === 'function' && lives278(p)) &&
  fin2781(p.inner?.trust ?? p.bond) >= 40 && !(fin2781(p.aging58?.need) > 0) && !(typeof busy278 === 'function' && busy278(p)) &&
  !(typeof ownChild53 === 'function' && ownChild53(p) && p.age < 18))
  .sort((a, b) => fin2781(b.bond) - fin2781(a.bond) || String(a.id).localeCompare(String(b.id))).slice(0, C2781.kids.rels);
}
// Кем человек приходится ребёнку («бабушка», «тётя»); не вышло — «родные».
function kidRole2781(kid, G) {
 let label = '';
 try { if (typeof kinRelation274 === 'function' && typeof kinGraph2757 === 'function') { const r = kinRelation274(kinGraph2757(), kid.id, G.id); label = r?.label || r?.role || ''; } } catch (e) { label = ''; }
 if (!label || /^(Вы|Родственни|Партн)/.test(label)) return { Rg: 'родных', Rn: 'родные' };
 let g = '';
 try { g = typeof kinGenitive2757 === 'function' ? kinGenitive2757(label) : ''; } catch (e) { g = ''; }
 return { Rg: g || 'родных', Rn: label.toLowerCase() };
}
function wish2781(kid, rels, tid) {
 if (!rels.length) return 'home';
 const W = C2781.wish, ids = kid.character43?.ids || [];
 const home = W.home + (kid.age >= 13 ? W.teen : 0) + (ids.some(i => where2781Traits.home.includes(i)) ? W.homeTrait : 0);
 const rel = W.rel + (kid.age < 10 ? W.young : 0) + (ids.some(i => where2781Traits.rel.includes(i)) ? W.relTrait : 0);
 return h2781('wish|' + kid.id + '|' + tid) * (home + rel) < home ? 'home' : 'rel';
}
function cover2781(tr) { try { return typeof langKidsCover27577 === 'function' ? langKidsCover27577(fin2781(tr?.months, 1), tr) : null; } catch (e) { return null; } }
function homeAdult2781() { try { return typeof homeAdult27577 === 'function' ? homeAdult27577() : null; } catch (e) { return null; } }
function nowText2781(kid, plan) {
 const K = T2781.kid;
 if (!plan) return K.nowNone;
 if (plan.how === 'rel') { const G = living(plan.gid); return G ? fill2781(K.nowRel, { G, ...kidRole2781(kid, G) }) : K.nowNone; }
 return K.nowHome;
}
// Окно «Пока вас не будет · Имя» (из очереди или из «Курсы в стране языка»). q — окно очереди (или null).
function kidMenu2781(kidId, back, q) {
 const kid = living(kidId), tr = langTrip2781(), K = T2781.kid;
 if (!kid || !open2781(tr) || !kidHome2781(kid)) { if (typeof back === 'function') return back(); return; }
 const months = fin2781(tr.months, 1), C = into2781(tr.country), rels = rels2781(kid), T = t2781(), kn = given2781(kid); /* 275.90: свой ребёнок — личным именем */
 const wish = wish2781(kid, rels, tr.id), G0 = rels[0], plan = rd2781().kids?.[kid.id];
 const cur = plan && plan.tid === tr.id ? plan : null;
 const lines = [fill2781(K.text, { N: kn, C, M: months })];
 if (wish === 'rel' && G0) lines.push(kn.name + ': ' + fill2781(pick2781(K.wishRel, 'wr|' + kid.id + '|' + tr.id), { N: kn, G: G0, ...kidRole2781(kid, G0) }));
 else if (rels.length) lines.push(kn.name + ': ' + fill2781(pick2781(K.wishHome, 'wh|' + kid.id + '|' + tr.id), { N: kn }));
 else lines.push(fill2781(K.wishNone, { N: kn }));
 if (cur) lines.push(fill2781(K.now, { W: nowText2781(kid, cur) }));
 const set = (how, G) => {
  const st = st2781();
  st.kids[kid.id] = { tid: tr.id, how, gid: G ? G.id : null, wish, t: T };
  // Решено из «Курсов в стране языка» — окно очереди о том же ребёнке больше не нужно.
  s.pending = (s.pending || []).filter(x => x === q || !(x && x.type === 'kid2781' && x.personId === kid.id));
  if (typeof save === 'function') save();
 };
 const opts = [];
 const adult = homeAdult2781(), cov = cover2781(tr);
 const young = kid.age < 12, homeWhy = young && !adult && !cov ? K.homeWhy : '';
 // 275.90: «с тем, кто останется с детьми» — только если этот человек правда живёт с вами; уехал к бабушке младший — «взрослых дома не будет».
 const covHome = cov?.p && typeof lives278 === 'function' && lives278(cov.p) ? cov.p : null;
 const homeHint = adult ? fill2781(K.homeWith, { G: adult }) : cov?.who === 'nanny' ? K.homeNanny : covHome ? fill2781(K.homeWith, { G: covHome }) : fill2781(K.homeAlone, { N: kn });
 opts.push({ label: K.home, hint: homeWhy || homeHint, disabled: !!homeWhy, why: homeWhy, fn: () => { set('home', null); if (typeof back === 'function') back(); } });
 if (homeWhy && typeof kidsLangMenu27577 === 'function') opts.push({ label: K.cover, fn: () => kidsLangMenu27577(() => kidMenu2781(kid.id, back, null)) });
 for (const G of rels) {
  let a = { ok: true, why: '' };
  try { if (typeof kidsAnswer27577 === 'function') a = kidsAnswer27577(G, months); } catch (e) {}
  const R = kidRole2781(kid, G), no = a.ok ? '' : fill2781(K.relNo, { W: a.why || '' });
  const stay = a.ok ? nannyStays2781(kid, tr) : '';
  opts.push({ label: fill2781(K.rel, { G, ...R }), hint: no || (stay ? K.relYes + ' · ' + stay : K.relYes), disabled: !a.ok, why: no, fn: () => {
   set('rel', G);
   // Младше 12 дома не осталось никого — присмотр 275.77 (няня, помощник) больше не нужен: «с кем останутся дети» —
   // та же бабушка (setKids27577 заменяет прежний выбор; второй договорённости и денег за няню нет).
   try {
    if (!homeAdult2781() && !under12Home2781(tr).length && typeof setKids27577 === 'function') {
     setKids27577({ who: G.id, max: months, t: T });
     if (tr.status === 'away') { tr.kids27577 = { who: G.id }; nannyBack2781(tr); } // уехали в этом месяце: няня этого месяца уже оплачена — 275.90: возвращается
    }
   } catch (e) { console.error(e); }
   if (typeof back === 'function') back();
  } });
 }
 if (q) opts.push({ label: K.later, fn: () => { if (typeof back === 'function') back(); } });
 else if (typeof back === 'function') opts.push({ label: 'Назад', fn: back });
 const wrapped = q ? opts.map(o => o && typeof o.fn === 'function' && !o.disabled ? { ...o, fn: (...x) => { if (s.pending[0] === q) s.pending.shift(); return o.fn(...x); } } : o) : opts;
 return show(fill2781(K.title, { N: kn }), lines.join('\n'), wrapped);
}
// 275.90: решили «к бабушке» в месяц отъезда, а няню этого месяца 275.77 уже оплатил — та же строка журнала возвращается
// (как возврат 275.73): деньги — тому, кто платил, по курсу страны платежа; запись журнала уходит.
function nannyBack2781(tr) {
 const T = t2781(), f = s.family17;
 if (!tr || tr.nanny27577 !== T || tr.nannyBack2781 === T || !f || !Array.isArray(f.ledger)) return;
 const key = 'expense23:' + tr.id + ':nanny:' + T, e = f.ledger.find(x => x && x.key === key);
 if (!e) return;
 for (const a of e.parts || []) {
  const amt = fin2781(a.amount); if (!(amt > 0)) continue;
  const fx = (from, to) => from && to && from !== to && typeof fxRate86 === 'function' ? fin2781(fxRate86(from, to), 1) : 1;
  const p = a.payer !== 'player' ? living(a.payer) : null;
  if (p) p.privateCash = fin2781(p.privateCash) + amt * fx(e.country, p.country);
  else s.cash = fin2781(s.cash) + amt * fx(e.country, s.country);
 }
 f.ledger = f.ledger.filter(x => x !== e);
 tr.nannyBack2781 = T;
}
// Младше 12, кто остаётся дома на время программы (без плана «у родных»).
function under12Home2781(tr) {
 const kids = typeof kids77 === 'function' ? kids77() : (s.people || []).filter(p => p.alive !== false && p.age < 12 && kidHome2781(p));
 return kids.filter(k => { const pl = s.where2781?.kids?.[k.id]; return !(pl && pl.tid === tr.id && pl.how === 'rel'); });
}
// На кнопке «Пожить у …»: няня 275.77 останется ради других детей младше 12 — сколько это стоит.
function nannyStays2781(kid, tr) {
 const cov = cover2781(tr);
 if (cov?.who !== 'nanny' || homeAdult2781()) return '';
 if (!under12Home2781(tr).some(k => k.id !== kid.id)) return '';
 let fee = 0;
 try { fee = typeof langNannyFee27577 === 'function' ? langNannyFee27577() : 0; } catch (e) {}
 return fee > 0 ? fill2781(T2781.kid.nanny, { W: money(fee) }) : '';
}
// Месяц: после заявки на программу — спросить каждого ребёнка 6–17 (окно очереди kid2781), если ещё не решено.
function kidsMonth2781() {
 const st = st2781(), tr = langTrip2781(), T = t2781();
 const live = new Set((s.languageStays53?.trips || []).filter(x => ['visa', 'ready', 'away'].includes(x.status)).map(x => x.id));
 for (const id of Object.keys(st.kids)) if (!live.has(st.kids[id].tid)) delete st.kids[id];
 for (const k of Object.keys(st.asked)) if (!live.has(k.split(':')[0])) delete st.asked[k];
 if (!tr || !['visa', 'ready'].includes(tr.status) || s.age < 18) return;
 for (const kid of kids2781()) {
  const key = tr.id + ':' + kid.id;
  if (st.asked[key] != null || st.kids[kid.id]?.tid === tr.id) continue;
  st.asked[key] = T;
  if (!s.pending.some(q => q && q.type === 'kid2781' && q.personId === kid.id)) s.pending.push({ type: 'kid2781', personId: kid.id, tripId: tr.id, t: T });
 }
}
// Где ребёнок, пока вы на программе: у родных (where278 — «живёт у бабушки — Мина, пока вы на программе»).
function relNow2781(p, t) {
 const plan = s?.where2781?.kids?.[p.id];
 if (!plan || plan.how !== 'rel') return null;
 const tr = (s.languageStays53?.trips || []).find(x => x && x.id === plan.tid && x.status === 'away' && x.departed != null && x.departed <= t && t < x.ends);
 const G = tr && living(plan.gid);
 if (!G) return null;
 return { at: 'rel2781', until: tr.ends, why: 'where2781', gid: G.id, cc: G.country, city: G.city18 || '', text: fill2781(T2781.kid.where, { N: p, G, ...kidRole2781(p, G) }) };
}
if (B2781.where278) where278 = function (p, tick, ...a) {
 const w = B2781.where278.call(this, p, tick, ...a);
 try { if (w && w.at === 'home' && p && p.id !== 'player' && s?.where2781?.kids?.[p.id]) { const x = relNow2781(p, tick == null ? t2781() : tick); if (x) return x; } } catch (e) { console.error(e); }
 return w;
};
// Возвращение с программы: дописка к записи о возвращении и отношения.
function langBack2781(tr, head) {
 const st = s.where2781;
 if (!st?.kids) return;
 const K = T2781.kid, out = [];
 for (const id of Object.keys(st.kids)) {
  const plan = st.kids[id];
  if (plan.tid !== tr.id) continue;
  delete st.kids[id];
  const kid0 = living(id);
  if (!kid0) continue;
  const kid = typeof given2781 === 'function' ? given2781(kid0) : kid0;
  if (plan.how === 'rel') {
   const G = living(plan.gid);
   if (G) { out.push(fill2781(K.backRel, { N: kid, G, ...kidRole2781(kid0, G) })); rel2781(G, { affection: 2, trust: 1 }); }
   if (plan.wish === 'rel') { out.push(fill2781(K.backOk, { N: kid })); rel2781(kid0, { trust: 1 }); }
   else { out.push(fill2781(K.backHome, { N: kid })); rel2781(kid0, { strain: 2 }); }
  } else if (plan.wish === 'rel') { out.push(fill2781(K.backWanted, { N: kid })); rel2781(kid0, { strain: 1 }); }
 }
 if (!out.length) return;
 for (const e of (s.log || []).slice(0, 8)) {
  if (e === head) break;
  if (e && /^(Возвращение с языковых курсов|Языковая программа завершена)$/.test(String(e.title || ''))) { e.text = String(e.text || '').replace(/\s*$/, '') + out.join(''); return; }
 }
}
if (B2781.languageStayMonth53) languageStayMonth53 = function (...a) {
 const tr = (s?.languageStays53?.trips || []).find(x => x && x.status === 'away'), head = s?.log?.[0];
 const r = B2781.languageStayMonth53.apply(this, a);
 try { if (tr && tr.status === 'returned' && tr.ended === t2781()) langBack2781(tr, head); } catch (e) { console.error(e); }
 return r;
};
if (B2781.cancelLanguageStay53) cancelLanguageStay53 = function (id, ...a) {
 const tr = (s?.languageStays53?.trips || []).find(x => x && x.id === id), was = tr?.status, head = s?.log?.[0];
 const r = B2781.cancelLanguageStay53.call(this, id, ...a);
 try { if (r && tr && was === 'away' && tr.status === 'returned') langBack2781(tr, head); } catch (e) { console.error(e); }
 return r;
};
// «Курсы в стране языка»: у каждого ребёнка 6–17 — «Пока вас не будет · Имя · …», пока программа впереди.
// Заявка подана: детей 6–17 спрашивают сразу, в этом же нажатии (без визы программа уходит уже в следующем месяце —
// окно очереди пришло бы, когда вы уже уехали). Прежние пути после заявки снова открывают «Курсы в стране языка» —
// вместо них по очереди окна «Пока вас не будет · Имя», потом сами курсы.
let ask2781 = null;
if (B2781.applyLanguageStay53) applyLanguageStay53 = function (...a) {
 const ok = B2781.applyLanguageStay53.apply(this, a);
 try {
  if (ok && s && !s.dead && s.age >= 18) {
   const tr = langTrip2781(), st = st2781();
   if (tr && ['visa', 'ready'].includes(tr.status)) {
    const ids = kids2781().filter(k => st.kids[k.id]?.tid !== tr.id).map(k => k.id);
    // Окна очереди — на случай, если «Курсы в стране языка» сейчас не откроются (решённое окно потом не придёт).
    for (const id of ids) {
     st.asked[tr.id + ':' + id] = t2781();
     if (!s.pending.some(q => q && q.type === 'kid2781' && q.personId === id)) s.pending.push({ type: 'kid2781', personId: id, tripId: tr.id, t: t2781() });
    }
    ask2781 = ids.length ? { tid: tr.id, ids } : null;
   }
  }
 } catch (e) { console.error(e); }
 return ok;
};
function askNext2781() {
 if (!ask2781 || !s || s.dead) return false;
 const tr = langTrip2781();
 if (tr && tr.id === ask2781.tid && ['visa', 'ready'].includes(tr.status)) {
  while (ask2781.ids.length) {
   const id = ask2781.ids.shift(), k = living(id);
   if (k && kidHome2781(k)) { kidMenu2781(id, () => languageStayMenu53(), null); return true; }
  }
 }
 ask2781 = null;
 return false;
}
if (B2781.languageStayMenu53) languageStayMenu53 = function (...args) {
 try { if (askNext2781()) return; } catch (e) { console.error(e); ask2781 = null; }
 if (!s || s.dead || s.age < 18) return B2781.languageStayMenu53.apply(this, args);
 const old = show; let done = false;
 show = function (title, text, opts = [], ...more) {
  if (!done && title === 'Курсы в стране языка') {
   done = true; show = old;
   try {
    const tr = langTrip2781();
    if (tr && ['visa', 'ready'].includes(tr.status)) {
     const add = kids2781().map(k => { const plan = rd2781().kids?.[k.id]; return { label: fill2781(T2781.kid.opt, { N: given2781(k), W: nowText2781(k, plan && plan.tid === tr.id ? plan : null) }), fn: () => kidMenu2781(k.id, () => languageStayMenu53(), null) }; });
     // 275.90: сразу под строкой этой программы («Франция · 3 мес.»), а не после двух десятков стран.
     const row = (countries[tr.country]?.name || '') + ' · ' + tr.months + ' мес.', i = (opts || []).findIndex(o => String(o?.label || '') === row);
     opts = i >= 0 ? [...opts.slice(0, i + 1), ...add, ...opts.slice(i + 1)] : [...(opts || []), ...add];
    }
   } catch (e) { console.error(e); }
  }
  return old.call(this, title, text, opts, ...more);
 };
 try { return B2781.languageStayMenu53.apply(this, args); } finally { if (!done) show = old; }
};

// ======================= 2б. Переезд семьи героя-ребёнка =======================
function heroCity2781() { try { return typeof city278 === 'function' ? city278() : s.housing?.city; } catch (e) { return s.housing?.city; } }
function stayRels2781(m) {
 if (!m || !s || s.dead) return [];
 const city = heroCity2781(), group = new Set(m.participants || []);
 return (s.people || []).filter(p => p && p.alive !== false && !group.has(p.id) && p.age >= 21 && p.age < 80 && !['Мать', 'Отец', 'Партнер'].includes(p.role) && kin2781(p) &&
  p.country === m.from && (p.city18 || city) === city && fin2781(p.inner?.trust ?? p.bond) >= 40 &&
  (typeof availableCareAdult144 !== 'function' || availableCareAdult144(p)) && !(typeof busy278 === 'function' && busy278(p)))
  .sort((a, b) => fin2781(b.bond) - fin2781(a.bond) || String(a.id).localeCompare(String(b.id))).slice(0, 3);
}
function heroRole2781(G) {
 let label = '';
 try { label = typeof kinLabel2757 === 'function' ? kinLabel2757(G) : G.role; } catch (e) { label = G.role || ''; }
 if (!label || /^(Родственни|Партн)/.test(label)) return { Rg: 'родных', Rn: 'родные', label: '' };
 let g = '';
 try { g = typeof kinGenitive2757 === 'function' ? kinGenitive2757(label) : ''; } catch (e) { g = ''; }
 return { Rg: g || 'родных', Rn: label.toLowerCase(), label };
}
// Шанс, что родитель отпустит: кто родные, близость, возраст, тип родителя (289), напряжение.
function stayOdds2781(P, G) {
 const S = C2781.stay, l = heroRole2781(G).label.toLowerCase();
 let x = /бабушк|дедушк/.test(l) ? S.grand : /тётя|тетя|дядя/.test(l) ? S.aunt : /брат|сестр/.test(l) ? S.sib : S.other;
 x += (fin2781(G.bond, 50) - 50) * S.bond + (s.age >= 14 ? S.teen : 0);
 try { if (P && typeof parentType289 === 'function') x += S.type[parentType289(P)] || 0; } catch (e) {}
 x += fin2781(P?.tension289) * S.tension;
 return Math.max(S.lo, Math.min(S.hi, x));
}
function heroHome2781(m) {
 const h = s.housing || {};
 return s.age < 18 && s.country === m.from && h.mode === 'parents' && (m.participants || []).includes(h.occupant);
}
if (B2781.beginFamilyMove) beginFamilyMove = function (parent, country, ...a) {
 const before = s?.family17?.familyMove?.id;
 const out = B2781.beginFamilyMove.call(this, parent, country, ...a);
 try {
  const m = s?.family17?.familyMove;
  if (m && m.id !== before && !s.dead && s.age >= C2781.stay.min && heroHome2781(m) && stayRels2781(m).length) {
   const st = st2781();
   st.mv = { id: m.id, pid: m.parentId, t: t2781() };
   if (!s.pending.some(q => q && q.type === 'move2781')) s.pending.push({ type: 'move2781', personId: m.parentId, moveId: m.id, t: t2781() });
  }
 } catch (e) { console.error(e); }
 return out;
};
// Окно «Семья переезжает · Страна».
function moveMenu2781(q) {
 const m = s.family17?.familyMove, st = s.where2781, P = living(q.personId);
 const rels = m && m.id === q.moveId ? stayRels2781(m) : [];
 if (!m || m.id !== q.moveId || !P || s.dead || s.age >= 18 || !heroHome2781(m) || !rels.length || st?.mv?.id !== m.id || st.mv.ans) return false;
 const M = T2781.mv, Cn = countries[m.country]?.name || '', C = into2781(m.country), T = t2781();
 const opts = [{ label: M.go, hint: M.goHint, fn: () => { st2781().mv = { id: m.id, pid: P.id, ans: 'go', t: T }; if (typeof save === 'function') save(); } }];
 for (const G of rels) {
  const R = heroRole2781(G), x = stayOdds2781(P, G);
  opts.push({ label: fill2781(M.stay, { G, ...R }), hint: fill2781(M.stayHint, { P, X: pct2781(x) }), fn: () => {
   const ok = h2781('mv|' + m.id + '|' + G.id) < x;
   st2781().mv = { id: m.id, pid: P.id, gid: G.id, ans: ok ? 'yes' : 'no', ok, t: T };
   if (ok) { rec2781(fill2781(M.yesTitle, { G }), fill2781(M.yesText, { P, G, C, ...R }), 'Семья'); rel2781(G, { affection: 2 }); }
   else { rec2781(fill2781(M.noTitle, { P }), fill2781(M.noText, { P, C }), 'Семья'); rel2781(P, { strain: 2 }); }
   if (typeof save === 'function') save();
  } });
 }
 const wrapped = opts.map(o => ({ ...o, fn: (...x) => { if (s.pending[0] === q) s.pending.shift(); return o.fn(...x); } }));
 show(fill2781(M.title, { C: Cn }), fill2781(M.text, { P, C }) + '\n' + M.ask, wrapped);
 return true;
}
// День переезда: отпустили — семья уезжает, а вы остаётесь у родных (placeChild140 'relative', 'stay2781').
if (B2781.completeFamilyMove17) completeFamilyMove17 = function (t, ...a) {
 const st = s?.where2781, plan = st?.mv, m = s?.family17?.familyMove;
 if (!plan || !m || plan.id !== m.id || t?.moveId !== m.id) return B2781.completeFamilyMove17.call(this, t, ...a);
 const G = plan.ok ? living(plan.gid) : null, M = T2781.mv, C = into2781(m.country);
 const keep = G && s.age < 18 && s.country === m.from && G.country === s.country && (G.city18 || heroCity2781()) === heroCity2781() &&
  (typeof availableCareAdult144 !== 'function' || availableCareAdult144(G));
 if (!keep) {
  st.mv = null;
  const out = B2781.completeFamilyMove17.call(this, t, ...a);
  try { if (plan.ok && s.country === m.country) { const g = s.people.find(p => p.id === plan.gid); rec2781(M.offTitle, fill2781(M.offText, { C, ...(g ? heroRole2781(g) : { Rg: 'родных' }) }), 'Семья'); } } catch (e) { console.error(e); }
  return out;
 }
 let skipped = false;
 const R = base17.relocateWithFamily, HD = housingDeal17, L = log;
 base17.relocateWithFamily = function () { skipped = true; };
 housingDeal17 = function () { return null; };
 log = function (title, ...r) { if (skipped && title === 'Семья переехала') return; return L.call(this, title, ...r); };
 let out;
 try { out = B2781.completeFamilyMove17.call(this, t, ...a); }
 finally { base17.relocateWithFamily = R; housingDeal17 = HD; log = L; }
 st.mv = null;
 if (skipped) {
  try {
   const P = living(m.parentId);
   placeChild140(G, m.parentId, 'relative', 'stay2781');
   rec2781(M.leftTitle, fill2781(M.leftText, { P, G, C, ...heroRole2781(G) }), 'Семья');
  } catch (e) { console.error(e); }
 }
 return out;
};

// ======================= После переезда: опекун ушёл, родители вернули =======================
// Бабушка (опека stay2781) умерла или надолго в больнице: базовый transferCare137 ищет взрослых только в стране героя и при
// живых родителях за границей отдал бы ребёнка в приёмную семью. Болезнь — сначала другая родня в городе; иначе (и при
// смерти) — к родителям: переезд к ним (relocateWithFamily, платят родители), опека — у родителя.
function parentFor2781(care, dead) {
 const ps = (s.people || []).filter(p => p && p.alive !== false && p !== dead && ['Мать', 'Отец'].includes(p.role) &&
  !(typeof careInterruption145 === 'function' && careInterruption145(p)) && countries[p.country]);
 return ps.find(p => p.id === care?.previousId) || ps[0] || null;
}
function cityRel2781(dead) {
 const city = heroCity2781();
 return (s.people || []).filter(p => p && p.alive !== false && p !== dead && p.age >= 21 && p.age < 80 && !['Мать', 'Отец', 'Партнер'].includes(p.role) && kin2781(p) &&
  p.country === s.country && (p.city18 || city) === city && fin2781(p.inner?.trust ?? p.bond) >= 40 &&
  (typeof availableCareAdult144 !== 'function' || availableCareAdult144(p)))
  .sort((a, b) => fin2781(b.bond) - fin2781(a.bond) || String(a.id).localeCompare(String(b.id)))[0] || null;
}
let care2781 = 0;
if (B2781.transferCare137) transferCare137 = function (dead, reason = 'loss', ...a) {
 const care = s?.family17?.care136;
 if (!s || s.dead || s.age >= 18 || care?.reason !== 'stay2781' || !dead || care.caregiverId !== dead.id) return B2781.transferCare137.call(this, dead, reason, ...a);
 // Переезд к родителям сам зовёт ensureHome, а тот — снова transferCare137 с тем же опекуном: внутри — ничего.
 if (care2781) return;
 care2781++;
 try {
  const M = T2781.mv, R0 = heroRole2781(dead);
  if (reason !== 'loss') {
   const G = cityRel2781(dead);
   if (G) {
    placeChild140(G, dead.id, 'relative', 'stay2781');
    rec2781(fill2781(M.illTitle, { G }), fill2781(M.ill, { G, Rn: R0.Rn }), 'Семья');
    return;
   }
  }
  const P = parentFor2781(care, dead);
  if (P) {
   relocateWithFamily(P.country, P.id, 0);
   if (s.housing?.occupant === P.id && s.country === P.country) {
    if (s.family17?.care136?.reason === 'stay2781') placeChild140(P, dead.id, 'parent', 'reunion2781');
    rec2781(M.backTitle, fill2781(reason === 'loss' ? M.backText : M.backIll, { P, C: into2781(P.country), Rg: R0.Rg, Rn: R0.Rn }), 'Семья');
    return;
   }
  }
 } catch (e) { console.error(e); }
 finally { care2781--; }
 return B2781.transferCare137.call(this, dead, reason, ...a);
};
// Вернулись к родителям любым путём (relocateWithFamily с родителем-хозяином): опека у бабушки кончилась.
if (B2781.relocateWithFamily) relocateWithFamily = function (country, hostId, ...a) {
 const care = s?.family17?.care136, was = care?.reason === 'stay2781' ? care : null;
 const out = B2781.relocateWithFamily.call(this, country, hostId, ...a);
 try {
  const P = hostId && living(hostId);
  if (was && s.family17?.care136 === was && P && ['Мать', 'Отец'].includes(P.role) && s.age < 18 && s.country === P.country && s.housing?.occupant === P.id)
   placeChild140(P, was.caregiverId, 'parent', 'reunion2781');
 } catch (e) { console.error(e); }
 return out;
};
// 300: «Вы живёте у бабушки» (gp-10) — уже сказано записью «Семья уехала»: вторую подряд не пишем.
if (B2781.rec300) rec300 = function (kind, ...a) {
 if (kind === 'gp-10' && s?.family17?.care136?.reason === 'stay2781') return true;
 return B2781.rec300.call(this, kind, ...a);
};
// 278: родные, у которых поживёт ребёнок, пока вы на программе, свой отпуск на эти месяцы не ставят (журнал уступает).
function hosts2781(id, a, b) {
 const kids = s?.where2781?.kids;
 if (!kids) return false;
 for (const k of Object.keys(kids)) {
  const pl = kids[k];
  if (pl.how !== 'rel' || pl.gid !== id) continue;
  const tr = (s.languageStays53?.trips || []).find(x => x && x.id === pl.tid);
  let sp = null;
  try { sp = typeof langSpan27577 === 'function' ? langSpan27577(tr) : null; } catch (e) { sp = null; }
  if (sp && sp.start < b && a < sp.end) return true;
 }
 return false;
}
if (B2781.committed278) committed278 = function (p, a, b, ...r) {
 if (B2781.committed278.call(this, p, a, b, ...r)) return true;
 try { return !!p && hosts2781(p.id, a, b); } catch (e) { return false; }
};

// ======================= Месяц, продолжение =======================
if (B2781.autonomousMonth) autonomousMonth = function (...a) {
 const r = B2781.autonomousMonth.apply(this, a);
 try { if (s && !s.dead) { track2781(); kidsMonth2781(); } } catch (e) { console.error(e); }
 return r;
};
// Продолжение 274: возвращения, планы и вопросы прежнего героя не переходят.
if (B2781.transformLife274) transformLife274 = function (F, O, ...rest) {
 try { return B2781.transformLife274.call(this, F, O, ...rest); }
 finally { try { if (F && F !== O && F.where2781) delete F.where2781; } catch (e) { console.error(e); } }
};
// Окна очереди (where2781-win.js зовёт это): устаревшее не приходит.
function openWin2781(q) {
 if (!s || s.dead) return skip2781();
 try {
  if (q.type === 'kid2781') {
   const tr = langTrip2781(), kid = living(q.personId);
   if (tr && tr.id === q.tripId && open2781(tr) && kid && kidHome2781(kid) && rd2781().kids?.[kid.id]?.tid !== tr.id)
    return kidMenu2781(kid.id, null, q);
  }
  if (q.type === 'move2781' && moveMenu2781(q)) return;
 } catch (e) { console.error(e); }
 return skip2781();
}
function skip2781() {
 s.pending.shift(); if (typeof save === 'function') save();
 if (s.pending.length) return resolvePending();
 if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
 if (typeof render === 'function') render();
}
window.openWin2781 = openWin2781;
