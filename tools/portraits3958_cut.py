#!/usr/bin/env python3
"""395.8, 395.9 и 395.11: нарезка листов владелицы (прозрачный фон, 7 возрастов: 4 сверху, 3 снизу; или 6 на листе + отдельная «16–39»)
на стадии portraits34/<id>/<стадия>.webp — тем же способом, что в 392.

  python3 tools/portraits3958_cut.py ПАПКА_С_ЛИСТАМИ [--out ПАПКА] [--only ИМЯ_ЛИСТА]   (нужны Pillow, numpy, scipy)

Фигуры — связные области альфы (альфа >= 40, расширение на 14 px, чтобы пиксельные крошки остались с фигурой),
мелкие куски и полупрозрачная дымка — к ближайшей фигуре. Альфа < 12 — фон (у листов ChatGPT вокруг фигур бледная дымка),
альфа >= 250 — 255. Лист на белом фоне (02_08) — белое от края кадра становится прозрачным (cutout из 275.50).
Порядок: верхний ряд слева направо, потом нижний. Поля 6 px, высота до 480, webp quality 90 / alpha 100.
Листы в репозиторий не кладутся (как в 392), сюда — только сопоставление «лист → портрет».
"""
import os, sys, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOP7 = ['baby', 'toddler', 'child', 'teen']
BOT7 = ['adult', 'mature', 'senior']
TOP6 = ['baby', 'toddler', 'child']
BOT6 = ['teen', 'mature', 'senior']

