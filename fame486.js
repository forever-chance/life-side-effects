'use strict';
// 486 «Известность не только у творцов». Мера 443 считала только творческие источники, и у всех, кто не пишет, не играет
// и не снимает, уровень был 0. Теперь:
//   1. Нетворческий вклад в меру — чистая civic486(t) по тому, что игра хранит: годы своего дела в вашем городе и
//      постоянные клиенты 330 (театр и кинотеатр — больше), годы на одной работе в городе у учителя, врача, тренера,
//      фельдшера, библиотекаря и других (ступень 275.24 — прибавка; работа, которая кончилась, помнится, пока вы не
//      переехали), волонтёрство 348 (годы, виды), подписи и акции 445. «Тень» 444 режет его тем же множителем.
//      Обёртка fame443 прибавляет его к score (части biz486, job486, vol486, civ486 с подписями в T443.src), но сам по себе
//      он поднимает не выше «города»: уровень = max(прежний, min(1, по новому score)); «страна» и «мир» — правилами
//      443, 442, 474.
//   2. Кого знают только за нетворческое (F.civ486): узнавание 61 и интервью — по прежнему творческому уровню (attLv443),
//      давления 444 на пару и гастролей нет (там с уровня «страна»); сцены 443 «Письмо», «Слух», «Фото» — только
//      творцам, у остальных — свои «Слово на празднике» и «Просьба соседей» (окно 443, без денег); раз в 8–14 мес. —
//      зарисовка «Узнали в городе» своими словами («Это вы держите …?», «Наша учительница!»).
// Под navigator.webdriver ход жизни меняется только с window.__fame486On. Отрисовка не пишет в s, Math.random не
// тратится, верхних let/var нет.

const B486 = {};
for (const k of ['fame443', 'attLv443', 'sceneOk443', 'autonomousMonth', 'transformLife274'])
 B486[k] = typeof window[k] === 'function' ? window[k] : null;
const C486 = cfg486, X486 = T486;
const OK486 = typeof cfg443 === 'object' && !!cfg443 && typeof T443 === 'object' && !!T443; // без 443 — сборка спит
const KEYS486 = ['loc1', 'loc2'];

