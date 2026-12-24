'use strict';
// 444 «Слава II» (BACKLOG 7.3, 7.5) — поверх меры 443:
//   1. Цена для близких: причина напряжения партнёра 275.47 'fame' («известность»: order27547, реплики partnerWhy27547,
//      вес 275.84; ссоры 275.86 у неё нет — темы такой нет); раз в квартал с уровня «страна» партнёру, с которым живёте,
//      +напряжение с этой причиной (не больше cap за год; уже натянуто — не добивает); напряжение из сцен 443 — тоже с ней.
//      Сцены «Семья в кадре» (партнёр и дети в журнале) и «В школе знают» (ваш ребёнок 7–17 дома под вниманием).
//   2. «Уйти в тень» — решение в окне «Известность» (и мыслью 277.1): узнают и зовут реже (внимание на ступень ниже),
//      мера растёт медленнее, сцены реже; цена — репутация 262 каждый месяц сходит к 1 (гонорары ниже прежней формулой).
//      Вернуться — не раньше чем через min месяцев.
//   3. Нагрузка: «Гастроли и съёмки» — строка недели 276 (гастроли у музыки, съёмки и пресса — с уровня «страна»),
//      без двойного счёта: нет строки у айдола 354/367, нет гастролей при идущем музыкальном заказе 47, нет съёмок при
//      идущем заказе кино или театра (их часы уже в неделе), нет в тени и когда героя нет дома. Выгорание 281.1 —
//      условие перегрузки в overNow2811: известность уровня «мир» при усталости или шум 443.
// Денег напрямую нет. Под navigator.webdriver ход жизни меняется только с window.__fame444On (и 443 — с __fame443On).
// Отрисовка и окна не пишут в s (кроме ответа кнопкой); случайные числа игры не тратятся; верхних let/var нет.

const B444 = {};
for (const k of ['sceneOk443', 'apply443', 'sceneVars443', 'attLv443', 'fame443', 'sceneP443', 'partnerHit443', 'famMenu443', 'famRows443',
 'autonomousMonth', 'schedule23', 'week276', 'overNow2811', 'candidateList2771', 'still2771', 'acts2771', 'transformLife274'])
 B444[k] = typeof window[k] === 'function' ? window[k] : null;
const C444 = cfg444, X444 = T444;

