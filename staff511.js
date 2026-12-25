'use strict';
// 511 «Штатное место творца». Числа и тексты — staff511-data.js.
//   У штатных творческих профессий игры (иллюстратор, дизайнеры, аниматор, музыкант ансамбля, вокалист, звукорежиссёр,
//   автор издательских проектов, журналист, копирайтер, книжный редактор, дизайнеры одежды, интерьера и промышленный)
//   работа идёт сезонами по образцу штатной труппы 328 (актёру театра — его труппа): каждые полгода — проект студии,
//   оркестра, редакции или ателье (название по зерну), ваша роль — «в команде», «ведёте проект» (доля растёт с навыком
//   318, ступенью 275.24 и стажем) или «свой проект» — если руководитель согласился (кнопка «Попросить свой проект»,
//   шанс на кнопке = исход, chanceOpt436). Последний месяц сезона — сдача: строка недели 276 «Сдача проекта «…»».
//   Итог сезона — результаты и отношение руководителя company18, немного репутации 262 по направлению, запись.
//   Конфликт «своё творчество / работа»: если в начале сезона у вас идёт своё (книга 326, песни 509, блог 510, своя
//   работа 47) — руководитель это замечает, и итог сезона хуже, пока вы не договоритесь («Договориться о своём
//   творчестве», шанс = исход; да — на год). Денег сборка не трогает: зарплата прежняя.
//   В декрете, в отпуске 302 и на службе сезон ждёт. Состояние — s.staff511 {v, emp, cur, past, deal, dealT, mt, n}.
// Под navigator.webdriver ход жизни меняется только с window.__staff511On (без флага s побайтово). Отрисовка и окна не
// пишут в s, Math.random игры не тратится (h2752), верхних let/var нет.

const B511 = {};
for (const k of ['autonomousMonth', 'actionCatalog24', 'schedule23', 'week276', 'transformLife274', 'workOverview58'])
 B511[k] = typeof window[k] === 'function' ? window[k] : null;
const C511 = cfg511, X511 = T511;
try { if (typeof src351 !== 'undefined' && Array.isArray(src351)) src351.unshift(['staff511', 'Сезон на работе']); } catch (e) {}
// 511 по проверке: начало рядового сезона «в команде» (не первого у работодателя, без конфликта) — без записи в «Историю»
// (источник staff511q — рутина): итог сезона его и так называет, а четыре записи в год о сезонах вытесняли остальное.
try { if (typeof recordRules277 !== 'undefined' && Array.isArray(recordRules277)) recordRules277.unshift(['routine', { fn: 'staff511q' }]); } catch (e) {}

