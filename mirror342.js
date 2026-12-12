'use strict';
// 342 «Зеркальность II» (#109; план — docs/plans/mirror/plan-342.md, числа и слова — mirror342-data.js). То, что после
// 323 и 324 оставалось немым с одной стороны:
// 1–2. Ребёнок отвечает на ваше решение о секции и школе (пара к kid324): герой-родитель выбирает ребёнку 7+ секцию
//      (sectionGroup67 с ребёнком) или другую школу (schoolMenu(id)) — окно «Секция · Имя» / «Другая школа · Имя»:
//      «Спросить · Имя» (да / просит своё / нет — числа на кнопке = исход, h2752) или «Записать (перевести) без спроса»
//      (прежнее действие и обида). Хочет сам (секция среди его интересов) — как раньше, без окна.
// 3.   Просьба о переводе в другую школу — с двух сторон, одна проверка schoolWhy342: герой-ребёнок в «Школа · …» больше
//      не меняет школу сам, а просит родителя (ответ — число на кнопке); ребёнок героя просит сам (окно ask342: из
//      интерната домой, из частной, где тяжело, в профильную, подросток — в интернат) — «Перевести», «Поговорить со
//      школой», «Отказать».
// 4.   Интернат по решению родителя (окно board342, пара к «Школы детей»): строгий или равнодушный родитель с деньгами —
//      «Поехать», «Не поеду» (уступит — число), «Договориться: частная вместо интерната» (число).
// 5.   Партнёр уговаривает героя (пара к 275.86/323): после вашего «Не сейчас» на «съехаться», «пожениться», «ребёнок» —
//      через 3–6 мес. окно back342: уступить (как согласие на инициативу — respondInitiative68 со всеми обёртками), стоять
//      на своём (примет спокойно — число), вернуться к разговору через год.
// 6.   «Предложить ещё поговорить» в разговоре о разводе или расставании — тот же уговор 275.86 persuade27586(P,'stay'),
//      что у «Уговорить остаться»: останется / пауза / уйдёт, числа на кнопке.
// 7.   Близкие помогают вашей цели (пара к dream324): цель «накопить» 314 — родня в стране предлагает деньги (кнопкой — на
//      счёт), цель «работа» 296 — близкий передаёт резюме (s.referral, как «Попросить рекомендацию»); и цель о близком —
//      «Чаще видеться · Имя» (вид целей 296 see342: встречи, разговоры, гости за год).
// 8.   Человек сам просится в гости (пара к «Позвать в гости» 323): окно visit342, проверка — та же guestWhy323, «Принять» —
//      то же дело guest323 (угощение сразу, дорогу гость платит сам).
// Случайные числа игры не тратятся (h2752; rel — под calm282); отрисовка и окна не пишут (лимиты — при показе окна); деньги
// — только кнопкой (подарок на цель, угощение гостя, школа — прежними платежами); старое сохранение — первый месяц только
// снимок; s.mirror342 продолжение 274 не переносит. Под navigator.webdriver без window.__mir342On всё выключено.

const B342 = {};
for (const k of ['autonomousMonth', 'sectionGroup67', 'schoolMenu', 'respondInitiative68', 'initiativeMenu68', 'finishTask', 'transformLife274',
 'textKey296', 'word296', 'why296', 'goalState296', 'step296', 'goalsMenu296'])
 B342[k] = typeof window[k] === 'function' ? window[k] : null;
const C342 = mirror342Cfg, T342 = mirror342T;

// ---------- Общее ----------
function on342() { try { return !(typeof navigator !== 'undefined' && navigator.webdriver) || !!window.__mir342On; } catch (e) { return true; } }
function t342() { return s?.clock?.ticks ?? 0; }
function h342(k) { return typeof h2752 === 'function' ? h2752('342|' + k) : .5; }
function fin342(v, d = 0) { v = Number(v); return Number.isFinite(v) ? v : d; }
function cl342(x, a, b) { return Math.max(a, Math.min(b, x)); }
function r2_342(x) { return Math.round(cl342(fin342(x), 0, 1) * 100) / 100; }
function pick342(list, k) { return Array.isArray(list) && list.length ? list[Math.floor(h342(k) * list.length) % list.length] : (list || ''); }
function given342(p) { if (!p) return ''; let n = ''; try { n = typeof given27536 === 'function' ? given27536(p) : ''; } catch (e) { n = ''; } return n || String(p.name || '').split(' ')[0] || ''; }
function money342(v) { return typeof money === 'function' ? money(v) : String(Math.round(v)); }
function when342(t) { try { return typeof month273 === 'function' ? month273(t, monthOf273) : t + ' мес.'; } catch (e) { return ''; } }
// {N} — человек (личное имя), {R}/{r} — роль родителя P (иначе имя); {м|ж} — по N (нет N — по P), [м|ж] — герой.
function fill342(text, o = {}) {
 const N = o.N && typeof o.N === 'object' ? o.N : null, P = o.P && typeof o.P === 'object' ? o.P : N, R = T342.roles[P?.role] || null;
 const g = (N || P)?.gender === 'f';
 const tok = { ...o, N: o.nameN ?? (N ? given342(N) : o.N ?? ''), R: R ? R.R : given342(P), r: R ? R.r : given342(P) };
 return String(text ?? '')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (_, m, f) => s?.gender === 'f' ? f : m)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => g ? f : m)
  .replace(/\{([A-Za-z])\}/g, (m, k) => tok[k] == null || typeof tok[k] === 'object' ? m : String(tok[k]));
}
function split342(y, d) { const Y = Math.round(y * 100), D = Math.max(0, Math.round(d * 100)); return { X: String(Y), Y: String(D), Z: String(Math.max(0, 100 - Y - D)) }; }
function calm342(fn) { return typeof calm282 === 'function' ? calm282(fn) : fn(); }
function rel342(p, d, cause) {
 try {
  if (!p || p.alive === false || typeof rel !== 'function') return;
  const go = () => rel(p, d);
  calm342(() => cause && typeof withCause27547 === 'function' ? withCause27547(cause, go, this, []) : go());
 } catch (e) { console.error(e); }
}
function rec342(title, text, tag, imp) {
 const head = s.log?.[0];
 try { if (imp) log(title, text, tag, true); else log(title, text, tag); } catch (e) { console.error(e); }
 return !!s.log?.length && s.log[0] !== head && s.log[0].title === title;
}
// Прежняя функция пишет свою запись — спереди дописываем, кто как ответил.
function lead342(fn, re, pre) {
 const head = s.log?.[0];
 const out = fn();
 try { const e = s.log?.[0]; if (pre && e && e !== head && re.test(String(e.title || ''))) e.text = pre + (e.text || ''); } catch (e) { console.error(e); }
 return out;
}
function rd342() { return s?.mirror342 || null; }
function st342() {
 const st = s.mirror342 ??= { v: 1, init: null, mt: null, last: -99 };
 for (const k of ['kid', 'hero', 'ask', 'back', 'help', 'visit', 'sch']) st[k] ??= {};
 st.board ??= 0;
 return st;
}
function freq342() { try { return typeof freq277 === 'function' ? freq277('mirror342') : 1; } catch (e) { return 1; } }
function jailed342(p) { return p?.custody145?.status === 'serving'; }
function away342(p, t = t342()) { try { return typeof busy278 === 'function' && !!busy278(p, t); } catch (e) { return false; } }
// Подмена show на один вызов (как 323): окно по заголовку, варианты правит fn.
function patchShow342(test, fn, run) {
 const old = show; let done = false;
 show = function (title, text, opts, ...more) {
  if (!done && test(title, opts)) {
   done = true; show = old;
   try { const r = fn(title, text, opts || []); if (r) { if (r.opts) opts = r.opts; if (r.text != null) text = r.text; } } catch (e) { console.error(e); }
  }
  return old.call(this, title, text, opts, ...more);
 };
 try { return run(); } finally { if (!done) show = old; }
}
// Окна семьи (289…339, 324, 278.1) и наши: одно такое окно за раз, в обе стороны.
const famRe342 = /(289|291|298|300|303|307|311|324|338|339)$|^(kid|move)2781$|^(ask|board)342$/;
function waitsRe342(re) { return (s?.pending || []).some(q => re.test(String(q?.type || ''))) || (s?.director277?.g?.held || []).some(h => re.test(String(h?.q?.type || ''))); }
function famWaits342() { return !!s && waitsRe342(/^(ask|board)342$/); }
for (const k of ['busy298', 'busy300', 'busy303', 'busy311', 'busy324', 'busy338', 'busy339']) {
 try {
  const f = globalThis[k]; if (typeof f !== 'function') continue;
  const w = function (...a) { return f.apply(this, a) || famWaits342(); };
  switch (k) { case 'busy298': busy298 = w; break; case 'busy300': busy300 = w; break; case 'busy303': busy303 = w; break; case 'busy311': busy311 = w; break; case 'busy324': busy324 = w; break; case 'busy338': busy338 = w; break; case 'busy339': busy339 = w; break; }
 } catch (e) { console.error(e); }
}
function show342(title, text, opts) {
 const vis = (opts || []).filter(o => o && !o.hidden && o.label !== T342.backBtn) /* 275.96: backBtn */.map(o => o.label);
 if (typeof nextCard273 !== 'undefined' && vis.length) {
  nextCard273 = { kind: 'mirror342', area: 'Семья', build: () => ({ rows: [], need: [], more: [], main: vis.slice(), foot: (opts || []).some(o => o?.label === T342.backBtn) ? [T342.backBtn] : [], text: false, sub: text, mainSecondary: true, moreHint: '' }) };
  try { return show(title, '', opts); } finally { nextCard273 = null; }
 }
 return show(title, text, opts);
}