# лист -> (id портрета, раскладка); 'single' — один человек на листе (отдельная «16–39» к листу из шести)
SHEETS = {
    'Portrait_02_08_reset_v2.png': ('portrait-1-07', 7),
    'Portrait_02_09_ages_v6.png': ('portrait-1-09', 7),
    'Portrait_02_10_ages.png': ('portrait-3-08', 7),
    'Portrait_03_01_ages_v5.png': ('portrait-id-226-2-5', 7),
    'Portrait_03_05_ages_v3.png': ('portrait-3-09', 7),
    'Portrait_05_01_ages_v2.png': ('portrait-mixed-236-2-1', 7),
    'Portrait_05_03_ages_v2.png': ('portrait-in-164-08', 7),
    'Portrait_05_05_ages.png': ('portrait-ru-300-1-10', 7),  # новый: на старые не ложится (светлокожих мужчин русского происхождения в каталоге — один)
    'Portrait_05_06_ages.png': ('portrait-tr-233-2-1', 7),
    'Portrait_05_10_ages_v2.png': ('portrait-it-228-1-3', 7),
    'Portrait_07_01_ages.png': ('portrait-3-06', 7),
    'Без названия (1).png': ('portrait-th-101-01', 7),
    'Один человек в шести возрастах.png': ('portrait-eg-300-1-11', 6),
    'Изображение ChatGPT 21 дек. 2026 г., 03_03_49.png': ('portrait-eg-300-1-11', 'single'),
    'Шесть возрастов одного лица.png': ('portrait-eg-164-08', 6),
    'Изображение ChatGPT 21 дек. 2026 г., 03_03_35.png': ('portrait-eg-164-08', 'single'),
    # 395.9 «Новые портреты III»
    'Portrait_01_02_reset_v3.png': ('portrait-id-103-01', 7),       # тот же воротник с золотой отделкой, короткие тёмные волосы
    'Portrait_01_01_ages.png': ('portrait-fr-300-1-12', 7),         # новый: ближе всего th-101-01 (уже перерисован в 395.8) и au-237-2-3, но не они
    'Portrait_02_08_copper_reset.png': ('portrait-uk-300-1-13', 7), # новый: рыжая короткая стрижка, на 3-04 и 1-10 не ложится; 02_08 в 395.8 — 1-07
    'Portrait_07_03_ages.png': ('portrait-nl-300-1-14', 7),         # новый
    'Portrait_17_09_ages_v4.png': ('portrait-ke-300-1-15', 7),      # новый: тёмнокожих девушек с короткой стрижкой в каталоге нет (кроме 5-01 из 392)
    'Шесть портретов с мягко опущенными бровями.png': ('portrait-ar-300-1-16', 6),
    'Изображение ChatGPT 21 дек. 2026 г., 13_22_13.png': ('portrait-ar-300-1-16', 'single'),
    # 395.11 «Новые портреты IV» (08_01_v2 — прежняя версия 08_01_v3: не режется)
    'Portrait_04_04_ages_v3.png': ('portrait-es-300-1-23', 7),       # новый: на it-228-1-3 (395.8) похож фартуком и кудрями, но другой человек (решение владелицы)
    'Portrait_01_06_ages_v4.png': ('portrait-1-05', 6),              # каре с чёлкой — тот же человек, что 1-05
    'Portrait_01_06_ages_v3.png': ('portrait-1-05', 'single'),       # «16–39» к листу из шести
    'Portrait_04_08_ages_v4.png': ('portrait-2-04', 7),              # рыжие кудри, очки — 2-04
    'Portrait_03_06_ages.png': ('portrait-2-06', 7),                 # локоны — 2-06
    'Portrait_01_06_ages_v2.png': ('portrait-pl-300-1-17', 7),       # новый: на 1-03 и 1-08 (уже перерисованы) не ложится
    'Portrait_05_01_braids_ages_v2.png': ('portrait-za-300-1-18', 7),# новый: похож на mixed-231-2-2 из 392 причёской, но другой человек
    'Portrait_05_03_braids_ages_v3.png': ('portrait-br-300-1-19', 7),# новый: косички и очки — на 4-06 не ложится
    'Portrait_06_02_ages_v3.png': ('portrait-id-300-1-20', 7),       # новый: каре с чёлкой, как 1-05, но другой человек
    'Portrait_06_05_ages.png': ('portrait-de-300-1-21', 7),          # новый
    'Portrait_08_01_ages_v3.png': ('portrait-us-300-1-22', 7),       # новый
    # 395.12 «Новые портреты V»
    '02_01-ages-v4.png': ('portrait-pl-230-2-4', 7),                 # светлая коса — pl-230-2-4
    '06_08-ages.png': ('portrait-tr-233-2-4', 7),                    # каштановые кудри в пучке — tr-233-2-4
    '12_06-ages-v2.png': ('portrait-au-232-1-4', 7),                 # кудри, борода, клетка — au-232-1-4
    '13_02_ages_v2.png': ('portrait-eg-164-07', 7),                  # тёмные локоны — eg-164-07
    '13_05-ages-v1.png': ('portrait-tr-104-01', 7),                  # длинные тёмные волны — tr-104-01
    'Portrait_08_05.png': ('portrait-th-235-1-3', 7),                # та же героиня, что 13_05 (почти), — на th-235-1-3 (решение владелицы)
    '14_01-ages-v2.png': ('portrait-au-232-1-2', 7),                 # светло-русые кудри — au-232-1-2
    '14_05_ages.png': ('portrait-5-02', 7),                          # светлый, худи — 5-02
    'Age-progression.png': ('portrait-3-07', 7),                     # на 3-07 (решение владелицы), волосы каштановые
    'Portrait_10_05.png': ('portrait-th-235-2-3', 7),                # очки — th-235-2-3
    'Portrait_13_03.png': ('portrait-th-235-2-4', 7),                # хвост — th-235-2-4
    '02_05_ages_v5.png': ('portrait-in-300-1-24', 7),                # новый
    '02_06_ages.png': ('portrait-it-300-1-25', 7),                   # новый (похож на 13_01, разные люди — решение владелицы)
    '11_05-ages.png': ('portrait-ru-300-1-26', 7),                   # новый (похож на de-300-1-21, разные люди — решение владелицы)
    'Portrait_13_01.png': ('portrait-mx-300-1-27', 7),               # новый
    '16_06-ages.png': ('portrait-ca-300-1-28', 7),                   # новый
}
# 395.13 «Новые портреты VI» — отдельной таблицей (python3 tools/portraits3958_cut.py ПАПКА --batch 39513): лист
# «Шесть возрастов одного лица.png» называется так же, как лист 395.8 (eg-164-08), но это другой человек.
# Не режутся — точные копии уже вошедших: 11_05-ages.png (ru-300-1-26), Portrait_05_03_braids_ages_v3.png (br-300-1-19),
# Portrait_08_01_ages_v3.png (us-300-1-22). Portrait_16_05_ages.png (на th-235-1-5) не добавлен — решение владелицы.
SHEETS39513 = {
    '07_08_ages.png': ('portrait-5-04', 7),                          # рыже-каштановые кудри — 5-04
    '13_06-ages-v4.png': ('portrait-eg-100-01', 7),                  # кудрявый пучок — eg-100-01
    '07_09-ages.png': ('portrait-4-03', 7),                          # светлые волны, очки на цепочке — 4-03
    'Portrait_07_09.png': ('portrait-mixed-236-1-2', 7),             # мужчина, чёрные взъерошенные волосы, щетина — mixed-236-1-2
    'Portrait_11_09.png': ('portrait-4-10', 7),                      # тёмные волосы с цветными прядями — 4-10
    'Portrait_14_04_ages_v4.png': ('portrait-id-227-1-3', 7),        # тёмные кудри, очки на голове — id-227-1-3
    'Portrait_14_05_ages_v2.png': ('portrait-in-163-03', 7),         # тёмная коса — in-163-03
    'Portrait_16_03_ages_v6.png': ('portrait-3-03', 7),              # тёмная кожа, кудри, кольца — 3-03
    'Portrait_16_04_ages_v2.png': ('portrait-id-163-05', 7),         # пучок с украшением — id-163-05
    'Portrait_17_07.png': ('portrait-tr-233-1-1', 7),                # длинные тёмные волны, краб-заколка — tr-233-1-1
    'Шесть возрастов одного лица.png': ('portrait-no-163-04', 6),    # кудрявый мужчина в очках — no-163-04
    'Изображение ChatGPT 22 дек. 2026 г., 14_00_45.png': ('portrait-no-163-04', 'single'),  # его «16–39»
    '16_06_ages_first_pair.png': ('portrait-au-300-1-29', 7),         # новый серии 300 (похож на ca-300-1-28, другой человек)
}
# 395.14 «Новые портреты VII» — своей таблицей (python3 tools/portraits3958_cut.py ПАПКА --batch 39514): имена листов
# «Шесть возрастов одного лица.png» и «Одна героиня…» могут совпадать с прежними архивами.
# Не режется — точная копия уже вошедшего: Portrait_11_09.png (4-10, 395.13).
SHEETS39514 = {
    '03_03-ages.png': ('portrait-eg-163-04', 7),
    '07_04_ages.png': ('portrait-id-226-2-4', 7),
    '07_10_ages.png': ('portrait-it-230-2-4', 7),
    '08_01-ages.png': ('portrait-th-235-1-5', 7),
    'Sheet_16_01.png': ('portrait-no-164-03', 7),
    '09_05-ages.png': ('portrait-4-06', 7),
    '09_06-ages.png': ('portrait-eg-164-09', 7),
    '09_09-ages.png': ('portrait-ma-130-01', 7),
    '10_03-ages.png': ('portrait-id-227-2-1', 7),
    '12_02-ages-v2.png': ('portrait-tr-131-01', 7),
    '12_08_ages.png': ('portrait-id-226-1-2', 7),
    '12_10-ages.png': ('portrait-th-235-2-1', 7),
    '13_07-ages.png': ('portrait-eg-164-01', 7),
    '14_03-ages.png': ('portrait-5-07', 7),                         # женщина, тёмно-русые волосы с выгоревшими прядями — 5-07 (не 3-05: решение владелицы)
    '16_03-ages.png': ('portrait-in-102-01', 7),
    '16_07-ages.png': ('portrait-ma-229-1-2', 7),
    '17_01-ages.png': ('portrait-za-164-03', 7),
    'Portrait_04_01_ages.png': ('portrait-it-230-2-3', 7),
    'Portrait_07_05_ages.png': ('portrait-3-01', 7),
    'Portrait_08_02_ages_v2.png': ('portrait-tr-233-2-2', 7),
    'Portrait_08_03_ages_v4.png': ('portrait-au-237-2-2', 7),
    'Portrait_09_01.png': ('portrait-4-01', 7),
    'Portrait_09_01_ages_v2.png': ('portrait-au-232-2-2', 7),
    'Portrait_09_05_reset.png': ('portrait-au-232-2-4', 7),
    'Portrait_11_04.png': ('portrait-th-235-2-2', 7),
    'Portrait_11_08.png': ('portrait-au-237-2-4', 7),
    'Portrait_11_08_ages.png': ('portrait-it-134-01', 7),
    'Portrait_12_03.png': ('portrait-au-237-2-3', 7),
    'Portrait_12_09_ages_v3.png': ('portrait-pl-162-06', 7),
    'Шесть возрастов одного лица.png': ('portrait-no-164-08', 6),
    'Изображение ChatGPT 22 дек. 2026 г., 19_13_48.png': ('portrait-no-164-08', 'single'),  # его «16–39»
    'Одна героиня в шести возрастах.png': ('portrait-2-10', 6),
    'Изображение ChatGPT 22 дек. 2026 г., 19_51_37.png': ('portrait-2-10', 'single'),       # её «16–39»
}
# 395.15 «Новые портреты VIII» — своей таблицей (python3 tools/portraits3958_cut.py ПАПКА --batch 39515): лист → самый похожий
# из ещё не перерисованных портретов (план 17.12). 14-04-ages.png (светлые косы, цветок) — новым портретом no-300-1-30
# (на au-104-01 не похоже; решение владелицы).
SHEETS39515 = {
    '04-01-ages.png': ('portrait-it-163-01', 7),        # тёмные кудри, серьга, худи под курткой, щетина — it-163-01
    '04_04_ages.png': ('portrait-it-230-1-1', 7),       # тёмные кудри в пучке, большие золотые кольца — it-230-1-1
    '06-01-ages.png': ('portrait-ma-229-2-5', 7),       # рыжие кудри, наушники, джинсовка с капюшоном — ma-229-2-5
    '06-04-ages.png': ('portrait-au-237-1-1', 7),       # медово-русые кудри, майка, кольца — au-237-1-1
    '10_05-ages.png': ('portrait-mixed-231-2-3', 7),    # короткие локи, тёмная кожа — mixed-231-2-3
    '14-05-ages.png': ('portrait-3-05', 7),             # длинные тёмные волосы, тонкие косички, красная заколка, серьга, тёмный свитер — 3-05
    'Portrait_04_10.png': ('portrait-no-162-05', 7),    # светлый пучок, заколка, клетчатый шарф — no-162-05
    'Portrait_07_04.png': ('portrait-it-228-1-4', 7),   # тёмные кудри, открытое плечо, маленькие кольца — it-228-1-4
    '14-04-ages.png': ('portrait-no-300-1-30', 7),      # новый серии 300 (решение владелицы): светлые косы с лентами, розовый цветок
}
# 395.16 «Новые портреты IX» — своей таблицей (python3 tools/portraits3958_cut.py ПАПКА --batch 39516): лист → самый похожий
# из ещё не перерисованных портретов (план 17.12). Имена листов — позиции старой галереи, часть уже встречалась (10-05, 14-03,
# 04-03…), но рисунки другие. Новых портретов серии 300 нет.
SHEETS39516 = {
    '03-05-ages.png': ('portrait-it-228-1-5', 7),       # светло-каштановые кудри, усы, рубашка, взгляд вверх — it-228-1-5
    '04-03-ages.png': ('portrait-it-228-2-4', 7),       # тёмные кудри, наушники на шее, олимпийка с полосками, серьга — it-228-2-4
    '04-07-ages.png': ('portrait-it-230-1-4', 7),       # светлые кудри, родинка на щеке, чёрная олимпийка — it-230-1-4
    '06-07-ages.png': ('portrait-pl-230-1-2', 7),       # светлые кудри, веснушки, серое худи, ремень сумки — pl-230-1-2
    '06-09-ages.png': ('portrait-au-237-2-1', 7),       # тёмные кудри, усы, куртка с овчинным воротником — au-237-2-1
    '10-05-ages.png': ('portrait-id-226-1-5', 7),       # длинные чёрные волосы, чёлка (+ круглые очки) — id-226-1-5
    '14-03-ages.png': ('portrait-3-02', 7),             # белёсые взъерошенные волосы, кожанка с воротником — 3-02
    '14-06-ages.png': ('portrait-au-104-01', 7),        # чёлка, тёмные и светлые пряди, тоннели, цветок-тату на плече — au-104-01
    '14-08-ages.png': ('portrait-au-163-03', 7),        # длинные тёмные волны, серьга-звезда — au-163-03
    '14-09-ages.png': ('portrait-4-08', 7),             # тёмные кудри в небрежном пучке, свитер — 4-08
    'Portrait_02_10.png': ('portrait-th-235-2-5', 7),   # тёмные взъерошенные волосы, рубашка, серёжка — th-235-2-5
    'Portrait_14_02.png': ('portrait-2-05', 7),         # тёмные кудри, сиреневые ленты, круглое улыбчивое лицо — 2-05
}
# 395.17 «Новые портреты X» — своей таблицей (python3 tools/portraits3958_cut.py ПАПКА --batch 39517): лист → самый похожий
# из ещё не перерисованных портретов (план 17.12). 02-07 (светлые кудри, худи, ремень сумки) и 08-05 (светло-каштановые кудри, усы)
# похожи на уже перерисованные pl-230-1-2 и it-228-1-5 (395.16), но рисунки другие — легли на ближайшие неперерисованные.
# Новых портретов серии 300 нет.
SHEETS39517 = {
    '02-03-ages.png': ('portrait-mixed-231-1-2', 7),    # короткие твисты, высветленные к взрослости, андеркат, серьги — mixed-231-1-2
    '02-07-ages.png': ('portrait-2-08', 7),             # светлые кудри, худи — 2-08
    '03-08-ages.png': ('portrait-mixed-236-1-3', 7),    # длинные прямые чёрные волосы — mixed-236-1-3
    '04-02-ages.png': ('portrait-it-230-2-2', 7),       # длинные каштановые кудри, кольца, открытые плечи — it-230-2-2
    '04-05-ages.png': ('portrait-it-230-1-2', 7),       # тёмные кудри, усы, открытый ворот белой рубашки — it-230-1-2
    '05-10-ages-final.png': ('portrait-mixed-236-2-4', 7),  # чёрное каре с чёлкой, светлая прядь, проколы — mixed-236-2-4
    '07-01-ages.png': ('portrait-5-05', 7),             # тёмные кудри в пучке, усы, вязаный свитер — 5-05
    '07-06-ages.png': ('portrait-au-237-1-5', 7),       # тёмные волны, светлая прядь у лица, родинка — au-237-1-5
    '08-03-ages.png': ('portrait-th-235-1-4', 7),       # короткие чёрные волосы, родинка, рубашка — th-235-1-4
    '08-04-ages.png': ('portrait-1-04', 7),             # рыжие кудри, веснушки — 1-04
    '08-05-ages.png': ('portrait-it-230-2-5', 7),       # светло-каштановые кудри, усы, рубашка — it-230-2-5
    '08-07-ages.png': ('portrait-it-101-01', 7),        # тёмные волосы, щетина-борода, рубашка — it-101-01
    '08-10-ages.png': ('portrait-tr-233-1-5', 7),       # тёмное каре с чёлкой — tr-233-1-5
    '11-02-ages.png': ('portrait-2-09', 7),             # чёрные растрёпанные пряди, серьга — 2-09
    '11-09-ages.png': ('portrait-mixed-231-1-5', 7),    # длинные кудри с золотистыми прядями, кольца — mixed-231-1-5
    '14-10-ages.png': ('portrait-pl-102-01', 7),        # медные кудри в пучке, веснушки — pl-102-01
}
# 395.18 «Новые портреты XI» — своей таблицей (python3 tools/portraits3958_cut.py ПАПКА --batch 39518; листы лежали в двух
# посылках — нарезка запускается на каждую папку, чужих листов в папке нет — «нет листа»): лист → самый похожий из ещё не
# перерисованных портретов (план 17.12), один портрет — один лист. Рыжий с коротким ёжиком пришёл дважды: листом из шести
# с отдельной «16–39» и полным листом P2-15-01 — взят полный (au-237-1-4: тот же ёжик, длинная шея, веснушки; рыжих мужчин
# среди неперерисованных нет — волосы в каталоге рыжие). Четыре посылки, 60 листов — 52 перерисовки и 6 новых портретов серии 300
# (in-300-1-31…br-300-1-36: пары среди неперерисованных нет — fixes39518-data.js).
SHEETS39518 = {
    '02-09-ages.png': ('portrait-pl-230-2-5', 7),       # тёмные кудри, усы с бородкой, серьга, куртка с овчинным воротником
    '11-04-ages.png': ('portrait-au-237-2-5', 7),       # короткие тёмные кудри, шрам, веснушки, рубашка (шрам у прежнего на щеке)
    '11-06-ages.png': ('portrait-ma-103-01', 7),        # тугие тёмные кудри, борода, рубашка
    'P2-15-01-ages.png': ('portrait-au-237-1-4', 7),    # рыжий ёжик, веснушки, длинная шея, щетина
    '03-04-ages.png': ('portrait-3-04', 7),             # рыжие кудри, веснушки
    '07-02-ages.png': ('portrait-au-232-2-3', 7),       # рыжие кудри, клетчатая рубашка
    'P3-08-06-ages.png': ('portrait-f-110-01', 7),      # медно-рыжие кудри в небрежном пучке
    'P3-13-08-ages.png': ('portrait-1-10', 7),          # короткие рыжие кудри
    'P2-14-08-ages.png': ('portrait-ma-229-2-3', 7),    # длинные каштановые волны, большие золотые серьги, вышитая блуза
    'P2-14-06-ages.png': ('portrait-au-232-1-5', 7),    # светлые пряди в небрежном узле, майка
    'P2-09-03-ages.png': ('portrait-au-237-1-3', 7),    # длинные тёмные волнистые волосы, смуглая кожа
    'P3-16-09-ages.png': ('portrait-mixed-231-1-1', 7), # тёмные кудри в пучке, смуглая кожа
    'P3-06-10-ages.png': ('portrait-ma-229-1-1', 7),    # тёмный низкий пучок, блуза с узором, смуглая кожа
    'P3-06-06-ages.png': ('portrait-th-235-1-1', 7),    # тёмные волосы в хвосте, круглые очки
    'P3-08-04-ages.png': ('portrait-id-226-1-1', 7),    # чёрное каре с чёлкой, очки
    'P3-08-07-ages.png': ('portrait-pl-230-1-1', 7),    # тёмное волнистое каре, очки
    'P3-08-10-ages.png': ('portrait-no-164-09', 7),     # длинная тёмная коса
    'P2-08-06-ages.png': ('portrait-au-232-1-1', 7),    # каштановое каре
    '05-03-ages.png': ('portrait-za-101-01', 7),        # тугие тёмные кудри, шрам у брови, бородка, рубашка
    '11-10-ages.png': ('portrait-tr-163-04', 7),        # тёмные волны, густые усы
    'P2-15-02-ages.png': ('portrait-tr-233-1-2', 7),    # кудри сверху, выбритые виски, щетина
    'P3-10-06-ages.png': ('portrait-pl-230-1-4', 7),    # короткие тёмные кудри, веснушки
    'P3-12-02-ages.png': ('portrait-th-235-1-2', 7),    # тёмные волосы набок, выбритые виски
    'P3-12-05-ages.png': ('portrait-mixed-236-1-4', 7), # короткая стрижка, майка
    'P3-15-01-ages.png': ('portrait-tr-233-2-3', 7),    # чёрные волосы, круглые очки
    'P3-15-08-ages.png': ('portrait-ma-229-1-4', 7),    # светло-русые кудри, веснушки, джинсовая куртка
    'P3_лист14_09-ages.png': ('portrait-au-105-02', 7), # русые взъерошенные волосы, жилет
    'P2-05-06-ages.png': ('portrait-it-230-2-1', 7),    # тёмные кудри в пучке, густая борода, светлая рубашка
    'P2-07-02-ages.png': ('portrait-5-10', 7),          # одна длинная коса (у прежнего — косы, светлые) — волосы в каталоге тёмные
    'P2-07-03-ages.png': ('portrait-no-100-01', 7),     # две косы с бантами (у прежнего — красный бант)
    'P2-10-08-ages.png': ('portrait-id-227-1-4', 7),    # тёмные взъерошенные волосы, круглые очки
    'P2-12-06-ages.png': ('portrait-in-131-01', 7),     # тёмные волны, закрученные усы, клетчатый платок
    'P2-16-10-ages.png': ('portrait-za-164-09', 7),     # кудрявый пучок, круглые очки
    'P3-01-04-ages.png': ('portrait-in-164-10', 7),     # длинные тёмные волосы в хвосте, борода, серьги-каффы
    'P3-02-04-ages.png': ('portrait-pl-230-1-3', 7),    # каштановое волнистое каре со светлыми концами, круглые очки
    'P3-04-05-ages.png': ('portrait-eg-164-06', 7),     # тёмные кудри, очки, борода
    'P3-04-09-ages.png': ('portrait-id-226-2-1', 7),    # тёмные волосы, очки, тонкие усы
    'P3-05-05-ages.png': ('portrait-za-164-01', 7),     # косички с золотыми бусинами, серьги-кольца
    'P3-06-07-ages.png': ('portrait-id-227-1-1', 7),    # короткие тёмные кудри, смуглая кожа
    'P3-06-09-ages.png': ('portrait-it-228-2-1', 7),    # медно-каштановые короткие кудри, серьги
    'P3-15-02-ages.png': ('portrait-pl-230-2-3', 7),    # стрижка под машинку, шрам у брови
    'P3-16-08-ages.png': ('portrait-f-109-01', 7),      # тёмные волнистые волосы до плеч, очки
    '08-01-ages.png': ('portrait-mixed-231-1-4', 7),    # короткие тугие кудри с выбритой линией, тёмная кожа, джинсовая рубашка
    '08-06-ages.png': ('portrait-eg-164-03', 7),        # длинная тёмная коса, смуглая кожа
    'P2-09-10-ages.png': ('portrait-za-164-07', 7),     # высокий узел из твистов, серьги-жемчужины, тёмная кожа
    'P2-10-02-ages.png': ('portrait-no-164-10', 7),     # тёмные кудри, тонкие усы, куртка с узором
    'P2-13-04-ages.png': ('portrait-in-164-07', 7),     # тёмный узел, серьги-джумки, сари, ожерелье
    'P2-14-09-ages.png': ('portrait-za-164-05', 7),     # тёмный узел, бинди, сари
    'P2-17-03-ages.png': ('portrait-id-227-2-4', 7),    # тёмный кудрявый узел, расшитая шаль, смуглая кожа
    'P3-01-09-ages.png': ('portrait-id-227-2-5', 7),    # тёмные взъерошенные волосы, бородка, куртка со стойкой
    'P3-05-02-ages.png': ('portrait-4-09', 7),          # косички в хвосте, серьги-кольца
    'P3-14-04-ages.png': ('portrait-5-06', 7),          # тёмные волосы, очки, усы, поло
    # новые серии 300 — пары среди неперерисованных нет (светлокожих женщин не осталось; короткое афро; усы и полотенце):
    'P2-05-04-ages.png': ('portrait-in-300-1-31', 7),   # м, смуглый, короткие тёмные волны, тонкие усы, полотенце на плече
    'P2-08-08-ages.png': ('portrait-es-300-1-32', 7),   # ж, светлая, короткие тёмные кудри, кардиган
    'P2-11-01-ages.png': ('portrait-mx-300-1-33', 7),   # ж, коса с цветными лентами, вышитая блуза
    'P2-13-03-ages.png': ('portrait-pl-300-1-34', 7),   # ж, светлая, небрежный тёмный хвост, круглые очки
    'P2-16-09-ages.png': ('portrait-nl-300-1-35', 7),   # ж, светлая, каштановое каре со светлыми концами, чокер, худи
    'P3-05-10-ages.png': ('portrait-br-300-1-36', 7),   # ж, смуглая, короткое кудрявое афро, бусы
}
# 02_01…02_07 — те же перерисовки, что легли в 392 (4-07, no-164-07, it-230-1-3, 5-09, it-228-2-3, mixed-231-2-2,
# pl-163-05): нарезаны и сравнены с файлами 392 — те же картинки, не перекладываются.
SAME392 = {
    'Portrait_02_01_ages_v2.png': 'portrait-4-07', 'Portrait_02_02_ages_v3.png': 'portrait-no-164-07',
    'Portrait_02_03_ages_v3.png': 'portrait-it-230-1-3', 'Portrait_02_04_ages.png': 'portrait-5-09',
    'Portrait_02_05_ages.png': 'portrait-it-228-2-3', 'Portrait_02_06_ages.png': 'portrait-mixed-231-2-2',
    'Portrait_02_07_ages_v2.png': 'portrait-pl-163-05',
}
PAD = 6
MAXH = 480
# 395.9: у листа с тёмной полупрозрачной дымкой вокруг фигур (альфа 1–39) фон — всё, что прозрачнее 40
HAZE = {'Шесть портретов с мягко опущенными бровями.png': 40}


