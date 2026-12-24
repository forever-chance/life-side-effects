'use strict';
// 480 «Одно событие — одна запись» (CHANGES-480.txt). Данные — quiet480-data.js. Только записи «Истории»: деньги,
// отношения и часы не меняются (кроме двух прямо заказанных правок темпа — паузы писем 386 и темпа каталога 245).
//  1. «Вы решили сами» тише: решения 382 о встречах, приглашениях, праздниках, мелочах (cfg480.quiet, tag «Жизнь») и
//     письма 386 — без своей записи (режиссёр считает её как прежде, из «Истории» она убирается — hide480); письмо 386 —
//     зарисовкой не чаще раза в год,
//     с 6–8 текстами; пауза между письмами — 6–9 мес. (было 3). След — строка «Сами вы в этом году: …» в «Итогах
//     прожитого года» (yearSummary277 — только чтение s.char382.h и s.auto386.hist).
//  2. Каталог 245 при решающем герое: решение с часами своей записи не пишет — к итогу события (catalogResolve245)
//     дописывается «решили сами» (selfNote408); после события, которое решил герой, следующее — не раньше 4–7 мес.
//  3. «Запись события уже есть — дописать» (merge480 в обёртке log): свадьба друга — итог приглашения occasion54 и
//     запись marrySoc270 в тот же месяц одной записью; «Новоселье · Имя» после «Помощь с переездом» того же человека —
//     дописка к ней. 352 считает дописанное доставленным (обёртка write352).
// Под navigator.webdriver всё — только с window.__quiet480On (без флага s побайтово как без файлов).
// Отрисовка не пишет в s, Math.random не тратится (h2752), верхних let/var нет.

const C480 = cfg480;
const Z480 = { q: false, z: null, merged: false, contact: null };
function on480() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__quiet480On; } catch (e) { return true; } }
function t480() { return s?.clock?.ticks ?? 0; }
function h480(k) { try { return typeof h2752 === 'function' ? h2752('480|' + k) : .5; } catch (e) { return .5; } }
function st480() { const z = s.quiet480 ??= { v: 480, cq: {}, cp: null, ct: null, ci: null }; z.cq ??= {}; return z; }
function fill480(t, P) {
 const f = s?.gender === 'f', pf = P?.gender === 'f';
 return String(t ?? '').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g, (m, a, b) => f ? b : a)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g, (m, a, b) => pf ? b : a).replace(/\{N\}/g, P?.name || '');
}
function span480(g, k) { return g[0] + Math.floor(h480(k) * (g[1] - g[0] + 1)) % (g[1] - g[0] + 1); }
// Тихое ли решение 382: вид без своей записи или «нет» у питомца.
function quietK480(K, grp) {
 const k = K?.key;
 return !!k && (C480.quiet.includes(k) || C480.yesOnly.includes(k) && grp !== 'yes');
}
function inCtx480(x) { return typeof ctx277 !== 'undefined' && Array.isArray(ctx277) && ctx277.includes(x); }
// Записи режиссёр считает как прежде (годовой предел, «раз в полгода», зарисовки): запись, которую решено не показывать
// или дописать к прежней, проходит режиссёра обычным путём и сразу после этого убирается из s.log — у остальных
// записей и у систем, которые смотрят на лимиты режиссёра, всё как без 480 (меняется только «История»).
function hide480(e, tail, len0) {
 if (s.log[0] !== e) return false;
 s.log.shift();
 if (tail && len0 >= 500 && s.log.length < 500 && s.log[s.log.length - 1] !== tail) s.log.push(tail);
 try { if (typeof suppressed277 === 'number') suppressed277++; } catch (x) {}
 return true;
}

// ---------- 3. «Дописать к уже есть» ----------
function person480(name) { try { return (s.people || []).find(p => p && p.alive !== false && p.name === name) || null; } catch (e) { return null; } }
function stampable480(e) {
 const t = String(e?.title || '');
 return C480.merge.wed.re.test(t) || t === C480.merge.move.to;
}
function merge480(title, text) {
 title = String(title ?? ''); text = String(text ?? '');
 const T = t480(), L = (s.log || []).slice(1, 61);
 const W = C480.merge.wed;
 if (W.re.test(title)) {
  const e = L.find(x => x && x.title === title && Number.isFinite(x.t480) && T - x.t480 <= W.win && !(x.m480 || []).includes('wed'));
  if (!e) return false;
  const a = String(e.text || ''), mA = /поженились/.test(a), mB = /поженились/.test(text);
  if (mA === mB) return false;
  const marry = mA ? a : text;
  e.text = marry.replace(T480.wedDrop, '') + ' ' + T480.wedWent;
  (e.m480 ??= []).push('wed');
  return true;
 }
 const M = C480.merge.move, m = M.re.exec(title);
 if (m) {
  const name = m[1];
  const e = L.find(x => x && x.title === M.to && String(x.text || '').startsWith(name + ':') && Number.isFinite(x.t480) && T - x.t480 <= M.win && !(x.m480 || []).includes('move'));
  if (!e) return false;
  const add = /^Провели время вместе\.?$/.test(text.trim()) ? fill480(T480.moveParty, person480(name) || { name }) : text;
  e.text = String(e.text || '').replace(/\s+$/, '') + ' ' + add;
  (e.m480 ??= []).push('move');
  return true;
 }
 return false;
}