// ======================= 1–2. Ребёнок отвечает на ваше решение =======================
function interests342(p) { return Array.isArray(p?.child55?.interests) ? p.child55.interests.slice(0, 2) : []; }
function wants342(p, type) { return interests342(p).includes(type); }
function clubOk342(p, type) { try { return typeof clubWhy61 === 'function' ? !clubWhy61(p, type) : true; } catch (e) { return false; } }
function altClub342(p, type) { return interests342(p).find(x => x !== type && clubOk342(p, x)) || null; }
// Ответ ребёнка: да / своё / нет. Одна функция для секции и школы; хочет сам — «да» без окна.
function kidOdds342(p, kind, o = {}) {
 const K = C342.kid, I = p?.inner || {};
 if (kind === 'club' && wants342(p, o.type)) return { yes: 1, deal: 0, no: 0, want: true };
 let y = K.base + (fin342(I.trust, 50) - 50) * K.trust - fin342(I.strain) * K.strain - (fin342(p?.age) >= K.teen ? K.teenCut : 0);
 if (kind === 'school') y += o.to === 'boarding' ? K.school.board : o.to === 'public' ? K.school.toPublic : K.school.toPrivate;
 y = r2_342(cl342(y, K.lo, K.hi));
 const deal = kind === 'club' && o.alt ? r2_342((1 - y) * K.deal) : 0;
 return { yes: y, deal, no: r2_342(Math.max(0, 1 - y - deal)) };
}
function kidKey342(p, kind, what) { return p.id + ':' + kind + ':' + what; }
function kidRetry342(p, kind, what) { const r = rd342()?.kid?.[kidKey342(p, kind, what)]; return r && fin342(r.until) > t342() ? r : null; }
function enrolled342(p, type) { return (p?.child55?.clubs || []).some(m => m.type === type && m.status === 'active'); }
// Запись в секцию бывает отложенной: ребёнку до 12 — сначала окно «Неделя не сходится» (kidRoadGate27526). Последствия
// ответа ребёнка (обида «без спроса», близость, запись) — только когда запись правда прошла: сразу или по кнопке окна недели.
function afterEnrol342(p, type, run, after) {
 let done = false;
 const fire = () => { if (done || !enrolled342(p, type)) return; done = true; try { after(); } catch (e) { console.error(e); } };
 const G = typeof gate276 === 'function' ? gate276 : null;
 if (G) gate276 = function (spec, ...r) {
  gate276 = G;
  if (spec && typeof spec.go === 'function') { const go0 = spec.go; spec = { ...spec, go: (...a) => { const out = go0(...a); fire(); return out; } }; }
  return G.call(this, spec, ...r);
 };
 try { run(); } finally { if (G && gate276 !== G) gate276 = G; }
 fire();
}
// Выбор секции ребёнку (run — прежнее действие кнопки: enrollChildClub61 + карточка ребёнка).
function kidClub342(pid, type, run) {
 const p = living(pid), cfg = clubsCatalog19?.[type];
 if (!p || !cfg || !on342() || fin342(p.age) < C342.kid.age || wants342(p, type)) return run();
 const T = T342.kid, alt = altClub342(p, type), od = kidOdds342(p, 'club', { type, alt }), sp = split342(od.yes, od.deal);
 const K = cfg.name, L = alt ? clubsCatalog19[alt].name : '', retry = kidRetry342(p, 'club', type);
 const back = () => { try { if (typeof sectionGroup67 === 'function' && typeof ageGroups67 !== 'undefined') { const g = ageGroups67.find(([a, b]) => p.age >= a && p.age <= b); if (g) return sectionGroup67(g[0], g[1], pid); } } catch (e) {} if (typeof childOverview55 === 'function') childOverview55(pid); };
 const why = retry ? fill342(T.retry, { N: p, D: when342(retry.until) }) : '';
 const opts = [
  { label: fill342(T.ask, { N: p }), hint: why || fill342(alt ? T.askHint : T.askHintNo, { ...sp }), disabled: !!why, why: why || undefined, fn: () => {
   const st = st342(), key = kidKey342(p, 'club', type), n = fin342(st.kid[key]?.n), r = h342('kid|' + key + '|' + t342() + '|' + n);
   if (r < od.yes) afterEnrol342(p, type, run, () => { rel342(p, { affection: C342.kid.fx.aff }); rec342(fill342(T.clubRecTitle, { N: p }), fill342(pick342(T.yes, 'ky|' + key + '|' + t342()), { N: p, K }), 'Семья'); });
   else if (r < od.yes + od.deal && alt) {
    afterEnrol342(p, alt, () => { if (typeof enrollChildClub61 === 'function') enrollChildClub61(pid, alt); if (typeof childOverview55 === 'function' && !$('#modal').open) childOverview55(pid); },
     () => { rel342(p, { affection: C342.kid.fx.aff }); rec342(fill342(T.clubRecTitle, { N: p }), fill342(pick342(T.deal, 'kd|' + key + '|' + t342()), { N: p, L }), 'Семья'); });
   } else {
    st.kid[key] = { n: n + 1, until: t342() + C342.kid.retry };
    rel342(p, { strain: C342.kid.fx.no });
    rec342(fill342(T.noTitle, { N: p }), fill342(pick342(T.no, 'kn|' + key + '|' + t342()), { N: p, K }), 'Семья');
    save(); back();
   }
  } },
  { label: T.force, hint: fill342(T.forceHint, { N: p }), fn: () => {
   afterEnrol342(p, type, run, () => { rel342(p, { strain: C342.kid.fx.forced }); rec342(fill342(T.forcedTitle, { N: p }), fill342(pick342(T.forced, 'kf|' + p.id + '|' + t342()), { N: p, K }), 'Семья'); });
  } },
  { label: T342.backBtn, fn: back }
 ];
 const tx = fill342(alt ? T.clubText.other : T.clubText.no, { N: p, K, L });
 return show342(fill342(T.clubTitle, { N: p }), tx, opts);
}
// Другая школа ребёнку (run — прежняя кнопка schoolMenu: тип, запись «Смена школы»).
function kidSchool342(pid, to, run) {
 const p = living(pid);
 if (!p || !on342() || fin342(p.age) < C342.kid.age) return run();
 const T = T342.kid, od = kidOdds342(p, 'school', { to }), sp = split342(od.yes, 0), retry = kidRetry342(p, 'school', to);
 const why = retry ? fill342(T.retry, { N: p, D: when342(retry.until) }) : '';
 const back = () => schoolMenu(pid);
 const opts = [
  { label: fill342(T.ask, { N: p }), hint: why || fill342(T.askHintNo, { ...sp }), disabled: !!why, why: why || undefined, fn: () => {
   const st = st342(), key = kidKey342(p, 'school', to), n = fin342(st.kid[key]?.n), r = h342('kid|' + key + '|' + t342() + '|' + n);
   if (r < od.yes) { rel342(p, { affection: C342.kid.fx.aff }); lead342(run, /^Смена школы$/, fill342(T.schoolYes, { N: p })); }
   else {
    st.kid[key] = { n: n + 1, until: t342() + C342.kid.retry };
    rel342(p, { strain: C342.kid.fx.no });
    rec342(fill342(T.schoolNoTitle, { N: p }), fill342(pick342(T.schoolNo, 'sn|' + key + '|' + t342()), { N: p }), 'Семья');
    save(); back();
   }
  } },
  { label: T.forceSchool, hint: fill342(T.forceSchoolHint, { N: p }), fn: () => { rel342(p, { strain: C342.kid.fx.forced }); lead342(run, /^Смена школы$/, fill342(T.schoolForced, { N: p })); } },
  { label: T342.backBtn, fn: back }
 ];
 return show342(fill342(T.schoolTitle, { N: p }), fill342(T.schoolText[to] || T.schoolText.private, { N: p }), opts);
}
function typeOfLabel342(label) {
 const l = String(label || '').replace(/^✓ /, '');
 try { return Object.entries(schools).find(([, d]) => d.name === l)?.[0] || null; } catch (e) { return null; }
}
if (B342.sectionGroup67) sectionGroup67 = function (min, max, personId = null, ...r) {
 if (!personId || !on342() || !s || s.dead || s.age < 18) return B342.sectionGroup67.call(this, min, max, personId, ...r);
 return patchShow342(t => /^Секции · /.test(String(t)), (t, text, opts) => ({
  opts: opts.map(o => {
   if (!o || o.disabled) return o;
   const type = Object.entries(clubsCatalog19).find(([, c]) => c.name === o.label)?.[0];
   if (!type) return o;
   const run = o.fn;
   return { ...o, fn: () => kidClub342(personId, type, run) };
  })
 }), () => B342.sectionGroup67.call(this, min, max, personId, ...r));
};