function on444() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fame444On; } catch (e) { return true; } }
function live444() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on444() && typeof on443 === 'function' && on443(); }
function t444() { return s?.clock?.ticks ?? 0; }
function h444(k) { return typeof h2752 === 'function' ? h2752('444|' + k) : .5; }
function fin444(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function z444() { return s?.fame444?.v === 444 ? s.fame444 : null; }
function shade444(t) { const z = z444(), S = z?.shade; t = Number.isFinite(t) ? t : t444(); return !!(S && S.on && t >= fin444(S.t0)) ? S : null; }
window.shade444 = shade444;
function calm444(fn) { try { return typeof calm282 === 'function' ? calm282(fn) : fn(); } catch (e) { console.error(e); } }
function when444(t) { try { return typeof sinceMonth273 === 'function' ? sinceMonth273(t).replace(/^с\s+/, '') : ''; } catch (e) { return ''; } }
function kids444() {
 try {
  const A = C444.scene.school.age;
  return (typeof kidsHome298 === 'function' ? kidsHome298() : []).filter(p => p && p.alive !== false && fin444(p.age) >= A[0] && fin444(p.age) <= A[1]).sort((a, b) => fin444(b.age) - fin444(a.age));
 } catch (e) { return []; }
}
function livesWithP444(P) { try { return !!P && (typeof livesWith75 === 'function' ? livesWith75(P) : !!P.cohabit); } catch (e) { return false; } }

// ---------- 1. Причина «известность» 275.47 ----------
try {
 if (typeof order27547 !== 'undefined' && Array.isArray(order27547) && !order27547.includes('fame')) {
  const i = order27547.indexOf('views') >= 0 ? order27547.indexOf('views') : order27547.indexOf('traits');
  order27547.splice(i >= 0 ? i + 1 : order27547.length, 0, 'fame');
 }
 if (typeof partnerWhy27547 === 'object' && partnerWhy27547) partnerWhy27547.fame ??= X444.why;
 if (typeof cfg27584 === 'object' && cfg27584?.back?.cause) cfg27584.back.cause.fame ??= C444.back;
} catch (e) { console.error(e); }
if (B444.partnerHit443) partnerHit443 = function (P, n, ...a) {
 if (!live444() || typeof withCause27547 !== 'function') return B444.partnerHit443.call(this, P, n, ...a);
 return withCause27547('fame', B444.partnerHit443, this, [P, n, ...a]);
};
function fameYear444(P, t) { let n = 0; for (const r of Array.isArray(P?.why27547) ? P.why27547 : []) if (r && r[1] === 'fame' && t - r[0] < 12 && t - r[0] >= 0) n += fin444(r[2]); return n; }
function press444(t) {
 if (t % 3 !== 0 || shade444(t) || idol444() || away444(t)) return;
 const C = C444.press, L = fame443(t).lv;
 if (L < C.lv) return;
 let P = null; try { P = typeof currentPartner === 'function' ? currentPartner() : null; } catch (e) { P = null; }
 if (!P || P.alive === false || !livesWithP444(P) || fin444(P.inner?.strain) >= C.stop) return;
 try { if (typeof jailed303 === 'function' && jailed303(P)) return; } catch (e) {}
 let n = Math.min(fin444(C.step[L]), C.cap - fameYear444(P, t));
 if (n <= 0) return;
 const go = () => rel(P, { strain: n });
 calm444(() => typeof withCause27547 === 'function' ? withCause27547('fame', go, null, []) : go());
 const z = z444(); if (z) z.press = t;
}

// ---------- Сцены цены для близких (в таблице 443) ----------
Object.assign(T443.sc, X444.sc);
for (const k of ['family', 'school']) { if (!cfg443.scene.order.includes(k)) cfg443.scene.order.push(k); cfg443.scene.again[k] = C444.scene[k].again; }
if (B444.sceneOk443) sceneOk443 = function (k, z, t, F, ...a) {
 const S = T443.sc[k];
 if (S && (S.need === 'family' || S.need === 'kid')) {
  if (!live444()) return false;
  if (S.need === 'kid' && !kids444().length) return false;
  if (S.need === 'family' && !kids444().length && !(typeof partner443 === 'function' && partner443())) return false;
 }
 return B444.sceneOk443.call(this, k, z, t, F, ...a);
};
if (B444.sceneVars443) sceneVars443 = function (q, ...a) {
 const V = B444.sceneVars443.call(this, q, ...a);
 try {
  if (q?.k === 'school' || q?.k === 'family') {
   const K = kids444()[0], P = typeof partner443 === 'function' ? partner443() : null;
   if (K) V.o.C = typeof given443 === 'function' ? given443(K) : K.name;
   if (q.k === 'school') V.p = K || null;
   else { const W = X444.who; V.o.W = (P && K ? W.both : P ? W.partner : W.kids).replace('{N}', P ? (typeof given443 === 'function' ? given443(P) : P.name) : ''); }
   V.kid = K || null;
  }
 } catch (e) { console.error(e); }
 return V;
};
if (B444.apply443) apply443 = function (z, q, fx, t, ...a) {
 const out = B444.apply443.call(this, z, q, fx, t, ...a);
 try {
  if (!fx || !live444()) return out;
  if (fx.kid) { const K = kids444()[0]; if (K) calm444(() => rel(K, { affection: fx.kid })); }
  if (fx.strain < 0) { const P = typeof partner443 === 'function' ? partner443() : null; if (P) calm444(() => rel(P, { strain: fx.strain })); }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- 2. «Уйти в тень» ----------
function shadeK444(t) {
 const S = shade444(t); if (!S) return 1;
 return 1 - C444.shade.cut * Math.min(1, Math.max(0, t - fin444(S.t0)) / C444.shade.ramp);
}
if (B444.fame443) fame443 = function (t, ...a) {
 const F = B444.fame443.call(this, t, ...a);
 try {
  if (!on444() || !s) return F;
  t = Number.isFinite(t) ? t : t444();
  const k = shadeK444(t);
  if (k >= 1) return F;
  F.score = Math.round(F.score * k * 10) / 10;
  let lv = 0; for (let i = 0; i < cfg443.lv.length; i++) if (F.score >= cfg443.lv[i]) lv = i + 1;
  if (lv === 3 && !F.world) lv = 2;
  F.lv = lv; F.shade = true;
 } catch (e) { console.error(e); }
 return F;
};
window.fame443 = fame443;
if (B444.attLv443) attLv443 = function (F, ...a) {
 const L = B444.attLv443.call(this, F, ...a);
 return on444() && shade444() ? Math.max(0, L - 1) : L;
};
window.attLv443 = attLv443;
if (B444.sceneP443) sceneP443 = function (F, ...a) {
 const p = B444.sceneP443.call(this, F, ...a);
 return on444() && shade444() ? p * C444.shade.scene : p;
};
function rec444(title, text) { try { return typeof rec443 === 'function' ? rec443(title, text) : log(title, text, 'Творчество', false); } catch (e) { console.error(e); } }
function shadeWhy444() {
 const S = shade444(); if (!S) return '';
 const until = fin444(S.t0) + C444.shade.min;
 return t444() < until ? X444.shade.minWhy.replace('{D}', when444(until)) : '';
}
function shadeSet444(on) {
 if (!live444()) return false;
 const t = t444();
 let z = z444(); if (!z) z = s.fame444 = { v: 444, t0: t, mt: -1 };
 if (on) { if (shade444()) return false; z.shade = { on: 1, t0: t }; z.n = fin444(z.n) + 1; rec444(X444.shade.headOn, X444.shade.recOn); }
 else { if (!shade444() || shadeWhy444()) return false; z.shade = { on: 0, t0: z.shade.t0, end: t }; rec444(X444.shade.headOff, X444.shade.recOff); }
 try { save(); render(); } catch (e) {}
 return true;
}
window.shadeSet444 = shadeSet444;
function shadeOpt444() {
 if (!live444()) return null;
 if (shade444()) { const why = shadeWhy444(); return { label: X444.shade.off, hint: why || X444.shade.offHint, disabled: !!why, why: why || undefined, noTry351: true, fn: () => shadeSet444(false) }; }
 if (fame443().lv < 1 && !(s.fame443?.sc && s.fame443.sc.st !== 'done')) return null;
 return { label: X444.shade.on, hint: X444.shade.onHint, noTry351: true, fn: () => shadeSet444(true) };
}
if (B444.famMenu443) famMenu443 = function (extra, ...a) {
 const o = shadeOpt444();
 return B444.famMenu443.call(this, o ? [o, ...(Array.isArray(extra) ? extra : [])] : extra, ...a);
};
window.famMenu443 = famMenu443;
if (B444.famRows443) famRows443 = function (...a) {
 const rows = B444.famRows443.apply(this, a);
 try {
  if (!live444()) return rows;
  const S = shade444(), K = X444.shade;
  if (S) rows.push([K.row, K.rowOn.replace('{D}', when444(S.t0))]);
  const z = z444(); if (z?.press != null && t444() - z.press < 12) rows.push([K.press, K.pressOn]);
  const H = hours444(t444()); if (H.total > 0) rows.push([K.week, K.weekV.replace('{H}', H.total)]);
 } catch (e) { console.error(e); }
 return rows;
};
window.famRows443 = famRows443;

// ---------- 3. Нагрузка недели и выгорание ----------
function idol444() { const z = s?.idol; return !!z && ['trainee', 'debut', 'artist', 'show'].includes(z.stage); } /* 448: show */
// Идущий заказ — не на паузе, не закончен и не отменён.
function tasks444(tracks) { try { return (s.clock.tasks || []).some(x => x && x.kind === 'creativeWork47' && !['completed', 'cancelled', 'paused'].includes(x.state) && tracks.includes(x.track)); } catch (e) { return false; } }
function away444(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}
// Декрет, больничный 284, отпуск за свой счёт 302 — ни гастролей, ни съёмок (и без s.job: заказы 47 тоже стоят).
function off444(t) {
 try { if (typeof parentalLeave54 === 'function' && parentalLeave54('player')) return true; } catch (e) {}
 try { if (typeof sickMonth284 === 'function' && fin444(sickMonth284(t)?.days) > 0) return true; } catch (e) {}
 try { if (typeof leaveNow302 === 'function' && leaveNow302(t)) return true; } catch (e) {}
 return false;
}
function music444(t) {
 if (fin444(s.reputation262?.music?.value, 1) >= C444.week.tourRep) return true;
 return (s.creative47?.works || []).some(w => w && w.track === 'music' && w.kind === 'paid' && t - fin444(w.tick, -999) <= 12);
}
function hours444(t) {
 const out = { tour: 0, press: 0, total: 0 };
 if (!live444() || shade444(t) || idol444() || fin444(s.age) < 16 || away444(t) || off444(t)) return out;
 const L = fame443(t).lv; if (L < 2) return out;
 const W = C444.week;
 if (music444(t) && !tasks444(['music'])) out.tour = W.tour[L];
 if (!tasks444(['cinema', 'theatre'])) out.press = W.press[L];
 out.total = out.tour + out.press;
 return out;
}
window.hours444 = hours444;
function tick444() { try { return typeof shownTick284 === 'function' ? shownTick284() : t444() + 1; } catch (e) { return t444() + 1; } }
if (B444.schedule23) schedule23 = function (...a) {
 const q = B444.schedule23.apply(this, a);
 try { const h = q && s ? hours444(tick444()).total : 0; if (h > 0) { q.fame444 = h; if (Number.isFinite(q.total)) q.total += h; } } catch (e) { console.error(e); }
 return q;
};
if (B444.week276) week276 = function (...a) {
 const w = B444.week276.apply(this, a);
 try {
  const H = s ? hours444(tick444()) : { total: 0 };
  if (w && Array.isArray(w.lines) && H.total > 0) {
   const i = w.lines.findIndex(l => l.key === 'other');
   if (i >= 0) { const rest = fin444(w.lines[i].hours) - H.total; if (Math.abs(rest) < .05) w.lines.splice(i, 1); else w.lines[i].hours = rest; }
   const j = w.lines.findIndex(l => l.kind === 'commitment' && l.key !== 'work' && l.key !== 'study');
   w.lines.splice(j < 0 ? w.lines.length : j, 0, { key: 'fame444', label: H.tour > 0 ? X444.week : X444.weekPress, hours: H.total, kind: 'commitment', lighten: '', area: 'work' });
  }
 } catch (e) { console.error(e); }
 return w;
};
function burnFame444() {
 if (!live444() || shade444()) return false;
 try { if (typeof working2811 === 'function' && !working2811()) return false; } catch (e) { return false; }
 const t = t444(), H = hours444(t); if (H.total <= 0) return false;
 const sc = s.fame443?.sc;
 if (sc && sc.st === 'open') return true;
 return fame443(t).lv >= C444.burn.lv && fin444(s.clock?.fatigue) >= C444.burn.fatigue;
}
if (B444.overNow2811) overNow2811 = function (...a) {
 if (B444.overNow2811.apply(this, a)) return true;
 try { return burnFame444(); } catch (e) { return false; }
};

// ---------- Месяц ----------
function month444() {
 if (!live444()) return;
 const t = t444();
 let z = z444();
 if (!z) { s.fame444 = { v: 444, t0: t, mt: t }; return; }
 if (z.mt === t) return;
 z.mt = t;
 // В тени: репутация 262 сходит к 1.
 if (shade444(t)) for (const r of Object.values(s.reputation262 || {})) if (r && fin444(r.value, 1) > 1) r.value = Math.round((1 + (fin444(r.value, 1) - 1) * (1 - C444.shade.rep)) * 1000) / 1000;
 press444(t);
}
if (B444.autonomousMonth) autonomousMonth = function (...a) {
 const out = B444.autonomousMonth.apply(this, a);
 try { month444(); } catch (e) { window.__err444 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B444.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B444.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.fame444) delete F.fame444; } catch (e) {}
 return out;
};

// ---------- Мысль 277.1: «уйти в тень?» ----------
function thinkCands444() {
 const out = [];
 if (!live444() || shade444() || fin444(s.age) < 18) return out;
 const t = t444(), z = z444(), F = fame443(t);
 if (F.lv < C444.think.lv) return out;
 const sc = s.fame443?.sc, hot = (sc && sc.st !== 'done') || (z?.press != null && t - z.press < 6) || hours444(t).total >= 6;
 if (!hot) return out;
 const L = X444.think.text, key = 'fame444:' + Math.floor(t / C444.think.gap);
 out.push({ src: 'fame444', key, w: .5, make: () => ({ sub: 'shade', text: L[Math.floor(h444('th|' + t) * L.length) % L.length] }) });
 return out;
}
if (B444.candidateList2771) candidateList2771 = function (...a) {
 const out = B444.candidateList2771.apply(this, a);
 try { if (Array.isArray(out)) out.push(...thinkCands444()); } catch (e) { console.error(e); }
 return out;
};
if (B444.still2771) still2771 = function (cur, ...a) {
 if (cur?.src !== 'fame444') return B444.still2771.call(this, cur, ...a);
 try { return live444() && !shade444(); } catch (e) { return false; }
};
if (B444.acts2771) acts2771 = function (cur, ...a) {
 if (cur?.src !== 'fame444') return B444.acts2771.call(this, cur, ...a);
 return [{ label: X444.think.btn, fn: () => { if (typeof famMenu443 === 'function') famMenu443(); } }];
};
