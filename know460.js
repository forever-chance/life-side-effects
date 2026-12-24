'use strict';
// 460 «Кто что знает» (числа и тексты — know460-data.js).
//  1. Одна чистая knows460(p, факт) — знает ли герой факт о человеке. Насколько вы в курсе дел человека — near460(p)
//     (0…1): живёт с вами или партнёр — всё; самые близкие close350, родня по древу kinTree27590, остальные; доверие
//     (inner.trust), как давно на связи (contactTick27527), другая страна, черты (замкнутый рассказывает мало,
//     общительный — много). Факт — {key, w — вес, t0 — с какого тика}: крупное знают больше людей и быстрее;
//     с задержкой (близость + вес) — месяцы с t0. Новость идёт по кругу: если тот, кто близок вам (near460) и
//     человеку (близость пары 459 rel459v), знает — вы узнаёте через него (via).
//  2. Карточка 2731 и «Вся карточка» (personSections42) скрывают незнакомое: план autonomy55, пару и брак, здоровье,
//     помощь в быту, новости близкого — «Пока не знаете» или ничего; желание 277.1 — как было (с доверия 50,
//     knows460(p,'want') — то же правило); тайное 275.85 — knows460(p,'affair') читает его поле known.
//  3. Месяц: новость, дошедшая через кого-то, — запись «Новость о близком · Имя» (не чаще cfg460.rec.gap) и мысль
//     277.1 «почему не сказал(а) сам(а)?». Раздел «Что вы знаете» в карточке — и что этот человек знает о вас.
// s пишет только ход месяца (s.know460: что уже узнали); отрисовка не пишет, Math.random не тратится, верхних let/var
// нет. Продолжение 274 снимает s.know460. Под navigator.webdriver — только с window.__know460On.
const B460 = {};
for (const k of ['autonomousMonth', 'transformLife274', 'personBuild2731', 'personSections42', 'candidateList2771', 'still2771', 'acts2771'])
 if (typeof window[k] === 'function') B460[k] = window[k];
const C460 = cfg460, X460 = T460;

function on460() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__know460On; } catch (e) { return true; } }
function live460() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on460(); }
function t460() { return s?.clock?.ticks ?? 0; }
function h460(k) { return typeof h2752 === 'function' ? h2752('460|' + k) : .5; }
function fin460(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl460(v, a, b) { return Math.max(a, Math.min(b, v)); }
function given460(p) { try { if (typeof given27536 === 'function') return given27536(p); } catch (e) {} return String(p?.name || '').split(' ')[0]; }
function alive460(id) { return id && id !== 'player' ? (s?.people || []).find(q => q.id === id && q.alive !== false) || null : null; }
// <м|ж> — человек n, {м|ж} — человек m, [м|ж] — герой; {N}, {T}, {F} — подстановки.
function fill460(t, o = {}, n = null, m = null) {
 const f = s?.gender === 'f';
 return String(t || '')
  .replace(/\[([^\]|]*)\|([^\]]*)\]/g, (x, a, b) => f ? b : a)
  .replace(/<([^>|]*)\|([^>]*)>/g, (x, a, b) => n === 'f' ? b : a)
  .replace(/\{([^}|]*)\|([^}]*)\}/g, (x, a, b) => m === 'f' ? b : a)
  .replace(/\{([A-Z])\}/g, (x, k) => o[k] != null ? String(o[k]) : x);
}
function pick460(list, key) { return Array.isArray(list) ? list[Math.floor(h460('pick|' + key) * list.length) % list.length] : list; }

