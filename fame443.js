'use strict';
// 443 «Слава I» (BACKLOG 7.1, 7.2, 7.5 — сцены шума). Раньше «вас узнали» и интервью 61 зависели только от узнаваемости
// по заказам, а фанаты и слухи были только у айдола 354. Теперь:
//   1. Одна мера «насколько вас знают» — чистая fame443(t) → {lv 0–3 (никто / город / страна / мир), score, src}: только
//      из того, что игра хранит (репутация 262, оплаченные работы 47, полный метр 327, роли в труппе 328, отзывы 313,
//      судьба книги 326, айдол 354/367, узнаваемость 61, след шума s.fame443.adj). Старое со временем забывается.
//      Строка «Известность» в профиле (с уровня «город»), окно famMenu443, «Найти действие» → «Известность».
//   2. Внимание по мере: узнавание 61 — exposure страны на время месяца × attention[уровень] (прежний бросок тот же,
//      Math.random тратится так же), с уровня «страна» — свои интервью, с «мира» — свои узнавания (h2752).
//      Уровень внимания — attLv443 (пауза после шума — на ступень ниже; 444 «уйти в тень» — тоже).
//   3. Фанаты и слухи для всех известных людей (кроме айдола 354/367 — у него свои sc-01…sc-06): окно через шлюз
//      (класс «ответ»), сцены по схеме 354 — «Письмо», «У подъезда», «Слух», «Фото», «Старые слова»; неудачный ответ
//      открывает шум, дальше цепочка как sc-04…sc-06: «Заявление», «Первый выход», пауза и «Возвращение». Шум и пауза
//      стоят репутации 262 главного направления (гонорары — прежней формулой). Число на кнопке = исход (chance436).
// Денег напрямую нет. Под navigator.webdriver ход жизни меняется только с window.__fame443On.
// Отрисовка и окна не пишут в s (кроме ответа кнопкой); случайные числа игры не тратятся; верхних let/var нет.

const B443 = {};
for (const k of ['autonomousMonth', 'publicityMonth61', 'bioRows', 'bioDetail', 'actionCatalog24', 'transformLife274'])
 B443[k] = typeof window[k] === 'function' ? window[k] : null;
const C443 = cfg443, X443 = T443;