// ---------- 1. Письма 386 ----------
// Письмо — зарисовкой с новым текстом (мимо лимитов режиссёра: запись «Вы решили сами» их уже прошла), если прошлой
// не было sketch мес.; иначе без записи.
function letter480(b, self) {
 const c = Z480.contact, z = st480(), T = t480();
 if (!(z.ct == null || T - z.ct >= C480.contact.sketch)) return;
 const P = person480(c.name) || { name: c.name, gender: null };
 const L = T480.contact;
 let i = Math.floor(h480('ct|' + c.id + '|' + T) * L.length) % L.length;
 if (i === z.ci) i = (i + 1) % L.length;
 const head = s.log[0], by = window.__bypass277;
 window.__bypass277 = true;
 try { b.call(self, fill480(T480.contactTitle, P), fill480(L[i], P), 'Отношения'); } finally { window.__bypass277 = by; }
 if (s.log[0] && s.log[0] !== head) { z.ct = T; z.ci = i; }
}

// ---------- обёртка log: тихо, дописать, отметка месяца ----------
if (typeof log === 'function') {
 const b = log;
 log = function (title, text, tag = '', major = false, ...rest) {
  if (!on480() || !s || !Array.isArray(s.log)) return b.call(this, title, text, tag, major, ...rest);
  const ttl = String(title ?? '');
  const self = /^Вы решили сами · /.test(ttl);
  const letter = self && !!Z480.contact && inCtx480('auto386o');
  const quiet = letter || self && inCtx480('char382') && (String(tag) === 'Жизнь' || Z480.q);
  const head = s.log[0], len0 = s.log.length, tail = s.log[len0 - 1];
  const out = b.call(this, title, text, tag, major, ...rest);
  const e = s.log[0];
  if (!e || e === head) return out;
  try {
   if (quiet) { if (hide480(e, tail, len0) && letter) letter480(b, this); return out; }
   if (merge480(e.title, e.text)) { hide480(e, tail, len0); Z480.merged = true; return out; }
   if (stampable480(e)) e.t480 = t480();
  } catch (x) { console.error(x); }
  return out;
 };
}
if (typeof write352 === 'function') {
 const b = write352;
 write352 = function (a, ...r) {
  if (!on480()) return b.call(this, a, ...r);
  Z480.merged = false;
  const ok = b.call(this, a, ...r);
  const m = Z480.merged; Z480.merged = false;
  return ok || m;
 };
}
if (typeof log386 === 'function') {
 const b = log386;
 log386 = function (z, k, o, ...r) {
  if (!on480() || k !== 'contact') return b.call(this, z, k, o, ...r);
  Z480.contact = { id: o?.id || null, name: o?.N || '' };
  try { return b.call(this, z, k, o, ...r); } finally { Z480.contact = null; }
 };
}
if (typeof contact386 === 'function' && typeof C386 !== 'undefined') {
 const b = contact386;
 contact386 = function (z, ...r) {
  if (!on480() || !C480.contact.on) return b.call(this, z, ...r);
  const g0 = C386.contact.gap;
  C386.contact.gap = span480(C480.contact.gap, 'cg|' + (z?.contactT ?? 'x'));
  try { return b.call(this, z, ...r); } finally { C386.contact.gap = g0; }
 };
}