// ---------- Насколько вы в курсе ----------
function home460(p) {
 if (!p) return false;
 if (p.role === 'Партнер') return true;
 try { if (typeof livesWith75 === 'function' && livesWith75(p)) return true; } catch (e) {}
 return false;
}
function near460(p) {
 if (!p || p.id === 'player' || typeof s === 'undefined' || !s) return 0;
 let c;
 if (home460(p)) c = 1;
 else {
  const N = C460.near; let close = false, kin = false;
  try { close = typeof close350 === 'function' && close350(p); } catch (e) {}
  try { kin = !close && typeof kinTree27590 === 'function' && kinTree27590(p); } catch (e) {}
  c = close ? N.close : kin ? N.kin : N.other;
  const T = C460.trust; c += cl460((fin460(p.inner?.trust, 40) - T.from) * T.k, T.lo, T.hi);
  const K = C460.contact;
  let last = null; try { if (typeof contactTick27527 === 'function') last = contactTick27527(p); } catch (e) {}
  if (!Number.isFinite(last)) c += K.none;
  else { const m = t460() - last; if (m <= K.fresh) c += K.freshAdd; else if (m >= K.old) c += K.oldAdd; }
  if (p.country && s.country && p.country !== s.country) c += C460.abroad;
  for (const id of p.character43?.ids || []) c += fin460(C460.traits[id]);
  c = cl460(c, 0, 1);
 }
 return c;
}
// Кто вам рассказал бы: близкий вам и человеку (пара 459 или родня), сам в курсе.
function circle460() {
 try { if (typeof circle459 === 'function') return circle459(); } catch (e) {}
 return (s?.people || []).filter(q => q.alive !== false && q.id !== 'player' && (() => { try { return close350(q); } catch (e) { return false; } })());
}
function bond460(a, b) { try { if (typeof rel459v === 'function') { const v = rel459v(a, b); if (Number.isFinite(v)) return v; } } catch (e) {} return null; }
function teller460(p) {
 const V = C460.via; let best = null, bc = -1;
 for (const q of circle460()) {
  if (!q || q.id === p.id || q.alive === false) continue;
  const cq = near460(q); if (cq < V.near) continue;
  const b = bond460(p, q); if (b == null || b < V.bond) continue;
  const v = cq * V.k - V.sub;
  if (v > bc || (v === bc && String(q.id) < String(best?.id))) { bc = v; best = q; }
 }
 return best ? { q: best, c: bc } : null;
}

// ---------- Факты ----------
function planFact460(p) {
 const a = p?.agency55, pl = a?.plan;
 if (!pl || fin460(p.age) < 18) return null;
 return { f: 'plan', kind: pl.kind, key: 'plan|' + (pl.id || pl.kind), w: fin460(C460.w.plan[pl.kind], .3), t0: Number.isFinite(pl.started) ? pl.started : null };
}
function pairFact460(p) {
 const m = p?.marriage270;
 if (m?.spouse && alive460(m.spouse)) return { f: 'pair', married: true, key: 'm|' + m.spouse, w: C460.w.married, t0: Number.isFinite(m.since) ? m.since : null };
 const id = p?.agency55?.partner;
 if (id && alive460(id)) return { f: 'pair', key: 'p|' + id, w: C460.w.pair, t0: null };
 return null;
}
function healthFact460(p) {
 if (!p) return null;
 if (p.child55?.illness?.status === 'active' || p.parentHealth143?.status === 'active') return { f: 'health', key: 'h|ill', w: C460.w.health, t0: null };
 if (fin460(p.aging58?.need) > 0) return { f: 'care', key: 'h|care', w: C460.w.care, t0: null };
 if (Number.isFinite(p.bio27?.health) && p.bio27.health < 50) return { f: 'weak', key: 'h|weak', w: C460.w.weak, t0: null };
 return null;
}
function newsFact460(h) { return { f: 'news', key: 'n|' + fin460(h?.tick) + '|' + String(h?.text || '').length, w: C460.w.news, t0: Number.isFinite(h?.tick) ? h.tick : null }; }
function facts460(p) { return [planFact460(p), pairFact460(p), healthFact460(p)].filter(Boolean); }

// Знаете ли вы факт на тике t: {k, via — кто рассказал (или null)}.
function knowAt460(p, F, t = t460()) {
 if (!p || !F) return { k: true, via: null };
 const c = near460(p), w = fin460(F.w);
 if (c >= C460.sure) return { k: true, via: null };
 let eff = c, via = null;
 if (c + w < C460.need || (F.t0 != null && t - F.t0 < delay460(p, F, c))) {
  const T = teller460(p);
  if (T && T.c > c) { eff = T.c; via = T.q; }
 }
 if (eff + w < C460.need) return { k: false, via: null };
 if (F.t0 != null && t - F.t0 < delay460(p, F, eff)) return { k: false, via: null };
 return { k: true, via };
}
function delay460(p, F, c) {
 if (c >= C460.sure) return 0;
 return Math.max(0, Math.round((1.2 - c - fin460(F.w)) * C460.delayK)) + Math.floor(h460('d|' + p.id + '|' + F.key) * 3);
}
// Знает ли герой: факт — объект facts460 или вид ('plan', 'pair', 'health', 'want', 'affair').
function knows460(p, fact) {
 if (!p) return false;
 if (!on460()) return true;
 if (p.id === 'player') return true;
 if (fact === 'want') return fin460(p.inner?.trust) >= C460.card.trust || near460(p) >= C460.sure;
 if (fact === 'affair') return !p.aff27585 || !!p.aff27585.known; // тайное 275.85 — то же понятие, его поле
 let F = fact;
 if (typeof fact === 'string') F = fact === 'plan' ? planFact460(p) : fact === 'pair' ? pairFact460(p) : fact === 'health' ? healthFact460(p) : null;
 if (!F) return true;
 return knowAt460(p, F).k;
}

