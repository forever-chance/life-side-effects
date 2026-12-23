// 423 «Мёртвые окна». Продолжение 395: виды окон очереди, которые игра больше не ставит, — в список dead395
// (fixes395.js снимает их из s.pending и из отложенных шлюза 277b при открытии жизни, шаг open27569).
//   preparedGoal — «Подготовка завершена» долгого плана (clock.js): ставилось концом дела assign('goal').
//                  Долгие планы сняла 65 (retirePlans65: цели — abandoned, дела goal — в архив), вкладка «Планы»
//                  с кнопками целей не рисуется (setTab('plans') нажатием с 275.76 открывает «Обязательства»,
//                  а при tab==='plans' экрана целей нет), новых целей и дел goal не бывает. Создание и
//                  обработчик в clock.js и строка pendingClass277 убраны в 423.
//   move         — «Переехать: Страна?» старого пути migrate() (game.js) и цели переезда (chapter.js).
//                  migrate() зовёт только action('move'), а кнопок action(…) на экране нет ни на одной вкладке;
//                  цель переезда недостижима, как и preparedGoal. С 16 окно и так не открывалось: trajectory16.js
//                  перехватывал его записью «Старый маршрут требует документов». Строка pendingClass277 убрана;
//                  обработчики в game.js и chapter.js оставлены — их строки проверяет verify27583 (275.83).
// Новый мёртвый вид — сюда (или в dead395), потом обработчик и строки таблиц.
const dead423 = ['preparedGoal', 'move'];
try {
  if (typeof dead395 !== 'undefined' && Array.isArray(dead395)) for (const k of dead423) if (!dead395.includes(k)) dead395.push(k);
} catch (e) { console.error(e); }
// Режим 'ls': активную жизнь saves.js открыл раньше; fixes395 уже прошёл по прежнему списку — проходим ещё раз.
try { if (typeof s !== 'undefined' && s && s.clock && typeof clean395 === 'function') clean395(); } catch (e) { console.error(e); }
