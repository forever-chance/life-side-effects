/* 562: «Красные тесты» — точечные правки игры, которые нашлись за красными тестами.
   Травма 315: приглашение бывших коллег «вести группы» искало вакансию первой профессии teach в рынке города, а доска 305
   показывает не все профессии направления за квартал — подсказка обещала приглашение, а его не было. Теперь приглашение
   пробует профессии teach группы по очереди (541 поставила «Педагога по танцу» первым, хореограф — запасной). */
(function(){
 if (typeof teachOffer315 !== 'function') return;
 const has562 = id => typeof profession16 === 'function' && !!profession16(id);
 const B562 = teachOffer315;
 teachOffer315 = function (K, pid, ex, q) {
  if (B562(K, pid, ex, q)) return true;
  for (const id of K && K.teach || []) if (id !== pid && has562(id) && B562(K, id, ex, q)) return true;
  return false;
 };
})();

/* 562: прокрутка панелей. Панели запоминают и ставят прокрутку сами (capturePanels / restorePanels), а после restorePanels
   обёртки отрисовки ещё дописывают в карточки людей подписи («близость», «Живёт:» 393.4) и классы шкал 393.9. Браузер «якорил»
   прокрутку к видимому месту и прибавлял высоту дописанного — левая панель уползала вниз на ~130 px с каждой отрисовкой
   (каждое нажатие). Якорь прокрутки у панелей выключен: позицию держит restorePanels. */
(function(){
 if (typeof document === 'undefined' || document.getElementById('fixes562css')) return;
 const st = document.createElement('style'); st.id = 'fixes562css';
 st.textContent = '[data-panel]{overflow-anchor:none}';
 (document.head || document.documentElement).appendChild(st);
})();

/* 562: вакансии после перезагрузки. careers272 возвращает на места вакансии, которые после отклика заменила новая
   публикация, — но сравнивает список внутри своей обёртки, а поздние обёртки makeVacancies16 (доска 305, рынки пачек
   профессий 441/488/490/491, удалённые вакансии 275.73 …) режут и переставляют итог. Позиции расходились, keepReplaced272
   молча отступал: после перезагрузки страницы возвращалась вакансия, на которую уже откликнулись, а новая пропадала.
   Здесь то же сравнение — по итоговому списку, после всей цепочки, и только для новых публикаций. */
(function(){
 if (typeof makeVacancies16 !== 'function' || typeof keepReplaced272 !== 'function') return;
 const B = makeVacancies16;
 makeVacancies16 = function (...args) {
  const x = typeof path16 === 'function' ? path16() : null;
  if (!x) return B.apply(this, args);
  const prev = Array.isArray(x.vacancies) ? x.vacancies.slice() : null, prevKey = x.marketKey ?? x.careerMarket45 ?? null;
  const out = B.apply(this, args);
  if (prev && prevKey && x.marketKey === prevKey && Array.isArray(x.vacancies) && x.vacancies.length === prev.length) {
   /* только новые публикации replaceVacancy23 (id vacancy23…): иначе после обновления правил рынка (язык вакансий 279.1.2 и т. п.)
      вернулся бы весь прежний список */
   const next = x.vacancies, prevIds = new Set(prev.map(v => v?.id)), nextIds = new Set(next.map(v => v?.id));
   for (let i = 0; i < prev.length; i++) {
    const a = prev[i], b = next[i];
    if (a && b && a.id !== b.id && /^vacancy23/.test(String(a.id)) && !nextIds.has(a.id) && !prevIds.has(b.id)) next[i] = a;
   }
  }
  return out;
 };
})();

/* 562: строка «Не хватает» «Нужен стаж: 2 года — …» (ворота стажа 305) была без кнопки и без даты — на экране она выглядела
   кнопкой, но ничего не делала. Теперь у неё кнопка «Как стать · Профессия» — путь в профессию 321 со шагом стажа. */
(function(){
 if (typeof jobNeed273 !== 'function' || typeof pathMenu321 !== 'function') return;
 const B = jobNeed273;
 jobNeed273 = function (w, v, p, ...rest) {
  const r = B.call(this, w, v, p, ...rest);
  try {
   if (typeof w === 'string' && /^Нужен стаж/.test(w) && v && p && r && !r.fix && !r.when)
    return { ...r, text: r.text || w, fix: { label: 'Как стать · ' + p.title, hint: 'стаж и шаги пути', fn: () => pathMenu321(p.id, v.country, () => jobDetails16(v.id), 'Назад к вакансии') } };
  } catch (e) { console.error(e); }
  return r;
 };
})();

/* 562: вопрос 407 «Как найти творческого агента?» вёл в окно «Творческий агент» к кнопке «Найти агента»; с 554 окно —
   «Творческие агенты», кнопки — по направлениям («Театральный агент · согласится 30%»). Проводник останавливался
   на втором шаге («Сначала закройте это окно»). Шаг и цель принимают оба окна. */
(function(){
 if (typeof faq404Q === 'undefined' || !Array.isArray(faq404Q)) return;
 const q = faq404Q.find(x => x && x.id === 'agent');
 if (!q) return;
 for (const st of q.steps || []) if (st && st.at && Array.isArray(st.at.win) && st.at.win.includes('^Творческий агент')) st.at.win = ['^Творческий агент', '^Творческие агенты'];
 if (q.end && q.end.t && q.end.t.label === '^Найти агента') q.end.t.label = '^(Найти агента|Театральный агент|Киноагент|Музыкальный агент) ·';
 if (q.steps && q.steps[1] && q.steps[1].x === 'В списке найдите «Творческий агент».') q.steps[1].x = 'В списке найдите «Творческий агент» — там агенты по направлениям.';
})();