function on511() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__staff511On; } catch (e) { return true; } }
function live511() { return typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on511(); }
function t511() { return s?.clock?.ticks ?? 0; }
function h511(k) { return typeof h2752 === 'function' ? h2752('511|' + k) : .5; }
function fin511(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl511(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fill511(t, o = {}) {
 const hf = s?.gender === 'f';
 return String(t ?? '').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g, (m, a, b) => hf ? b : a).replace(/\{([A-Za-z]+)\}/g, (m, k) => o[k] ?? '');
}
function st511r() { return s?.staff511 || null; }
function st511() { return s.staff511 ??= { v: 511, emp: null, cur: null, past: [], deal: -1, dealT: -999, mt: -1, n: 0 }; }
function rec511(title, text, src = 'staff511') {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push(src);
 try { log(title, text, X511.tag); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf(src); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function date511(t) { try { return typeof month273 === 'function' && typeof monthOf273 !== 'undefined' ? month273(t, monthOf273) : String(t); } catch (e) { return String(t); } }
function since511(t) { try { return typeof since436 === 'function' ? since436(t) : 'через ' + Math.max(1, t - t511()) + ' мес.'; } catch (e) { return ''; } }

// ---------- Кто ----------
function prof511() { const p = s?.job?.professionId; return p && C511.profs[p] ? p : null; }
function staff511() { return !!prof511() && fin511(s.age) >= C511.age && !s.dead; }
function kind511() { return C511.profs[prof511()]?.[0] || 'studio'; }
function track511() { return C511.profs[prof511()]?.[1] || 'finearts'; }
function emp511() { const j = s.job; return j ? String(j.employer || j.company18?.name || 'место') + '|' + j.professionId : null; }
function co511() { return s.job?.company18 || null; }
function skill511() { try { return typeof profLevel318 === 'function' ? fin511(profLevel318(prof511())) : fin511(s.skill, 30); } catch (e) { return 30; } }
function standing511() {
 const j = s.job || {}, rank = fin511(j.rank27524, 1), ten = fin511(j.tenure);
 return cl511(skill511() / 100 * .55 + (rank - 1) / 3 * .3 + Math.min(1, ten / 60) * .15, 0, 1);
}
function paused511(T) {
 try { if (typeof leaveNow302 === 'function' && leaveNow302(T)) return true; } catch (e) {}
 try { if (typeof parentalLeave54 === 'function' && parentalLeave54('player')) return true; } catch (e) {}
 try { const a = typeof heroAway416 === 'function' ? heroAway416(T) : null; if (a && (a.why === 'service' || a.why === 'jail' || a.why === 'hospital')) return true; } catch (e) {}
 // 511 по проверке: больничный 284 на большую часть месяца — тоже пауза сезона (только чтение sickMonth284).
 try { if (typeof sickMonth284 === 'function' && fin511(sickMonth284(T)?.days) >= 20) return true; } catch (e) {}
 return false;
}
// Своё творчество, которое сейчас идёт (только чтение).
function ownBusy511() {
 if (s.creative27?.projects?.some(p => p.status === 'active')) return true;
 if (s.album509?.cur && s.album509.cur.st === 'work') return true;
 const m = s.media510?.cur; if (m && m.st === 'on') return true;
 return !!s.clock?.tasks?.some(t => t.kind === 'creativeWork47'); /* 511 по проверке: дело творческой работы 47 — creativeWork47 (прежде искали несуществующий вид creative47) */
}

// ---------- Сезон ----------
function title511(kind, n) {
 const L = X511.projects[kind] || X511.projects.studio, used = new Set((st511r()?.past || []).slice(-6).map(p => p.title));
 const i0 = Math.floor(h511('t|' + emp511() + '|' + n) * L.length) % L.length;
 for (let k = 0; k < L.length; k++) { const t = L[(i0 + k) % L.length]; if (!used.has(t)) return t; }
 return L[i0];
}
function newSeason511(z, T) {
 z.n = fin511(z.n) + 1;
 const kind = kind511(), own = z.want === 'own';
 const lead = C511.lead.base + standing511() * C511.lead.k;
 const role = own ? 'own' : h511('role|' + z.emp + '|' + z.n) < lead ? 'lead' : 'part';
 const conf = ownBusy511() && !(fin511(z.deal, -1) > T);
 z.want = null;
 z.cur = { t0: T, end: T + C511.season, title: title511(kind, z.n), kind, role, conf, ask: false };
 const o = { T: z.cur.title, P: X511.placeP[kind], R: X511.roleRec[role] || X511.role[role] };
 // 511 по проверке: записью — первый сезон у работодателя, ведущая роль, свой проект и новый конфликт со своим
 // творчеством; рядовой сезон «в команде» и конфликт, который тянется с прошлого сезона, — рутина (staff511q): итог
 // сезона и так скажет «сказалось и то, что силы уходили на своё».
 const prev = (z.past || []).length ? z.past[z.past.length - 1] : null, newConf = conf && !(prev && prev.conf && prev.emp === z.emp);
 rec511(fill511(X511.startRec[0], o), fill511(X511.startRec[1], o), role === 'part' && z.n - fin511(z.e0) > 1 && !newConf ? 'staff511q' : 'staff511');
 if (conf) rec511(X511.confRec[0], X511.confRec[1], newConf ? 'staff511' : 'staff511q');
}
function endSeason511(z, T) {
 const c = z.cur, R = C511.res, co = co511();
 let v = R.base + skill511() * R.skill + (c.role === 'lead' ? R.lead : c.role === 'own' ? R.own : 0) + (h511('res|' + z.emp + '|' + c.t0) - .5) * R.noise;
 const tired = fin511(s.clock?.fatigue) >= R.tired;
 if (tired) v -= R.tiredCut;
 if (c.conf) v -= R.conflict;
 v = Math.round(cl511(v, 0, 100));
 const good = v >= R.good, bad = v < R.bad;
 if (co) {
  co.performance = cl511(fin511(co.performance, 50) + (good ? R.perfUp : bad ? R.perfDown : 0), 0, 100);
  co.manager = cl511(fin511(co.manager, 50) + (good ? R.mgrUp : bad ? R.mgrDown : 0) + (c.conf ? R.mgrConf : 0), 0, 100);
 }
 try {
  if (good && typeof reputation262 === 'function') {
   const P = reputation262(track511()), k = c.role === 'own' ? R.ownRep : R.rep;
   P.value = Math.min(3, P.value + k * (3 - P.value) / 2); P.last = T;
  }
 } catch (e) {}
 const L = good ? X511.goodRec : bad ? X511.badRec : X511.midRec, o = { T: c.title, V: X511.verb[c.kind] || X511.verb.studio };
 rec511(fill511(L[0], o), fill511(L[1], o) + (good && c.role === 'own' ? X511.ownTail : '') + (tired && !good ? X511.tiredTail : '') + (c.conf && !good ? X511.confTail : ''));
 (z.past ??= []).push({ title: c.title, t0: c.t0, end: T, role: c.role, v, conf: !!c.conf, emp: z.emp });
 if (z.past.length > 12) z.past.shift();
 z.cur = null;
}
function month511() {
 if (!live511()) return;
 const T = t511();
 if (!staff511()) { const z = st511r(); if (z?.cur) z.cur = null; return; }
 const z = st511(); if (z.mt === T) return; z.mt = T;
 const emp = emp511();
 if (z.emp !== emp) { z.emp = emp; z.e0 = fin511(z.n); z.cur = null; z.want = null; z.next = T + 1; return; } /* e0 — сколько сезонов было до этого работодателя */
 if (paused511(T)) { if (z.cur) z.cur.end = fin511(z.cur.end) + 1; return; }
 if (z.cur && T >= z.cur.end) endSeason511(z, T);
 else if (!z.cur && T >= fin511(z.next, T)) newSeason511(z, T);
}
if (B511.autonomousMonth) autonomousMonth = function (...a) {
 const out = B511.autonomousMonth.apply(this, a);
 try { month511(); } catch (e) { console.error(e); }
 return out;
};

// ---------- Кнопки ----------
function ownP511() { const O = C511.own, co = co511(); return cl511(O.base + standing511() * O.k + (fin511(co?.manager, 50) - 50) * O.mgr, O.min, O.max); }
function dealP511() { const D = C511.deal, co = co511(); return cl511(D.base + (fin511(co?.manager, 50) - 50) * D.mgr, D.min, D.max); }
function askWhy511() {
 const c = st511r()?.cur; if (!c) return '-';
 if (c.ask) return X511.askDone;
 if (t511() >= fin511(c.end) - 1) return X511.askLate;
 return '';
}
function askOwn511(ok) {
 const z = st511r(), c = z?.cur; if (!live511() || !c || askWhy511()) return;
 c.ask = true;
 const E = String(s.job?.employer || X511.place[kind511()] || '');
 if (ok) { z.want = 'own'; rec511(fill511(X511.askYes[0], { E }), X511.askYes[1]); }
 else rec511(X511.askNo[0], X511.askNo[1]);
 save(); staffMenu511();
}
function dealWhy511() {
 const z = st511r(), T = t511();
 if (!z) return '-';
 if (fin511(z.deal, -1) > T) return '-';
 if (T - fin511(z.dealT, -999) < C511.season) return fill511(X511.dealWait, { D: since511(fin511(z.dealT) + C511.season) });
 return '';
}
function deal511(ok) {
 const z = st511r(); if (!live511() || !z || dealWhy511()) return;
 const T = t511(); z.dealT = T;
 if (ok) { z.deal = T + C511.deal.years; if (z.cur) z.cur.conf = false; rec511(X511.dealYes[0], X511.dealYes[1]); }
 else { const co = co511(); if (co) co.manager = cl511(fin511(co.manager, 50) + C511.deal.fail, 0, 100); rec511(X511.dealNoRec[0], X511.dealNoRec[1]); }
 save(); staffMenu511();
}

// ---------- Неделя: сдача ----------
function tick511() { try { return typeof shownTick284 === 'function' ? shownTick284() : t511() + 1; } catch (e) { return t511() + 1; } }
function hours511(t) {
 const c = st511r()?.cur;
 if (!c || !on511() || !staff511() || s.dead) return 0;
 if (paused511(t)) return 0; /* 511 по проверке: в отпуске, декрете, на службе и на больничном сдачи нет — сезон ждёт */
 return t === fin511(c.end) - 1 ? C511.crunch : 0;
}
window.hours511 = hours511;
if (B511.schedule23) schedule23 = function (...a) {
 const q = B511.schedule23.apply(this, a);
 try { const h = q && s ? hours511(tick511()) : 0; if (h > 0) { q.staff511 = h; if (Number.isFinite(q.total)) q.total += h; } } catch (e) { console.error(e); }
 return q;
};
if (B511.week276) week276 = function (...a) {
 const w = B511.week276.apply(this, a);
 try {
  const h = s ? hours511(tick511()) : 0, c = st511r()?.cur;
  if (w && Array.isArray(w.lines) && h > 0 && c) {
   const i = w.lines.findIndex(l => l.key === 'other');
   if (i >= 0) { const rest = fin511(w.lines[i].hours) - h; if (Math.abs(rest) < .05) w.lines.splice(i, 1); else w.lines[i].hours = rest; }
   const j = w.lines.findIndex(l => l.key === 'work');
   w.lines.splice(j < 0 ? w.lines.length : j + 1, 0, { key: 'staff511', label: fill511(X511.week, { T: c.title }), hours: h, kind: 'commitment', lighten: '', area: 'work' });
  }
 } catch (e) { console.error(e); }
 return w;
};

// ---------- Окно ----------
function staffMenu511() {
 if (!s || s.dead) return;
 const z = st511r(), c = z?.cur, R = X511.rows, rows = [], opts = [], T = t511();
 const E = String(s.job?.employer || X511.place[kind511()]);
 if (!staff511()) { show(X511.action, X511.actionNone, [{ label: 'Закрыть', fn: () => closeModal() }]); return; }
 if (c) {
  rows.push({ label: R.now, value: '«' + c.title + '»' });
  rows.push({ label: R.role, value: X511.role[c.role] });
  rows.push({ label: R.until, value: fill511(X511.until, { D: date511(fin511(c.end) - 1) }) });
 }
 if (z?.want === 'own') rows.push({ label: R.next, value: X511.nextOwn });
 rows.push({ label: R.deal, value: fin511(z?.deal, -1) > T ? fill511(X511.dealOn, { D: date511(z.deal) }) : ownBusy511() ? X511.dealNo : X511.dealNone });
 const last = z?.past?.[z.past.length - 1];
 if (last) rows.push({ label: R.last, value: '«' + last.title + '»' });
 const aw = askWhy511();
 if (aw !== '-' && typeof chanceOpt436 === 'function') opts.push(chanceOpt436(X511.askOwn, '511|own|' + (z?.emp || '') + '|' + c.t0, ownP511(), askOwn511, { word: X511.askWord, why: aw }));
 const dw = dealWhy511();
 if (dw !== '-' && ownBusy511() && typeof chanceOpt436 === 'function') opts.push(chanceOpt436(X511.deal, '511|deal|' + (z?.emp || '') + '|' + T, dealP511(), deal511, { word: X511.dealWord, why: dw }));
 opts.push({ label: 'Закрыть', fn: () => { if (typeof closeModal === 'function') closeModal(); } });
 if (typeof nextCard273 !== 'undefined') {
  const live = opts.filter(o => !o.disabled && o.label !== 'Закрыть');
  nextCard273 = { kind: 'staff511', area: X511.tag, build: () => ({ rows, need: [], more: [], main: live.slice(0, 2).map(o => o.label), foot: ['Закрыть'], text: false, sub: '', moreHint: '' }) };
  try { return show(fill511(X511.menu, { E }), '', opts); } finally { nextCard273 = null; }
 }
 return show(fill511(X511.menu, { E }), '', opts);
}
window.staffMenu511 = staffMenu511;
if (B511.actionCatalog24) actionCatalog24 = function (...a) {
 const list = B511.actionCatalog24.apply(this, a);
 try { if (on511() && s && !s.dead && Array.isArray(list) && prof511()) list.push({ id: 'staff511', group: 'Работа', label: X511.action, keywords: X511.actionKw, reason: staff511() ? '' : X511.actionNone, fn: () => staffMenu511() }); } catch (e) { console.error(e); }
 return list;
};
if (B511.workOverview58) workOverview58 = function (...a) {
 const h = B511.workOverview58.apply(this, a);
 try {
  const c = st511r()?.cur;
  if (typeof h !== 'string' || !s || s.dead || !on511() || !staff511() || !c) return h;
  return h + '<section class="card staff511" data-card273><h3>' + X511.cardBtn + '</h3><p>' + fill511(X511.card, { T: c.title }) + '</p>' +
   (typeof button16 === 'function' ? button16(X511.cardBtn, 'staffMenu511()') : '') + '</section>';
 } catch (e) { console.error(e); return h; }
};
if (B511.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B511.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.staff511) delete F.staff511; } catch (e) {}
 return out;
};
