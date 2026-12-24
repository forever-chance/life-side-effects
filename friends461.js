'use strict';
// 461 «Дружба как живая система» (числа и тексты — friends461-data.js, окно очереди — friends461-win.js).
//  1. Друг просит о помощи: у близкого друга (liveFriend27527) случилось то, что игра хранит у людей, — умер партнёр,
//     родитель или ребёнок (died54), пара распалась (agency55.partner), болезнь (parentHealth143), потеря работы
//     (agency55.job), переезд (страна или город). Окно «Друг просит · Имя» (класс «ответ»): «Побыть рядом» (в вашем
//     городе), «Приехать на выходные · сумма» (spend231), «Позвонить и поддержать», «Одолжить · сумма» (заём 344 —
//     loanWhy344, lend344: график, прогноз и возврат — его), «Не сейчас». Ответ помнится — p.fr461 {h — когда помогли,
//     n — когда не смогли}: не пришли — близость тает быстрее (ещё −1 в квартал), помогли — 347 не тает keep месяцев,
//     а в ваших трудных годах 334 друг соглашается охотнее (askOdds334) и приходит сам (came334).
//  2. Взаимность: друг звал вас (social49 hosts[id].last), а вы его — нет (planMeeting53) — запись «Всё время зову я»
//     раз в years лет, и он перестаёт звать первым (socialHosts49 без него до p.fr461.cool); позовёте сами — снова зовёт.
//  3. Ритуал: 3+ друга из одного круга (contexts48 / circles19) — раз в год окно «Старая компания · …» со своим местом;
//     два раза подряд не пришли — собираются без вас.
//  4. Конец дружбы: размолвка (тема — отказ в помощи, деньги 344, взгляды 383) с «Позвонить первым · помиритесь — N%»
//     (chanceOpt436 = исход), «Дать время», «Отпустить»; «Разошлись» после переезда или свадьбы друга при долгой тишине.
//     Конец — роль «Знакомый» и p.fr461.end {t, why}.
// s пишут только ход месяца и кнопки окна; отрисовка не пишет, Math.random игры не тратится (h2752, calm461), верхних
// let/var нет. Продолжение 274 снимает s.fr461 и p.fr461. Под navigator.webdriver всё — только с window.__fr461On.
const B461 = {};
for (const k of ['autonomousMonth', 'transformLife274', 'fade347', 'socialHosts49', 'planMeeting53', 'askOdds334', 'came334'])
 if (typeof window[k] === 'function') B461[k] = window[k];
const C461 = cfg461, X461 = T461;

