'use strict';
// 324 «Зеркальность: одна сцена с двух сторон» (#109б; числа и слова — mirror324-data.js; таблица пар сцен —
// docs/plans/mirror/scenes-324.md). Герой-ребёнок и герой-родитель видят одни и те же ситуации, каждый со своей стороны.
// 1. Родитель решает за героя-ребёнка (окно kid324, через шлюз 277b; одно на полгода, не при окне 289/291/298/300/303/307/311):
//    записывает в секцию, просит бросить секцию (деньги 298, оценки, усталость), нанимает репетитора, переводит в частную
//    школу. Ответ героя — те же три исхода, что у ребёнка героя-родителя: согласиться, упереться (родитель уступит — число на
//    кнопке = исход, h2752 по типу родителя 289 и близости), договориться (другая секция, пауза, помощь с уроками,
//    репетитор вместо перевода). Исполнение — прежние функции: joinClub19, changeClub19, задача 'academics' family-school
//    (2 мес., 4 ч/нед., через окно недели gate276), help320, тип школы s.school.type, как schoolMenu.
// 2. Подсказки о близких — мысль 277.1 (источник hint324), деталь из настоящего состояния, без цифр: герою-подростку
//    (14–17, живёт с родителями) — о родителе: потерял работу, новая работа, болеет, дома стало туже (ступень 298 выросла),
//    родители не сходятся (pairFit2772); герою-родителю — о ребёнке 8–17 в вашем городе: 12 лет (закрывает дверь),
//    оценки ниже 45, усталость от 75, первая любовь (child55.relationship). Кнопки — в прежние окна.
// 3. Пожилой герой и взрослые дети: окно old324 «Забота · Имя» (ребёнок замечает, что вы слабеете или болеете: принять помощь,
//    справиться самим, попросить приезжать чаще — число на кнопке = исход), зарисовка «По воскресеньям · Имя» (ребёнок рядом
//    звонит и заезжает) и мысль «давно не звонил(а)» о ребёнке в вашем городе (источник old324).
// 4. Мечты зеркально: мысль героя о желании близкого (dream324 — то, что карточка показывает с доверия 50: personalWants),
//    и близкий о вашей цели 296 — одна реплика к записи «Цель достигнута / не сбылась» (обёртка close296).
// Случайные числа игры не тратятся (h2752; rel — под calm282); отрисовка и окна не пишут (лимиты — при показе окна, как у
// 298/300/303/311); людям новых полей нет (rel и contact — по кнопке); денег своих нет: взнос секции и плата частной школы —
// прежние пути (clubCharges19, schoolPayments), репетитор — spend231 в момент согласия (как improveGrades); старое сохранение —
// первый месяц только снимок; s.mirror324 продолжение 274 не переносит.

const B324 = {};
for (const k of ['autonomousMonth', 'candidateList2771', 'still2771', 'acts2771', 'close296', 'transformLife274', 'finishTask'])
 B324[k] = typeof window[k] === 'function' ? window[k] : null;
const C324 = mirror324Cfg, T324 = mirror324T;

// ---------- Общее ----------
function t324() { return s?.clock?.ticks ?? 0; }
function h324(k) { return typeof h2752 === 'function' ? h2752('324|' + k) : .5; }
function fin324(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl324(x, a, b) { return Math.max(a, Math.min(b, x)); }
function pct324(x) { return Math.round(cl324(fin324(x), 0, 1) * 100) + '%'; }
function pick324(list, k) { return Array.isArray(list) && list.length ? list[Math.floor(h324(k) * list.length) % list.length] : (list || ''); }
function given324(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
function roles324(p) { return p ? T324.roles[p.role] || T324.roles[p.gender === 'f' ? 'Мать' : 'Отец'] : {}; }
// {N} — человек (личное имя), роль родителя {R}{r}{G}{D}{T}{A}; {м|ж} — по o.N, [м|ж] — герой; остальные ключи — как есть.
function fill324(text, o = {}) {
 const N = o.N && typeof o.N === 'object' ? o.N : null, F = roles324(o.par || N), fN = N?.gender === 'f';
 const tok = { ...F, ...o, N: o.nameN ?? (N ? given324(N) : o.N ?? '') };
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => fN ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => tok[k] == null || typeof tok[k] === 'object' ? m : String(tok[k]));
}
function calm324(fn) { return typeof calm282 === 'function' ? calm282(fn) : fn(); }
function rel324(p, d) { try { if (p && p.alive !== false && typeof rel === 'function') calm324(() => rel(p, d)); } catch (e) { console.error(e); } }
function mood324(d) { if (s && Number.isFinite(s.mood) && d) s.mood = clamp(s.mood + d); }
function freq324() { try { return typeof freq277 === 'function' ? freq277('mirror324') : 1; } catch (e) { return 1; } }
function sketchOk324() { try { return typeof sketchOpen277 !== 'function' || sketchOpen277(); } catch (e) { return true; } }
function jailed324(p) { try { return !!p && typeof custodyActive145 === 'function' && !!custodyActive145(p); } catch (e) { return false; } }
// 324 по проверке: человек в отъезде, больнице, под стражей (where278) — его не зовём и о нём не пишем.
function away324(p, t = t324()) { try { return typeof busy278 === 'function' && !!busy278(p, t); } catch (e) { return false; } }
// 275.90: связь с ребёнком (зарисовка, ответ в окне «Забота») — та же отметка, что у встречи и звонка (contactTick27527).
function touch324(p) { try { if (p && typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {} }
function contact324(p) { try { return typeof contactTick27527 === 'function' ? contactTick27527(p) : t324(); } catch (e) { return t324(); } }
// Запись «Истории»: true — попала (метки ставим только тогда).
function rec324(title, text, tag) {
 const head = s.log?.[0];
 try { log(title, text, tag); } catch (e) { console.error(e); }
 return !!s.log?.length && s.log[0] !== head && s.log[0].title === title;
}
// Прежняя функция пишет свою запись — к её тексту спереди добавляем, кто это решил.
function lead324(fn, re, pre) {
 const head = s.log?.[0];
 const out = fn();
 try { const e = s.log?.[0]; if (pre && e && e !== head && re.test(String(e.title || ''))) e.text = pre + (e.text || ''); } catch (e) { console.error(e); }
 return out;
}
function st324() {
 const st = s.mirror324 ??= { v: 1, init: null, mt: null };
 st.kid ??= { last: {}, cnt: {} }; st.kid.last ??= {}; st.kid.cnt ??= {};
 st.hint ??= {}; st.hint.job ??= {}; st.hint.jt ??= {}; st.hint.age ??= {}; st.hint.t12 ??= {};
 st.old ??= { last: -999, cnt: 0, call: {} }; st.old.call ??= {};
 return st;
}
// Окно 289/291/298/300/303/307/311/324 уже ждёт (в очереди или у шлюза) — новое не ставим.
// 324 по проверке: и окна 278.1 (ребёнок перед вашей языковой программой, переезд семьи героя-ребёнка).
const busyRe324 = /(289|291|298|300|303|307|311|324)$|^(kid|move)2781$/;
function waitsRe324(re) { return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || ''))); }
function busy324() { return waitsRe324(busyRe324); }
function waits324() { return !!s && waitsRe324(/324$/); }
// Соседние сборки тоже не ставят своё окно, пока ждёт окно 324 (одно окно таких сцен в месяц).
for (const k of ['busy298', 'busy300', 'busy303', 'busy311']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || waits324(); };
  if (k === 'busy298') busy298 = w; else if (k === 'busy300') busy300 = w; else if (k === 'busy303') busy303 = w; else busy311 = w;
 } catch (e) { console.error(e); }
}

