# Нигерия — сверка фактов по интернету (27.12.2026, проверка сборки 582)

Сверены ключевые числа и нормы, а не все 114 ключей `facts.json`. Что не перепроверялось — в конце.

## Экономика, зарплаты, жильё

| Что | В игре | Источник, год данных | Вывод |
|---|---|---|---|
| Курс | 480 ₦/€ (2021); 448 / 700 / 1600 / 1740 (2022–25) | [World Bank PA.NUS.FCRF](https://data.worldbank.org/indicator/PA.NUS.FCRF?locations=NG): 401 ₦/$ (2021), 426 / 645 / 1479 / 1518 (2022–25) | сходится с пересчётом в евро |
| Инфляция | 18,8 / 24,7 / 33,2 / 22 (2022–25) | [World Bank FP.CPI.TOTL.ZG](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=NG): 18,9 / 24,7 / 33,2 / 23,0 | сходится |
| Минимальная зарплата | 30 000 ₦ (2019), 70 000 ₦ (2024) | [Amendment Act 2024](https://www.legal500.com/intelligence/nigeria/employment-and-hr/the-national-minimum-wage-amendment-act-2024-key-updates-and-practical-tips-for-employers-in-nigeria) | сходится |
| Средняя зарплата | 100 000 ₦/мес. в формальном секторе (2021) | официальной средней нет; [ВНД на душу](https://data.worldbank.org/indicator/NY.GNP.PCAP.CD?locations=NG) 2860 $ (2021) ≈ 96 000 ₦/мес. | порядок верный, оценка |
| Неформальная занятость | игра берёт формальный сектор | [NBS NLFS](https://nigerianstat.gov.ng/download/1241455): 92,3% (III кв. 2023) | оговорка: жизнь в игре богаче типичной |
| Аренда в Лагосе | 60 000 ₦/мес. за 1–2 комнаты (2021, материк) | [Nigeria Property Centre](https://nigeriapropertycentre.com/market-trends/average-prices/for-rent/flats-apartments/lagos?bedrooms=2): медиана объявлений за 2 спальни 8,8 млн ₦/год (11.2026); [по районам](https://lagos.cool/rent): Яба 2,4–3,8 млн | после инфляции для материка правдоподобно; объявления смещены к дорогим; данных 2021 не найдено |
| Аренда вперёд | справка | [Lagos Tenancy Law 2011](http://lagosministryofjustice.org/wp-content/uploads/2022/01/Tenancy-Law-2011.pdf): не больше года вперёд; [законопроект 2025](https://lagoshouseofassembly.gov.ng/home/lagos-state-tenancy-and-recovery-of-premises-bill-2025-draftlagos-state/): агенту до 5% вместо 10% | сходится; статус нового закона следить |

В `facts.json` аренда городов (`economy97`: Лагос 90 000, Абуджа 100 000) отличается от кода (60 000, 65 000): действует код, файл исследования устарел.

## Налоги, пенсии, выплаты

- Новая шкала с 01.01.2026: 0% до 800 000 ₦ в год, далее 15–25%; вычет за аренду 20%, не больше 500 000 ₦ ([PwC](https://taxsummaries.pwc.com/nigeria/individual/significant-developments)). В игре единая ставка 10% — упрощение; по новой шкале для зарплаты 1,2 млн ₦ вышло бы меньше.
- Пенсия: взносы не меньше 8% работника и 10% работодателя; потерявший работу до 50 лет после 4 месяцев берёт до 25% счёта ([PRA 2014](https://www.pencom.gov.ng/wp-content/uploads/2018/01/PRA_2014.pdf), [ISSA 2026](https://issa.int/sites/default/files/documents/2026-02/Nigeria.pdf)). Формула «снять с 50 или при уходе» в `research.md` неточна.

## Образование

- Федеральные вузы: обязательные сборы Университета Лагоса выросли в 2023 примерно с 19 000 до 100 000–190 000 ₦ ([ThisDay](https://www.thisdaylive.com/2023/07/21/unilag-increases-tuition-fees-from-n19000-to-n190250/)). Частные: Панатлантический ≈ 2–3,5 млн ₦. В игре (федеральный 50–150 тыс., частный 1–5 млн, уровень 2021) федеральные вузы для 2021 года, вероятно, дороже жизни.
- Минимальный возраст поступления — 16 лет с 2025 ([JAMB](https://jamb.gov.ng/Speeches-Presentation/POLICY%202026%20D%20-%20UPDATED.pdf)); его законность оспаривается в суде.
- Забастовка ASUU 2022 — 8 месяцев.

## Медицина

- [NHIA Act 2022](https://www.nhia.gov.ng/wp-content/uploads/2024/03/NHIA-Act-2022-Gazetted-Copy.pdf): страховка обязательна; охвачено ≈ 21,1 млн человек (III кв. 2025, [BusinessDay](https://businessday.ng/news/article/out-of-pocket-medical-bills-derail-health-insurance-reforms)), меньше 10%. «≈ 5%» годится для 2021.
- Из своего кармана — 71,9% расходов на здоровье (2023, [World Bank](https://data.worldbank.org/indicator/SH.XPD.OOPC.CH.ZS?locations=NG)). Сходится.

## Демография и продолжительность жизни

| Что | В игре | [World Bank / UN](https://data.worldbank.org/country/nigeria), 2021 | 2023 |
|---|---|---|---|
| Ожидаемая продолжительность жизни, м / ж | 54 / 56 (WPP 2019) | 53,2 / 53,7 | 54,2 / 54,7 |
| Младенческая смертность | 74‰ | 69,9 | 70,1 |
| Смертность до 5 лет | ≈ 117‰ (74 + 15q1 46‰) | 117,6 | 116,8 |
| Смертность 15–60, м / ж | 370 / 330‰ | 373 / 359 | 356 / 343 |

- Женская цель 330‰ ниже ряда World Bank на 2021 год на 29‰; другие ряды (ВОЗ) дают другие значения. Не менялось.
- `mortality2581Country.ng.k = 66` — это 15q1 (смерть с 1 года до 15 лет). По 5q0 117,6 и IMR 69,9, плюс риск 5–9 (13,7‰) и 10–14 (8,8‰), 15q1 получается ≈ 72‰. 66 согласуется; прежние 28 были занижены.
- СКР 4,8 ([NDHS 2023–24](https://dhsprogram.com/pubs/pdf/PR157/PR157.pdf)); в игре когорта 5,0 (для родившихся раньше).
- Двойни: **19,0 на 1000 родов**, не 33 ([Smits & Monden 2011, табл. S1](https://doi.org/10.1371/journal.pone.0025239), DHS 1999–2008). Исправлено.

## Гражданство и миграция

- Натурализация — 15 лет; двойное гражданство только у граждан по рождению ([Конституция, ст. 27–28](https://candb.interior.gov.ng/wp-content/uploads/2025/05/CB-Citizenship-Requirements.pdf)). Сходится.
- Электронная виза с 01.05.2025 ([Legal500](https://www.legal500.com/intelligence/nigeria/immigration/how-to-obtain-a-nigerian-e-visa)). Сходится.
- Пошлина на ввоз машины в игре 70%. Это уровень новых машин; на подержанные в 2022–26 пошлина 20% и сбор NAC 15% ([таможня](https://thenigerialawyer.com/duty-on-tokunbo-vehicles-now-20-says-customs/)). Не менялось: нужно решить, какую машину считать.

## Имена, языки, культура

- Обряд имени у йоруба — «исомолоруко» (Ìsọmọlórúkọ), у игбо — «игу аха» (Igu aha) ([facts.ng](https://facts.ng/culture/naming-ceremony-iso-omo-loruko)). В игре было «исоломо» и «иба ава» — исправлено.
- Праздник Эйо не ежегодный (2017, затем 2025 — [Africanews](https://africanews.com/2025/12/29/lagos-revives-iconic-eyo-festival-after-eight-year-hiatus)). В `facts.json` стоит как ежегодный, в код не попал.

## NYSC

Год службы для окончивших вуз или HND моложе 30 на дату выпуска; старше — справка об освобождении; заочники — письмо об исключении ([NYSC](https://www.nysc.gov.ng/certcollectexp.html)). Работодатель обязан спросить сертификат (ст. 12 закона). Пособие 77 000 ₦ с марта 2025.

## Не перепроверялось

Сроки обучения профессиям, трудовой кодекс (часы, отпуск, декрет), наследование и брак, цены машин и пород, банковские ставки, привычки, доли народов по городам (переписи по народам нет), списки фильмов, книг и артистов.