// ---------- 1–2. Решения 382 ----------
if (typeof snap382 === 'function') {
 const b = snap382;
 snap382 = function (...a) { const z = b.apply(this, a); Z480.z = z; return z; };
}
function why480(it, res) {
 try {
  const p = res.p, P = typeof person382 === 'function' ? person382(it) : null;
  const w = (typeof T382 === 'object' && (T382.why[p.why] || T382.why[p.grp])) || '';
  return w && typeof fill382 === 'function' ? fill382(w, {}, P) : '';
 } catch (e) { return ''; }
}
function catQ480(id) { try { return (s.catalog245?.events || []).find(q => q && q.id === id) || null; } catch (e) { return null; } }
if (typeof record382 === 'function') {
 const b = record382;
 record382 = function (K, it, res, ...a) {
  if (!on480()) return b.call(this, K, it, res, ...a);
  const grp = res?.p?.grp, quiet = quietK480(K, grp), z0 = Z480.z;
  const prev = Z480.q; Z480.q = quiet;
  let out;
  try { out = b.call(this, K, it, res, ...a); } finally { Z480.q = prev; }
  try {
   if (K?.key === 'catalog') {
    const z = st480(), T = t480(), w = why480(it, res), key = String(it?.ref?.kind) + ':' + String(it?.ref?.id);
    // Поставленные решением события с часами — «решили сами» допишется к их итогу.
    for (const q of s.catalog245?.events || []) if (q && q.status === 'scheduled' && z0?.cat && !z0.cat.has(q) && Number(q.hours) > 0) z.cq[q.id] = { t: T, w, k: key };
    const q = catQ480(it?.ref?.id);
    if (C480.pace.on && !C480.pace.skip.includes(q?.event)) z.cp = T + span480(C480.pace.gap, 'pace|' + String(it?.ref?.id));
   }
  } catch (e) { console.error(e); }
  return out;
 };
}
// Итог события каталога, которое решил герой, — с припиской.
if (typeof catalogResolve245 === 'function') {
 const b = catalogResolve245;
 catalogResolve245 = function (q, ...a) {
  const z = on480() ? s?.quiet480 : null, m = z && q ? z.cq?.[q.id] : null;
  if (!m) return b.call(this, q, ...a);
  const st0 = q.status, head = s.log?.[0];
  const r = b.call(this, q, ...a);
  try {
   if (q.status !== st0 && q.status !== 'scheduled') {
    delete z.cq[q.id];
    const i = head ? s.log.indexOf(head) : s.log.length, e = i > 0 ? s.log[i - 1] : null;
    if (e && !e.self408 && !e.self480) {
     const note = typeof selfNote408 === 'function' ? selfNote408(m.w, m.k) : '';
     if (note) { e.text = String(e.text || '').replace(/\s+$/, '') + ' ' + note; e.self480 = 1; }
    }
   }
  } catch (e) { console.error(e); }
  return r;
 };
}
// Темп каталога: пока герой решает сам, после его решения — пауза.
if (typeof catalogOffer245 === 'function') {
 const b = catalogOffer245;
 catalogOffer245 = function (event, ...a) {
  try {
   if (on480() && C480.pace.on && !C480.pace.skip.includes(event) && typeof on382 === 'function' && on382()) {
    const cp = s?.quiet480?.cp;
    if (Number.isFinite(cp) && t480() < cp) return null;
   }
  } catch (e) {}
  return b.call(this, event, ...a);
 };
}
// Месяц: отметки о событиях, которых больше нет в расписании (отменили, старые), снимаются.
if (typeof advanceMonth === 'function') {
 const b = advanceMonth;
 advanceMonth = function (...a) {
  const r = b.apply(this, a);
  try {
   const z = on480() ? s?.quiet480 : null;
   if (z?.cq) {
    const T = t480();
    for (const id of Object.keys(z.cq)) { const q = catQ480(id); if (!q || q.status !== 'scheduled' || T - z.cq[id].t > 24) delete z.cq[id]; }
   }
  } catch (e) { console.error(e); }
  return r;
 };
}

// ---------- «Итоги прожитого года»: что вы сделали сами ----------
function count480(n, o) {
 if (n >= 1 && n <= 4) return o.w[n - 1];
 const a = n % 10, h = n % 100, f = a === 1 && h !== 11 ? 0 : a >= 2 && a <= 4 && (h < 12 || h > 14) ? 1 : 2;
 return n + ' ' + o.f[f];
}
const INV480 = ['invite', 'trip', 'social', 'occasion', 'community', 'local', 'colleagues', 'condolence'];
function yearLine480() {
 const T = t480(), W = C480.year.win, inW = t => Number.isFinite(t) && t > T - W && t <= T;
 const c = { letters: 0, yes: 0, no: 0, help: 0, bday: 0 };
 for (const h of s.auto386?.hist || []) if (h && h.k === 'contact' && inW(h.t)) c.letters++;
 for (const h of s.char382?.h || []) {
  if (!h || !inW(h.t)) continue;
  if (INV480.includes(h.k)) { if (h.g === 'no') c.no++; else if (h.g === 'yes' || h.g === 'half') c.yes++; }
  else if ((h.k === 'catalog' || h.k === 'vol') && h.g === 'yes') c.help++;
  else if (h.k === 'birthday' && h.g !== 'no') c.bday++;
 }
 const parts = [];
 for (const k of ['letters', 'yes', 'help', 'bday', 'no']) if (c[k] > 0) parts.push(T480[k].pre + count480(c[k], T480[k]));
 if (!parts.length) return '';
 const L = parts.slice(0, C480.year.max);
 const list = typeof listRu277 === 'function' ? listRu277(L) : L.join(', ');
 return T480.year.replace('{X}', list);
}
if (typeof yearSummary277 === 'function') {
 const b = yearSummary277;
 yearSummary277 = function (old, ...a) {
  const text = b.call(this, old, ...a);
  if (!on480()) return text;
  try { const l = yearLine480(); return l ? String(text).replace(/\s+$/, '') + ' ' + l : text; } catch (e) { console.error(e); return text; }
 };
}
// Продолжение 274: своё у новой жизни — заново.
if (typeof transformLife274 === 'function') {
 const b = transformLife274;
 transformLife274 = function (...a) { const r = b.apply(this, a); try { if (s && on480()) delete s.quiet480; } catch (e) {} return r; };
}