// ---------- Герой-ребёнок и родитель ----------
function parent324() { try { return typeof main298 === 'function' ? main298() : null; } catch (e) { return null; } }
function parents324() { try { return typeof homeParents298 === 'function' ? homeParents298() : []; } catch (e) { return []; } }
function ptype324(P) { try { return typeof parentType289 === 'function' ? parentType289(P) : 'calm'; } catch (e) { return 'calm'; } }
function pov324() { try { return typeof pov298 === 'function' ? fin324(pov298().step) : 0; } catch (e) { return 0; } }
function heroKid324(lo = 6, hi = 17) { return !!s && !s.dead && s.age >= lo && s.age <= hi && !!parent324() && !!s.school; }
function give324(P) { const K = C324.kid; return cl324((K.give[ptype324(P)] ?? K.give.calm) + (fin324(P?.bond, 50) - 50) * K.bond, K.lo, K.hi); }
function deal324(P) { const K = C324.kid; return cl324(K.deal.base + (fin324(P?.bond, 50) - 50) * K.deal.bond, K.lo, K.hi); }
function roll324(q, what) { return h324('kid|' + q.kind + '|' + q.t + '|' + what); }
function money324(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function avail324() { try { return typeof expenseAvailable231 === 'function' ? fin324(expenseAvailable231()) : fin324(s.cash); } catch (e) { return 0; } }
function memberships324() { return s?.clubs19?.memberships || []; }
function activeClubs324() { return memberships324().filter(m => m.status === 'active' && (typeof clubLocal19 !== 'function' || clubLocal19(m))); }
function clubFee324(type) { return fin324(c().cost) * fin324(clubsCatalog19[type]?.fee); }
function kidClub324(type) { const cfg = clubsCatalog19?.[type]; return !!cfg && !cfg.language53 && (cfg.minAge ?? 18) < 18 && (typeof clubAge23 !== 'function' || clubAge23(type)); }
function clubHours324() { return activeClubs324().reduce((n, m) => n + fin324(clubsCatalog19[m.type]?.hours), 0); }
function cap324() { try { return typeof capacity === 'function' ? fin324(capacity(), 99) : 99; } catch (e) { return 99; } }
// Какие секции родитель мог бы выбрать: по возрасту, по деньгам, по времени; не те, где вы уже есть.
function clubPool324() {
 if (typeof clubsCatalog19 !== 'object') return [];
 const have = new Set(memberships324().filter(m => m.status !== 'left').map(m => m.type)), room = cap324() - clubHours324(), cash = avail324();
 const t = t324(), no323 = s?.mirror323?.club || {};
 return Object.keys(clubsCatalog19).filter(type => kidClub324(type) && !have.has(type) && fin324(clubsCatalog19[type].hours) <= room && clubFee324(type) <= cash
  && !(fin324(no323[type]?.until) > t) && langOk324(type));
}
// Язык занятий — как у joinClub19 (иначе «Пойти» кончится подсказкой «Нужен местный язык»).
function langOk324(type) {
 try {
  if (typeof clubLanguage19 !== 'function') return true;
  const language = typeof activityLanguage86 === 'function' ? activityLanguage86(type) : clubsCatalog19[type].language53 || country16[s.country][0];
  return !!clubLanguage19({ type, language });
 } catch (e) { return true; }
}
const clubLike324 = { strict: ['sport', 'board'], calm: ['art', 'theatre', 'literature'], anxious: ['board', 'literature', 'art'], indiff: ['sport'] };
function heroHobbies324() { return new Set(Object.keys(s?.hobbies || {})); }
function pickClub324(P, key) {
 const pool = clubPool324(); if (!pool.length) return null;
 const like = clubLike324[ptype324(P)] || [], hob = heroHobbies324();
 const w = pool.map(type => { const h = clubsCatalog19[type].hobby; return (like.includes(h) ? 3 : 1) * (hob.has(h) ? 1.5 : 1); });
 let r = h324('club|' + key) * w.reduce((a, b) => a + b, 0);
 for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r < 0) return pool[i]; }
 return pool[pool.length - 1];
}
// Что выбрали бы вы сами: ваше увлечение, иначе другое по зерну.
function altClub324(main, key) {
 const pool = clubPool324().filter(x => x !== main); if (!pool.length) return null;
 const hob = heroHobbies324(), mine = pool.filter(x => hob.has(clubsCatalog19[x].hobby));
 return pick324(mine.length ? mine : pool, 'alt|' + key);
}
function weak324() {
 try { if (typeof weakest320 === 'function' && typeof subjects320 === 'function') { const k = weakest320(s), x = subjects320(s).find(z => z.k === k); return x ? { k, n: x.n, v: x.v } : null; } } catch (e) {}
 return null;
}
function tutorFee324() { return fin324(c().cost) * C324.kid.tutor.fee; }
function tutorLive324() { return (s?.clock?.tasks || []).some(t => t.kind === 'academics' && t.studentId === 'self' && !['cancelled', 'completed'].includes(t.state)); }
function privateFee324() { return fin324(c().cost) * fin324(typeof schools === 'object' ? schools.private?.fee : .3); }
function privateOk324() { try { return typeof schoolAllowance === 'function' && privateFee324() <= schoolAllowance(); } catch (e) { return false; } }
// Почему родитель хочет, чтобы вы бросили секцию: деньги, оценки, усталость (или ничего).
// 324 по проверке: взнос платит школьный фонд 298 или родители за последний год сами сказали «да» на окне «Взнос до пятницы».
function paidFor324(type) {
 try { if (typeof fundValid298 === 'function' && fundValid298(type)) return true; } catch (e) {}
 const a = s?.child298?.clubAsk?.[type];
 return !!a && ['yes', 'fund'].includes(a.out) && t324() - fin324(a.t) <= 12;
}
function quitWhy324(m) {
 const Q = C324.kid.quit;
 if (pov324() >= Q.pov && clubFee324(m.type) > 0 && !paidFor324(m.type)) return 'money';
 if (fin324(s.school?.grades, 65) < Q.grades && fin324(clubsCatalog19[m.type]?.hours) >= 2) return 'grades';
 if (fin324(s.clock?.fatigue) >= Q.fatigue) return 'tired';
 return '';
}
function quitClub324() {
 return activeClubs324().filter(m => kidClub324(m.type) && quitWhy324(m)).sort((a, b) => clubFee324(b.type) - clubFee324(a.type) || fin324(clubsCatalog19[b.type].hours) - fin324(clubsCatalog19[a.type].hours))[0] || null;
}
// Подходит ли вид окна сейчас (только чтение): месяц ставит окно, показ — проверяет его заново.
function kidFit324(kind, P, q = null) {
 const K = C324.kid[kind]; if (!K || !P || !heroKid324(K.age[0], K.age[1])) return null;
 if (away324(P)) return null; // 275.90: родитель в отъезде, больнице, под стражей (where278) — сейчас не решает
 if (s.child289?.run && !s.child289.run.done) return null;
 switch (kind) {
  case 'club': {
   if (activeClubs324().length >= K.maxActive || pov324() >= 2) return null;
   const Q = C324.kid.quit, qw = s.mirror324?.kid?.qwhy;
   if (fin324(s.school?.grades, 65) < Q.grades || fin324(s.clock?.fatigue) >= Q.fatigue) return null;
   if (qw && ['grades', 'tired'].includes(qw.why) && t324() - fin324(qw.t) < K.afterQuit) return null;
   if (q) return q.club && kidClub324(q.club) && clubPool324().includes(q.club) ? { club: q.club, alt: q.alt && clubPool324().includes(q.alt) ? q.alt : null } : null;
   const key = P.id + '|' + t324(), club = pickClub324(P, key);
   return club ? { club, alt: altClub324(club, key) } : null;
  }
  case 'quit': {
   const m = q ? activeClubs324().find(x => x.id === q.mid) : quitClub324();
   const why = m && quitWhy324(m);
   return why ? { mid: m.id, club: m.type, why } : null;
  }
  case 'tutor': {
   if (typeof heroSchool320 === 'function' && !heroSchool320()) return null;
   if (tutorLive324() || pov324() >= 2 || avail324() < tutorFee324()) return null;
   const w = weak324(), g = fin324(s.school?.grades, 65);
   if (!w || !(g < K.grades || w.v < K.subj)) return null;
   return { subj: q?.subj || w.k };
  }
  case 'school': {
   if (typeof heroSchool320 === 'function' && !heroSchool320()) return null;
   if (s.school.type !== 'public' || !privateOk324() || pov324() >= C324.kid.school.pov) return null;
   const ty = ptype324(P), rich = s.background === 'high';
   if (!(ty === 'strict' || ty === 'anxious' || rich)) return null;
   if (!(fin324(s.school.grades, 65) < K.grades || rich)) return null;
   return {};
  }
 }
 return null;
}
function kidMonth324(st, t) {
 const P = parent324(); if (!P || !heroKid324()) return false;
 const f = freq324();
 for (const kind of ['quit', 'tutor', 'club', 'school']) {
  const K = C324.kid[kind], last = st.kid.last[kind];
  if ((st.kid.cnt[kind] || 0) >= K.max || last != null && t - last < K.gap) continue;
  const fit = kidFit324(kind, P); if (!fit) continue;
  if (h324('kidq|' + kind + '|' + t) >= K.chance * f) continue;
  s.pending.push({ type: 'kid324', kind, t, personId: P.id, ...fit });
  return true;
 }
 return false;
}