// ======================= 3. Просьба о переводе — обе стороны =======================
// Одна проверка для обеих сторон: можно ли перевести (возраст, тот же тип, кто платит и хватит ли денег).
function schoolWhy342(kid, to) {
 const self = kid === 'self', p = self ? s : kid, a = p?.school, d = typeof schools === 'object' ? schools[to] : null;
 if (!p || !a || !d || fin342(p.age) < 6 || fin342(p.age) >= 18) return T342.move.noParent;
 if (a.type === to) return 'Уже в этой школе';
 const fee = fin342(c().cost) * fin342(d.fee);
 if (self) {
  if (to !== 'public' && !(s.people || []).some(x => x.alive && ['Мать', 'Отец'].includes(x.role))) return T342.move.noParent;
  if (typeof schoolAllowance === 'function' && fee > schoolAllowance()) return 'Родителям это не по карману';
  return '';
 }
 if (fee > 0 && typeof expenseAvailable231 === 'function' && expenseAvailable231() < fee / 12) return 'Не хватает денег на ' + money342(fee / 12) + '/мес.';
 return '';
}
// Почему ребёнок хочет перейти (одни причины для обеих сторон).
function whyMove342(p, to) {
 const a = p?.school; if (!a) return 'other';
 const M = C342.move.ask;
 if (a.type === 'boarding' && to !== 'boarding') return 'home';
 if (a.type === 'private' && to === 'public' && fin342(a.grades, 65) < M.hard) return 'hard';
 if (to === 'private' && fin342(a.grades, 65) >= M.profile) return 'profile';
 if (to === 'boarding') return 'board';
 return 'other';
}
// Ответ родителя героя-ребёнка: близость, тип родителя 289, причина.
function heroParent342() { try { return typeof main298 === 'function' ? main298() : null; } catch (e) { return null; } }
function ptype342(P) { try { return typeof parentType289 === 'function' ? parentType289(P) : 'calm'; } catch (e) { return 'calm'; } }
function askOdds342(P, to) {
 const O = C342.move.odds, why = whyMove342(s, to);
 return r2_342(cl342(O.base + (fin342(P?.bond, 50) - 50) * O.bond + (O.type[ptype342(P)] ?? 0) + (O.why[why] ?? 0), O.lo, O.hi));
}
function heroAsk342(to, run) {
 const P = heroParent342(), T = T342.move;
 if (!P) return run();
 const st = st342(), n = fin342(st.hero[to]?.n), x = askOdds342(P, to), ok = h342('hero|' + to + '|' + t342() + '|' + n) < x;
 if (ok) { delete st.hero[to]; lead342(run, /^Смена школы$/, fill342(T.heroYes, { P })); return; }
 st.hero[to] = { n: n + 1, until: t342() + C342.move.retry };
 rec342(T.heroNoTitle, fill342(pick342(T.heroNo, 'hn|' + to + '|' + t342()), { N: P, P }), 'Детство');
 save(); schoolMenu('self');
}
if (B342.schoolMenu) schoolMenu = function (id = 'self', ...r) {
 if (!on342() || !s || s.dead) return B342.schoolMenu.call(this, id, ...r);
 const self = id === 'self', p = self ? null : living(id);
 if (self && !(s.age < 18 && heroParent342())) return B342.schoolMenu.call(this, id, ...r);
 if (!self && !(p && s.age >= 18 && fin342(p.age) >= C342.kid.age)) return B342.schoolMenu.call(this, id, ...r);
 return patchShow342(t => /^Школа · /.test(String(t)), (t, text, opts) => ({
  opts: opts.map(o => {
   const to = typeOfLabel342(o?.label);
   if (!to || o.disabled) return o;
   const run = o.fn;
   if (!self) return { ...o, fn: () => kidSchool342(id, to, run) };
   const P = heroParent342(), T = T342.move, rr = rd342()?.hero?.[to], wait = rr && fin342(rr.until) > t342() ? rr : null;
   if (wait) { const w = fill342(T.retry, { P, N: P, D: when342(wait.until) }); return { ...o, disabled: true, why: w, hint: w }; }
   const X = Math.round(askOdds342(P, to) * 100) + '';
   return { ...o, hint: fill342(to === 'boarding' ? T.askHintBoard : T.askHint, { P, N: P, X }), fn: () => heroAsk342(to, run) };
  })
 }), () => B342.schoolMenu.call(this, id, ...r));
};
// Ребёнок героя просит сам: куда и почему (только чтение).
function kidAsk342(p, st, t) {
 const M = C342.move.ask, a = p.school; if (!a) return null;
 const age = fin342(p.age), g = fin342(a.grades, 65);
 const sc = st.sch[p.id];
 if (a.type === 'boarding' && sc && sc.type === 'boarding' && t - fin342(sc.t) >= M.homeAfter) return { to: 'public', why: 'home' };
 if (a.type === 'private' && g < M.hard) return { to: 'public', why: 'hard' };
 if (a.type === 'public' && age >= M.profileAge[0] && age <= M.profileAge[1] && g >= M.profile) return { to: 'private', why: 'profile' };
 if (a.type !== 'boarding' && age >= M.boardAge[0] && age <= M.boardAge[1] && fin342(p.inner?.strain) >= M.boardStrain) return { to: 'boarding', why: 'board' };
 return null;
}
function kidsHome342() {
 try { return (s.people || []).filter(p => p.alive && typeof ownChild53 === 'function' && ownChild53(p) && fin342(p.age) >= 6 && fin342(p.age) < 18 && typeof childLocal55 === 'function' && childLocal55(p) && p.school && !jailed342(p)); } catch (e) { return []; }
}
function askMonth342(st, t) {
 const M = C342.move.ask;
 if (s.age < 18) return false;
 for (const p of kidsHome342()) {
  const age = fin342(p.age); if (age < M.age[0] || age > M.age[1]) continue;
  const x = st.ask[p.id] || {}; if ((x.n || 0) >= M.max || t - fin342(x.last, -999) < M.gap || away342(p, t)) continue;
  const w = kidAsk342(p, st, t); if (!w) continue;
  if (h342('askq|' + p.id + '|' + t) >= M.chance * freq342()) continue;
  s.pending.push({ type: 'ask342', n: p.id, to: w.to, why: w.why, t });
  return true;
 }
 return false;
}
function winAsk342(q) {
 const p = living(q.n); if (!p || s.age < 18 || !p.school || fin342(p.age) >= 18) return null;
 const w = kidAsk342(p, st342(), t342()); if (!w || w.to !== q.to) return null;
 const T = T342.move, F = C342.move.fx, d = schools[q.to], fee = fin342(c().cost) * fin342(d?.fee), why = schoolWhy342(p, q.to);
 const tag = 'Семья', title = fill342(T.recTitle, { N: p });
 const opts = [
  { label: fill342(T.go, { K: d.name }), hint: why || (fee > 0 ? fill342(T.goHint, { S: money342(fee / 12) }) : T.goFree), disabled: !!why, why: why || undefined, fn: () => {
   if (schoolWhy342(p, q.to)) return;
   const a = p.school; a.type = q.to; a.country = p.country; a.badTerms = 0; a.grades = clamp(fin342(a.grades, 65) + F.go.grades);
   rel342(p, { affection: F.go.aff });
   const pay = fee > 0 ? ' Ежемесячная плата ' + money342(fee / 12) + '.' : '';
   rec342('Смена школы', fill342(pick342(T.goText, 'ag|' + p.id + '|' + q.t), { N: p, K: d.name }) + pay, 'Образование', true);
  } },
  { label: T.talk, hint: T.talkHint, fn: () => {
   rel342(p, { trust: F.talk.tr });
   if (q.why === 'hard' && p.school) p.school.grades = clamp(fin342(p.school.grades, 65) + F.talk.grades);
   rec342(title, fill342(pick342(T.talkText, 'at|' + p.id + '|' + q.t), { N: p }), tag);
  } },
  { label: T.no, hint: fill342(T.noHint, { N: p }), fn: () => { rel342(p, { trust: F.no.tr, strain: F.no.strain }); rec342(title, fill342(pick342(T.noText, 'an|' + p.id + '|' + q.t), { N: p }), tag); } }
 ];
 return { title: fill342(T.title, { N: p }), text: fill342(T.why[q.why] || T.why.home, { N: p }), opts, shown: () => { const st = st342(), x = st.ask[p.id] ||= { n: 0, last: -999 }; x.n++; x.last = t342(); } };
}