def load(path):
    haze = HAZE.get(os.path.basename(path), 12)
    im = Image.open(path).convert('RGBA')
    a = np.array(im)
    if a[..., 3].min() == 255:  # лист на белом: прозрачный фон по cutout 275.50
        spec = importlib.util.spec_from_file_location('c27550', os.path.join(ROOT, 'tools/portraits27550_cut.py'))
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        a = mod.cutout(a[..., :3])
    a = a.copy()
    a[a[..., 3] < haze] = 0
    return a


def figures(a, n):
    al = a[..., 3]
    solid = al >= 40
    for it in (14, 8, 4, 2):  # фигуры на листах ChatGPT стоят вплотную по вертикали — расширение меньше, пока не разойдутся
        lab, k = ndimage.label(ndimage.binary_dilation(solid, iterations=it))
        sizes = ndimage.sum(solid, lab, range(1, k + 1))
        if (sizes > 0.03 * solid.sum()).sum() >= n:
            break
    big = list(np.argsort(sizes)[::-1][:n] + 1)
    keep = np.isin(lab, big)
    # всё остальное непрозрачное — к ближайшей большой фигуре
    _, (iy, ix) = ndimage.distance_transform_edt(~keep, return_indices=True)
    owner = lab[iy, ix]
    owner[al == 0] = 0
    comps = []
    for b in big:
        ys, xs = np.where(owner == b)
        comps.append((b, ys.mean(), xs.mean()))
    return owner, comps


