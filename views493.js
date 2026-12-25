'use strict';
// 493 «Взгляды II» (числа и тексты — views493-data.js). Вторая часть пункта 8 бэклога «Взгляды и активизм».
//  1. Подросток и родители: в месяце 289 (обёртка teenDrift289) расхождение осей 383 героя-подростка (form383 до 18)
//     и родителя дома (personAxes383) — от cfg493.teen.gap напряжение «родитель — подросток» растёт (addTension289);
//     раз в год о родителе — запись «Спор о взглядах · Мама» с темой по оси с самой большой разницей.
//  2. Люди мира дрейфуют от «Новостей страны» 333: обёртка personAxes383 — чистая добавка drift493(p) по законам
//     страны, где человек живёт, объявленным за последние win лет (вектор закона cfg445.vec × k, за ramp лет
//     полностью, молодые — сильнее, по оси не больше cap). Ничего не пишется (память страницы на тик).
//  3. Свадьба 359: в окне «Свадьба · Имя» — «Обряд по вере / Без обряда» (если в паре кто-то верующий; деньги
//     прежние); выбор — W.rite493 по нажатию; запись свадьбы — обёртка wedFaith445; без обряда при верующем
//     партнёре — напряжение с причиной «взгляды» (обёртка wedDay359).
//  4. Акция 445: где риск задержания от fire.min, на кнопке «Выйти на акцию» — ещё «если задержат, уволят — N%»
//     (fire493 — тот же расчёт для подсказки и исхода, бросок h2752 '493|fire|…'); уволили — запись в истории работ
//     type 'redundancy', reason 'protest493' (поиск 305 включится сам, пособие 283 — как при увольнении), s.job снят
//     сразу по нажатию: прогноз после него уже без зарплаты.
// Кухня по вере в 277m и политика как карьера — не сделаны (CHANGES-493).
// s пишут только ход месяца (1) и кнопки (3, 4); отрисовка не пишет; Math.random игры не тратится; верхних let/var нет.
// Под navigator.webdriver всё — только с window.__views493On.
const B493 = {};
for (const k of ['teenDrift289', 'personAxes383', 'wedMenu359', 'wedDay359', 'wedFaith445', 'lawWin445', 'whyWork415'])
 if (typeof window[k] === 'function') B493[k] = window[k];
const C493 = cfg493, X493 = T493;
const Z493 = { m: new Map(), t: null, ev: new Map() };