// ======================= 4. Интернат по решению родителя =======================
function boardFit342(P) {
 const B = C342.board;
 if (!P || !s.school || s.age < B.age[0] || s.age > B.age[1] || s.school.type === 'boarding') return false;
 if (s.child289?.run && !s.child289.run.done) return false;
 const ty = ptype342(P); if (ty !== 'strict' && ty !== 'indiff') return false;
 try { if (typeof schoolAllowance !== 'function' || fin342(c().cost) * fin342(schools.boarding.fee) > schoolAllowance()) return false; } catch (e) { return false; }
 return fin342(s.school.grades, 65) < B.grades || fin342(P.tension289) >= B.strain;
}
function boardMonth342(st, t) {
 if (st.board >= C342.board.max) return false;
 const P = heroParent342(); if (!P || away342(P, t) || !boardFit342(P)) return false;
 if (h342('board|' + t) >= C342.board.chance * freq342()) return false;
 s.pending.push({ type: 'board342', n: P.id, t });
 return true;
}
function give342(P) { try { if (typeof give324 === 'function') return give324(P); } catch (e) {} return .3; }
function deal342(P) { try { if (typeof deal324 === 'function') return deal324(P); } catch (e) {} return .5; }
function privOk342() { try { return typeof schoolAllowance === 'function' && fin342(c().cost) * fin342(schools.private.fee) <= schoolAllowance(); } catch (e) { return false; } }
// Смена школы героя — запись «Смена школы» (как schoolMenu: её читает лента «Образование» timeline88).
function setHeroSchool342(type, text) {
 const a = s.school; if (!a) return;
 a.type = type; a.country = s.country; a.badTerms = 0;
 rec342('Смена школы', text + ' ' + (schools[type]?.name || '') + '. Платит семья.', 'Образование', true);
}
function winBoard342(q) {
 const P = living(q.n); if (!P || heroParent342()?.id !== P.id || !boardFit342(P)) return null;
 const T = T342.board, tp = ptype342(P), give = r2_342(give342(P)), deal = r2_342(deal342(P)), o = { N: P, P };
 const strain = (typeof mirror324Cfg === 'object' ? mirror324Cfg.kid.strain : { push: 3, forced: 4, deal: -1 });
 const opts = [
  { label: T.go, hint: T.goHint, fn: () => setHeroSchool342('boarding', fill342(pick342(T.goText, 'bg|' + q.t), o)) },
  { label: T.no, hint: fill342(T.noHint, { ...o, X: Math.round(give * 100) + '%' }), fn: () => {
   if (h342('board|no|' + q.t) < give) { rel342(P, { strain: strain.push }); rec342(T.stayTitle, fill342(pick342(T.stayText, 'bs|' + q.t), o), 'Детство'); }
   else { rel342(P, { strain: strain.forced }); setHeroSchool342('boarding', fill342(T.forcedPre, o) + fill342(pick342(T.goText, 'bg|' + q.t), o)); }
  } }];
 if (privOk342() && s.school.type !== 'private') opts.push({ label: T.deal, hint: fill342(T.dealHint, { ...o, X: Math.round(deal * 100) + '%' }), fn: () => {
  if (h342('board|deal|' + q.t) < deal) { rel342(P, { strain: strain.deal }); setHeroSchool342('private', fill342(pick342(T.dealText, 'bd|' + q.t), o)); }
  else { rel342(P, { strain: strain.push }); setHeroSchool342('boarding', fill342(T.forcedPre, o) + fill342(pick342(T.goText, 'bg|' + q.t), o)); }
 } });
 return { title: T.title, text: fill342(T.text[tp] || T.text.strict, o), opts, shown: () => { st342().board++; } };
}