function on461() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fr461On; } catch (e) { return true; } }
function live461() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on461(); }
function t461() { return s?.clock?.ticks ?? 0; }
function h461(k) { return typeof h2752 === 'function' ? h2752('461|' + k) : .5; }
function fin461(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl461(v, a, b) { return Math.max(a, Math.min(b, v)); }
function calm461(key, fn) {
 const keep = Math.random; let a = Math.floor(h461('calm|' + key) * 4294967296) >>> 0;
 Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
 try { return fn(); } finally { Math.random = keep; }
}
function rel461(p, d, key) { if (!p || p.alive === false || typeof rel !== 'function') return; try { calm461('rel|' + key + '|' + p.id, () => rel(p, d)); } catch (e) { console.error(e); } }
function bond461(p, d, key) {
 if (!p || !d) return;
 try { calm461('bond|' + key + '|' + p.id, () => { if (typeof enrichPerson === 'function') enrichPerson(p); p.bond = cl461(fin461(p.bond) + d, 0, 100); if (typeof enrichPerson === 'function') enrichPerson(p); }); } catch (e) { console.error(e); }
}
function mem461(p, text, key) { if (!p || typeof remember !== 'function') return; try { calm461('mem|' + key + '|' + p.id, () => remember(p, text)); } catch (e) {} }
function given461(p) { try { if (typeof given27536 === 'function') return given27536(p); } catch (e) {} return String(p?.name || '').split(' ')[0]; }
function money461(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
// [м|ж] — герой, <м|ж> — человек; {X} — подстановки.
function fill461(t, o = {}, n = null) {
 const f = s?.gender === 'f';
 return String(t || '')
  .replace(/\[([^\]|]*)\|([^\]]*)\]/g, (m, a, b) => f ? b : a)
  .replace(/<([^>|]*)\|([^>]*)>/g, (m, a, b) => n === 'f' ? b : a)
  .replace(/\{([A-Z])\}/g, (m, k) => o[k] != null ? String(o[k]) : m);
}
function pick461(list, key) { return Array.isArray(list) ? list[Math.floor(h461('pick|' + key) * list.length) % list.length] : list; }
function nice461(v) { v = fin461(v); if (v <= 0) return 0; const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.max(1, Math.round(v / p) * p); }
function cost461() { try { return fin461(c().cost); } catch (e) { return 0; } }
function freq461() { try { return typeof freq277 === 'function' ? fin461(freq277('fr461'), 1) : 1; } catch (e) { return 1; } }
function st461() { return s?.fr461 || null; }
function person461(id) { return (s?.people || []).find(p => p && p.id === id) || null; }
function fr461(p) { return p.fr461 ??= {}; }
function city461() { try { return residenceCity(); } catch (e) { return ''; } }
function jailed461(p) { return p?.custody145?.status === 'serving'; }
function busy461(p, t = t461()) { try { return typeof busy278 === 'function' && !!busy278(p, t); } catch (e) { return false; } }
function here461(p) { return !!p && p.alive !== false && p.country === s.country && !!p.city18 && p.city18 === city461(); }
function friend461(p) { return !!p && p.alive !== false && p.id !== 'player' && p.role === 'Друг' && fin461(p.age) >= 18 && !jailed461(p); }
function friends461() { return (s?.people || []).filter(friend461); }
function liveF461(p) { try { return typeof liveFriend27527 === 'function' ? liveFriend27527(p) : p.role === 'Друг'; } catch (e) { return false; } }
function archived461(p) { try { return typeof archived27527 === 'function' && archived27527(p); } catch (e) { return false; } }
function quiet461(p, t = t461()) { try { return t - (typeof contactTick27527 === 'function' ? contactTick27527(p) : t); } catch (e) { return 0; } }
function within461(v, t, m) { return v != null && Number.isFinite(+v) && t - v < m; }
function last461(list) { return Array.isArray(list) && list.length ? list[list.length - 1] : null; }
function word461(p) { return X461.friend[p?.gender === 'f' ? 1 : 0]; }
function rec461(title, text, cls = 'fr461', tag = 'Общение') {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push(cls);
 try { log(title, text, tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(cls); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function waitsRe461(re) { return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || ''))); }
function waits461() { return !!s && waitsRe461(/^fr461$/); }
const famRe461 = /(289|291|298|300|303|307|311|324|338|339|363|410|445|452)$|^(kid|move)2781$|^(ask|board)342$/;
function heroAway461(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}