function on486() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__fame486On; } catch (e) { return true; } }
function live486() { return OK486 && typeof s !== 'undefined' && !!s && !s.dead && !!s.clock && on486(); }
function t486() { return s?.clock?.ticks ?? 0; }
function h486(k) { return typeof h2752 === 'function' ? h2752('486|' + k) : .5; }
function fin486(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function r486(v) { return Math.round(v * 10) / 10; }
function fade486(dt, d) { return Math.exp(-Math.max(0, dt) / d); }
function city486() { return s?.housing?.city || (typeof c === 'function' ? c()?.city : '') || ''; }

// Своё дело в вашем городе.
function bizOf486(t) {
 const C = C486.biz, here = city486();
 let best = 0, name = '';
 for (const b of [s.enterprise152, ...(Array.isArray(s.otherEnterprises168) ? s.otherEnterprises168 : [])]) {
  if (!b || b.status !== 'active' || b.country !== s.country || (b.city && b.city !== here)) continue;
  const yrs = Math.max(0, t - fin486(b.opened159, t)) / 12;
  const ids = new Set(b.clients154 || []);
  let reg = 0; for (const [id, m] of Object.entries(b.reg330?.m || {})) if (ids.has(id) && m && m.reg != null) reg++;
  let v = Math.min(C.max, yrs * C.k) + Math.min(C.regMax, reg) * C.reg;
  let kind = ''; try { kind = typeof bzKind272 === 'function' ? bzKind272(b) : ''; } catch (e) { kind = ''; }
  if (kind === 'theatre' || kind === 'cinema') v *= C.culture;
  if (v > best) { best = v; name = b.name || ''; }
 }
 return { v: best, name };
}
// Работа на одном месте в городе.
function jobGroup486(pid) {
 if (['teacher', 'primaryteacher', 'principal', 'teachingassistant', 'extracurricular', 'speechtherapist'].includes(pid)) return 'teach';
 if (['doctor', 'surgeon', 'pediatrician', 'obgyn', 'dentist', 'paramedic', 'nurse', 'midwife', 'vet', 'pharmacist'].includes(pid)) return 'med';
 if (pid === 'coach') return 'coach';
 return 'work';
}
function jobOf486(t) {
 const C = C486.job, W = C.w, here = city486();
 let best = 0, pid = '';
 const j = s.job;
 if (j && W[j.professionId] && (!j.workplace || (j.workplace.country === s.country && (!j.workplace.city || j.workplace.city === here)))) {
  let yrs = fin486(j.tenure);
  if (j.ten421 && Number.isFinite(j.ten421.t0)) yrs = Math.max(yrs, (t - j.ten421.t0) / 12);
  const v = W[j.professionId] * Math.min(C.max, yrs * C.k) + Math.max(0, fin486(j.rank27524, 1) - 1) * C.rank;
  if (v > best) { best = v; pid = j.professionId; }
 }
 const P = s.path16 || {}, R = Array.isArray(P.residenceHistory) ? P.residenceHistory : [];
 for (const e of P.experience?.employment || []) {
  if (!e || !W[e.profession] || !Number.isFinite(e.end) || e.end > t) continue;
  if (R.some(r => fin486(r?.from, -1) > e.end)) continue; // переехали после — там вас не знают
  const yrs = Math.max(fin486(e.months299), fin486(e.months)) / 12;
  const v = W[e.profession] * Math.min(C.max, yrs * C.k) * fade486(t - e.end, C.decay);
  if (v > best) { best = v; pid = e.profession; }
 }
 return { v: best, pid };
}
// Волонтёрство 348.
function volOf486(t) {
 const C = C486.vol, z = s.vol348;
 if (!z || !Array.isArray(z.runs) || !z.runs.length) return 0;
 let m = 0, last = -1;
 for (const r of z.runs) { if (!Array.isArray(r)) continue; m += Math.max(0, fin486(r[1]) - fin486(r[0]) + 1); last = Math.max(last, fin486(r[1], -1)); }
 const kinds = new Set(); for (const p of z.past || []) if (p?.k) kinds.add(p.k); if (z.cur?.k) kinds.add(z.cur.k);
 const v = Math.min(C.max, (m / 12) * C.k + Math.max(0, kinds.size - 1) * C.kind);
 return v * (last >= t - 1 ? 1 : fade486(t - last, C.decay));
}
// Подписи и акции 445.
function civOf486(t) {
 const C = C486.civ; let v = 0;
 for (const a of s.views445?.acts || []) {
  if (!a) continue;
  const w = a.how === 'jail' ? C.jail : a.how === 'rally' ? C.rally : C.sign;
  v += w * fade486(t - fin486(a.t, t), C.decay);
 }
 return Math.min(C.max, v);
}
function civic486(t) {
 const out = { biz486: 0, job486: 0, vol486: 0, civ486: 0, total: 0, top: '', name: '', pid: '' };
 if (typeof s === 'undefined' || !s) return out;
 t = Number.isFinite(t) ? t : t486();
 const B = bizOf486(t), J = jobOf486(t);
 out.biz486 = B.v; out.name = B.name; out.job486 = J.v; out.pid = J.pid;
 out.vol486 = volOf486(t); out.civ486 = civOf486(t);
 let k = 1; try { if (typeof shadeK444 === 'function') k = fin486(shadeK444(t), 1); } catch (e) { k = 1; }
 for (const key of ['biz486', 'job486', 'vol486', 'civ486']) out[key] = r486(out[key] * k);
 out.total = r486(out.biz486 + out.job486 + out.vol486 + out.civ486);
 out.top = ['biz486', 'job486', 'vol486', 'civ486'].sort((a, b) => out[b] - out[a])[0];
 return out;
}
window.civic486 = civic486;

// ---------- 1. Вклад в меру ----------
function lvFrom486(score) { let lv = 0; const L = cfg443.lv; for (let i = 0; i < L.length; i++) if (score >= L[i]) lv = i + 1; return lv; }
if (OK486 && B486.fame443) fame443 = function (t, ...a) {
 const F = B486.fame443.call(this, t, ...a);
 try {
  if (!on486() || !F || typeof s === 'undefined' || !s) return F;
  const V = civic486(t);
  if (!(V.total > 0)) return F;
  for (const k of ['biz486', 'job486', 'vol486', 'civ486']) if (V[k] > 0) F.parts[k] = V[k];
  F.c486 = V.total; F.lv0_486 = F.lv;
  F.score = r486(Math.min(100, fin486(F.score) + V.total));
  const lv = Math.max(F.lv, Math.min(1, lvFrom486(F.score)));
  F.civ486 = F.lv === 0 && lv === 1;
  F.lv = lv;
  F.src = Object.entries(F.parts).filter(([k, x]) => k !== 'adj' && x >= 2).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, x]) => ({ k, v: r486(x), label: (T443.src || {})[k] || k }));
 } catch (e) { console.error(e); }
 return F;
};
if (OK486) { window.fame443 = fame443; Object.assign(T443.src, X486.src); }