// ======================= 5. Партнёр уговаривает героя =======================
function backKey342(pid, kind) { return pid + ':' + kind; }
// Инициатива брака от партнёра 316 бросает готовность — обещанный разговор её не бросает (как 275.80 waitMonth27580).
function noRoll342(fn) {
 const H = typeof h316 === 'function' ? h316 : null;
 if (H) h316 = k => /^ini\|marry\|/.test(String(k)) ? 0 : H(k);
 try { return fn(); } finally { if (H) h316 = H; }
}
function backWhy342(P, kind) {
 if (!P || P.alive === false || currentPartner()?.id !== P.id || s.age < 18 || fin342(P.age) < 18) return 'Недоступно';
 let w = '';
 try { w = noRoll342(() => initiativeWhy68(P, kind)) || ''; } catch (e) { w = 'Недоступно'; }
 return w;
}
if (B342.respondInitiative68) respondInitiative68 = function (id, accept, ...r) {
 let q = null, P = null;
 try {
  const z = typeof initiatives68 === 'function' ? initiatives68() : null;
  q = z?.offers.find(x => x.id === id) || null; P = q ? living(q.person) : null;
 } catch (e) { q = null; }
 const was = q?.status;
 const out = B342.respondInitiative68.call(this, id, accept, ...r);
 try {
  if (out && !accept && on342() && q && P && was === 'offered' && q.status === 'declined' && !q.wait27580 && !q.by342
   && C342.back.kinds.includes(q.kind) && currentPartner()?.id === P.id && s.age >= 18 && fin342(P.age) >= 18) {
   const st = st342(), key = backKey342(P.id, q.kind), e = st.back[key] || { n: 0 }, t = t342(), A = C342.back.after;
   if (e.n < C342.back.max && !(fin342(e.rest) > t)) st.back[key] = { ...e, pid: P.id, kind: q.kind, at: t + A[0] + Math.floor(h342('backat|' + key + '|' + t) * (A[1] - A[0] + 1)) };
  }
 } catch (e) { console.error(e); }
 return out;
};
function backMonth342(st, t) {
 for (const [key, e] of Object.entries(st.back)) {
  if (!e || e.at == null || t < e.at) continue;
  const P = living(e.pid);
  if (!P || currentPartner()?.id !== P.id) { delete st.back[key]; continue; }
  if (backWhy342(P, e.kind)) { if (t - e.at > 6) delete e.at; continue; }
  try { if (initiatives68().offers.some(x => x.status === 'offered' && x.person === P.id)) continue; } catch (e2) {}
  s.pending.push({ type: 'back342', n: P.id, kind: e.kind, t });
  return true;
 }
 return false;
}
function calmOdds342(P) {
 const C = C342.back.calm, I = P?.inner || {};
 return r2_342(cl342(C.base + fin342(I.trust, 50) * C.trust + fin342(I.affection, 50) * C.aff - fin342(I.strain) * C.strain, C.lo, C.hi));
}
function accept342(P, kind) {
 const z = initiatives68(), t = t342();
 const q = { id: typeof id16 === 'function' ? id16('initiative68') : 'ini342-' + P.id + '-' + t, person: P.id, kind, status: 'offered', created: t, expires: t + 1, by342: 1 };
 z.offers.push(q);
 return noRoll342(() => respondInitiative68(q.id, true));
}
function causeOf342(kind) { return kind === 'children' ? 'kids' : kind === 'cohabit' ? 'apart' : 'other'; }
function winBack342(q) {
 const P = living(q.n), key = backKey342(q.n, q.kind), e = st342().back[key];
 if (!P || !e || backWhy342(P, q.kind)) return null;
 const T = T342.back, X = calmOdds342(P), o = { N: P }, more = fin342(e.n) + 1 < C342.back.max; // «через год» — не бесконечно
 const opts = [
  { label: T.yes, hint: T.yesHint, fn: () => { delete st342().back[key]; accept342(P, q.kind); } },
  { label: T.firm, hint: fill342(T.firmHint, { ...o, X: String(Math.round(X * 100)) }), fn: () => {
   const calm = h342('back|' + key + '|' + q.t) < X, st = st342();
   st.back[key] = { ...st.back[key], rest: t342() + C342.back.rest };
   if (!calm) rel342(P, { strain: C342.back.firm.strain, trust: C342.back.firm.trust }, causeOf342(q.kind));
   rec342(fill342(T.recTitle, o), fill342(pick342(calm ? T.calm : T.hurt, 'bf|' + key + '|' + q.t), o), 'Отношения');
  } }];
 if (more) opts.push({ label: T.deal, hint: fill342(T.dealHint, o), fn: () => {
  const st = st342(); st.back[key] = { ...st.back[key], at: t342() + C342.back.promise, promise: 1 };
  rec342(fill342(T.recTitle, o), fill342(pick342(T.dealText, 'bd|' + key + '|' + q.t), o), 'Отношения');
 } });
 return { title: fill342(T.title[q.kind], o), text: fill342(pick342(T.text[q.kind], 'bt|' + key + '|' + q.t), o), opts,
  shown: () => { const st = st342(), x = st.back[key]; if (x) { x.n = fin342(x.n) + 1; delete x.at; } } };
}

