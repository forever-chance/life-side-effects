# Замена портретов — план (17.12)

Владелица (17.12): «хочу заменить эти портреты, мне не нравится, как у них нарисованы возраста, и вообще выходит какой-то
разнобой. Я буду генерить тебе новые и ты будешь постепенно менять их по принципу наиболее похожих».

## Что заменяем

Архив владелицы «Новая папка.zip» — 132 картинки стадии «16–39» (adult.webp) и одна «40–59». По сверке с portraits34
(перцептивный хеш 16×20) это 130 портретов игры. Две картинки совпали неточно: «копия 127» ближе всего к portrait-1-08,
«копия 130» — к portrait-5-05 (у 5-05 тогда две картинки); «mature.webp» — portrait-za-163-08 (стадия 40–59). Уточнить у
владелицы при первой замене этих двух.

Портреты: portrait-1-06 portrait-1-07 portrait-1-08 portrait-1-09 portrait-1-10 portrait-2-04 portrait-2-06 portrait-2-09 portrait-3-01 portrait-3-02 portrait-3-03 portrait-3-04 portrait-3-05 portrait-3-06 portrait-3-07 portrait-3-08 portrait-3-09 portrait-4-01 portrait-4-03 portrait-4-04 portrait-4-06 portrait-4-07 portrait-4-08 portrait-4-09 portrait-4-10 portrait-5-01 portrait-5-02 portrait-5-04 portrait-5-05 portrait-5-06 portrait-5-07 portrait-5-09 portrait-au-104-01 portrait-au-105-02 portrait-au-232-1-2 portrait-au-232-1-4 portrait-au-232-2-1 portrait-au-232-2-2 portrait-au-232-2-4 portrait-au-237-1-1 portrait-au-237-1-3 portrait-au-237-1-4 portrait-au-237-1-5 portrait-au-237-2-1 portrait-au-237-2-2 portrait-au-237-2-3 portrait-au-237-2-5 portrait-eg-162-10 portrait-eg-163-04 portrait-eg-164-02 portrait-eg-164-06 portrait-eg-164-08 portrait-f-109-01 portrait-f-110-01 portrait-id-103-01 portrait-id-163-05 portrait-id-226-1-1 portrait-id-226-1-2 portrait-id-226-1-4 portrait-id-226-1-5 portrait-id-226-2-1 portrait-id-226-2-4 portrait-id-226-2-5 portrait-id-227-1-4 portrait-id-227-2-1 portrait-id-227-2-4 portrait-id-227-2-5 portrait-in-102-01 portrait-in-131-01 portrait-in-163-03 portrait-in-164-04 portrait-in-164-10 portrait-it-101-01 portrait-it-134-01 portrait-it-163-01 portrait-it-228-1-4 portrait-it-228-1-5 portrait-it-228-2-1 portrait-it-228-2-3 portrait-it-228-2-4 portrait-it-230-1-1 portrait-it-230-1-2 portrait-it-230-1-3 portrait-it-230-1-4 portrait-it-230-2-1 portrait-it-230-2-2 portrait-it-230-2-3 portrait-it-230-2-4 portrait-it-230-2-5 portrait-ma-103-01 portrait-ma-130-01 portrait-ma-229-1-1 portrait-ma-229-1-3 portrait-ma-229-1-4 portrait-ma-229-2-5 portrait-mixed-231-1-2 portrait-mixed-231-1-4 portrait-mixed-231-2-1 portrait-mixed-231-2-3 portrait-mixed-231-2-5 portrait-mixed-236-1-2 portrait-mixed-236-1-4 portrait-mixed-236-2-1 portrait-mixed-236-2-5 portrait-no-105-02 portrait-no-162-05 portrait-no-163-04 portrait-no-164-02 portrait-no-164-08 portrait-no-164-10 portrait-pl-102-01 portrait-pl-162-06 portrait-pl-230-1-2 portrait-pl-230-1-3 portrait-pl-230-1-4 portrait-pl-230-2-3 portrait-pl-230-2-4 portrait-pl-230-2-5 portrait-th-101-01 portrait-th-235-1-2 portrait-th-235-1-4 portrait-th-235-2-1 portrait-th-235-2-3 portrait-th-235-2-5 portrait-tr-131-01 portrait-tr-163-04 portrait-tr-233-1-2 portrait-tr-233-2-1 portrait-tr-233-2-3 portrait-za-101-01

## Как меняем

1. Владелица присылает новые листы возрастов (семь стадий одного человека, промт — style-prompt-0312.md, раздел
   «Лист возрастов одного человека»).
2. Для каждого нового листа выбираем из оставшихся в списке самый похожий старый портрет: пол обязательно, тон кожи,
   цвет и фактура волос, длина и причёска, очки, борода и усы, украшения; происхождение каталога (portraitCatalog33) —
   в последнюю очередь.
3. Лист режется в папку старого портрета (tools/portraits27550_cut.py, правило 275.58 «лист владелицы — перерисовка: в его
   папку, не новой записью»), проверка tools/portrait_scrap27520.py --check и portrait_edge27572.py --check, у портрета
   поднимается imageVersion. Люди с этим портретом в старых сохранениях сразу видят новый рисунок, id не меняется.
4. Строки этого id в таблицах детских стадий 275.38 / 275.40 / 275.49 и в portraitTopCut27549 снимаются (новый лист
   нарисован по возрастам), после осмотра всех семи стадий.
5. Здесь же — журнал: какой новый лист → какой старый id, дата, сборка. Замены идут пачками точечных сборок 275.x.

## Журнал замен

(пусто)