// ---------- 2. Внимание и сцены ----------
// Кого знают только за нетворческое — внимание как прежде (узнавание 61 и интервью — по творческому уровню).
if (OK486 && B486.attLv443) attLv443 = function (F, ...a) {
 try {
  if (on486() && typeof s !== 'undefined' && s) {
   const G = F || fame443();
   if (G && G.civ486) return B486.attLv443.call(this, Object.assign({}, G, { lv: fin486(G.lv0_486) }), ...a);
  }
 } catch (e) { console.error(e); }
 return B486.attLv443.call(this, F, ...a);
};
if (OK486) window.attLv443 = attLv443;

if (OK486) Object.assign(T443.sc, X486.sc);
if (OK486) for (const k of KEYS486) {
 if (!cfg443.scene.order.includes(k)) cfg443.scene.order.push(k);
 cfg443.scene.again[k] = C486.scene[k].again;
 (cfg443.scene.life ??= {})[k] = C486.scene[k].life;
}
if (OK486 && B486.sceneOk443) sceneOk443 = function (k, z, t, F, ...a) {
 if (KEYS486.includes(k)) {
  if (!on486() || !F || !F.civ486) return false;
  return B486.sceneOk443.call(this, k, z, t, F, ...a);
 }
 // Сцены творческой славы («Письмо», «Слух», «Фото»…) — не тем, кого знают только за нетворческое.
 if (on486() && F && F.civ486 && !X443.sc[k]?.chain) return false;
 return B486.sceneOk443.call(this, k, z, t, F, ...a);
};

// ---------- 3. «Узнали в городе» ----------
function fill486(text, o = {}) {
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => o[k] == null ? m : String(o[k]));
}
function away486(t) {
 try { if (typeof heroAway416 === 'function' && heroAway416(t)) return true; } catch (e) {}
 try { if (typeof sickNow92 === 'function' && sickNow92()) return true; } catch (e) {}
 return false;
}
function streetKind486(V) {
 if (V.top === 'biz486') return V.name ? 'biz' : 'work';
 if (V.top === 'job486') return jobGroup486(V.pid);
 if (V.top === 'vol486') return 'vol';
 return 'civ';
}
function rec486(title, text) {
 const head = s.log?.[0], on = typeof ctx277 !== 'undefined' && Array.isArray(ctx277);
 if (on) ctx277.push('fame486');
 try { log(title, text, X486.tag, false); } catch (e) { console.error(e); }
 finally { if (on) { const i = ctx277.lastIndexOf('fame486'); if (i >= 0) ctx277.splice(i, 1); } }
 return !!s.log?.length && s.log[0] !== head;
}
function month486() {
 if (!live486()) return;
 const t = t486();
 const z = s.fame486;
 if (!z || z.v !== 486) { s.fame486 = { v: 486, t0: t, mt: t, last: null, n: 0, lt: {} }; return; }
 if (z.mt === t) return;
 z.mt = t;
 const S = C486.street;
 if (fin486(s.age) < S.age || away486(t)) return;
 const gap = S.gap[0] + Math.floor(h486('gap|' + fin486(z.n)) * (S.gap[1] - S.gap[0] + 1));
 if (t - fin486(z.last ?? z.t0, t) < gap) return;
 const F = fame443(t);
 if (!F || !F.civ486) return;
 if (h486('st|' + t) >= S.p) return;
 const V = civic486(t), kind = streetKind486(V), arr = X486.street[kind] || X486.street.work;
 z.lt ??= {};
 let i = Math.floor(h486('tx|' + kind + '|' + t) * arr.length) % arr.length;
 if (arr.length > 1 && i === z.lt[kind]) i = (i + 1) % arr.length;
 if (rec486(X486.street.title, fill486(arr[i], { X: V.name }))) { z.last = t; z.n = fin486(z.n) + 1; z.lt[kind] = i; }
}
if (B486.autonomousMonth) autonomousMonth = function (...a) {
 const out = B486.autonomousMonth.apply(this, a);
 try { month486(); } catch (e) { window.__err486 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B486.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B486.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.fame486) delete F.fame486; } catch (e) {}
 return out;
};