// ======================= 6. «Предложить ещё поговорить» — уговор с числом =======================
function talkRes342(P, q) {
 if (typeof persuade27586 !== 'function') return null;
 return persuade27586(P, 'stay', { key: 'ini' + q.id, imp: C342.talk.imp, comp: C342.talk.comp });
}
function talk342(id) {
 const z = initiatives68(), q = z.offers.find(x => x.id === id), P = q && living(q.person);
 if (!P || !(typeof initiativeValid68 !== 'function' || initiativeValid68(q))) return false;
 const res = talkRes342(P, q);
 if (!res) return respondInitiative68(id, false);
 if (typeof commitPersuade27586 === 'function') commitPersuade27586(P, res, null);
 const T = T342.talk, o = { N: P };
 if (res.out === 'no') return lead342(() => respondInitiative68(id, true), /^(Вы расстались|Брак завершён)$/, fill342(T.leavePre, o));
 const out = respondInitiative68(id, false);
 if (res.out === 'comp') {
  try { if (typeof q86 === 'function' && typeof cfg27586 === 'object') q86(P).stay = { t: t342(), how: 'pause', until: t342() + fin342(cfg27586.stay?.pause, 3) }; } catch (e) { console.error(e); }
  rec342(fill342(T.pauseTitle, o), fill342(pick342(T.pause, 'tp|' + q.id), o), 'Отношения');
 } else rec342(fill342(T.stayTitle, o), fill342(pick342(T.stay, 'ts|' + q.id), o), 'Отношения');
 try { save(); render(); } catch (e) {}
 return out;
}
if (B342.initiativeMenu68) initiativeMenu68 = function (id, ...r) {
 const z = typeof initiatives68 === 'function' ? initiatives68() : null, q = z?.offers.find(x => x.id === id), P = q && living(q.person);
 if (!on342() || !q || !['divorce', 'breakup'].includes(q.kind) || !P || currentPartner()?.id !== P.id || s.age < 18 || fin342(P.age) < 18 || typeof persuade27586 !== 'function')
  return B342.initiativeMenu68.call(this, id, ...r);
 return patchShow342(() => true, (t, text, opts) => ({
  opts: opts.map(o => {
   if (o?.label !== 'Предложить ещё поговорить' || o.disabled) return o;
   const res = talkRes342(P, q); if (!res) return o;
   const again = res.again && typeof T27586 === 'object' && T27586.hint?.again ? ' · ' + T27586.hint.again : ''; // повтор раньше срока стоит доверия (как 275.86)
   return { ...o, hint: fill342(T342.talk.hint, split342(res.yes, res.comp)) + again, fn: () => talk342(id) };
  })
 }), () => B342.initiativeMenu68.call(this, id, ...r));
};