def order(comps, ntop):
    comps = sorted(comps, key=lambda c: c[1])
    top = sorted(comps[:ntop], key=lambda c: c[2])
    bot = sorted(comps[ntop:], key=lambda c: c[2])
    return top + bot


def save(a, mask, path):
    ys, xs = np.where(mask)
    y0, y1 = max(0, ys.min() - PAD), min(a.shape[0], ys.max() + PAD + 1)
    x0, x1 = max(0, xs.min() - PAD), min(a.shape[1], xs.max() + PAD + 1)
    sub = a[y0:y1, x0:x1].copy()
    m = mask[y0:y1, x0:x1]
    sub[~m] = 0
    sub[..., 3] = np.where(sub[..., 3] >= 250, 255, sub[..., 3])
    sub[:3] = 0; sub[-2:] = 0; sub[:, :2] = 0; sub[:, -2:] = 0  # фигура у края листа (лист ChatGPT срезан по низу): края картинки прозрачные
    im = Image.fromarray(sub, 'RGBA')
    if im.height > MAXH:
        im = im.resize((round(im.width * MAXH / im.height), MAXH), Image.LANCZOS)
        r = np.array(im)  # 395.18: после уменьшения ресэмплинг подтягивает альфу 1 к краю — края снова прозрачные
        r[:3] = 0; r[-2:] = 0; r[:, :2] = 0; r[:, -2:] = 0
        im = Image.fromarray(r, 'RGBA')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=90, alpha_quality=100, method=6)
    return im.size