// ---------- Пожилой герой и взрослые дети ----------
function adultKids324() { return (s.people || []).filter(p => p.alive && typeof ownChild53 === 'function' && ownChild53(p) && fin324(p.age) >= 18 && !jailed324(p)); }
function withMe324(p) { const h = s.housing || {}; if (h.occupant === p.id && h.active !== false) return true; const r = s.parents303?.kids?.[p.id]; return !!r && r.out == null && local324(p); }
function local324(p) { return !!p && p.alive && p.country === s.country && (!p.city18 || p.city18 === residenceCity()); }
function oldMonth324(st, t) {
 const K = C324.old;
 if (s.age < K.age || !(fin324(s.health, 100) < K.health || s.illness)) return false;
 if ((st.old.cnt || 0) >= K.max || t - st.old.last < K.gap) return false;
 const pool = adultKids324().filter(p => p.country === s.country && fin324(p.bond) >= K.bond && fin324(p.inner?.strain) < K.strain && !withMe324(p) && !away324(p, t))
  .sort((a, b) => fin324(b.bond) - fin324(a.bond));
 if (!pool.length || h324('old|' + t) >= K.chance * freq324()) return false;
 s.pending.push({ type: 'old324', kind: s.illness ? 'ill' : 'weak', t, personId: pool[0].id });
 return true;
}
// Зарисовка: ребёнок рядом звонит и заезжает (раз в три года на человека, лимит зарисовок 277).
function callMonth324(st, t) {
 const K = C324.call;
 if (s.age < K.age || !sketchOk324()) return;
 for (const p of adultKids324()) {
  if (withMe324(p) || fin324(p.bond) < K.bond || t - contact324(p) > K.contact || away324(p, t)) continue;
  if (t - (st.old.call[p.id] ?? -999) < K.gap || h324('call|' + p.id + '|' + t) >= K.chance * freq324()) continue;
  // 324 по проверке: «заехал без повода» — только ребёнок в вашем городе; далёкий — звонок и фотографии.
  const list = local324(p) ? T324.old.call : T324.old.callFar;
  if (rec324(fill324(T324.old.callTitle, { N: p }), fill324(pick324(list, 'callT|' + p.id + '|' + t), { N: p }), 'Семья')) { st.old.call[p.id] = t; touch324(p); } // 275.90: звонок — это связь (мысль «давно не звонил» её видит)
  return;
 }
}