// ======================= 7. Близкие помогают вашей цели; цель «Чаще видеться» =======================
const helpRoles342 = ['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Брат', 'Сестра'];
function helpers342(what) {
 const H = C342.help, P = typeof currentPartner === 'function' ? currentPartner() : null;
 return (s.people || []).filter(p => {
  if (!p || p.alive === false || p.id === 'player' || fin342(p.age) < 18 || p.country !== s.country || jailed342(p) || away342(p)) return false;
  if (fin342(p.bond) < H.bond || fin342(p.inner?.trust) < H.trust) return false;
  if (what === 'save') return helpRoles342.includes(p.role);
  if (!(helpRoles342.includes(p.role) || p.role === 'Друг' || P?.id === p.id)) return false;
  return !!(p.bio27?.job || p.agency55?.job || (p.occupation && !/пенси|без работы|учёба|учеба|школ/i.test(String(p.occupation))));
 }).sort((a, b) => fin342(b.bond) - fin342(a.bond));
}
function saveLeft342(goal) { try { return typeof need314 === 'function' ? Math.max(0, fin342(need314(goal).need) - fin342(s.cash)) : 0; } catch (e) { return 0; } }
function giftOf342(p, goal) {
 const H = C342.help, left = saveLeft342(goal), cap = fin342(p.privateCash) * H.share;
 let a = Math.min(left, cap);
 if (a >= 1000) { const k = Math.pow(10, Math.floor(Math.log10(a)) - 1); a = Math.floor(a / k) * k; } else a = Math.floor(a);
 return a >= fin342(c().cost) * H.min ? a : 0;
}
function refNow342() { try { return typeof referralPerson === 'function' && !!referralPerson(); } catch (e) { return false; } }
function helpMonth342(st, t) {
 if (s.age < 18 || t - fin342(st.helpT, -999) < C342.help.gap) return false;
 let goals = [];
 try { goals = typeof active296 === 'function' ? active296() : []; } catch (e) { goals = []; }
 for (const g of goals) {
  if (!g || st.help[g.id] != null || !['save', 'work'].includes(g.kind)) continue;
  if (g.kind === 'work' && refNow342()) continue;
  const p = helpers342(g.kind).find(x => g.kind === 'work' || giftOf342(x, g) > 0);
  if (!p || h342('help|' + g.id + '|' + t) >= C342.help.chance * freq342()) continue;
  s.pending.push({ type: 'help342', n: p.id, g: g.id, what: g.kind, t });
  return true;
 }
 return false;
}
function winHelp342(q) {
 const p = living(q.n), g = (typeof active296 === 'function' ? active296() : []).find(x => x.id === q.g);
 if (!p || !g || !helpers342(q.what).includes(p)) return null;
 const T = T342.help, o = { N: p, G: String(typeof name296 === 'function' ? name296(g) : '').toLowerCase() };
 const amt = q.what === 'save' ? giftOf342(p, g) : 0;
 if (q.what === 'save' && !(amt > 0)) return null;
 if (q.what === 'work' && refNow342()) return null;
 const title = fill342(T.recTitle, o), S = money342(amt);
 const opts = [
  { label: fill342(T.yes[q.what], { S }), hint: T.yesHint[q.what], fn: () => {
   if (q.what === 'save') {
    const a = Math.min(amt, fin342(p.privateCash)); if (!(a > 0)) return;
    p.privateCash = fin342(p.privateCash) - a; s.cash = fin342(s.cash) + a;
    rec342(title, fill342(pick342(T.yesText.save, 'hy|' + q.g), { ...o, S: money342(a) }), 'Цели');
   } else {
    p.referralAfter = t342() + 12; s.referral = { id: p.id, expires: t342() + C342.help.refMonths };
    try { for (const x of (s.clock?.tasks || []).filter(x => x.kind === 'search')) { delete x.source; if (typeof sourceSearch === 'function') sourceSearch(x); } } catch (e) {}
    rec342(title, fill342(pick342(T.yesText.work, 'hw|' + q.g), o), 'Цели');
   }
   rel342(p, { affection: 1 });
   try { if (typeof remember === 'function') remember(p, q.what === 'save' ? (p.gender === 'f' ? 'помогла' : 'помог') + ' деньгами с вашей целью' : (p.gender === 'f' ? 'передала' : 'передал') + ' ваше резюме своим знакомым'); } catch (e) {}
  } },
  { label: T.no, hint: fill342(T.noHint, o), fn: () => { rel342(p, { affection: 1 }); rec342(title, fill342(pick342(T.noText, 'hn|' + q.g), o), 'Цели'); } }];
 return { title: fill342(T.title, o), text: fill342(T.text[q.what], { ...o, S }), opts, shown: () => { const st = st342(); st.help[q.g] = t342(); st.helpT = t342(); } };
}
// Цель «Чаще видеться · Имя»: встречи (meeting53), разговоры и поездки (visit, talk), гости (guest323) за год.
try {
 if (typeof goal296 === 'object') { goal296.term.see342 = C342.see.term; goal296.ageMin.see342 = C342.see.age; goal296.window.see342 ??= 24; }
 if (typeof goalTexts296 === 'object') goalTexts296.see342 = { name: '', about: T342.see.about, goal: '', done: T342.see.done, fail: T342.see.fail, gone: T342.see.gone, step: T342.see.step };
} catch (e) { console.error(e); }
function seePerson342(ctx) { return (s.people || []).find(p => p.id === ctx?.pid) || null; }
function livesWith342(p) {
 if (!p) return false;
 try { if (typeof livesWith75 === 'function' && livesWith75(p)) return true; } catch (e) {} // у родителей, у хозяина, партнёр рядом
 const h = s.housing || {};
 if (h.occupant === p.id && h.active !== false) return true;
 if (currentPartner()?.id === p.id && p.cohabit) return true;
 try { if (typeof ownChild53 === 'function' && ownChild53(p) && fin342(p.age) < 18 && childLocal55(p)) return true; } catch (e) {}
 return false;
}
if (B342.textKey296) textKey296 = function (kind, ctx, ...r) { return kind === 'see342' ? 'see342' : B342.textKey296.call(this, kind, ctx, ...r); };
if (B342.word296) word296 = function (kind, ctx, field, ...r) {
 if (kind === 'see342') {
  const p = seePerson342(ctx), N = ctx?.name || p?.name || '';
  if (field === 'name') return fill342(T342.see.name, { N: p || N, nameN: N });
  if (field === 'goal') return fill342(T342.see.goal, { X: String(Math.min(fin342(ctx?.n), fin342(ctx?.need, C342.see.need))), Y: String(fin342(ctx?.need, C342.see.need)) });
  if (field === 'step') return T342.see.step + ' · ' + N;
 }
 return B342.word296.call(this, kind, ctx, field, ...r);
};
if (B342.why296) why296 = function (kind, ctx, o, ...r) {
 const w = B342.why296.call(this, kind, ctx, o, ...r);
 if (w || kind !== 'see342') return w;
 const p = seePerson342(ctx);
 if (!p || p.alive === false) return T342.see.none;
 if (livesWith342(p)) return T342.see.home;
 try { if (active296().some(g => g.key === 'see342:' + p.id)) return T342.see.dup; } catch (e) {}
 return '';
};
if (B342.goalState296) goalState296 = function (goal, ...r) {
 if (!goal || goal.kind !== 'see342') return B342.goalState296.call(this, goal, ...r);
 const p = seePerson342(goal.ctx), N = goal.ctx?.name || p?.name || '';
 if (!p || p.alive === false) return { how: 'gone', N, quiet: !!p && p.alive === false };
 return fin342(goal.ctx?.n) >= fin342(goal.ctx?.need, C342.see.need) ? { how: 'done', N } : null;
};
if (B342.step296) step296 = function (goal, ...r) {
 if (!goal || goal.kind !== 'see342') return B342.step296.call(this, goal, ...r);
 const p = seePerson342(goal.ctx);
 return { label: word296('see342', goal.ctx, 'step'), disabled: !p || p.alive === false, fn: () => { if (p && typeof meetingsMenu53 === 'function') meetingsMenu53(p.id); } };
};
function seeCands342() {
 return (s.people || []).filter(p => {
  if (!p || p.alive === false || p.id === 'player' || livesWith342(p) || jailed342(p)) return false;
  let kin = false;
  try { kin = typeof kinTree27590 === 'function' ? !!kinTree27590(p) : ['Мать', 'Отец', 'Брат', 'Сестра'].includes(p.role); } catch (e) { kin = false; }
  return kin || currentPartner()?.id === p.id || (['Друг', 'Знакомый'].includes(p.role) && fin342(p.bond) >= C342.see.bond);
 }).sort((a, b) => fin342(b.bond) - fin342(a.bond)).slice(0, 10);
}
function setSee342(pid) {
 const p = living(pid); if (!p) return false;
 const goal = typeof setGoal296 === 'function' ? setGoal296('see342:' + p.id, 'see342', { pid: p.id, name: p.name, n: 0, need: C342.see.need }) : null;
 if (!goal) return false;
 save(); setTimeout(goalsMenu296, 0);
 return true;
}
function seeMenu342() {
 if (!s || s.dead) return;
 const T = T342.see, list = seeCands342();
 const opts = list.map(p => { const w = why296('see342', { pid: p.id }); return { label: p.name, hint: w || (typeof kinLabel2757 === 'function' ? kinLabel2757(p) : p.role), disabled: !!w, why: w || undefined, fn: () => setSee342(p.id) }; });
 if (!opts.length) opts.push({ label: T.none, disabled: true });
 opts.push({ label: T342.backBtn, fn: () => goalsMenu296() });
 show(T.pickTitle, fill342(T.pickText, { X: String(C342.see.need) }), opts);
}
if (B342.goalsMenu296) goalsMenu296 = function (...a) {
 if (!on342() || !s || s.dead) return B342.goalsMenu296.apply(this, a);
 return patchShow342(t => t === goalLines296.window, (t, text, opts) => {
  const full = active296().length >= goal296.max;
  const why = s.age < C342.see.age ? goalWhy296.age : full ? fill296(goalLines296.full, { N: goal296.max }) : '';
  const o = { label: T342.see.open, hint: why || T342.see.openHint, disabled: !!why, why: why || undefined, fn: () => seeMenu342() };
  const i = Math.max(0, opts.length - 1);
  return { opts: [...opts.slice(0, i), o, ...opts.slice(i)] };
 }, () => B342.goalsMenu296.apply(this, a));
};
// Счёт встреч: дело закончилось с этим человеком.
function seePid342(t) { return t?.kind === 'meeting53' ? t.person53 : (t?.kind === 'visit' || t?.kind === 'talk') ? t.targetId : t?.kind === 'guest323' ? t.guest323 : null; }
if (B342.finishTask) finishTask = function (t, ...r) {
 const pid = seePid342(t), was = pid ? t.state : null; // состояние читаем только у встреч: геттер чужого дела не трогаем
 const out = B342.finishTask.call(this, t, ...r);
 try {
  if (pid && was !== 'completed' && t.state === 'completed' && s && !s.dead && typeof active296 === 'function') {
   const g = active296().find(x => x.key === 'see342:' + pid);
   if (g && g.ctx) g.ctx.n = fin342(g.ctx.n) + 1;
  }
 } catch (e) { console.error(e); }
 return out;
};