// ---------- Карточка ----------
function planStr460(p) {
 const pl = p?.agency55?.plan;
 if (!pl || typeof adultPlanNames55 === 'undefined') return '';
 const lo = typeof lower273 === 'function' ? lower273 : x => String(x || '');
 return 'план: ' + lo(adultPlanNames55[pl.kind] || 'свой план') + (pl.blocked ? ' · ' + lo(pl.blocked) : '');
}
function cutNote460(note, parts) {
 let n = String(note || '');
 for (const x of parts) if (x) n = n.split(x).join('');
 n = n.split(' · ').map(x => x.trim()).filter(Boolean);
 return n;
}
if (B460.personBuild2731) personBuild2731 = function (p, ...rest) {
 const card = B460.personBuild2731.call(this, p, ...rest);
 try {
  if (!on460() || !card || !p || p.id === 'player' || p.alive === false || !Array.isArray(card.rows)) return card;
  const cut = [], pf = planFact460(p), mf = pairFact460(p), hf = healthFact460(p);
  if (pf && !knowAt460(p, pf).k) cut.push(planStr460(p));
  const row = card.rows.find(r => r && r.label === 'Сейчас');
  if (row) {
   const drop = x => cut.some(c => c && x.toLowerCase() === c.toLowerCase()) || x.includes(X460.unknown) || (mf && !knowAt460(p, mf).k && /^(в паре|в браке): /i.test(x));
   let items = cutNote460(row.note, cut.filter(Boolean)).filter(x => !drop(x));
   let val = String(row.value || '');
   if (drop(val) || cut.some(c => c && val.toLowerCase().startsWith(c.toLowerCase()))) {
    val = items.shift() || ''; val = val ? val.charAt(0).toUpperCase() + val.slice(1) : '';
   }
   if (!val) card.rows.splice(card.rows.indexOf(row), 1);
   else { row.value = val; row.note = items.join(' · '); }
  }
  if (hf && !knowAt460(p, hf).k) {
   const i = card.rows.findIndex(r => r && r.label === 'Здоровье');
   if (i >= 0) card.rows.splice(i, 1);
  }
 } catch (e) { console.error(e); }
 return card;
};
function word460(list, v) { for (const [lim, w] of list) if (v >= lim) return w; return list[list.length - 1][1]; }
if (B460.personSections42) personSections42 = function (p, ...rest) {
 const out = B460.personSections42.call(this, p, ...rest);
 try {
  if (!on460() || !p || p.id === 'player' || p.alive === false || !Array.isArray(out)) return out;
  const U = X460.unknown;
  const own = out.find(x => x && x.title === 'Собственная жизнь');
  if (own && Array.isArray(own.rows)) {
   const pf = planFact460(p), mf = pairFact460(p);
   for (const r of own.rows) {
    if (r.label === 'План' && pf && !knowAt460(p, pf).k) r.value = U;
    if (r.label === 'Пара' && mf && !knowAt460(p, mf).k && !['Не записано', 'В отношениях с вами'].includes(r.value)) r.value = U;
   }
  }
  const news = out.find(x => x && x.title === 'Новости близкого');
  if (news && Array.isArray(news.rows)) {
   const hist = (p.agency55?.history || []).slice(-8);
   if (hist.length === news.rows.length) {
    const keep = news.rows.filter((r, i) => knowAt460(p, newsFact460(hist[i])).k);
    news.rows = keep.length ? keep : [fact20('Новости', X460.newsNone)];
   }
  }
  const hf = healthFact460(p);
  if (hf && !knowAt460(p, hf).k) {
   const ag = out.find(x => x && x.title === 'Возраст и помощь');
   if (ag && Array.isArray(ag.rows)) for (const r of ag.rows) if (r.label === 'Помощь' || r.label === 'Самостоятельность') r.value = U;
  }
  let kin = false; try { kin = typeof kinTree27590 === 'function' && kinTree27590(p); } catch (e) {}
  if ((kin || fin460(p.inner?.trust) >= C460.card.trust) && typeof section20 === 'function') {
   const c = near460(p), K = X460.card, rows = [fact20(K.title, fill460(word460(K.near, c), {}, p.gender))];
   if ((p.character43?.ids || []).includes('trait-12')) rows.push(fact20('Характер', K.shy));
   if (c < C460.sure) { const T = teller460(p); if (T && T.c > c) rows.push(fact20('Через кого', fill460(K.via, { T: given460(T.q) }, p.gender))); }
   rows.push(fact20(K.heroLabel, word460(K.hero, c)));
   out.push(section20(K.title, rows));
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Месяц ----------
function st460() { return s?.know460 || null; }
function factText460(p, F) {
 const N = given460(p);
 const t = F.f === 'plan' ? X460.plan[F.kind] : F.f === 'pair' ? (F.married ? X460.married : X460.pair) : F.f === 'care' ? X460.care : F.f === 'weak' ? null : X460.health;
 return t ? fill460(t, { N }, p.gender) : '';
}
function rec460(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('know460');
 try { log(title, text, 'Семья', false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('know460'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function month460() {
 if (!live460() || fin460(s.age) < 12) return;
 const t = t460();
 let z = st460();
 const first = !z;
 if (!z) z = s.know460 = { v: 460, t0: t, mt: null, seen: {}, n: 0, last: null, th: null };
 if (z.mt === t) return;
 z.mt = t;
 const people = circle460();
 for (const p of people) {
  if (!p || p.alive === false || fin460(p.age) < 14) continue;
  for (const F of facts460(p)) {
   if (fin460(F.w) < .4) continue;
   const key = p.id + '|' + F.key;
   if (z.seen[key] != null) continue;
   const r = knowAt460(p, F, t);
   if (!r.k) continue;
   z.seen[key] = t;
   if (first || !r.via) continue;
   if (z.last != null && t - z.last < C460.rec.gap) continue;
   if (fin460(z.n) >= C460.rec.life) continue;
   const fx = factText460(p, F); if (!fx) continue;
   const T = r.via, o = { N: given460(p), T: given460(T), F: fx };
   const title = fill460(X460.rec.title, o, p.gender, T.gender);
   const text = fill460(pick460(X460.rec.text, 'rec|' + key + '|' + t), o, p.gender, T.gender);
   if (rec460(title, text)) { z.last = t; z.n = fin460(z.n) + 1; z.th = { pid: p.id, tid: T.id, t }; }
  }
 }
 // Забытое о тех, кого больше нет в мире, — убираем; не больше 300 ключей.
 const ids = new Set((s.people || []).filter(q => q.alive !== false).map(q => q.id));
 let keys = Object.keys(z.seen).filter(k => ids.has(k.split('|')[0]));
 if (keys.length > 300) keys = keys.sort((a, b) => z.seen[b] - z.seen[a]).slice(0, 300);
 if (keys.length !== Object.keys(z.seen).length) { const n = {}; for (const k of keys) n[k] = z.seen[k]; z.seen = n; }
}
if (B460.autonomousMonth) autonomousMonth = function (...a) {
 const out = B460.autonomousMonth.apply(this, a);
 try { month460(); } catch (e) { window.__err460 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B460.transformLife274) transformLife274 = function (F, ...rest) {
 const out = B460.transformLife274.call(this, F, ...rest);
 try { if (F) delete F.know460; } catch (e) {}
 return out;
};

// ---------- Мысль 277.1 ----------
function thOk460() {
 const z = st460(); if (!live460() || !z?.th) return null;
 if (t460() - z.th.t > C460.thought.months) return null;
 const p = alive460(z.th.pid), T = alive460(z.th.tid);
 return p && T ? { p, T } : null;
}
if (B460.candidateList2771) candidateList2771 = function (...a) {
 const out = B460.candidateList2771.apply(this, a);
 try {
  const ok = thOk460();
  if (ok && Array.isArray(out)) {
   const { p, T } = ok, z = st460();
   out.push({ src: 'know460', key: 'know460:' + p.id + ':' + z.th.t, w: .5, make: () => ({ sub: 'news', pid: p.id, text: fill460(pick460(X460.th, 'th|' + p.id + '|' + z.th.t), { N: given460(p), T: given460(T) }, p.gender, T.gender) }) });
  }
 } catch (e) { console.error(e); }
 return out;
};
if (B460.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'know460') return B460.still2771.call(this, cur, ...a);
 try { return !!thOk460(); } catch (e) { return false; }
};
if (B460.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'know460') return B460.acts2771.call(this, cur, ...a);
 const ok = thOk460(); if (!ok) return [];
 return [{ label: fill460(X460.thBtn, { N: given460(ok.p) }), fn: () => { if (typeof meetingsMenu53 === 'function') meetingsMenu53(ok.p.id); } }];
};

window.knows460 = knows460; window.near460 = near460; window.knowAt460 = knowAt460; window.facts460 = facts460; window.month460 = month460; window.teller460 = teller460;