// ---------- Снимок: что поменялось у родителей и детей ----------
function jobKey324(P) {
 const b = P?.bio27, j = b ? b.job : P?.agency55?.job;
 if (j) return 'j:' + (j.title || j.profession || 'job');
 if (b?.pension || /пенси/i.test(String(P?.occupation || ''))) return 'pension';
 return 'none';
}
function snap324(st, t, first) {
 if (s.age < 18) {
  for (const P of parents324()) {
   const k = jobKey324(P), prev = st.hint.job[P.id];
   if (!first && prev != null && prev !== k && fin324(P.age) < 67) {
    if (k === 'none' && prev.startsWith('j:')) st.hint.jt[P.id] = { k: 'jobless', t, j: k };
    else if (k.startsWith('j:')) st.hint.jt[P.id] = { k: 'newjob', t, j: k };
   }
   st.hint.job[P.id] = k;
  }
  if (parents324().length) {
   const v = pov324();
   if (!first && st.hint.pv != null && v >= 2 && st.hint.pv < 2) st.hint.pov = t;
   st.hint.pv = v;
  }
 } else {
  let kids = [];
  try { kids = typeof ownChildren55 === 'function' ? ownChildren55() : []; } catch (e) { kids = []; }
  for (const p of kids) {
   const a = Math.floor(fin324(p.age)), prev = st.hint.age[p.id];
   if (!first && prev != null && prev < 12 && a >= 12 && a <= 13) st.hint.t12[p.id] = t;
   st.hint.age[p.id] = a;
  }
 }
}
function month324() {
 if (!s || s.dead || !s.clock) return;
 const st = st324(), t = t324();
 if (st.mt === t) return;
 st.mt = t;
 // Мягкий вход: первый месяц (новая жизнь, старое сохранение, продолжение 274) — только снимок, событий задним числом нет.
 const first = st.init == null;
 snap324(st, t, first);
 if (first) { st.init = t; return; }
 let queued = busy324();
 if (!queued) queued = kidMonth324(st, t);
 if (!queued) queued = oldMonth324(st, t);
 callMonth324(st, t);
}