function on493() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__views493On; } catch (e) { return true; } }
function live493() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on493(); }
function t493() { return s?.clock?.ticks ?? 0; }
function fin493(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl493(v, a, b) { return Math.max(a, Math.min(b, v)); }
function h493(k) { return typeof h2752 === 'function' ? h2752('493|' + k) : .5; }
function fill493(t, o = {}, n = null) {
 const f = s?.gender === 'f';
 return String(t || '')
  .replace(/\[([^\]|]*)\|([^\]]*)\]/g, (m, a, b) => f ? b : a)
  .replace(/<([^>|]*)\|([^>]*)>/g, (m, a, b) => n === 'f' ? b : a)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function rec493(title, text, tag) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('views493');
 try { log(title, text, tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('views493'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function heroAx493() { try { return typeof heroAxes383 === 'function' ? heroAxes383() : null; } catch (e) { return null; } }
function believer493(ax) { return !!ax && fin493(ax.faith) >= fin493(typeof cfg445 === 'object' ? cfg445.faith?.on : .4, .4); }
try { if (typeof cfg478 === 'object' && Array.isArray(cfg478.key) && !cfg478.key.includes('views493')) cfg478.key.push('views493'); } catch (e) {}
try { if (typeof lost305 !== 'undefined' && lost305 && typeof lost305.add === 'function') lost305.add('protest493'); } catch (e) {}

// ---------- 2. Дрейф людей от новостей 333 ----------
function nowYM493() { return fin493(s?.year, 2026) * 12 + fin493(s?.clock?.month); }
// Законы страны, объявленные к месяцу now: [{a — месяц объявления, vec}] (память страницы по стране, месяцу и миру 333).
function laws493(cc) {
 if (!cc || typeof all333 !== 'function' || typeof lawOf445 !== 'function') return [];
 const now = nowYM493(), key = cc + '|' + now + '|' + (s?.inf294?.seed ?? '') + '|' + JSON.stringify(s?.news333?.runs ?? null);
 if (Z493.ev.has(key)) return Z493.ev.get(key);
 let out = [];
 try {
  for (const e of all333(cc) || []) {
   if (!e || e.city) continue;
   const a = fin493(e.ay) * 12 + fin493(e.am);
   if (a > now || now - a > C493.drift.win * 12) continue;
   const law = lawOf445(e);
   if (law && cfg445.vec[law.vec]) out.push({ a, vec: law.vec });
  }
 } catch (e) { out = []; }
 if (Z493.ev.size > 200) Z493.ev.clear();
 Z493.ev.set(key, out);
 return out;
}
// 493 (проверка): множитель по возрасту — плавно между точками таблицы (за ageSpan лет), а не ступенькой: в 30 и в 50 лет
// оси человека не прыгали (их читают напряжение 383, 459, симпатия 316).
function ageK493(age) {
 const A = C493.drift.age, a = fin493(age, 40), span0 = fin493(C493.drift.ageSpan, 20);
 if (a < A[0][0]) return A[0][1];
 for (let i = 0; i + 1 < A.length; i++) {
  const lo = A[i][0], span = Math.max(1, Math.min(A[i + 1][0] - lo, span0));
  if (a < lo + span) return A[i][1] + (A[i + 1][1] - A[i][1]) * (a - lo) / span;
 }
 return A.at(-1)[1];
}
// Вес закона по его возрасту (лет): за ramp лет — полностью, за последние ramp лет окна win — сходит к нулю (без обрыва в 20 лет).
function lawW493(yrs) { const D = C493.drift; return Math.max(0, Math.min(1, yrs / D.ramp, (D.win - yrs) / D.ramp)); }
// Чистая добавка к осям человека: {ось: сдвиг} или null.
function drift493(p) {
 if (!p || p.id === 'player' || p.alive === false || !s) return null;
 if (s.view383?.dead?.id && p.id === s.view383.dead.id) return null;
 const L = laws493(p.country || s.country);
 if (!L.length) return null;
 const D = C493.drift, now = nowYM493(), ak = ageK493(p.age), o = {};
 for (const x of L) {
  const w = lawW493((now - x.a) / 12) * ak * D.k;
  if (!(w > 0)) continue;
  for (const [ax, v] of Object.entries(cfg445.vec[x.vec])) o[ax] = fin493(o[ax]) + v * w;
 }
 let any = false;
 for (const ax of Object.keys(o)) { o[ax] = cl493(o[ax], -D.cap, D.cap); if (Math.abs(o[ax]) >= .005) any = true; }
 return any ? o : null;
}
if (B493.personAxes383) personAxes383 = function (p, depth = 0) {
 const base = B493.personAxes383.call(this, p, depth);
 try {
  // depth > 0 — родители внутри 383 (их взгляды тянут взгляды ребёнка): без дрейфа, иначе ребёнок получал его дважды и
  // сдвиг выходил за cap.
  if (!base || !live493() || !p || p === s || p.id === 'player' || depth > 0) return base;
  const t = t493();
  if (Z493.t !== t) { Z493.t = t; Z493.m = new Map(); }
  const key = p.id + '|' + depth + '|' + nowYM493();
  const hit = Z493.m.get(key);
  if (hit && hit.b === base) return hit.o;
  const d = drift493(p);
  let out = base;
  if (d) { out = { ...base }; for (const [ax, v] of Object.entries(d)) if (ax in out) out[ax] = Math.round(cl493(fin493(out[ax]) + v, -1, 1) * 100) / 100; }
  Z493.m.set(key, { b: base, o: out });
  return out;
 } catch (e) { console.error(e); return base; }
};

// ---------- 1. Подросток и родители (289) ----------
function teenAx493(p) {
 const ha = heroAx493(), pa = typeof personAxes383 === 'function' ? personAxes383(p) : null;
 if (!ha || !pa) return null;
 const g = typeof gap383 === 'function' ? fin493(gap383(ha, pa)) : 0;
 let ax = null, d = 0;
 const names = typeof T445 === 'object' ? T445.hol?.ax || {} : {};
 for (const a of Object.keys(names)) { const x = Math.abs(fin493(pa[a]) - fin493(ha[a])); if (x > d) { d = x; ax = a; } }
 return { g, ax, d };
}
function teenViews493(t) {
 if (!live493() || fin493(s.age) >= 18 || typeof homeParents289 !== 'function' || typeof addTension289 !== 'function') return;
 const T = C493.teen;
 for (const p of homeParents289()) {
  const A = teenAx493(p);
  if (!A || A.g < T.gap) continue;
  addTension289(p, Math.min(T.max, T.base + (A.g - T.gap) * T.k));
  if (!A.ax || A.d < T.axGap) continue;
  const z = s.views493 ??= { v: 493 };
  const rq = z.rq ??= {};
  if (rq[p.id] != null && t - rq[p.id] < T.recGap) continue;
  const who = p.gender === 'f' ? X493.teen.mom : X493.teen.dad;
  const W = who.charAt(0).toUpperCase() + who.slice(1);
  // Отметка — только если запись попала в «Историю» (режиссёр мог её не пустить).
  if (rec493(fill493(X493.teen.title, { N: W }, p.gender), fill493(X493.teen.text, { N: who, X: T445.hol.ax[A.ax] }, p.gender), 'Семья')) rq[p.id] = t;
 }
}
if (B493.teenDrift289) teenDrift289 = function (st, t, ...r) {
 const out = B493.teenDrift289.call(this, st, t, ...r);
 try { teenViews493(fin493(t, t493())); } catch (e) { console.error(e); }
 return out;
};

// ---------- 3. Обряд на свадьбе 359 ----------
function ritePair493(P) {
 const hf = believer493(heroAx493());
 let pf = false;
 try { pf = !!P && believer493(personAxes383(P)); } catch (e) { pf = false; }
 return { hf, pf, any: hf || pf };
}
// «Без обряда» — только у идущей помолвки и в день её свадьбы (не у давней прошлой свадьбы при следующей).
function riteOf493() { const W = s?.wed359?.eng; return W?.rite493 === 'no' && (W.st === 'eng' || W.done === t493()) ? 'no' : 'yes'; }
function ritePartner493() {
 const W = s?.wed359?.eng;
 const P = W?.pid && typeof living === 'function' ? living(W.pid) : null;
 return P || (typeof currentPartner === 'function' ? currentPartner() : null);
}
if (B493.wedMenu359) wedMenu359 = function (...a) {
 if (!live493() || typeof engP359 !== 'function') return B493.wedMenu359.apply(this, a);
 const P = engP359(), W = s?.wed359?.eng;
 const R = P && W ? ritePair493(P) : null;
 if (!R || !R.any) return B493.wedMenu359.apply(this, a);
 const keepShow = show, X = X493.rite, rite = riteOf493();
 const set = v => { const E = s?.wed359?.eng; if (!E) return; if (v === 'no') E.rite493 = 'no'; else delete E.rite493; try { save(); } catch (e) {} wedMenu359(); };
 const hp = R.pf ? fill493(X.hintPartner, { P: P.name }, P.gender) : '', hn = R.pf ? fill493(X.hintPartnerNo, { P: P.name }, P.gender) : '';
 const mine = [
  { label: (rite === 'yes' ? '✓ ' : '') + X.yes, hint: X.hintYes + (hp ? ' · ' + hp : ''), noTry351: true, fn: () => set('yes') },
  { label: (rite === 'no' ? '✓ ' : '') + X.no, hint: X.hintNo + (hn ? ' · ' + hn : ''), noTry351: true, fn: () => set('no') }
 ];
 show = function (title, text, opts, ...rest) {
  show = keepShow;
  try {
   if (Array.isArray(opts)) {
    const i = opts.findIndex(o => o && typeof T359 === 'object' && o.label === T359.eng?.cancel);
    opts = opts.slice(); opts.splice(i < 0 ? opts.length : i, 0, ...mine);
   }
   if (typeof nextCard273 !== 'undefined' && nextCard273 && typeof nextCard273.build === 'function') {
    const b = nextCard273.build;
    nextCard273 = { ...nextCard273, build: (...x) => {
     const card = b(...x);
     try { if (card) { (card.settings ||= []).push(/^(✓ )?(Обряд по вере|Без обряда)$/); (card.rows ||= []).push({ label: X.row, value: rite === 'no' ? X.rowNo : X.rowYes }); } } catch (e) {}
     return card;
    } };
   }
  } catch (e) { console.error(e); }
  return keepShow.call(this, title, text, opts, ...rest);
 };
 try { return B493.wedMenu359.apply(this, a); } finally { show = keepShow; }
};
if (B493.wedFaith445) wedFaith445 = function (...a) {
 const base = B493.wedFaith445.apply(this, a);
 try {
  if (!live493() || riteOf493() !== 'no' || !base) return base;
  const P = ritePartner493(); // тот, с кем свадьба (при втором браке 275.88 currentPartner — старшая жена)
  const R = ritePair493(P);
  return R.pf && P ? fill493(X493.rite.noPartner, { P: P.name }, P.gender) : X493.rite.noRec;
 } catch (e) { return base; }
};
if (B493.wedDay359) wedDay359 = function (W, ...r) {
 const no = live493() && W?.rite493 === 'no' && W?.st === 'eng';
 const P = no && typeof living === 'function' ? living(W.pid) : null;
 const out = B493.wedDay359.call(this, W, ...r);
 try {
  if (no && P && W.st === 'done' && ritePair493(P).pf) {
   const go = () => { if (typeof rel445 === 'function') rel445(P, { strain: C493.rite.strain }, 'rite493|' + t493()); };
   typeof withCause27547 === 'function' ? withCause27547('views', go, null, []) : go();
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- 4. Уволили после задержания на акции 445 ----------
// Шанс увольнения, если задержат: только с работой у работодателя и где риск задержания от min.
function fire493(R) {
 const F = C493.fire;
 if (!s?.job || !(R >= F.min)) return 0;
 // «Задержанных здесь нередко увольняют» — работодатель в этой стране; удалённая работа на работодателя из другой страны
 // (336) за задержание здесь не кончается.
 try { if (typeof emp336 === 'function' && emp336(s.job) !== s.country) return 0; } catch (e) {}
 const mgr = fin493(s.job.company18?.manager, 55);
 return Math.round(cl493(F.base + F.k * (R - F.min) + (mgr < F.boss ? F.bossAdd : 0), 0, F.max) * 100) / 100;
}
function fireNow493(key) {
 const j = s.job; if (!j) return false;
 const c = j.company18 || null;
 // Как у прочих увольнений не по своей воле (сокращение 18, банкротство 334, отложенное сокращение 275.73): строка в
 // истории компании, часы прежней работы сняты, разрешение на работу по этому месту — «Срок на поиск работы» (174).
 if (c) { c.history = Array.isArray(c.history) ? c.history : []; c.history.push({ tick: t493(), type: 'redundancy', title: j.title, salary: j.salary, protest493: true }); }
 path16().experience.employment.push({ type: 'redundancy', reason: 'protest493', employerId: c?.id, title: j.title, profession: j.professionId, end: t493(), companyHistory: c?.history });
 s.job = null; s.workHours = null;
 const L = typeof jobTitle27516 === 'function' ? jobTitle27516(j.title) : j.title;
 rec493(fill493(X493.fire.title, { J: L }), X493.fire.rec, 'Карьера');
 if (typeof reviewRedundancy174 === 'function') {
  const L0 = log; // запись 174 говорит «после сокращения» — здесь уволили
  log = function (title, text, ...r) { return L0.call(this, title, title === 'Срок на поиск работы' ? X493.fire.permit : text, ...r); };
  try { reviewRedundancy174(j); } catch (e) { console.error(e); } finally { log = L0; }
 }
 return true;
}
if (B493.lawWin445) lawWin445 = function (q, ...r) {
 if (!live493() || typeof risk445 !== 'function') return B493.lawWin445.call(this, q, ...r);
 const R = risk445(), p = fire493(R);
 if (!(p > 0)) return B493.lawWin445.call(this, q, ...r);
 const keep = show445, L = T445.law, key = 'fire|' + q.e + '|' + q.t;
 show445 = function (title, text, opts, ...rest) {
  show445 = keep;
  try {
   text = String(text || '') + X493.fire.text;
   opts = (opts || []).map(o => {
    if (!o || typeof o.label !== 'string' || !o.label.startsWith(L.rally)) return o;
    const f = o.fn;
    const pct = typeof pct436 === 'function' ? pct436(p) : Math.round(p * 100) + '%';
    return { ...o, hint: (o.hint ? o.hint + ' · ' : '') + fill493(X493.fire.hint, { X: pct }), noTry351: true, fn: (...x) => {
     // Новое решение — по последней записи s.views445.acts, а не по длине: список держит не больше 20 записей, и после
     // двадцатого решения длина уже не растёт.
     const a0 = (s.views445?.acts || []).at(-1);
     const res = f ? f(...x) : undefined;
     try {
      const last = (s.views445?.acts || []).at(-1);
      if (last && last !== a0 && last.how === 'jail' && s.job && h493(key) < p) fireNow493(key);
     } catch (e) { console.error(e); }
     return res;
    } };
   });
  } catch (e) { console.error(e); }
  return keep.call(this, title, text, opts, ...rest);
 };
 try { return B493.lawWin445.call(this, q, ...r); } finally { show445 = keep; }
};
if (B493.whyWork415) whyWork415 = function (e, ...r) {
 if (e && e.reason === 'protest493') return X493.fire.why;
 return B493.whyWork415.call(this, e, ...r);
};

if (typeof transformLife274 === 'function') { const b = transformLife274; transformLife274 = function (F, O, ...r) { const out = b.call(this, F, O, ...r); try { if (F && F !== O && F.views493) delete F.views493; } catch (e) {} return out; }; }
