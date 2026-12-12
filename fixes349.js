'use strict';
// 349 «Таблицы стран II»: ставки кредитов по 25 странам, въезд в восемь поздних стран (виза по прилёте — свой вид),
// заметки о подработке студентов, происхождения поздних стран. Данные — fixes349-data.js. Отрисовка не пишет,
// случайные числа игры не тратятся; ставка записывается в долг при оформлении — идущие кредиты прежние.

// ---------- Д1. Ставки кредитов ----------
function step349(v, Y) {
 if (!Array.isArray(v)) return v;
 let r = v[0][1];
 for (const [y, x] of v) if (y <= Y) r = x;
 return r;
}
// Ставка на экране: целая — «12», иначе с одним знаком после запятой — «8,5».
function pct349(r) { const x = Math.round(Number(r) * 1000) / 10; return Number.isFinite(x) ? String(x).replace('.', ',') : '—'; }
function lastStep349(v) { return Array.isArray(v) ? v[v.length - 1] : null; }
// Ставка страны cc на год Y: kind 'cons' — потребкредит, 'car' — машина.
function loanRate349(cc, kind = 'cons', Y) {
 const row = loan349[cc];
 if (!row) return .12;
 const v = row[kind] ?? row.cons;
 if (!Number.isFinite(Y)) Y = (typeof s !== 'undefined' && s && Number.isFinite(s.year)) ? s.year : 2026;
 const last = lastStep349(v), base = step349(v, Y);
 if (!row.follow || !last || Y <= last[0]) return base;
 // После последнего шага — за инфляцией 294 (ставка вклада) с надбавкой, которая сходится к обычной.
 try {
  if (typeof dep294 !== 'function' || typeof off294 !== 'function' || off294() || typeof state294 !== 'function' || !state294()) return last[1];
  const d0 = dep294(cc, last[0]) / 100, d = dep294(cc, Y) / 100;
  if (!Number.isFinite(d0) || !Number.isFinite(d)) return last[1];
  const spN = row.follow[kind] ?? row.follow.cons ?? .08, sp0 = last[1] - d0;
  const conv = (typeof inflation294Scenario === 'object' && Number.isFinite(inflation294Scenario.conv)) ? inflation294Scenario.conv : .85;
  const sp = spN + (sp0 - spN) * Math.pow(conv, Y - last[0]);
  let r = Math.max(d + spN * .5, d + sp);
  // Не ниже инфляции этого года и небольшой надбавки: dep294 берёт инфляцию прошлого года и в год скачка отстаёт.
  const S = typeof ser294 === 'function' && typeof yi294 === 'function' ? ser294(state294(), cc) : null, pi = S ? S.pi[yi294(Y)] / 100 : NaN;
  if (Number.isFinite(pi)) r = Math.max(r, pi + (row.follow.floor?.[kind] ?? .03));
  // Первые годы после последнего шага — плавно: разница с последним шагом уходит долей ease в год.
  const ease = Number.isFinite(row.follow.ease) ? row.follow.ease : 0;
  if (ease > 0) r = r + (last[1] - r) * Math.pow(ease, Y - last[0]);
  return Number.isFinite(r) && r > 0 ? Math.round(r * 200) / 200 : last[1];
 } catch (e) { console.error(e); return last[1]; }
}
// Таблица bankRates344 (money344.js) — те же ставки у всех 25 стран: читатели видят одно.
if (typeof bankRates344 === 'object') for (const cc of Object.keys(loan349))
 Object.defineProperty(bankRates344, cc, { get() { return loanRate349(cc, 'cons'); }, enumerable: true, configurable: true });

// ---------- Д1. Въезд в восемь поздних стран ----------
function entryMonth349(date) {
 const y = Number(date?.year), m = Number(date?.month);
 return Number.isFinite(y) && Number.isFinite(m) ? y * 12 + m : null;
}
// Вид документа по таблице entry349: null — у этой страны въезда своих правил нет.
function entryKind349(passport, target, date) {
 const t = entry349[target];
 if (!t || passport === target) return null;
 const mo = entryMonth349(date);
 for (const [kind, list, when] of t.rules) {
  if (!list.includes(passport)) continue;
  if (when && mo != null && (when.from != null && mo < when.from || when.until != null && mo >= when.until)) continue;
  return kind;
 }
 return t.def || 'visa';
}
const B349 = { visaRule86: typeof visaRule86 === 'function' ? visaRule86 : null, visaRequirement86: typeof visaRequirement86 === 'function' ? visaRequirement86 : null,
 visaValidity86: typeof visaValidity86 === 'function' ? visaValidity86 : null, visaWhy86: typeof visaWhy86 === 'function' ? visaWhy86 : null,
 applyVisas86: typeof applyVisas86 === 'function' ? applyVisas86 : null };