// ---------- Окна ----------
function shown324(q) {
 const st = st324(), t = t324();
 if (q.shown324 != null) return;
 q.shown324 = t;
 if (q.type === 'kid324') { st.kid.last[q.kind] = t; st.kid.cnt[q.kind] = (st.kid.cnt[q.kind] || 0) + 1; }
 if (q.type === 'old324') { st.old.last = t; st.old.cnt = (st.old.cnt || 0) + 1; }
}
function opt324(label, hint, fn, extra = {}) { return { label, hint: hint || undefined, fn, ...extra }; }
// Репетитор (как improveGrades family-school: задача 'academics' на 2 месяца, 4 ч/нед.; родители платят сразу) — через
// окно недели gate276. pre — начало записи; deal — запись «Уроки вместе» не нужна.
function startTutor324(P, subj, pre, back) {
 const K = C324.kid.tutor, T = T324.tutor, S = student320Subjects?.[subj]?.n || subj, fee = tutorFee324();
 const label = fill324(T.goTitle, { U: S });
 const go = () => {
  if (tutorLive324()) return;
  if (fee > 0 && !(typeof spend231 === 'function' && spend231(fee, 'family-school', 'tutor324:' + t324()))) { if (typeof toast === 'function') toast('Родителям сейчас не хватает на репетитора'); return; }
  task16('academics', label, K.months, { studentId: 'self', schoolKind: 'school', course: 'school', startedAt: s.school?.startedAt, tutor324: 1, subj324: subj }, K.hours);
  rec324(label, (pre || '') + fill324(pick324(T.goText, 'tg|' + t324()), { N: P, U: S }), 'Детство');
 };
 if (typeof gate276 === 'function' && !gate276({ label, hours: K.hours, area: 'study', go, back: back || (() => {}) })) return false;
 go(); save(); render(); return true;
}
function helpParent324(P) {
 if (away324(P)) return false; // 275.90: в отъезде или в больнице — не поможет
 const H = typeof student320Cfg === 'object' ? student320Cfg.help : { months: 2, hours: 3 }, T = T324.tutor;
 const label = typeof fill320 === 'function' && typeof student320T === 'object' ? fill320(student320T.helpLabel, { N: P.name }) : T.dealTitle;
 const go = () => {
  if (typeof live320 === 'function' && live320('help320', x => !x.student320)) return;
  if (s.school) (s.school.help320 ??= {})[P.id] = t324();
  task16('help320', label, H.months, { helper320: P.id }, H.hours);
  rec324(T.dealTitle, fill324(pick324(T.dealText, 'td|' + t324()), { N: P }), 'Детство');
 };
 if (typeof gate276 === 'function' && !gate276({ label, hours: H.hours, area: 'study', go, back: () => {} })) return false;
 go(); save(); render(); return true;
}
function toPrivate324(P, pre) {
 const a = s.school; if (!a) return;
 a.type = 'private'; a.country = s.country; a.badTerms = 0;
 rec324(T324.school.goTitle, (pre || '') + fill324(pick324(T324.school.goText, 'sg|' + t324()), { N: P }), 'Детство');
}
function joinBy324(type, pre) {
 return lead324(() => typeof joinClub19 === 'function' ? joinClub19(type) : null, /^Вы записались/, pre);
}
function winKid324(q) {
 const P = living(q.personId);
 if (!P || parent324()?.id !== P.id) return null;
 const fit = kidFit324(q.kind, P, q); if (!fit) return null;
 const tp = ptype324(P), give = give324(P), deal = deal324(P), o = { N: P, X: pct324(give) };
 const K = C324.kid;
 switch (q.kind) {
  case 'club': {
   const T = T324.club, cfg = clubsCatalog19[fit.club], name = cfg.name, alt = fit.alt && clubsCatalog19[fit.alt];
   const opts = [
    opt324(T.go, fill324(T.goHint, { H: cfg.hours, S: money324(clubFee324(fit.club)) }), () => { joinBy324(fit.club, fill324(T.goPre, { N: P })); }),
    opt324(T.no, fill324(T.noHint, o), () => {
     if (roll324(q, 'no') < give) { rec324(fill324(T.noTitle, { K: name }), fill324(pick324(T.noText, 'cn|' + q.t), { N: P }), 'Детство'); rel324(P, { strain: K.strain.push }); }
     else { rel324(P, { strain: K.strain.forced }); joinBy324(fit.club, fill324(T.forcedPre, { N: P })); }
    })];
   if (alt) opts.push(opt324(fill324(T.deal, { L: alt.name }), fill324(T.dealHint, { N: P, X: pct324(deal) }), () => {
    if (roll324(q, 'deal') < deal) { rel324(P, { strain: K.strain.deal }); joinBy324(fit.alt, fill324(T.dealPre, { N: P, K: name })); }
    else { rel324(P, { strain: K.strain.push }); joinBy324(fit.club, fill324(T.forcedPre, { N: P })); }
   }));
   shown324(q);
   return { title: fill324(T.title, { K: name }), text: fill324(T.text[tp] || T.text.calm, { N: P, K: name }), opts };
  }
  case 'quit': {
   const T = T324.quit, cfg = clubsCatalog19[fit.club], name = cfg.name, id = fit.mid;
   const leave = pre => { st324().kid.qwhy = { why: fit.why, t: t324() }; return lead324(() => changeClub19(id, 'left'), /^Вы вышли из клуба/, pre); };
   const opts = [
    opt324(T.ok, fill324(T.okHint, { H: cfg.hours }), () => leave(fill324(T.okPre, { N: P }))),
    opt324(T.keep, fill324(T.keepHint, o), () => {
     if (roll324(q, 'keep') < give) rec324(fill324(T.keepTitle, { K: name }), fill324(pick324(T.keepText[fit.why] || T.keepText.grades, 'qk|' + q.t), { N: P }), 'Детство'); /* 275.90: реплика — по причине */
     else { rel324(P, { strain: K.strain.forced }); leave(fill324(T.lostPre, { N: P })); }
    }),
    opt324(T.pause, T.pauseHint, () => { rel324(P, { strain: K.strain.deal }); lead324(() => changeClub19(id, 'paused'), /^Клуб на паузе/, fill324(T.pausePre, { N: P })); })];
   shown324(q);
   return { title: fill324(T.title, { K: name }), text: fill324(T.text[fit.why], { N: P }), opts };
  }
  case 'tutor': {
   const T = T324.tutor, S = student320Subjects?.[fit.subj]?.n || fit.subj, H = typeof student320Cfg === 'object' ? student320Cfg.help.hours : 3;
   const opts = [
    opt324(T.go, fill324(T.goHint, { H: K.tutor.hours, S: money324(tutorFee324()) }), () => startTutor324(P, fit.subj, '')),
    opt324(fill324(T.no), fill324(T.noHint, o), () => {
     if (roll324(q, 'no') < give) { rec324(T.noTitle, fill324(pick324(T.noText, 'tn|' + q.t), { N: P }), 'Детство'); rel324(P, { strain: K.strain.push }); }
     else { rel324(P, { strain: K.strain.forced }); startTutor324(P, fit.subj, T.forcedPre); }
    })];
   const helpBusy = typeof live320 === 'function' && live320('help320', x => !x.student320) || away324(P); /* 275.90 */
   if (!helpBusy) opts.push(opt324(fill324(T.deal, { N: P }), fill324(T.dealHint, { N: P, H, X: pct324(deal) }), () => {
    if (roll324(q, 'deal') < deal) helpParent324(P);
    else { rel324(P, { strain: K.strain.push }); startTutor324(P, fit.subj, T.forcedPre); }
   }));
   shown324(q);
   return { title: fill324(T.title, { U: S }), text: fill324(T.text[tp] || T.text.calm, { N: P, U: S }), opts };
  }
  case 'school': {
   const T = T324.school, w = weak324(), fee = tutorFee324();
   const opts = [
    opt324(T.go, fill324(T.goHint, { S: money324(privateFee324()) }), () => toPrivate324(P, '')),
    opt324(T.no, fill324(T.noHint, o), () => {
     if (roll324(q, 'no') < give) { rec324(T.noTitle, fill324(pick324(T.noText, 'sn|' + q.t), { N: P }), 'Детство'); rel324(P, { strain: K.strain.push }); }
     else { rel324(P, { strain: K.strain.forced }); toPrivate324(P, fill324(T.forcedPre, { N: P })); }
    })];
   if (w && !tutorLive324() && avail324() >= fee) opts.push(opt324(T.deal, fill324(T.dealHint, { N: P, H: K.tutor.hours, S: money324(fee), X: pct324(deal) }), () => {
    if (roll324(q, 'deal') < deal) startTutor324(P, w.k, T.dealPre);
    else { rel324(P, { strain: K.strain.push }); toPrivate324(P, fill324(T.forcedPre, { N: P })); }
   }));
   shown324(q);
   return { title: T.title, text: fill324(T.text[tp] || T.text.calm, { N: P }), opts };
  }
 }
 return null;
}
function moreOdds324(p) { const K = C324.old.more; return cl324(K.base + (fin324(p.bond, 50) - 50) * K.bond - (local324(p) ? 0 : K.far), K.lo, K.hi); }
function winOld324(q) {
 const p = living(q.personId), K = C324.old, T = T324.old;
 if (!p || s.age < K.age || p.country !== s.country || jailed324(p) || withMe324(p)) return null;
 const more = moreOdds324(p), o = { N: p };
 const opts = [
  opt324(T.yes, T.yesHint, () => {
   rel324(p, { affection: K.aff, trust: K.tr }); mood324(K.mood);
   try { if (typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {}
   rec324(fill324(T.yesTitle, o), fill324(pick324(!local324(p) && T.yesTextFar ? T.yesTextFar : T.yesText, 'oy|' + q.t), o), 'Семья');
  }),
  opt324(fill324(T.no), T.noHint, () => { rel324(p, { strain: 2 }); mood324(K.proud); touch324(p); rec324(fill324(T.noTitle, o), fill324(pick324(!local324(p) && T.noTextFar ? T.noTextFar : T.noText, 'on|' + q.t), o), 'Семья'); }),
  opt324(T.more, fill324(T.moreHint, { N: p, X: pct324(more) }), () => {
   const ok = h324('more|' + p.id + '|' + q.t) < more;
   if (ok) { rel324(p, { affection: 2 }); try { if (typeof touchContact27527 === 'function') touchContact27527(p, true); } catch (e) {} }
   else { mood324(-1); touch324(p); } // 275.90: разговор был — связь
   rec324(fill324(T.moreTitle, o), fill324(pick324(ok ? T.moreYes : T.moreNo, 'om|' + q.t), o), 'Семья');
  })];
 shown324(q);
 // 275.90: ребёнок в другом городе — без «приехал без предупреждения» и «заезжает по субботам».
 const far = !local324(p), tk = far && T.textFar?.[q.kind] ? T.textFar[q.kind] : T.text[q.kind] || T.text.weak;
 return { title: fill324(T.title, o), text: fill324(Array.isArray(tk) ? pick324(tk, 'ot|' + p.id + '|' + q.t) : tk, o), opts }; // 275.90: у «слабости» несколько вариантов
}
const win324 = { kid324: winKid324, old324: winOld324 };
// Карточка 273: текст — подписью сверху, все варианты — главными кнопками.
function show324(title, text, opts) {
 const vis = (opts || []).filter(o => o && !o.hidden).map(o => o.label);
 if (typeof nextCard273 !== 'undefined' && vis.length) {
  nextCard273 = { kind: 'mirror324', area: 'Семья', build: () => ({ rows: [], need: [], more: [], main: vis.slice(), foot: [], text: false, sub: text, mainSecondary: true, moreHint: '' }) };
  try { return show(title, '', opts); } finally { nextCard273 = null; }
 }
 return show(title, text, opts);
}
function openWin324(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead) return skip();
 let v = null;
 try { st324(); v = win324[q.type]?.(q) || null; } catch (e) { window.__err324 = String(e && e.stack || e); console.error(e); v = null; }
 if (!v) return skip();
 const opts = v.opts.map(o => ({ ...o, fn: () => { if (s.pending[0] !== q) return; s.pending.shift(); try { o.fn?.(); } catch (e) { window.__err324 = String(e && e.stack || e); console.error(e); } } }));
 return show324(v.title, v.text, opts);
}

// ---------- Мысли 277.1: подсказки о близких, «давно не звонил», мечты ----------
const srcs324 = ['hint324', 'old324', 'dream324'];
function hintKinds324(P) {
 const st = s.mirror324, t = t324(), K = C324.hint, out = [];
 if (!st || !P) return out;
 const jt = st.hint.jt?.[P.id];
 if (jt && t - jt.t <= K.job && jobKey324(P) === jt.j) out.push(jt.k);
 if (P.parentHealth143?.status === 'active') out.push('ill');
 return out;
}
function pairOk324(ps) {
 const a = ps.find(p => p.role === 'Мать'), b = ps.find(p => p.role === 'Отец');
 if (!a || !b) return false;
 try { return typeof pairFit2772 === 'function' && pairFit2772(a, b).strain >= 1; } catch (e) { return false; }
}
function kidKinds324(p) {
 const st = s.mirror324, t = t324(), K = C324.hint, out = [], a = fin324(p.age);
 if (!st || a < K.kidAge[0] || a > K.kidAge[1]) return out;
 const t12 = st.hint.t12?.[p.id];
 if (t12 != null && t - t12 <= K.teen) out.push('teen');
 if (p.school && fin324(p.school.grades, 65) < K.grades) out.push('grades');
 if (fin324(p.child55?.fatigue) >= K.fatigue) out.push('worn');
 if (a >= 13 && p.child55?.relationship?.status === 'together') out.push('love');
 return out;
}
function parentRole324(p) { return ['Мать', 'Отец'].includes(p?.role) ? roles324(p).R : ''; }
function kidsHome324() { try { return typeof kidsHome298 === 'function' ? kidsHome298() : []; } catch (e) { return []; } }
function close324(p) {
 if (!p?.alive || fin324(p.age) < 18 || jailed324(p) || !p.want || typeof personalWants !== 'object' || !personalWants[p.want]) return false;
 if (fin324(p.inner?.trust) < C324.dream.trust) return false;
 try { if (typeof archived27527 === 'function' && archived27527(p)) return false; } catch (e) {}
 if (currentPartner()?.id === p.id || ['Мать', 'Отец', 'Брат', 'Сестра'].includes(p.role)) return true;
 if (typeof ownChild53 === 'function' && ownChild53(p)) return true;
 return p.role === 'Друг' && fin324(p.bond) >= C324.dream.bond;
}
function thoughtCands324() {
 const st = s.mirror324, t = t324(), out = [];
 if (!st || st.init == null) return out;
 const add = (src, key, w, make) => out.push({ src, key: src + ':' + key, w, make });
 const H = T324.hint, K = C324.hint;
 // Герой-подросток — о родителе.
 if (s.age >= K.teenAge[0] && s.age <= K.teenAge[1]) {
  const ps = parents324();
  for (const P of ps) for (const k of hintKinds324(P)) add('hint324', k + ':' + P.id, 1, () => ({ text: fill324(pick324(H[k], 'h|' + k + '|' + P.id + '|' + t), { N: P }), pid: P.id, sub: k }));
  if (ps.length && st.hint.pov != null && t - st.hint.pov <= K.money && pov324() >= 2) {
   const P = ps[0]; add('hint324', 'money:' + P.id, 1, () => ({ text: fill324(pick324(H.money, 'h|money|' + t), { N: P }), pid: P.id, sub: 'money' }));
  }
  if (pairOk324(ps)) { const P = ps[0]; add('hint324', 'pair', .5, () => ({ text: pick324(H.pair, 'h|pair|' + t), pid: P.id, sub: 'pair' })); }
 }
 if (s.age >= 18) {
  // Герой-родитель — о ребёнке дома.
  for (const p of kidsHome324()) for (const k of kidKinds324(p)) add('hint324', k + ':' + p.id, 1, () => ({ text: fill324(pick324(H[k], 'h|' + k + '|' + p.id + '|' + t), { N: p }), pid: p.id, sub: k }));
  // Пожилой герой — о взрослом ребёнке в вашем городе, который давно не звонил.
  const Q = C324.quiet;
  if (s.age >= Q.age) for (const p of adultKids324()) {
   if (!local324(p) || withMe324(p) || fin324(p.bond) < Q.bond || t - contact324(p) < Q.months || away324(p, t)) continue;
   add('old324', p.id, 1, () => ({ text: fill324(pick324(T324.old.quiet, 'q|' + p.id + '|' + t), { N: p }), pid: p.id, sub: 'quiet' }));
  }
 }
 // Мечты: желание близкого (карточка показывает его с доверия 50).
 // 324 по проверке: один общий кандидат (вес C324.dream.w), человек — по зерну месяца; иначе мечты вытесняли остальные мысли.
 if (s.age >= C324.dream.age) {
  const pool = (s.people || []).filter(p => p && p.id !== 'player' && close324(p) && T324.dream[p.want]);
  if (pool.length) {
   const p = pick324(pool, 'dp|' + t), list = T324.dream[p.want];
   add('dream324', 'any', C324.dream.w, () => ({ text: fill324(pick324(list, 'd|' + p.id + '|' + t), { N: p, nameN: parentRole324(p) || undefined }), pid: p.id, sub: 'dream', want: p.want }));
  }
 }
 return out;
}
function acts324(cur) {
 const out = [], p = cur.pid != null ? (s.people || []).find(x => x.id === cur.pid) : null;
 if (!p?.alive) return out;
 const H = T324.hint, meet = label => typeof meetingsMenu53 === 'function' ? out.push({ label, fn: () => meetingsMenu53(p.id) }) : 0;
 try {
  switch (cur.sub) {
   case 'jobless': case 'newjob': case 'pair': meet(fill324(H.talk, { N: p })); break;
   case 'ill': meet(fill324(H.help, { N: p })); break;
   case 'money':
    if (typeof gigMenu298 === 'function' && s.age >= 9) out.push({ label: H.gig, fn: () => gigMenu298() });
    meet(fill324(H.talk, { N: p })); break;
   case 'teen': case 'love': meet(fill324(H.kidTalk, { N: p })); break;
   case 'grades': if (typeof schoolMenu === 'function') out.push({ label: fill324(H.kidSchool, { N: p }), fn: () => schoolMenu(p.id) }); break;
   case 'worn': if (typeof childOverview55 === 'function') out.push({ label: fill324(H.kidCard, { N: p }), fn: () => childOverview55(p.id) }); break;
   case 'quiet': meet(fill324(T324.old.quietBtn, { N: p })); break;
   case 'dream':
    meet(parentRole324(p) ? fill324(H.talk, { N: p }) : fill324(T324.dream.talk, { N: p }));
    if (cur.want === 'travel' && s.age >= 18 && typeof launchAction24 === 'function') out.push({ label: T324.dream.trip, fn: () => launchAction24('travel52') });
    break;
  }
 } catch (e) { console.error(e); }
 return out;
}
function still324(cur) {
 const st = s?.mirror324, t = t324(); if (!st) return false;
 const p = cur.pid != null ? (s.people || []).find(x => x.id === cur.pid) : null;
 if (!p?.alive) return false;
 switch (cur.sub) {
  case 'jobless': case 'newjob': case 'ill': return s.age < 18 && parents324().some(x => x.id === p.id) && hintKinds324(p).includes(cur.sub);
  case 'money': return s.age < 18 && pov324() >= 2;
  case 'pair': return s.age < 18 && pairOk324(parents324());
  case 'teen': case 'grades': case 'worn': case 'love': return s.age >= 18 && kidsHome324().some(x => x.id === p.id) && kidKinds324(p).includes(cur.sub);
  case 'quiet': return contact324(p) < (cur.t ?? t) && local324(p) && !withMe324(p) && !away324(p, t);
  case 'dream': return close324(p) && p.want === cur.want;
 }
 return true;
}
if (B324.candidateList2771) candidateList2771 = function (...args) {
 const out = B324.candidateList2771.apply(this, args);
 try { if (Array.isArray(out) && s && !s.dead && s.mirror324) out.push(...thoughtCands324().filter(c => { try { return acts324({ ...c.make(), src: c.src, key: c.key }).length > 0; } catch (e) { return false; } })); }
 catch (e) { window.__err324 = String(e && e.stack || e); console.error(e); }
 return out;
};
if (B324.still2771) still2771 = function (cur, ...a) {
 if (!srcs324.includes(cur?.src)) return B324.still2771.call(this, cur, ...a);
 try { return still324(cur); } catch (e) { return false; }
};
if (B324.acts2771) acts2771 = function (cur, ...a) {
 if (!srcs324.includes(cur?.src)) return B324.acts2771.call(this, cur, ...a);
 // 324 по проверке: как у остальных мыслей (275.36) — ответ кнопкой сбрасывает удвоение пропусков.
 return acts324(cur).map(o => o && typeof o.fn === 'function' ? { ...o, fn: (...x) => { try { if (typeof answered27536 === 'function') answered27536(cur); } catch (e) {} return o.fn(...x); } } : o);
};

// ---------- Близкий о вашей цели 296 ----------
function goalWho324() {
 const B = C324.goal.bond, P = currentPartner();
 if (P?.alive && fin324(P.bond) >= B && !jailed324(P) && (P.cohabit || local324(P))) return { p: P, kind: 'partner', W: given324(P) };
 const par = (s.people || []).filter(p => p.alive && ['Мать', 'Отец'].includes(p.role) && fin324(p.bond) >= B && !jailed324(p)).sort((a, b) => fin324(b.bond) - fin324(a.bond))[0];
 if (par) return { p: par, kind: 'parent', W: roles324(par).R };
 const o = (s.people || []).filter(p => p.alive && p.id !== 'player' && fin324(p.age) >= 14 && fin324(p.bond) >= B + 10 && !jailed324(p)
  && (['Брат', 'Сестра', 'Друг'].includes(p.role) || typeof ownChild53 === 'function' && ownChild53(p))).sort((a, b) => fin324(b.bond) - fin324(a.bond))[0];
 return o ? { p: o, kind: 'other', W: given324(o) } : null;
}
if (B324.close296) close296 = function (goal, how, o = {}, ...r) {
 const head = s?.log?.[0];
 const out = B324.close296.call(this, goal, how, o, ...r);
 try {
  const e = s?.log?.[0];
  if (!o?.quiet && how !== 'drop' && e && e !== head && /^Цель (достигнута|не сбылась) · /.test(String(e.title || ''))) {
   const w = goalWho324();
   if (w) e.text = String(e.text || '') + ' ' + fill324(pick324(T324.goal[how === 'done' ? 'done' : 'fail'][w.kind], 'g|' + (goal?.id ?? '') + '|' + how), { N: w.p, W: w.W });
  }
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Дела: репетитор подтягивает и сам предмет ----------
if (B324.finishTask) finishTask = function (t, ...r) {
 const due = t && t.kind === 'academics' && t.tutor324 && !['completed', 'cancelled', 'paused'].includes(t.state) && fin324(t.progress) >= fin324(t.duration, 1);
 const g0 = due ? fin324(s.school?.grades) : null;
 const out = B324.finishTask.call(this, t, ...r);
 try {
  if (due && s.school && fin324(s.school.grades) > g0 && typeof bump320 === 'function' && typeof subjOff320 === 'function' && t.subj324)
   s.school.subj320 = bump320(subjOff320(s), t.subj324, 8);
 } catch (e) { console.error(e); }
 return out;
};

// ---------- Месяц и продолжение ----------
autonomousMonth = function (...args) {
 const out = B324.autonomousMonth.apply(this, args);
 try { month324(); } catch (e) { window.__err324 = String(e && e.stack || e); console.error(e); }
 return out;
};
// Продолжение 274: новый герой — с чистого листа (первый месяц только снимок).
if (B324.transformLife274) transformLife274 = function (F, ...rest) {
 const out = B324.transformLife274.call(this, F, ...rest);
 try { if (F) delete F.mirror324; } catch (e) { console.error(e); }
 return out;
};