def cut(src, sheet, pid, kind, outdir):
    a = load(os.path.join(src, sheet))
    if kind == 'single':
        owner, comps = figures(a, 1)
        print(pid, 'adult', save(a, owner == comps[0][0], os.path.join(outdir, pid, 'adult.webp')))
        return
    n = 7 if kind == 7 else 6
    stages = (TOP7 + BOT7) if n == 7 else (TOP6 + BOT6)
    owner, comps = figures(a, n)
    for st, c in zip(stages, order(comps, 4 if n == 7 else 3)):
        print(pid, st, save(a, owner == c[0], os.path.join(outdir, pid, st + '.webp')))


def main():
    src = sys.argv[1]
    outdir = os.path.join(ROOT, 'portraits34')
    if '--out' in sys.argv:
        outdir = sys.argv[sys.argv.index('--out') + 1]
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    table = dict(SHEETS)
    batch = sys.argv[sys.argv.index('--batch') + 1] if '--batch' in sys.argv else None
    if batch == '39513':
        table = dict(SHEETS39513)
    if batch == '39514':
        table = dict(SHEETS39514)
    if batch == '39515':
        table = dict(SHEETS39515)
    if batch == '39516':
        table = dict(SHEETS39516)
    if batch == '39517':
        table = dict(SHEETS39517)
    if batch == '39518':
        table = dict(SHEETS39518)
    if '--same392' in sys.argv:
        table = {k: (v, 7) for k, v in SAME392.items()}
    for sheet, (pid, kind) in table.items():
        if only and sheet != only:
            continue
        if not os.path.exists(os.path.join(src, sheet)):
            print('нет листа', sheet)
            continue
        cut(src, sheet, pid, kind, outdir)


if __name__ == '__main__':
    main()