// Ваша поездка к человеку (travel52 с visit62 — «Съездить в гости · Город») — тоже встреча: считается, когда поездка
// закончилась (travelEndMonth52 ставит visitDone62).
function seeCount342(pid) {
 try { const g = typeof active296 === 'function' ? active296().find(x => x.key === 'see342:' + pid) : null; if (g && g.ctx) g.ctx.n = fin342(g.ctx.n) + 1; } catch (e) { console.error(e); }
}
const B342trip = typeof travelEndMonth52 === 'function' ? travelEndMonth52 : null;
if (B342trip) travelEndMonth52 = function (...a) {
 let before = null;
 try { before = new Set((typeof travel52 === 'function' ? travel52().trips : []).filter(t => t && t.visit62 && t.visitDone62).map(t => t.id)); } catch (e) { before = null; }
 const out = B342trip.apply(this, a);
 try { if (before && s && !s.dead) for (const t of travel52().trips) if (t && t.visit62 && t.visitDone62 && t.status === 'completed' && !before.has(t.id)) seeCount342(t.visit62); } catch (e) { console.error(e); }
 return out;
};

// ======================= 8. Человек сам просится в гости =======================
function visitCands342(t) {
 if (s.age < 18 || typeof guestWhy323 !== 'function') return [];
 const V = C342.visit, st = rd342();
 return (s.people || []).filter(p => {
  if (!p || p.alive === false || p.id === 'player' || fin342(p.age) < 18) return false;
  if (fin342(p.bond) < V.bond || fin342(p.inner?.trust) < V.trust) return false;
  let kin = false; try { kin = typeof kin323 === 'function' ? kin323(p) : false; } catch (e) {}
  if (!kin && p.role !== 'Друг') return false;
  if (t - fin342(st?.visit?.[p.id], -999) < V.gap) return false;
  try { if (typeof archived27527 === 'function' && archived27527(p)) return false; } catch (e) {}
  return !guestWhy323(p) && !(typeof payWhy323 === 'function' && payWhy323(p, false));
 }).sort((a, b) => fin342(b.bond) - fin342(a.bond));
}
function visitMonth342(st, t) {
 const p = visitCands342(t)[0];
 if (!p || h342('visit|' + p.id + '|' + t) >= C342.visit.chance * freq342()) return false;
 s.pending.push({ type: 'visit342', n: p.id, t });
 return true;
}
function visitBusy342(p) {
 rec342(fill342(T342.visit.noTitle, { N: p }), fill342(pick342(T342.visit.busyText, 'vb|' + p.id + '|' + t342()), { N: p }), 'Общение');
 try { save(); render(); } catch (e) {}
}
function visitGo342(p) {
 const C = C323.guest, S = hosp323(), label = 'Гости · ' + p.name, tk = t342();
 const go = () => {
  if (guestWhy323(p) || payWhy323(p, false)) return;
  if (!spend231(S, 'Гости · угощение')) return;
  const gf = guestFare323(p);
  if (gf > 0) p.privateCash = fin342(p.privateCash) - gf;
  task16('guest323', label, C.months, { guest323: p.id, cost323: S, fare323: 0, gfare323: gf, gcc323: p.country, t0323: t342(), cc323: s.country, ask342: 1 }, C.hours);
  const g = st323().guest; g[p.id] = { t: tk, n: fin342(g[p.id]?.n) + 1, until: 0 };
  rec342(fill342(T342.visit.yesTitle, { N: p }), fill342(pick342(T342.visit.yesText, 'vy|' + p.id + '|' + tk), { N: p }), 'Общение');
 };
 // Отказ в окне «Неделя не сходится» — тот же ответ «не сейчас», но по делу: без обиды (просьба уже потрачена — ответ дан).
 if (typeof gate276 === 'function' && !gate276({ label, hours: C.hours, area: 'plans', go, back: () => visitBusy342(p) })) return false;
 go(); save(); render(); return true;
}
function winVisit342(q) {
 const p = living(q.n);
 if (!p || typeof guestWhy323 !== 'function' || guestWhy323(p) || payWhy323(p, false)) return null;
 const T = T342.visit, o = { N: p };
 const opts = [
  { label: T.yes, hint: fill342(T.yesHint, { ...o, S: money342(hosp323()) }), fn: () => visitGo342(p) },
  { label: T.no, hint: fill342(T.noHint, o), fn: () => { rel342(p, { affection: -1 }); rec342(fill342(T.noTitle, o), fill342(pick342(T.noText, 'vn|' + p.id + '|' + q.t), o), 'Общение'); } }];
 return { title: fill342(T.title, o), text: fill342(pick342(T.text, 'vt|' + p.id + '|' + q.t), o), opts, shown: () => { st342().visit[p.id] = t342(); } };
}

// ======================= Месяц и окна =======================
function snap342(st, t) {
 for (const p of kidsHome342()) { const x = st.sch[p.id]; if (!x || x.type !== p.school.type) st.sch[p.id] = { type: p.school.type, t }; }
}
function waits342() { return waitsRe342(/342$/); }
function month342() {
 if (!s || s.dead || !s.clock || !on342()) return;
 const st = st342(), t = t342();
 if (st.mt === t) return;
 st.mt = t;
 snap342(st, t);
 // Мягкий вход: первый месяц (новая жизнь, старое сохранение, продолжение 274) — только снимок.
 if (st.init == null) { st.init = t; return; }
 if (waits342() || t - fin342(st.last, -99) < C342.gap) return;
 const fam = waitsRe342(famRe342);
 if (!fam && (askMonth342(st, t) || boardMonth342(st, t))) return;
 if (backMonth342(st, t)) return;
 if (helpMonth342(st, t)) return;
 visitMonth342(st, t);
}
if (B342.autonomousMonth) autonomousMonth = function (...a) {
 const out = B342.autonomousMonth.apply(this, a);
 try { month342(); } catch (e) { window.__err342 = String(e && e.stack || e); console.error(e); }
 return out;
};
const win342 = { ask342: winAsk342, board342: winBoard342, back342: winBack342, help342: winHelp342, visit342: winVisit342 };
function openWin342(q) {
 const skip = () => {
  s.pending.shift(); save();
  if (s.pending.length) return resolvePending();
  if (!$('#modal').open && typeof settleChoice === 'function') { window.__gateRestore277 = 1; try { settleChoice(); } finally { window.__gateRestore277 = 0; } return; }
  render();
 };
 if (!s || s.dead || !on342()) return skip();
 let v = null;
 try { st342(); v = win342[q.type]?.(q) || null; } catch (e) { window.__err342 = String(e && e.stack || e); console.error(e); v = null; }
 if (!v) return skip();
 try { if (q.shown342 == null) { q.shown342 = t342(); v.shown?.(); } st342().last = t342(); } /* лимиты — при первом показе: окно, закрытое «×» и открытое снова, попытку не тратит */ catch (e) { console.error(e); }
 const opts = v.opts.map(o => ({ ...o, fn: () => { if (s.pending[0] !== q) return; s.pending.shift(); try { o.fn?.(); } catch (e) { window.__err342 = String(e && e.stack || e); console.error(e); } } }));
 return show342(v.title, v.text, opts);
}
// Продолжение жизни: зеркальные ходы прежнего героя новому не переходят.
if (B342.transformLife274) transformLife274 = function (F, O, ...r) {
 const out = B342.transformLife274.call(this, F, O, ...r);
 try { if (F && F !== O && F.mirror342) delete F.mirror342; } catch (e) { console.error(e); }
 return out;
};