// ---------- Что случилось у друга (снимок того, что игра хранит) ----------
function snap461(p) {
 const pid = p.agency55?.partner || null, pp = pid ? person461(pid) : null;
 return { pt: pp && pp.alive !== false ? pid : null, jb: p.agency55?.job ? 1 : 0, il: p.parentHealth143?.status === 'active' ? 1 : 0, cc: p.country || '', city: p.city18 || '' };
}
function event461(z, p, w, t, L) {
 const e = z.ev[p.id];
 if (e && !e.d && t - e.t <= C461.ask.fresh) return; // уже есть свежее, пусть дойдёт
 z.ev[p.id] = { w, t, L: L || null };
}
function detect461(z, t) {
 const F = friends461();
 for (const p of F) {
  const a = z.sn[p.id], b = snap461(p);
  if (a) {
   if (a.pt && b.pt !== a.pt) {
    const o = person461(a.pt);
    if (o && o.alive === false) event461(z, p, 'loss', t, 'partner');
    else if (o) event461(z, p, 'breakup', t);
   }
   if (!a.pt && b.pt) fr461(p).wed = t;
   if (a.jb && !b.jb && fin461(p.age) < 62) event461(z, p, 'job', t);
   if (!a.il && b.il) event461(z, p, 'ill', t);
   if ((a.cc && a.cc !== b.cc) || (a.city && b.city && a.city !== b.city)) { event461(z, p, 'move', t); fr461(p).mv = t; }
  }
  z.sn[p.id] = b;
 }
 // Смерти: родитель или ребёнок друга (древо bio27).
 for (const D of s.people || []) {
  if (!D || D.alive !== false || !D.died54 || z.dd[D.id]) continue;
  z.dd[D.id] = 1;
  if (t - fin461(D.died54.tick, -999) > C461.ask.fresh) continue;
  for (const p of F) {
   if ((p.bio27?.parents || []).includes(D.id)) event461(z, p, 'loss', t, 'parent|' + (D.gender === 'f' ? 1 : 0));
   else if ((D.bio27?.parents || []).includes(p.id)) event461(z, p, 'loss', t, 'child|' + (D.gender === 'f' ? 1 : 0));
  }
 }
}
function init461(t) {
 const z = { v: 461, t0: t, mt: t, last: null, n: 0, sn: {}, ev: {}, dd: {}, my: {}, ih: {}, inv: {}, grp: {}, dr: null };
 for (const p of friends461()) z.sn[p.id] = snap461(p);
 for (const D of s.people || []) if (D && D.alive === false) z.dd[D.id] = 1;
 const H = s.social49?.hosts || {};
 for (const [id, r] of Object.entries(H)) if (Number.isFinite(r?.last)) z.ih[id] = r.last;
 return z;
}