if (B349.visaRule86) visaRule86 = function (passport, target, ...a) {
 const r = B349.visaRule86.call(this, passport, target, ...a);
 // Прежняя функция для этих стран отдаёт «visa» всем паспортам (хвост функции); правила 349 — только там.
 if (r !== 'visa' || !entry349[target]) return r;
 try { return entryKind349(passport, target, a[1] ?? (typeof travelDate86 === 'function' && typeof s !== 'undefined' && s?.clock ? travelDate86(s.clock.ticks) : null)) || r; } catch (e) { console.error(e); return r; }
};
if (B349.visaRequirement86) visaRequirement86 = function (person, d, ...a) {
 const q = B349.visaRequirement86.call(this, person, d, ...a);
 try {
  const t = q && q.kind !== 'noPassport' ? entry349[q.country] : null;
  if (t) {
   q.lead = q.kind === 'voa' ? 0 : (t.lead?.[q.kind] ?? q.lead);
   q.fee = t.fee?.[q.kind] ?? q.fee;
  }
 } catch (e) { console.error(e); }
 return q;
};
if (B349.visaValidity86) visaValidity86 = function (q, ...a) {
 const t = q && entry349[q.country];
 if (t && t.valid?.[q.kind] != null) return t.valid[q.kind];
 if (t && q.kind === 'voa') return typeof entryVoaValid349 === 'number' ? entryVoaValid349 : 6;
 return B349.visaValidity86.call(this, q, ...a);
};
if (B349.visaWhy86) visaWhy86 = function (d, ...a) {
 const out = B349.visaWhy86.call(this, d, ...a);
 try {
  const needs = visaNeeds86(d);
  return out.map((x, i) => needs[i]?.kind === 'voa' ? T349.voaWhy.replace('{N}', needs[i].name) : x);
 } catch (e) { console.error(e); return out; }
};
// Окно «Туристические документы»: вступление о сроках — по данным, виды документов — словами (было голое «voa», «evisa»).
B349.visaMenu86 = typeof visaMenu86 === 'function' ? visaMenu86 : null;
function entryIntro349(cc) {
 const t = entry349[cc];
 if (!t) return '';
 const kinds = [...new Set([...t.rules.map(r => r[0]), t.def])].filter(k => k !== 'free');
 const part = k => T349.introKind.replace('{K}', T349.kinds[k] || k).replace('{M}', k === 'voa' ? T349.introAtBorder : T349.introMonths.replace('{N}', t.lead?.[k] ?? (k === 'visa' ? 2 : 1)));
 return kinds.length ? ' ' + T349.introHere.replace('{L}', kinds.map(part).join(', ')) : '';
}
if (B349.visaMenu86) visaMenu86 = function (d, ...a) {
 const old = show; let done = false;
 show = function (title, text, ...r) {
  if (done) return old.call(this, title, text, ...r);
  done = true; show = old;
  try {
   let x = String(text ?? '').replace(T349.introOld, T349.intro + entryIntro349(d?.country));
   x = x.replace(/: (visa|eta|esta|keta|evisa|voa) · готовность/g, (m, k) => ': ' + (T349.kinds[k] || k) + ' · готовность');
   text = x;
  } catch (e) { console.error(e); }
  return old.call(this, title, text, ...r);
 };
 try { return B349.visaMenu86.call(this, d, ...a); } finally { if (!done) show = old; }
};
// Виза по прилёте — один въезд (как электронная виза России и Мексики).
if (B349.applyVisas86) applyVisas86 = function (...a) {
 const docs = visaState86().documents, n0 = docs.length;
 const r = B349.applyVisas86.apply(this, a);
 try { for (const q of docs.slice(n0)) if (q.kind === 'voa') q.single = true; } catch (e) { console.error(e); }
 return r;
};

// ---------- Д2. Заметки о подработке студентов ----------
if (typeof countryRights31 === 'object') for (const [cc, note] of Object.entries(rights349)) if (countryRights31[cc]) countryRights31[cc].note = note;

// ---------- Д2. Происхождения поздних стран ----------
// Основное — прежнее; второе и третье — группы, которые demography165 уже даёт этой стране (портреты и имена у них есть).
if (typeof origins17 === 'object') for (const [cc, list] of Object.entries(origins349)) if (origins17[cc] && origins17[cc][0] === list[0]) origins17[cc] = list.slice();