// ---------- Общее ----------
function on443() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fame443On; } catch (e) { return true; } }
function live443() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on443(); }
function t443() { return s?.clock?.ticks ?? 0; }
function h443(k) { return typeof h2752 === 'function' ? h2752('443|' + k) : .5; }
function fin443(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl443(v, a, b) { return Math.max(a, Math.min(b, v)); }
function r443(v, n = 10) { return Math.round(v * n) / n; }
function fade443(t, t0, d = C443.decay) { return Math.exp(-Math.max(0, t - fin443(t0, t)) / d); }
function partner443() { try { const P = typeof currentPartner === 'function' ? currentPartner() : null; return P && P.alive !== false ? P : null; } catch (e) { return null; } }
function fill443(text, o = {}, p = null) {
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (_, m, f) => p?.gender === 'f' ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
// Вариант текста: сначала непоказанные, не тот же, что в прошлый раз; память — s.fame443.tx (пишет месяц или показ).
function pickTx443(key, arr, seed) {
 if (!Array.isArray(arr)) return arr;
 if (arr.length < 2) return arr[0];
 const z = st443(), M = z ? (z.tx ??= {}) : {}, m = M[key] ??= { seen: [], last: -1 };
 let free = arr.map((_, i) => i).filter(i => !m.seen.includes(i) && i !== m.last);
 if (!free.length) { m.seen = []; free = arr.map((_, i) => i).filter(i => i !== m.last); }
 const i = free[Math.floor(h443('tx|' + key + '|' + seed) * free.length) % free.length];
 if (z) { m.seen.push(i); m.last = i; }
 return arr[i];
}
function span443(a, k) { return a[0] + Math.floor(h443(k) * (a[1] - a[0] + 1)); }

// ---------- 1. Мера ----------
// Только чтение: ни creative47(), ни life61() (они заводят состояние) — прямо по s.
function lvlW443(lv, tab) { const T = tab || C443.work.w; const i = Math.max(0, Math.min(T.length - 1, Math.round(fin443(lv, 1)))); return fin443(T[i]); }
function public443(track) { try { return typeof publicNames61 === 'object' && !!publicNames61?.[track]; } catch (e) { return false; } }
function fame443(t) {
 const out = { lv: 0, score: 0, src: [], parts: {}, world: false, big: false, local: 0 };
 if (typeof s === 'undefined' || !s) return out;
 t = Number.isFinite(t) ? t : t443();
 const C = C443, P = out.parts;
 // Репутация 262.
 let best = 0, other = 0;
 for (const v of Object.values(s.reputation262 || {})) { const x = Math.max(0, fin443(v?.value, 1) - 1); if (x > best) { other += best; best = x; } else other += x; }
 P.rep = Math.min(C.rep.max, (best + other * C.rep.other) * C.rep.k);
 // Работы 47 — только публичные направления (кино, театр, выставки, музыка) и с весом по уровню 184; полный метр 327;
 // отзывы 313 — по уровню работы (у маленьких заказов рецензии почти ничего не значат).
 let wk = 0, fl = 0, rv = 0;
 for (const w of s.creative47?.works || []) {
  if (!w || !public443(w.track)) continue;
  const a = fade443(t, w.tick);
  if (w.kind === 'paid') wk += a * lvlW443(w.level184);
  try { if (typeof film327 === 'function' && film327(w)) fl += a * C.film.k; } catch (e) {}
  if (w.rev313?.done) rv += a * fin443(C.review[w.rev313.tone]) * lvlW443(w.level184, C.review.w);
 }
 // Книги 326.
 let bk = 0, tr = 0, bigBook = false;
 for (const p of s.creative27?.projects || []) {
  if (!p || p.status !== 'published') continue;
  const a = fade443(t, p.released);
  let n = 0; try { n = typeof sold326 === 'function' ? fin443(sold326(p)) : 0; } catch (e) { n = 0; }
  if (n >= 100) bk += a * C.book.sold * Math.log10(n / 10);
  const trs = (p.seg326 || []).filter(g => g && g.k === 'tr').length;
  tr += trs; bk += a * trs * C.book.tr;
  if (p.film326?.st === 'film') bk += a * C.book.film;
  if (n >= C.big.sold || trs > 0 || p.film326?.st === 'film') bigBook = true;
  if (p.rev313?.done) rv += a * fin443(C.review[p.rev313.tone]) * (n >= C.big.sold ? 1 : C.review.smallBook);
 }
 P.work = Math.min(C.work.max, wk); P.film = Math.min(C.film.max, fl); P.review = Math.min(C.review.max, rv); P.book = Math.min(C.book.max, bk);
 // Роли в труппе 328.
 let st = 0; for (const x of s.stage328?.tr?.past || []) st += fade443(t, x?.t) * C.staff.k;
 P.staff = Math.min(C.staff.max, st);
 // Айдол 354/367 — его знают там, где группа.
 let pop = 0, idolHere = false; const z = s.idol;
 if (z && (z.v === 354 || z.cc)) {
  if (z.stage === 'artist') {
   try { pop = typeof show448 === 'function' && show448(z) && typeof pop448 === 'function' ? fin443(pop448(t)) : z.cc === 'jp' && typeof pop367 === 'function' ? fin443(pop367(t)) : typeof pop354 === 'function' ? fin443(pop354(t)) : .3; } catch (e) { pop = .3; } /* 448: шоу-путь — своя популярность */
   P.idol = Math.min(C.idol.artist, pop * C.idol.artist); idolHere = z.cc === s.country && pop > 0;
  } else if (z.stage === 'trainee' || z.stage === 'debut' || z.stage === 'show') P.idol = C.idol.trainee; /* 448: участник телешоу — как трейни */
  else if (z.stage === 'ex') P.idol = C.idol.ex * fade443(t, z.end?.t ?? z.end?.tick, 60);
 }
 // Узнаваемость 61 — в стране, где вы живёте сейчас.
 const E = s.life61?.exposure || {}, local = fin443(E[s.country]);
 P.expo = Math.min(C.expo.max, local * C.expo.k);
 let foreign = 0; for (const [cc, v] of Object.entries(E)) if (cc !== s.country) foreign = Math.max(foreign, fin443(v));
 // След шума.
 let adj = 0; for (const a of s.fame443?.adj || []) adj += fin443(a?.v) * fade443(t, a?.t, C.adj.decay);
 P.adj = adj;
 let sc = 0; for (const v of Object.values(P)) sc += fin443(v);
 out.score = r443(cl443(sc, 0, 100));
 out.local = local;
 // «Страна» — только у заметных: репутация «известное имя» или большой источник (полный метр, книга с тиражом,
 // переводом или фильмом, роли в труппе, группа). «Мир» — известны и здесь, и за границей.
 out.big = best + 1 >= C.big.rep || fl > 0 || bigBook || st >= C.big.staff || pop > 0;
 out.world = (tr >= C.world.tr || pop >= C.world.pop || foreign >= C.world.foreign) && (local >= C.world.local || idolHere);
 let lv = 0; for (let i = 0; i < C.lv.length; i++) if (out.score >= C.lv[i]) lv = i + 1;
 if (lv >= 2 && !out.big) lv = 1;
 if (lv === 3 && !out.world) lv = 2;
 // Переехали туда, где вас не знают, — не выше «города», пока не узнают здесь.
 if (lv >= 2 && local < C.local.min && !idolHere) lv = 1;
 out.lv = lv;
 out.src = Object.entries(P).filter(([k, v]) => k !== 'adj' && v >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => ({ k, v: r443(v), label: X443.src[k] || k }));
 return out;
}
window.fame443 = fame443;

// Уровень внимания: мера, на паузе после шума — на ступень ниже. 444 оборачивает («уйти в тень»).
function attLv443(F) {
 F = F || fame443();
 let L = F.lv;
 if (s?.fame443?.sc?.st === 'pause') L = Math.max(0, L - 1);
 return L;
}
window.attLv443 = attLv443;

// ---------- 2. Внимание: узнавание и интервью 61 ----------
function liveNote443(z, type) { try { return (z.notices || []).some(q => q.type === type && typeof liveNotice61 === 'function' && liveNotice61(q)); } catch (e) { return false; } }
function extras443(z, L) {
 const t = t443(), A = C443.att;
 if (fin443(s.age) < 16 || s.dead) return;
 if (A.int.p[L] > 0 && !liveNote443(z, 'interview') && t - fin443(z.lastInterview, -99) >= A.int.gap[L] && h443('int|' + t) < A.int.p[L]) {
  z.lastInterview = t;
  const txt = pickTx443('int', X443.interview, 'int|' + t);
  try { notice61('interview', 'Приглашение на интервью', txt, { country: s.country, city: residenceCity(), guests: [], fame443: L }, t + 3); } catch (e) { console.error(e); }
 }
 if (A.street.p[L] > 0 && !liveNote443(z, 'recognition') && t - fin443(z.lastStreet, -99) >= A.street.gap[L] && fin443(s.clock?.fatigue) <= 90 && h443('st|' + t) < A.street.p[L]) {
  z.lastStreet = t;
  // Как прежнее узнавание 61 — зарисовка (правило fn 'recognition61'), а не обязательная запись notice61.
  const on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
  if (on) ctx277.push('recognition61');
  try { notice61('recognition', 'Вас узнали на улице', X443.street, { fame443: L }, t + 1); } catch (e) { console.error(e); }
  finally { if (on) { const i = ctx277.lastIndexOf('recognition61'); if (i >= 0) ctx277.splice(i, 1); } }
 }
}
if (B443.publicityMonth61) publicityMonth61 = function (...a) {
 if (!live443() || typeof life61 !== 'function') return B443.publicityMonth61.apply(this, a);
 const z = life61(), cc = s.country, t = t443(), away = away443(t), L = attLv443();
 const first = !(z.lastMonth >= t);
 // Не дома (служба, стража, больница, поездка) — узнают не чаще обычного и своих приглашений нет.
 let mul = C443.att.rec[L] ?? 1; if (away) mul = Math.min(1, mul);
 const e0 = fin443(z.exposure?.[cc]);
 // Прибавки addExposure61 внутри месяца (новая работа, интервью) копятся отдельно: потолок 100 у прежней функции
 // считал бы их от умноженного числа и съедал.
 let add = 0;
 const baseAdd = typeof addExposure61 === 'function' ? addExposure61 : null;
 const scale = e0 > 0 && mul !== 1;
 if (scale) z.exposure[cc] = e0 * mul;
 if (baseAdd) addExposure61 = function (country, amount, ...r) {
  if (country !== cc) return baseAdd.call(this, country, amount, ...r);
  const v = Math.max(0, fin443(amount)); add += v;
  z.score = Math.min(100, fin443(z.score) + v);
  z.exposure[cc] = Math.min(100, fin443(z.exposure[cc]) + v); // внутри месяца бросок видит прибавку
 };
 let out;
 try { out = B443.publicityMonth61.apply(this, a); }
 finally {
  if (baseAdd) addExposure61 = baseAdd;
  if (scale || add) z.exposure[cc] = r443(Math.min(100, e0 + add), 1000);
 }
 if (first && !away) try { extras443(z, L); } catch (e) { console.error(e); }
 return out;
};

// ---------- 3. Сцены: фанаты, слухи, шум ----------
function st443() { return s?.fame443?.v === 443 ? s.fame443 : null; }
function idolNow443() { const z = s?.idol; return !!z && ['trainee', 'debut', 'artist', 'show'].includes(z.stage); } /* 448: show */
function away443(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}
function sceneOk443(k, z, t, F) {
 const S = X443.sc[k]; if (!S) return false;
 const sc = z.sc;
 if (S.chain) {
  if (!sc) return false;
  if (k === 'apol') return sc.st === 'open' && !sc.apol;
  if (k === 'cold') return sc.st === 'open' && !!sc.apol && !sc.cold;
  if (k === 'back') return sc.st === 'pause';
  return false;
 }
 if (sc && sc.st !== 'done') return false;
 if (F.lv < S.lv) return false;
 if (S.need === 'partner' && !partner443()) return false;
 return true;
}
function cands443(z, t, F) {
 const sc = z.sc;
 if (sc && sc.st === 'open' && !sc.apol) return t >= fin443(sc.next) ? ['apol'] : [];
 if (sc && sc.st === 'open' && sc.apol && !sc.cold) return t >= fin443(sc.next) ? ['cold'] : [];
 if (sc && sc.st === 'pause') return t >= fin443(sc.until) ? ['back'] : [];
 const out = [];
 for (const k of C443.scene.order) {
  if (!sceneOk443(k, z, t, F)) continue;
  const seen = z.seen?.[k];
  if (seen != null && t - seen < fin443(C443.scene.again[k], 60)) continue;
  if (fin443(z.cnt?.[k]) >= fin443(C443.scene.life?.[k], 99)) continue;
  out.push(k);
 }
 return out;
}
function waits443() { return !!s && ((s.pending || []).some(q => q?.type === 'fame443') || (s.director277?.g?.held || []).some(h => h?.q?.type === 'fame443')); }
function freq443() { try { return typeof freq277 === 'function' ? freq277('fame443') : 1; } catch (e) { return 1; } }
function sceneP443(F) { return fin443(C443.scene.p[F.lv]) * freq443(); }
function sceneMonth443(z, t) {
 const P = C443.scene;
 if (fin443(s.age) < P.age || idolNow443() || away443(t) || (s.pending || []).length || waits443()) return;
 const F = fame443(t), L = F.lv;
 const ks = cands443(z, t, F);
 if (!ks.length) return;
 const chain = !!X443.sc[ks[0]].chain;
 if (!chain) {
  if (L < 1) return;
  const gap = span443(P.gap, 'gap|' + fin443(z.n));
  if (z.last != null && t - z.last < gap) return;
  if (h443('m|' + t) >= Math.min(.9, sceneP443(F))) return;
 }
 const k = ks[Math.floor(h443('pick|' + t) * ks.length) % ks.length];
 s.pending.push({ type: 'fame443', k, t });
}
function month443() {
 if (!live443()) return;
 const t = t443();
 let z = st443();
 if (!z) { s.fame443 = { v: 443, t0: t, mt: t, seen: {}, n: 0, last: null }; return; }
 if (z.mt === t) return;
 z.mt = t;
 if (Array.isArray(z.adj)) z.adj = z.adj.filter(a => t - fin443(a.t) < C443.adj.keep);
 sceneMonth443(z, t);
}
if (B443.autonomousMonth) autonomousMonth = function (...a) {
 const out = B443.autonomousMonth.apply(this, a);
 try { month443(); } catch (e) { window.__err443 = String(e && e.stack || e); console.error(e); }
 return out;
};

// Запись — источник fame443 в контексте режиссёра (класс «ответ»).
function rec443(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('fame443');
 try { log(title, text, X443.tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('fame443'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
// Напряжение партнёра от шума (444 добавляет причину «известность»).
function partnerHit443(P, n) {
 if (!P || !(n > 0)) return;
 const go = () => rel(P, { strain: n });
 try { typeof calm282 === 'function' ? calm282(go) : go(); } catch (e) { console.error(e); }
}
window.partnerHit443 = partnerHit443;
function mainTrack443() {
 let bt = null, bv = -1;
 for (const [k, v] of Object.entries(s.reputation262 || {})) if (fin443(v?.value, 1) > bv) { bv = fin443(v?.value, 1); bt = k; }
 return bt;
}
function repHit443(d) {
 const k = mainTrack443(); if (!k) return;
 const r = s.reputation262[k];
 r.value = r443(Math.max(C443.scene.rep.floor, fin443(r.value, 1) - d), 1000);
}
function apply443(z, q, fx, t) {
 fx = fx || {};
 const P = partner443(), S = C443.scene;
 if (fx.mood) s.mood = cl443(fin443(s.mood, 50) + fx.mood, 0, 100);
 if (fx.fat && s.clock) s.clock.fatigue = cl443(fin443(s.clock.fatigue) + fx.fat, 0, 100);
 if (fx.adj) { (z.adj ??= []).push({ t, v: fx.adj }); if (z.adj.length > 40) z.adj.splice(0, z.adj.length - 40); }
 if (fx.strain && P) partnerHit443(P, fx.strain);
 const sc = fx.sc;
 if (sc === 'open') { z.sc = { st: 'open', t0: t, k: q.k, next: t + span443(S.apol, 'apol|' + t), apol: 0, cold: 0 }; repHit443(S.rep.open); }
 else if (sc === 'apol' && z.sc) { z.sc.apol = 1; z.sc.next = t + span443(S.cold, 'cold|' + t); }
 else if (sc === 'done' && z.sc) { z.sc.cold = 1; z.sc.st = 'done'; z.sc.end = t; }
 else if (sc === 'pause' && z.sc) { z.sc.cold = 1; z.sc.st = 'pause'; z.sc.until = t + span443(S.pause, 'pause|' + t); repHit443(S.rep.pause); }
 else if (sc === 'more' && z.sc) { if (!z.sc.more) { z.sc.more = 1; z.sc.until = t + S.more; } else { z.sc.st = 'done'; z.sc.end = t; } }
}
// Подстановки сцены: {N} — партнёр, <м|ж> — по полу человека сцены. 444 добавляет ребёнка ({C}).
function given443(p) { try { return typeof given27536 === 'function' ? given27536(p) : String(p?.name || '').split(/\s+/)[0]; } catch (e) { return p?.name || ''; } }
window.given443 = given443;
function sceneVars443(q) { const P = partner443(); return { o: { N: P ? given443(P) : '' }, p: P }; }
window.sceneVars443 = sceneVars443;
function decide443(q, o, ok) {
 const S = X443.sc[q.k], z = st443(); if (!S || !z) return;
 const t = t443();
 const fx = o.p != null ? (ok ? o.ok : o.no) : o.fx;
 const V = sceneVars443(q);
 apply443(z, q, fx, t);
 const R = S.r || {};
 const rk = o.p != null ? (R[o.k + '_' + (ok ? 'ok' : 'no')] != null ? o.k + '_' + (ok ? 'ok' : 'no') : ok ? 'ok' : 'no') : o.k;
 const text = pickTx443(q.k + '|' + rk, R[rk], q.t);
 (z.picks ??= []).push({ k: q.k, o: o.k, ok: o.p != null ? !!ok : null, t });
 if (z.picks.length > 30) z.picks.splice(0, z.picks.length - 30);
 rec443('Известность · ' + S.t, fill443(text || '', V.o, V.p));
}
function build443(q) {
 const S = X443.sc[q.k], V = sceneVars443(q), P = V.p, opts = [];
 for (const o of S.o) {
  const label = fill443(o.l, V.o, P);
  const go = ok => { if (s.pending[0] !== q) return; s.pending.shift(); decide443(q, o, ok); };
  if (o.p != null && typeof chanceOpt436 === 'function') opts.push(chanceOpt436(label, '443|' + q.k + '|' + q.t + '|' + o.k, o.p, ok => go(ok), { word: fill443(o.word, {}, P) }));
  else opts.push({ label, noTry351: true, fn: () => go(null) });
 }
 return { title: S.t, text: fill443(Array.isArray(S.x) ? S.x[fin443(q.xi)] ?? S.x[0] : S.x, V.o, P), opts };
}
function show443(v) {
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'fame443', area: 'Известность', build: () => ({ rows: [], need: [], more: [], main: v.opts.slice(0, 2).map(o => o.label), foot: v.opts.slice(2).map(o => o.label), text: false, sub: v.text, mainSecondary: true, moreHint: '' }) };
  try { return show(v.title, '', v.opts); } finally { nextCard273 = null; }
 }
 return show(v.title, v.text, v.opts);
}
function openWin443(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !live443()) return skip();
 const z = st443(), t = t443();
 if (!z || !X443.sc[q.k] || away443(t) || idolNow443()) return skip();
 // Повод проверяется при показе: шлюз мог отложить окно.
 if (!sceneOk443(q.k, z, t, fame443(t))) return skip();
 if (q.shown443 == null) {
  q.shown443 = t; (z.seen ??= {})[q.k] = t; z.last = t; z.n = fin443(z.n) + 1; (z.cnt ??= {})[q.k] = fin443(z.cnt[q.k]) + 1;
  const S = X443.sc[q.k]; if (Array.isArray(S.x)) q.xi = Math.max(0, S.x.indexOf(pickTx443(q.k + '|x', S.x, q.t)));
 }
 return show443(build443(q));
}
window.openWin443 = openWin443;

// ---------- Видно: профиль, окно, «Найти действие» ----------
function streetWord443(L) { return X443.card['street' + L] || X443.card.street0; }
function famRows443() {
 const F = fame443(), K = X443.card, rows = [[K.level, X443.levels[F.lv]]];
 if (F.src.length) rows.push([K.from, F.src.map(x => x.label).join(', ')]);
 rows.push([K.street, streetWord443(attLv443(F))]);
 const sc = s.fame443?.sc;
 if (sc && sc.st === 'open') rows.push([K.noise, K.noiseOpen]);
 else if (sc && sc.st === 'pause') rows.push([K.noise, fill443(K.noisePause, { D: typeof sinceMonth273 === 'function' ? sinceMonth273(sc.until).replace(/^с\s+/, '') : '' })]);
 return rows;
}
window.famRows443 = famRows443;
function famMenu443(extra) {
 const K = X443.card, rows = famRows443(), opts = [...(Array.isArray(extra) ? extra : []), { label: K.ok, fn: () => {} }];
 const text = rows.map(r => r[0] + ': ' + r[1]).join('\n');
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'fame443', area: 'Известность', build: () => ({ rows: rows.map(r => ({ label: r[0], value: r[1] })), need: [], more: [], main: opts.slice(0, 2).map(o => o.label), foot: [], text: false, mainSecondary: true, moreHint: '' }) };
  try { return show(K.title, text, opts); } finally { nextCard273 = null; }
 }
 return show(K.title, text, opts);
}
window.famMenu443 = famMenu443;
if (B443.bioRows) bioRows = function (...a) {
 const rows = B443.bioRows.apply(this, a);
 try {
  if (!on443() || !Array.isArray(rows) || !s || s.dead) return rows;
  const F = fame443();
  if (F.lv < 1) return rows;
  const L = F.src.length ? fill443(X443.detail, { L: X443.short[F.lv], S: F.src.map(x => x.label).join(', ') }) : X443.detailNone;
  rows.push(['fame443', X443.row, X443.levels[F.lv].charAt(0).toUpperCase() + X443.levels[F.lv].slice(1), L]);
 } catch (e) { console.error(e); }
 return rows;
};
if (B443.bioDetail) bioDetail = function (id, ...a) {
 if (id === 'fame443' && s && !s.dead && on443()) return famMenu443();
 return B443.bioDetail.call(this, id, ...a);
};
if (B443.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B443.actionCatalog24.apply(this, a);
 try {
  if (on443() && s && !s.dead && Array.isArray(list)) {
   const F = fame443();
   list.push({ id: 'fame443', group: 'Работа', label: X443.card.action, keywords: X443.card.actionKw, reason: F.lv >= 1 ? '' : X443.card.none, fn: () => famMenu443() });
  }
 } catch (e) { console.error(e); }
 return list;
};
if (B443.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B443.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.fame443) delete F.fame443; } catch (e) {}
 return out;
};
