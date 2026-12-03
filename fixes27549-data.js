'use strict';
/* 275.49: «Портреты по возрасту — полный осмотр». Все 184 портрета × 7 стадий осмотрены глазами (контактные листы — в отчёте
   сборки, сводка — docs/plans/portraits/audit-0312.md). Таблица portraitAges27549 — по id: что показывать на стадии вместо своей
   картинки этой стадии, если своя на вид не того возраста:
     'baby' / 'toddler' / 'child' — своя картинка соседней (младшей) стадии: тот же человек, на вид подходящего возраста;
     'o' — картинка этой же стадии у другого портрета с той же внешностью (portraitPool27549: пол, тон кожи и цвет волос обязательны,
           дальше очки portraitScore27540); донор — только тот, у кого своя картинка этой стадии не в таблице.
   Ключи стадий: baby (0–2), toddler (3–5), child (6–9), teen (10–15). Взрослые стадии таблица не меняет (подмена взрослого лица
   на чужое хуже, чем «моложавость»; спорные взрослые — в audit-0312.md). Строка этой таблицы для стадии важнее строк 275.38 и 275.40. */
const portraitAges27549={
 // ── 275.54, жалоба 03.12: у героини 0 лет (pl-102-01, рыжая, серьги) «0–2» нарисована девочкой лет 7, все детские стадии старше своих
 'portrait-pl-102-01':{baby:'o',toddler:'o',child:'baby',teen:'child'}, // своя «0–2» на вид 7 — на 6–9; «3–5» на вид 10, «6–9» на вид 12
 // и остальные, у кого «0–2» на вид 5 лет и старше или «3–5» на вид 9–12 (осмотр 275.54; «0–2» на вид 3–4 года — стиль серий, оставлены)
 'portrait-it-228-1-4':{baby:'o',toddler:'o',child:'baby',teen:'toddler'}, // «0–2» на вид 8 с голым плечом, «3–5» на вид 12, «10–15» на вид 17
 'portrait-it-228-2-1':{toddler:'baby',child:'toddler'},    // «3–5» на вид 9, «6–9» на вид 12; своя «0–2» на вид 4 годится на «3–5»
 'portrait-it-228-2-3':{baby:'o',toddler:'o',child:'baby'}, // «0–2» на вид 6 (шарф, чёлка), «3–5» на вид 10 с серьгой
 'portrait-it-228-2-4':{toddler:'baby',child:'toddler',teen:'child'}, // «3–5» на вид 9, «6–9» на вид 13, «10–15» на вид 16 с наушниками
 'portrait-no-100-01':{baby:'o',toddler:'baby'},            // «0–2» с бантом на вид 5–6; на «3–5» годится она сама
 'portrait-no-105-02':{toddler:'baby',child:'toddler'},     // «3–5» в худи на вид 11, «6–9» на вид 13
 'portrait-in-131-01':{toddler:'baby',child:'toddler'},     // «3–5» с серьгой на вид 10, «6–9» на вид 15
 'portrait-za-300-1-1':{child:'toddler',teen:'child'},      // «6–9» с косами на вид 14, «10–15» на вид 17
 // ── жалоба 02.12 и девочки 162–164: «10–15» взрослая (макияж, крупные серьги, татуировка), у многих срезана макушка
 'portrait-eg-164-07':{teen:'toddler'},
 'portrait-id-163-05':{teen:'child'},
 'portrait-pl-163-05':{teen:'child'},
 'portrait-au-163-03':{teen:'child'},
 'portrait-in-163-03':{teen:'child'},
 'portrait-eg-164-01':{teen:'child'},
 'portrait-eg-164-03':{teen:'toddler'},
 'portrait-eg-164-09':{child:'o',teen:'toddler'},        // и «3–5» (её 275.38 давал на 6–9) — на вид 13–14
 'portrait-no-164-03':{teen:'child'},
 'portrait-no-164-09':{teen:'child'},
 'portrait-za-164-01':{child:'o',teen:'toddler'},        // «3–5» с крупными кольцами на 6–9 — на вид 14
 'portrait-za-164-03':{baby:'o',toddler:'o',child:'o',teen:'o'}, // все детские стадии с подводкой и губами, «0–2» на вид 7; платиновые волосы взрослой — крашеные, в каталоге «тёмные», донор — тёмные
 'portrait-za-164-05':{teen:'child'},
 'portrait-za-164-07':{teen:'toddler'},
 'portrait-za-164-09':{teen:'child'},
 'portrait-in-164-07':{teen:'child'},
 // ── мальчики 162–164: «0–2» нарисована школьником (275.38 считал её ребёнком 4–8 и отдавал и на 3–5), «10–15» — на 17–19
 'portrait-eg-162-10':{baby:'o',toddler:'o',teen:'o'},   // «0–2» на вид 11
 'portrait-eg-163-04':{baby:'o',toddler:'o',teen:'o'},   // «0–2» на вид 11
 'portrait-pl-162-06':{baby:'o',toddler:'o'},            // «0–2» в очках и шарфе, на вид 8–10
 'portrait-it-163-01':{baby:'o',toddler:'o'},            // «0–2» на вид 8–9
 'portrait-no-163-04':{baby:'o',toddler:'o'},            // «0–2» в очках и свитере, на вид 8
 'portrait-za-163-08':{baby:'o',toddler:'o'},            // «0–2» с выбритым узором и серьгой, на вид 9
 'portrait-no-164-10':{baby:'o',toddler:'o'},            // «0–2» на вид 7
 'portrait-no-162-05':{baby:'o'},                        // «0–2» с заколками и шарфом, на вид 6–7 (на 3–5 — годится)
 'portrait-eg-164-08':{baby:'o'},                        // «0–2» на вид 6
 'portrait-in-164-04':{baby:'o',teen:'toddler'},         // «0–2» на вид 6–7; «10–15» на 17
 'portrait-eg-164-02':{baby:'o',teen:'child'},           // «0–2» на вид 5; «10–15» на 17–19 и срезана по темени
 'portrait-eg-164-06':{teen:'child'},                    // «10–15» на 17
 'portrait-no-164-02':{teen:'o'},                        // «10–15» на 17–18, своя «3–5» и «6–9» — на 14–15
 'portrait-no-164-08':{teen:'o'},                        // то же
 'portrait-za-164-04':{child:'o'},                       // «3–5» в очках на 6–9 — на вид 12
 // ── серии 1–5 и 100–237: детство «сдвинуто» на стадию старше (в «3–5» — школьник, в «6–9» — подросток)
 'portrait-2-06':{toddler:'o',child:'o'},                // «3–5» на вид 11–13, «6–9» — 15
 'portrait-5-05':{baby:'o',toddler:'baby',child:'toddler',teen:'child'}, // «0–2» на 5, «3–5» на 9, «6–9» на 13, «10–15» на 16
 'portrait-2-09':{toddler:'baby',child:'toddler'},       // «3–5» на 9, «6–9» на 12
 'portrait-th-101-01':{toddler:'o',child:'toddler',teen:'child'}, // «0–2» младенец; «3–5» на 9–10, «6–9» на 13, «10–15» на 16–17
 'portrait-id-103-01':{baby:'o',toddler:'baby',child:'toddler'}, // «0–2» на 5–6, «3–5» на 9–10, «6–9» на 12
 'portrait-za-101-01':{toddler:'baby',child:'toddler'},  // «3–5» на 9, «6–9» на 12
 'portrait-f-109-01':{toddler:'baby',child:'baby',teen:'child'}, // «10–15» почти та же, что «16–39»; «3–5» срезана сверху
 'portrait-f-110-01':{baby:'o',toddler:'baby',child:'toddler'}, // «0–2» на 6–7, «3–5» на 9–10
 'portrait-id-226-2-5':{toddler:'baby',child:'toddler'}, // «3–5» в толстовке на 9–10
 'portrait-id-227-2-1':{baby:'o',toddler:'baby',child:'toddler'}, // «0–2» на 6–7
 'portrait-it-228-1-5':{baby:'o',toddler:'baby',child:'baby',teen:'toddler'}, // в пиджаке: «0–2» на 6, «3–5» на 11, «6–9» на 14, «10–15» на 17
 'portrait-ma-229-1-3':{baby:'o',toddler:'o',child:'toddler',teen:'child'}, // «0–2» со взрослым лицом, «3–5» на 10
 'portrait-it-230-2-5':{toddler:'baby',child:'toddler',teen:'child'}, // «3–5» на 10, «6–9» на 13, «10–15» на 17
 'portrait-mixed-231-2-1':{baby:'o',toddler:'baby',child:'toddler',teen:'child'}, // «0–2» на 6–7, «3–5» на 10
 'portrait-au-232-1-2':{toddler:'baby',child:'toddler',teen:'child'}, // «3–5» на 9, «6–9» на 12, «10–15» на 16
 'portrait-au-232-1-4':{toddler:'baby',child:'toddler'}, // «3–5» на 9
 'portrait-au-232-2-2':{baby:'o',toddler:'baby',child:'toddler'}, // «0–2» на 6
 'portrait-tr-233-1-2':{baby:'o',toddler:'baby',child:'toddler',teen:'child'}, // «0–2» на 5–6, «3–5» на 9
 'portrait-mixed-236-1-2':{toddler:'o',child:'toddler',teen:'child'}, // «0–2» младенец; «3–5» на 9, «6–9» на 13, «10–15» на 17
 'portrait-mixed-236-1-3':{toddler:'o',child:'toddler',teen:'child'}, // то же у девочки
 'portrait-mixed-236-1-4':{toddler:'o',child:'toddler',teen:'child'}, // то же
 'portrait-mixed-236-2-1':{child:'toddler'},             // «6–9» на 13
 'portrait-au-237-2-1':{child:'toddler',teen:'child'},   // «6–9» на 13, «10–15» на 17
 'portrait-4-08':{child:'toddler',teen:'child'},         // «6–9» на 12–13, «10–15» на 17
 'portrait-5-02':{teen:'child'}                          // «10–15» на 17–18
};
/* Файлы, у которых верх головы срезан при нарезке листа (волосы упираются в верхний край на 15 % ширины кадра и больше; в самом
   файле макушки нет, восстановить не из чего). Детям их больше не показывают (таблица выше); на взрослых стадиях верхний край
   растворяется мягкой маской (CSS mask-image) — без жёсткого среза, как пиксельная россыпь у нижнего края. */
/* Доноры, у которых своя «10–15» выглядит на 17 (au-105-02 — взрослая челюсть): на 10–15 лет не берутся. */
const portraitTeenSkip27549=['portrait-au-105-02'];
const portraitTopCut27549=['za-164-04/mature','za-164-04/senior','za-164-04/teen','eg-164-02/mature','eg-164-02/teen','eg-164-02/senior','eg-164-07/mature','eg-164-07/senior','eg-164-07/teen','id-163-05/senior','id-163-05/mature','id-163-05/teen','3-03/adult','3-03/senior','eg-164-01/teen','eg-164-01/mature','eg-164-01/senior','1-04/adult','1-04/mature','eg-164-08/teen','eg-164-08/mature','eg-164-08/senior','in-164-10/mature','in-164-10/senior','in-164-10/teen','no-164-03/mature','no-164-03/senior','no-164-03/teen','za-164-07/mature','za-164-07/teen','za-164-01/mature','za-164-01/teen','za-164-01/senior','no-164-10/mature','no-164-10/senior','2-09/adult','in-164-07/senior','in-164-07/mature','in-102-01/mature','f-109-01/toddler','za-164-05/teen'];