// ---------- 1. Просьба друга ----------
function askMonth461(z, t) {
 const A = C461.ask;
 const list = friends461().filter(p => {
  const e = z.ev[p.id];
  return e && !e.d && t - e.t <= A.fresh && liveF461(p) && !archived461(p) && !within461(p.fr461?.ask, t, A.again);
 }).sort((a, b) => fin461(b.bond) - fin461(a.bond) || String(a.id).localeCompare(String(b.id)));
 for (const p of list) {
  const e = z.ev[p.id]; e.d = 1;
  let close = false; try { close = socialStage17(p) === 'Близкая дружба'; } catch (er) {}
  if (h461('ask|' + p.id + '|' + e.t) >= (close ? A.pClose : A.p) * freq461()) continue;
  fr461(p).ask = t;
  s.pending.push({ type: 'fr461', k: 'ask', n: p.id, w: e.w, L: e.L, t });
  return true;
 }
 return false;
}
function money461Amt(p) { let N = 0; try { N = typeof needOf344 === 'function' ? needOf344(p) : cost461() / 12; } catch (e) { N = cost461() / 12; } return nice461(N * C461.ask.money.months); }
function moneyWhy461(p, amt) {
 if (typeof loanWhy344 !== 'function' || typeof lend344 !== 'function') return null;
 try { if (typeof on344 === 'function' && !on344()) return null; } catch (e) { return null; }
 const q = s.money344?.req; if (q && q.st === 'open') return X461.ask.busy;
 return loanWhy344('player', p, amt) || '';
}
function lend461(p, amt, t) {
 const st = typeof st344 === 'function' ? st344() : null; if (!st) return false;
 const id = 'req344-461-' + t + '-' + p.id;
 st.req = { id, pid: p.id, amt, n: C461.ask.money.n, t, until: t + 1, st: 'open', cc: s.country, fr461: 1 };
 let ok = false; try { ok = calm461('lend|' + id, () => lend344(id, 'full')); } catch (e) { console.error(e); }
 if (!ok && st.req?.id === id && st.req.st === 'open') st.req.st = 'gone';
 return ok;
}
function help461(p, kind, t) {
 const m = fr461(p), F = C461.ask.fx[kind] || {};
 if (kind !== 'no') { m.h = [...(m.h || []), t].slice(-6); m.hk = kind; } else m.n = [...(m.n || []), t].slice(-6);
 rel461(p, kind === 'no' ? { affection: F.aff, strain: F.strain } : { affection: F.aff, trust: F.tr }, kind + '|' + t);
 bond461(p, F.bond, kind + '|' + t);
 if (F.fat && s.clock) s.clock.fatigue = cl461(fin461(s.clock.fatigue) + F.fat, 0, 100);
 if (kind !== 'no' && kind !== 'money') { try { if (typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {} }
}
function askWin461(q) {
 const p = person461(q.n), X = X461.ask, t = q.t;
 if (!friend461(p) || s.age < C461.age || !X.text[q.w]) return skip461(q);
 const n = p.gender, adult = s.age >= C461.adult, near = here461(p) && !busy461(p);
 let L = '';
 if (q.L) { const [k, g] = String(q.L).split('|'); L = (X461.lossOf[k] || X461.lossOf.other)[+g || 0]; }
 const o = { N: given461(p), F: word461(p), L, C: p.city18 || '' };
 const opts = [];
 if (near) opts.push({ label: X.here, hint: fill461(X.hereHint, o, n), noTry351: true, fn: wrap461(q, () => {
  help461(p, 'here', t); mem461(p, X461.mem.here, 'here|' + t);
  rec461(fill461(X.rec.here[0], o, n), fill461(X.rec.here[1], o, n));
 }) });
 else if (adult && p.country === s.country) {
  const S = nice461(cost461() * C461.ask.trip), poor = s.cash + 1e-6 < S ? X.poor : '';
  opts.push({ label: fill461(X.trip, { S: money461(S) }), hint: poor || fill461(X.tripHint, o, n), disabled: !!poor, why: poor || undefined, noTry351: true, fn: wrap461(q, () => {
   if (s.cash + 1e-6 < S || (typeof spend231 === 'function' && !spend231(S, 'Поездка к другу'))) return;
   help461(p, 'trip', t); mem461(p, X461.mem.trip, 'trip|' + t);
   rec461(fill461(X.rec.trip[0], o, n), fill461(X.rec.trip[1], o, n));
  }) });
 }
 opts.push({ label: X.call, hint: fill461(X.callHint, o, n), noTry351: true, fn: wrap461(q, () => {
  help461(p, 'call', t); rec461(fill461(X.rec.call[0], o, n), fill461(X.rec.call[1], o, n));
 }) });
 if (adult && ['job', 'ill', 'move', 'breakup'].includes(q.w)) {
  const amt = money461Amt(p), why = moneyWhy461(p, amt);
  if (why != null) opts.push({ label: fill461(X.money, { S: money461(amt) }), hint: why || fill461(X.moneyHint, { M: C461.ask.money.n }), disabled: !!why, why: why || undefined, noTry351: true, fn: wrap461(q, () => {
   if (moneyWhy461(p, amt) || !lend461(p, amt, t)) return;
   help461(p, 'money', t);
  }) });
 }
 opts.push({ label: X.no, hint: fill461(X.noHint, o, n), noTry351: true, fn: wrap461(q, () => {
  help461(p, 'no', t); rec461(fill461(X.rec.no[0], o, n), fill461(X.rec.no[1], o, n));
 }) });
 shown461(q);
 return show461(fill461(X.title, o, n), fill461(pick461(X.text[q.w], q.w + '|' + p.id + '|' + t), o, n), opts);
}

// ---------- 2. Взаимность ----------
function recipMonth461(z, t) {
 const R = C461.recip, H = s.social49?.hosts || {};
 for (const [id, r] of Object.entries(H)) {
  const L = fin461(r?.last, NaN); if (!Number.isFinite(L)) continue;
  if (z.ih[id] != null && L > z.ih[id]) z.inv[id] = [...(z.inv[id] || []), L].filter(x => t - x < R.window).slice(-8);
  z.ih[id] = L;
 }
 if (s.age < C461.age) return;
 for (const p of friends461()) {
  const m = p.fr461 || {}, inv = (z.inv[p.id] || []).filter(x => t - x < R.window);
  if (inv.length < R.inv || within461(m.hurt, t, R.years * 12)) continue;
  const my = z.my[p.id];
  if (my != null ? t - my < R.window : t - z.t0 < R.window) continue;
  const o = { N: given461(p) }, mm = fr461(p);
  mm.hurt = t; mm.cool = t + R.cool;
  rel461(p, { affection: R.fx.aff, strain: R.fx.strain }, 'recip|' + t);
  rec461(fill461(X461.recip.title, o, p.gender), fill461(pick461(X461.recip.text, 'recip|' + p.id + '|' + t), o, p.gender), 'fr461o');
  return;
 }
}

// ---------- 3. Старая компания ----------
function kind461(key) { const m = /^(school|study|work|course):/.exec(String(key)); return m ? m[1] : 'other'; }
function groups461() {
 const G = {};
 for (const p of friends461()) {
  if (!liveF461(p)) continue;
  const keys = new Set([...Object.keys(p.contexts48 || {}), ...(p.circles19 || []).map(x => x?.key)].filter(k => typeof k === 'string' && k && !/^(partner|neighbors):/.test(k)));
  for (const k of keys) (G[k] ??= []).push(p.id);
 }
 for (const k of Object.keys(G)) if (G[k].length < C461.meet.min) delete G[k];
 return G;
}
function present461(ids, t) { return ids.map(person461).filter(p => p && here461(p) && !busy461(p, t)); }
function grpName461(key) { const k = kind461(key); return { G: X461.meet.groups[k], H: X461.meet.groupsN[k] }; }
function meetMonth461(z, t) {
 if (s.age < C461.adult) return false;
 const G = groups461();
 for (const key of Object.keys(G).sort()) {
  const g = z.grp[key] ??= { n: 0, miss: 0, off: false, last: null, place: null };
  if (g.off || within461(g.last, t, 10)) continue;
  if (((t % 12) + 12) % 12 !== Math.floor(h461('meetm|' + key) * 12)) continue;
  if (present461(G[key], t).length < C461.meet.here) continue;
  g.last = t;
  s.pending.push({ type: 'fr461', k: 'meet', g: key, t });
  return true;
 }
 return false;
}
function meetWin461(q) {
 const z = st461(), g = z?.grp?.[q.g], ids = groups461()[q.g];
 if (!g || g.off || !ids || s.age < C461.adult) return skip461(q);
 const P = present461(ids, q.t); if (P.length < C461.meet.here) return skip461(q);
 const M = X461.meet, nm = grpName461(q.g), first = !g.place;
 const place = g.place || pick461(M.places, 'place|' + q.g);
 const S = nice461(cost461() * C461.meet.fee), poor = s.cash + 1e-6 < S ? X461.ask.poor : '';
 const o = { ...nm, P: place, S: money461(S), X: P.map(given461).join(', ') };
 const opts = [
  { label: fill461(M.go, o), hint: poor || M.goHint, disabled: !!poor, why: poor || undefined, noTry351: true, fn: wrap461(q, () => {
   if (s.cash + 1e-6 < S || (typeof spend231 === 'function' && !spend231(S, 'Встреча компании'))) return;
   g.place = place; g.n++; g.miss = 0;
   for (const p of P) { rel461(p, { affection: C461.meet.fx.aff }, 'meet|' + q.t); bond461(p, C461.meet.fx.bond, 'meet|' + q.t); try { if (typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {} }
   rec461(fill461(M.rec.go[0], o), fill461(M.rec.go[1], o));
  }) },
  { label: M.skip, hint: M.skipHint, noTry351: true, fn: wrap461(q, () => {
   g.place = place; g.miss++;
   if (g.miss >= C461.meet.miss) { g.off = true; rec461(fill461(M.rec.off[0], o), fill461(M.rec.off[1], o)); }
   else rec461(fill461(M.rec.skip[0], o), fill461(M.rec.skip[1], o));
  }) }
 ];
 shown461(q);
 const text = fill461(first ? M.first[0] : pick461(M.text, 'mt|' + q.g + '|' + q.t), o);
 return show461(fill461(M.title, o), text, opts);
}

// ---------- 4. Размолвка и конец дружбы ----------
function topic461(p, t) {
 const m = p.fr461 || {};
 if (within461(last461(m.n), t, 24)) return 'help';
 const lent = (s.money344?.lent || []).some(l => l.pid === p.id && (l.st === 'stuck' || fin461(l.late) > 0));
 const owe = (s.debts || []).some(d => d.personId === p.id && fin461(d.missed) > 0);
 if (lent || owe) return 'money';
 try {
  if (typeof heroAxes383 === 'function' && typeof personAxes383 === 'function' && typeof gap383 === 'function' && s.view383?.f != null) {
   if (fin461(gap383(heroAxes383(), personAxes383(p))) >= C461.q.views) return 'views';
  }
 } catch (e) {}
 return null;
}
function quarrelMonth461(z, t) {
 if (t % 3 !== 0) return false;
 for (const p of friends461()) {
  if (!liveF461(p) || within461(p.fr461?.qt, t, C461.q.gap) || p.fr461?.qw) continue;
  const r = topic461(p, t); if (!r) continue;
  if (h461('q|' + p.id + '|' + t) >= C461.q.p * freq461()) continue;
  fr461(p).qt = t;
  s.pending.push({ type: 'fr461', k: 'q', n: p.id, r, t });
  return true;
 }
 return false;
}
function mendOdds461(p) {
 const M = C461.q.mend;
 return Math.round(cl461(M.base + M.trust * (fin461(p.inner?.trust, 50) - 50) + M.bond * (fin461(p.bond) - 50), M.lo, M.hi) * 100) / 100;
}
function end461(p, why, t) {
 const m = fr461(p);
 if (m.end) return false;
 m.end = { t, why }; delete m.qw;
 if (p.role === 'Друг') p.role = 'Знакомый';
 const o = { N: given461(p), C: p.city18 || '' };
 rec461(fill461(X461.end.title, o, p.gender), fill461(X461.end.why[why] || X461.end.why.quarrel, o, p.gender), 'fr461o');
 return true;
}
function qWin461(q) {
 const p = person461(q.n), Q = X461.q;
 if (!friend461(p) || !Q.text[q.r] || s.age < C461.age) return skip461(q);
 const o = { N: given461(p) }, n = p.gender, key = '461|mend|' + p.id + '|' + q.t;
 const mend = ok => {
  if (ok) { rel461(p, { trust: C461.q.fx.ok.tr }, 'mend|' + q.t); try { if (typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {} rec461(fill461(Q.rec.ok[0], o, n), fill461(Q.rec.ok[1], o, n)); }
  else { rel461(p, { strain: C461.q.fx.no.strain }, 'mendno|' + q.t); bond461(p, C461.q.fx.no.bond, 'mendno|' + q.t); rec461(fill461(Q.rec.no[0], o, n), fill461(Q.rec.no[1], o, n)); }
 };
 const opts = [
  typeof chanceOpt436 === 'function'
   ? chanceOpt436(Q.mend, key, mendOdds461(p), wrap461(q, ok => mend(ok)), { word: Q.mendWord })
   : { label: Q.mend, noTry351: true, fn: wrap461(q, () => mend(h461('mend|' + key) < mendOdds461(p))) },
  { label: Q.wait, hint: Q.waitHint, noTry351: true, fn: wrap461(q, () => {
   const W = C461.q.wait; fr461(p).qw = q.t + W[0] + Math.floor(h461('qw|' + p.id + '|' + q.t) * (W[1] - W[0] + 1));
  }) },
  { label: Q.go, hint: Q.goHint, noTry351: true, fn: wrap461(q, () => end461(p, 'quarrel', q.t)) }
 ];
 shown461(q);
 return show461(fill461(Q.title, o, n), fill461(pick461(Q.text[q.r], q.r + '|' + p.id + '|' + q.t), o, n), opts);
}
function waitMonth461(t) {
 for (const p of s.people || []) {
  const m = p?.fr461; if (!m?.qw || t < m.qw) continue;
  delete m.qw;
  if (p.alive === false) continue;
  if (h461('qwr|' + p.id + '|' + t) < .5) { const o = { N: given461(p) }; rec461(fill461(X461.q.rec.calm[0], o, p.gender), fill461(X461.q.rec.calm[1], o, p.gender)); }
  else end461(p, 'quarrel', t);
 }
}
// Не пришли — ещё −1 к близости в квартал при тишине.
function fadeNo461(t) {
 if (t % 3 !== 0) return;
 const F = C461.fade;
 for (const p of friends461()) {
  if (!within461(last461(p.fr461?.n), t, F.no) || quiet461(p, t) < F.quiet || fin461(p.bond) <= F.floor) continue;
  bond461(p, -1, 'fade|' + t);
 }
}
function driftMonth461(z, t) {
 const D = C461.drift;
 if (t % 3 !== 0 || within461(z.dr, t, D.gap)) return;
 for (const p of friends461()) {
  const m = p.fr461; if (!m || m.end) continue;
  if (quiet461(p, t) < D.quiet || fin461(p.bond) >= D.bond) continue;
  let why = null;
  if (within461(m.mv, t, D.keep) && typeof farFromYou27527 === 'function' && farFromYou27527(p)) why = 'move';
  else if (within461(m.wed, t, D.keep)) why = 'marry';
  else if (within461(last461(m.n), t, D.keep)) why = 'help';
  if (!why) continue;
  z.dr = t; end461(p, why, t); return;
 }
}

// ---------- Месяц ----------
function month461() {
 if (!live461()) return;
 const t = t461();
 let z = st461();
 if (!z) { s.fr461 = init461(t); return; }
 if (z.mt === t) return;
 z.mt = t;
 detect461(z, t);
 recipMonth461(z, t);
 if (s.age < C461.age) return;
 waitMonth461(t);
 fadeNo461(t);
 driftMonth461(z, t);
 if ((s.pending || []).length || waits461() || waitsRe461(famRe461) || heroAway461(t)) return;
 const g = C461.gap, gap = g[0] + Math.floor(h461('gap|' + fin461(z.n)) * (g[1] - g[0] + 1));
 if (z.last != null && t - z.last < gap) return;
 askMonth461(z, t) || meetMonth461(z, t) || quarrelMonth461(z, t);
}
if (B461.autonomousMonth) autonomousMonth = function (...a) {
 const out = B461.autonomousMonth.apply(this, a);
 try { month461(); } catch (e) { window.__err461 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B461.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B461.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O) { delete F.fr461; for (const p of F.people || []) if (p && p.fr461) delete p.fr461; } } catch (e) {}
 return out;
};
// Помогли — дружба не тает (347) keep месяцев.
if (B461.fade347) fade347 = function (T, ...a) {
 if (!on461() || !s) return B461.fade347.call(this, T, ...a);
 const back = [];
 for (const p of s.people || []) {
  if (!p?.social17 || !within461(last461(p.fr461?.h), fin461(T), C461.fade.keep)) continue;
  back.push([p, 'inactive' in p.social17, p.social17.inactive]); p.social17.inactive = true;
 }
 try { return B461.fade347.call(this, T, ...a); }
 finally { for (const [p, had, v] of back) { if (had) p.social17.inactive = v; else delete p.social17.inactive; } }
};
// Обиделся — первым не зовёт.
if (B461.socialHosts49) socialHosts49 = function (...a) {
 const out = B461.socialHosts49.apply(this, a);
 if (!on461() || !s || !Array.isArray(out)) return out;
 const t = t461();
 return out.filter(p => !(fin461(p?.fr461?.cool, -1) > t));
};
// Вы позвали сами — счётчик взаимности, обида снимается.
if (B461.planMeeting53) planMeeting53 = function (id, ...a) {
 const out = B461.planMeeting53.call(this, id, ...a);
 try {
  if (out && on461() && st461()) {
   const p = person461(id);
   if (p && p.role === 'Друг') { st461().my[p.id] = t461(); if (p.fr461?.cool) delete p.fr461.cool; }
  }
 } catch (e) { console.error(e); }
 return out;
};
// Арки 334: кому помогали — отвечает охотнее и приходит сам; кому отказали — неохотнее.
if (B461.askOdds334) askOdds334 = function (p, A, ...a) {
 const v = B461.askOdds334.call(this, p, A, ...a);
 if (!on461() || !s || p?.role !== 'Друг' || !p.fr461) return v;
 const t = t461(), R = C461.arc;
 let d = 0;
 if (within461(last461(p.fr461.h), t, R.keep)) d += R.ask;
 if (within461(last461(p.fr461.n), t, R.no)) d -= R.askNo;
 return d ? Math.round(cl461(fin461(v) + d, .05, .95) * 100) / 100 : v;
};
if (B461.came334) came334 = function (A, t, ...a) {
 const out = B461.came334.call(this, A, t, ...a);
 if (!on461() || !s || !A) return out;
 try {
  const got = A.cameBy?.[A.i] || [];
  for (const p of friends461()) {
   if (!within461(last461(p.fr461?.h), t, C461.arc.keep) || p.id === A.who || !here461(p)) continue;
   if (A.came?.[p.id] != null || A.help?.[p.id] || A.no?.[p.id] != null) continue;
   if (typeof aside334 === 'function' && aside334(p, A)) continue;
   if (busy461(p, t)) continue;
   if (h461('came|' + A.n + '|' + A.i + '|' + p.id) >= C461.arc.came) continue;
   A.came[p.id] = t; got.push(p.id);
   const B = typeof C334 !== 'undefined' ? C334.bond?.came : null;
   rel461(p, B || { affection: 3 }, 'came|' + A.n + '|' + A.i);
  }
  if (A.cameBy) A.cameBy[A.i] = got;
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Окна ----------
function shown461(q) { const z = st461(); if (!z || q.shown461 != null) return; q.shown461 = t461(); z.last = t461(); z.n = fin461(z.n) + 1; }
function skip461(q) {
 if (s.pending[0] === q) s.pending.shift();
 save();
 if (s.pending.length) return resolvePending();
 if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
 render();
}
function show461(title, text, opts, area = 'Общение') {
 const vis = opts.filter(o => o && !o.hidden).map(o => String(o.label).replace(/\s+/g, ' ').trim());
 if (typeof nextCard273 !== 'undefined') {
  nextCard273 = { kind: 'fr461', area, build: () => ({ rows: [], need: [], more: [], main: vis.slice(0, 2), foot: vis.slice(2), text: false, sub: text, mainSecondary: true, moreHint: '' }) };
  try { return show(title, '', opts); } finally { nextCard273 = null; }
 }
 return show(title, text, opts);
}
function wrap461(q, fn) { return (...a) => { if (s.pending[0] !== q) return; s.pending.shift(); try { fn(...a); } catch (e) { window.__err461 = String(e && e.stack || e); console.error(e); } }; }
function openWin461(q) {
 if (!on461() || !st461()) return skip461(q);
 if (q.k === 'ask') return askWin461(q);
 if (q.k === 'meet') return meetWin461(q);
 if (q.k === 'q') return qWin461(q);
 return skip461(q);
}
