
# Паспорт стран — сводка

Файлов игры загружено: 588, ошибок загрузки: 0.
Страновых таблиц (ключ — код страны): 273; каталогов с полем страны: 23.
Заполнены у всех 25: 241 из 329.
Дыры у 11 поздних стран: 39 «нет / пусто / шаблон» и ещё 33 — тихо уходят в запасной вариант.
Для сравнения у первых 14: 3 «нет / пусто / шаблон».
Категории: полных (≥ 20 стран) 251, «только 14 ранних» 12, разреженных (по смыслу — список некоторых стран) 66. Дыры считаются по первым двум.

## Дыры по поздним странам (полные таблицы и «14 ранних»)


| Страна | нет / пусто | шаблон | запасной | Таблицы (нет / пусто; * — шаблон) |
|---|---|---|---|---|
| it | 0 | 2 | 3 | `origins17*`, `bikePresets56*` |
| au | 0 | 3 | 3 | `origins17*`, `bikePresets56*`, `visaRule86*` |
| tr | 0 | 3 | 3 | `origins17*`, `bikePresets56*`, `visaRule86*` |
| za | 0 | 3 | 3 | `origins17*`, `bikePresets56*`, `visaRule86*` |
| th | 0 | 5 | 3 | `origins17*`, `decree319*`, `countryRights31*`, `bikePresets56*`, `visaRule86*` |
| no | 0 | 2 | 3 | `origins17*`, `bikePresets56*` |
| in | 0 | 4 | 3 | `origins17*`, `countryRights31*`, `bikePresets56*`, `visaRule86*` |
| id | 0 | 5 | 3 | `origins17*`, `decree319*`, `countryRights31*`, `bikePresets56*`, `visaRule86*` |
| eg | 0 | 5 | 3 | `origins17*`, `decree319*`, `countryRights31*`, `bikePresets56*`, `visaRule86*` |
| ma | 0 | 5 | 3 | `origins17*`, `decree319*`, `countryRights31*`, `bikePresets56*`, `visaRule86*` |
| pl | 0 | 2 | 3 | `origins17*`, `bikePresets56*` |

## Почти полные таблицы (20–24 страны) и шаблоны: 4


| Таблица | Файл | Стран | Нет | Шаблон | Запасной |
|---|---|---|---|---|---|
| `catalog245.plays (country)` | catalog245-data.js | 22 | us fr uk |  | — |
| `decree319` | pedagogy319-data.js | 21 | — | у поздних | — |
| `countryRights31` | rights31.js | 20 | — | у поздних | — |
| `visaRule86 (въезд в страну)` | visas86.js | 17 | — | у поздних | — |

## Таблицы «только 14 ранних»: 5


| Таблица | Файл | Стран | Нет | Шаблон | Запасной |
|---|---|---|---|---|---|
| `origins17` | family17.js | 14 | — | у поздних | — |
| `bankRates344` | money344.js | 14 | — |  | все недостающие — money344.js: …bankRates344[s.country] ?? .12) + add |
| `bikePresets56` | vehicle-catalog56.js | 14 | — | у поздних | — |
| `individual.js:92 rate` | individual.js | 14 | — |  | все недостающие — individual.js: {…}[…] ?? .12 |
| `vehicles56.js:15 return` | vehicles56.js | 14 | — |  | все недостающие — vehicles56.js: {…}[…] ?? .12 |

## Разреженные таблицы (по смыслу — не все страны; читатель берёт запасной): 60


| Таблица | Файл | Стран | Нет | Шаблон | Запасной |
|---|---|---|---|---|---|
| `playLangs286` | business286-data.js | 8 | — |  | все недостающие — business286.js: …playLangs286[b.country]\|\|[]).includes(p.cc) |
| `lang16` | catalog16.js | 11 | — |  | все недостающие — trajectory16.js: …lang16[language]\|\|level16(language)>=6\|\|s.clock.tasks.some(t=>t.ki |
| `late27537` | catalog16.js | 11 | — |  | все недостающие — fixes27537.js: …late27537[p.country]\|\|p.level==='certificate')return null |
| `deposit298` | childhood298-data.js | 6 | — |  | все недостающие — childhood298.js: …deposit298[cc]\|\|0 |
| `concert292Data.roots.groups` | concerts292-data.js | 12 | — |  | все недостающие — concerts292.js: …groups[lg] \|\| R.groups.en |
| `filmCatalog269 (origin)` | films269-data.js | 18 | nl rs za th id eg ma |  | — |
| `tastes27522[1].b` | fixes27522-data.js | 5 | — |  | все недостающие — fixes27522.js: …b?.[cc]\|\|0)))})) |
| `tastes27522[2].b` | fixes27522-data.js | 6 | — |  | все недостающие — fixes27522.js: …b?.[cc]\|\|0)))})) |
| `tastes27522[20].b` | fixes27522-data.js | 9 | — |  | все недостающие — fixes27522.js: …b?.[cc]\|\|0)))})) |
| `tastes27522[27].b` | fixes27522-data.js | 4 | — |  | все недостающие — fixes27522.js: …b?.[cc]\|\|0)))})) |
| `tastes27522[28].b` | fixes27522-data.js | 4 | — |  | все недостающие — fixes27522.js: …b?.[cc]\|\|0)))})) |
| `tastes27522[3].b` | fixes27522-data.js | 12 | — |  | все недостающие — fixes27522.js: …b?.[cc]\|\|0)))})) |
| `tastes27522[4].b` | fixes27522-data.js | 4 | — |  | все недостающие — fixes27522.js: …b?.[cc]\|\|0)))})) |
| `tastes27522[5].b` | fixes27522-data.js | 4 | — |  | все недостающие — fixes27522.js: …b?.[cc]\|\|0)))})) |
| `tastes27522[7].b` | fixes27522-data.js | 8 | — |  | все недостающие — fixes27522.js: …b?.[cc]\|\|0)))})) |
| `eggLaw27562` | fixes27562.js | 18 | jp de cn tr id eg ma |  | — |
| `sv27575Cfg.pMax312` | fixes27575-data.js | 4 | — |  | все недостающие — fixes27575.js: pMax312?.[…] (пусто, если страны нет) |
| `carNew2759["Toyota Corolla"][1]` | fixes2759-data.js | 4 | nl rs ru us br jp fr es de uk kr cn mx it za th no in id eg ma |  | — |
| `illness281List.liver.cc` | illness281-data.js | 5 | — |  | все недостающие — illness281.js: …cc?.[s.country]??(illness281Rare[id]??1) |
| `illness281List.stomach.cc` | illness281-data.js | 4 | — |  | все недостающие — illness281.js: …cc?.[s.country]??(illness281Rare[id]??1) |
| `illness281List.tb.cc` | illness281-data.js | 13 | — |  | все недостающие — illness281.js: …cc?.[s.country]??(illness281Rare[id]??1) |
| `extraNames` | individual.js | 6 | fr es de uk ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `extraSurnames` | individual.js | 6 | fr es de uk ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `inflation294RentCap` | inflation294-data.js | 4 | — |  | все недостающие — inflation294.js: …inflation294RentCap[cc]??Infinity |
| `carDeflate294` | inflation294.js | 4 | — |  | все недостающие — inflation294.js: …carDeflate294[country]\|\|1:1) |
| `addedHolidays178` | local-events99.js | 4 | nl rs ru jp fr de uk kr cn mx it au tr za th no in id eg ma pl |  | — |
| `customDefault271` | names271.js | 7 | — |  | все недостающие — names271.js: …customDefault271[country]\|\|'father' |
| `news333Kinds.champion.w` | news333-data.js | 5 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.draftBack.w` | news333-data.js | 12 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.draftEnd.w` | news333-data.js | 10 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.dual.w` | news333-data.js | 5 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.marry.w` | news333-data.js | 13 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.retire.w` | news333-data.js | 9 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.strike.w` | news333-data.js | 4 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.tob.w` | news333-data.js | 7 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.tourism.w` | news333-data.js | 8 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.vote16.w` | news333-data.js | 9 | — |  | все недостающие — ключ «_» в таблице |
| `news333Kinds.week.w` | news333-data.js | 7 | — |  | все недостающие — ключ «_» в таблице |
| `prof290Data.uniLevels (ключ «cc|…»)` | prof290-data.js | 4 | nl rs ru br jp fr es de kr cn mx it tr za th no in id eg ma pl |  | — |
| `prof295Data.license.countries.anesthesiologist` | prof295-data.js | 4 | nl rs br jp fr es ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `prof295Data.license.countries.civil` | prof295-data.js | 6 | nl rs ru us br es de uk ca mx it au za th no id eg ma pl |  | — |
| `prof295Data.license.countries.clinpsych` | prof295-data.js | 4 | rs ru br jp fr es ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `prof295Data.license.countries.dentist` | prof295-data.js | 17 | rs ca cn au za th id eg |  | — |
| `prof295Data.license.countries.doctor` | prof295-data.js | 19 | rs ca th no id eg |  | — |
| `prof295Data.license.countries.lawyer` | prof295-data.js | 15 | nl rs ca cn au tr za th no ma |  | — |
| `prof295Data.license.countries.nurse` | prof295-data.js | 5 | rs ru br fr es de ca cn mx it au tr za th no in id eg ma pl |  | — |
| `prof295Data.license.countries.obgyn` | prof295-data.js | 4 | nl rs br jp fr es ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `prof295Data.license.countries.pediatrician` | prof295-data.js | 4 | nl rs br jp fr es ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `prof295Data.license.countries.pharmacist` | prof295-data.js | 16 | rs ca cn au za th id eg pl |  | — |
| `prof295Data.license.countries.psychiatrist` | prof295-data.js | 4 | nl rs br jp fr es ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `prof295Data.license.countries.radiologist` | prof295-data.js | 4 | nl rs br jp fr es ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `prof295Data.license.countries.vet` | prof295-data.js | 16 | rs ca cn au za th id eg pl |  | — |
| `dip305.lawyer` | prof305-data.js | 14 | nl us jp fr es de ca kr it no pl |  | — |
| `resid305.clinpsych` | prof305-data.js | 4 | rs ru br jp fr es ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `resid305.doctor` | prof305-data.js | 19 | ru br kr tr in ma |  | — |
| `residTitles305.lawyer` | prof305-data.js | 5 | nl rs us br es ca kr cn mx it au tr za th no in id eg ma pl |  | — |
| `residAbroad321.conf` | prof321-data.js | 4 | nl rs ru br jp fr es de kr cn mx it tr za th no in id eg ma pl |  | — |
| `remote336Tax` | remote336-data.js | 5 | — |  | все недостающие — ключ «all» в таблице |
| `family231.js:13 months` | family231.js | 11 | nl rs ru us br jp fr es de uk ca kr cn mx |  | — |
| `rights31.js:22 studyCaps` | rights31.js | 11 | nl rs ru us br jp fr es de uk ca kr cn mx |  | — |

## Сознательные пропуски и заменённые таблицы (EXPECT, SUPERSEDED)

- `theatres27528 (country)` — 23 стран: у es и uk театры — прежние BZ023 / BZ038 каталога 253
- `institutionNames32` — 14 стран: заменена — у поздних названия вузов — unis2791 и uniNames271
- `bigCities288 (ключ — город)` — 16 стран: только большие агломерации
- `cityNotes87 (ключ — город)` — 14 стран: запасной в читателе: places190 → countryNotes87 (видно только в timeline88)
- `renamedUnis271 (country)` — 24 стран: ru не переименовывается (решение 271)
- `uniNames271` — 24 стран: ru не переименовывается (решение 271)
- `carMarkets95` — 11 стран: слой 11 поздних стран
- `expansion95` — 11 стран: слой 11 поздних стран: первые 14 живут в countries / economy97
- `homeArt95 (country)` — 11 стран: слой 11 поздних стран
- `parentLaw27519` — 24 стран: jp — пустая строка сознательно: самый строгий вариант
- `region27519` — 14 стран: по умолчанию eu
- `surrCost27519` — 11 стран: суррогатное материнство — немногие страны, остальным честный отказ
- `atlasCityPoints89` — 14 стран: заменена — точки городов дописывает additionalCityPoints173 (25 стран)
- `additionalResidenceCities` — 14 стран: заменена — добавка городов к спискам первых 14, у поздних города заведены сразу
- `cityPoints57` — 14 стран: заменена — расстояния считает residentialDistance173 по cityCoordinates173 (25 стран)
- `resid305.lawyer` — 20 стран: стажировка адвоката — только где она есть по закону
- `petCountry2772` — 20 стран: поправки к общей доле животных: у кого строки нет — общая доля
- `travel52.js:23 daily` — 14 стран: заменена — цену дня считает travelStay100 (25 стран)
- `travel86.js:25 points` — 14 стран: заменена — карту atlas86 заменила карта geography89 (atlasOpen89, координаты 173)

## Каталоги: записей на страну (поздние; мин. у первых 14)


| Каталог | Файл | it | au | tr | za | th | no | in | id | eg | ma | pl | мин. у первых 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `businessCatalog253 (country)` | business-catalog253.js | 8 | 7 | 7 | 6 | 8 | 7 | 8 | 7 | 8 | 7 | 6 | 5 |
| `theatres27528 (country)` | business27528-data.js | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 0 |
| `universities16 (country)` | catalog16.js | 73 | 53 | 52 | 44 | 48 | 40 | 77 | 64 | 47 | 51 | 60 | 46 |
| `catalog245.books (country)` | catalog245-data.js | 6 | 16 | 15 | 14 | 9 | 15 | 15 | 16 | 12 | 12 | 17 | 6 |
| `catalog245.plays (country)` | catalog245-data.js | 7 | 10 | 4 | 10 | 4 | 5 | 9 | 4 | 4 | 4 | 10 | 0 |
| `artists292 (cc)` | concerts292.js | 16 | 16 | 15 | 15 | 15 | 15 | 15 | 15 | 13 | 14 | 15 | 14 |
| `districtCities288 (ключ — город)` | districts288-data.js | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 |
| `smallPlaces288 (ключ — город)` | districts288-data.js | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 | 7 |
| `bigCities288 (ключ — город)` | districts288.js | **0** | **0** | 1 | **0** | 1 | **0** | 2 | 1 | 1 | **0** | **0** | 0 |
| `cityNotes87 (ключ — город)` | dossier87.js | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** | 4 |
| `renamedUnis271 (country)` | employers271.js | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 0 |
| `homeArt95 (country)` | expansion95.js | 10 | 10 | 10 | 10 | 20 | 10 | 10 | 10 | 10 | 10 | 10 | 0 |
| `filmCatalog269 (origin)` | films269-data.js | 8 | 5 | 3 | **0** | **0** | 3 | 19 | **0** | **0** | **0** | 2 | 0 |
| `houseCatalog41 (country)` | house-catalog41.js | 10 | 10 | 10 | 10 | 20 | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| `news333Real (cc)` | news333-data.js | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 2 | 1 | 1 | 1 |
| `petNamePools182 (ключ «cc|…»)` | pet-names182.js | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 |
| `prof290Data.country (cc)` | prof290-data.js | 5 | 4 | 4 | 3 | 4 | 4 | 5 | 4 | 4 | 4 | 3 | 3 |
| `prof290Data.uniLevels (ключ «cc|…»)` | prof290-data.js | **0** | 3 | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** | 0 |
| `prof290Data.unis (ключ «cc|…»)` | prof290-data.js | 63 | 43 | 42 | 34 | 38 | 30 | 67 | 54 | 37 | 41 | 50 | 36 |
| `places190 (ключ «cc|…»)` | reference-data190.js | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 |
| `aliasPrograms27914 (country)` | unis2791.js | 114 | 96 | 106 | 125 | 93 | 96 | 192 | 96 | 91 | 201 | 138 | 86 |
| `retiredPrograms2791 (country)` | unis2791.js | 241 | 241 | 241 | 241 | 241 | 241 | 241 | 241 | 241 | 241 | 241 | 241 |
| `unis2791 (country)` | unis2791.js | 63 | 43 | 42 | 34 | 38 | 30 | 67 | 54 | 37 | 41 | 50 | 36 |

## Уверенность данных (таблицы, которые её хранят)

Таблиц с полем уверенности: 87. Сколько значений у страны высокой / средней / низкой уверенности:

| Страна | высокая | средняя | низкая | доля низкой |
|---|---|---|---|---|
| nl | 21 | 54 | 11 | 13% |
| rs | 6 | 39 | 36 | 44% |
| ru | 31 | 45 | 9 | 11% |
| us | 36 | 43 | 7 | 8% |
| br | 11 | 54 | 19 | 23% |
| jp | 23 | 49 | 15 | 17% |
| fr | 25 | 52 | 10 | 11% |
| es | 12 | 58 | 16 | 19% |
| de | 38 | 42 | 7 | 8% |
| uk | 27 | 51 | 9 | 10% |
| ca | 21 | 45 | 16 | 20% |
| kr | 18 | 49 | 19 | 22% |
| cn | 9 | 43 | 30 | 37% |
| mx | 8 | 52 | 25 | 29% |
| it | 15 | 58 | 14 | 16% |
| au | 18 | 46 | 19 | 23% |
| tr | 11 | 45 | 29 | 34% |
| za | 6 | 39 | 37 | 45% |
| th | 7 | 41 | 32 | 40% |
| no | 22 | 42 | 21 | 25% |
| in | 6 | 53 | 25 | 30% |
| id | 6 | 35 | 40 | 49% |
| eg | 8 | 32 | 41 | 51% |
| ma | 7 | 36 | 40 | 48% |
| pl | 17 | 50 | 18 | 21% |

## Пробы функций

- visaRule86 — цели, куда всем паспортам «visa» (хвост функции): au tr za th in id eg ma. Вся матрица: nl free:15/visa:9; rs free:24; ru visa:19/free:5; us esta:11/visa:12/free:1; br free:24; jp free:22/visa:2; fr free:15/visa:9; es free:15/visa:9; de free:15/visa:9; uk free:14/visa:10; ca eta:12/visa:11/free:1; kr free:19/keta:4/visa:1; cn free:22/visa:2; mx free:20/visa:2/evisa:2; it free:15/visa:9; au visa:24; tr visa:24; za visa:24; th visa:24; no free:15/visa:9; in visa:24; id visa:24; eg visa:24; ma visa:24; pl free:15/visa:9.
- businessCatalog253 — видов дела из каталога на страну (всего видов 13, плюс 3 исходных у всех): nl 5, rs 5, ru 4, us 6, br 4, jp 5, fr 5, es 3, de 4, uk 4, ca 5, kr 4, cn 6, mx 4, it 4, au 4, tr 5, za 5, th 6, no 6, in 5, id 6, eg 7, ma 6, pl 4.

## Буквальные таблицы в коде (не data-файлы), где не все 25

Всего буквальных таблиц по странам в коде: 87, из них неполных: 37 (дописаны позже до 25: 18).
- expansion95.js:4 `carMarkets95` — 11 стран, нет: 14 (nl rs ru us br jp fr es de uk ca …) — в игре 11
- game.js:112 `fxRates86` — 14 стран, нет: it au tr za th no in id eg ma pl — дописана позже до 25
- chapter.js:5 `corners` — 6 стран, нет: 19 (fr es de uk ca kr cn mx it au tr …) — дописана позже до 25
- chapter.js:11 `corners` — 8 стран, нет: 17 (nl rs ru us br jp it au tr za th …) — дописана позже до 25
- individual.js:3 `extraNames` — 6 стран, нет: 19 (fr es de uk ca kr cn mx it au tr …) — в игре 6
- individual.js:11 `extraSurnames` — 6 стран, нет: 19 (fr es de uk ca kr cn mx it au tr …) — в игре 6
- individual.js:92 `rate` — 14 стран, нет: it au tr za th no in id eg ma pl
- housing.js:2 `cities` — 6 стран, нет: 19 (fr es de uk ca kr cn mx it au tr …) — дописана позже до 25
- housing.js:3 `cities` — 8 стран, нет: 17 (nl rs ru us br jp it au tr za th …) — дописана позже до 25
- housing.js:5 `additionalResidenceCities` — 14 стран, нет: it au tr za th no in id eg ma pl — в игре 14
- family17.js:3 `origins17` — 14 стран, нет: it au tr za th no in id eg ma pl — в игре 14
- family17.js:4 `migrantOrigins17` — 14 стран, нет: it au tr za th no in id eg ma pl — дописана позже до 25
- social17.js:15 `socialMigration115` — 7 стран, нет: 18 (rs ru br jp es kr cn mx it tr za …)
- family231.js:13 `months` — 11 стран, нет: 14 (nl rs ru us br jp fr es de uk ca …)
- employment28.js:3 `fullHours28` — 14 стран, нет: it au tr za th no in id eg ma pl — дописана позже до 25
- rights31.js:22 `studyCaps` — 11 стран, нет: 14 (nl rs ru us br jp fr es de uk ca …)
- content32.js:11 `institutionNames32` — 14 стран, нет: it au tr za th no in id eg ma pl — в игре 14
- finance43.js:4 `mortgageRates43` — 14 стран, нет: it au tr za th no in id eg ma pl — дописана позже до 25
- travel52.js:4 `travelRegions52` — 14 стран, нет: it au tr za th no in id eg ma pl — дописана позже до 25
- travel52.js:23 `daily` — 14 стран, нет: it au tr za th no in id eg ma pl
- vehicles56.js:15 `return` — 14 стран, нет: it au tr za th no in id eg ma pl
- journeys57.js:5 `cityPoints57` — 14 стран, нет: it au tr za th no in id eg ma pl — в игре 14
- school-languages73.js:4 `schoolLanguageCatalog73` — 14 стран, нет: it au tr za th no in id eg ma pl — дописана позже до 25
- pet-family79.js:3 `streetAnimals79` — 5 стран, нет: 20 (us jp fr es de uk ca kr cn it au …) — дописана позже до 25
- travel86.js:25 `points` — 14 стран, нет: it au tr za th no in id eg ma pl
- dossier87.js:4 `countryNotes87` — 14 стран, нет: it au tr za th no in id eg ma pl — дописана позже до 25
- geography89.js:4 `atlasCityPoints89` — 14 стран, нет: it au tr za th no in id eg ma pl — в игре 14
- names256.js:14 `namingNotes256` — 13 стран, нет: rs us fr de uk it au tr th no eg ma — дописана позже до 25
- fixes257.js:6 `mortgageRates43` — 11 стран, нет: 14 (nl rs ru us br jp fr es de uk ca …) — дописана позже до 25
- fixes257.js:10 `schoolLanguageCatalog73` — 11 стран, нет: 14 (nl rs ru us br jp fr es de uk ca …) — дописана позже до 25
- fixes257.js:25 `fullHours28` — 11 стран, нет: 14 (nl rs ru us br jp fr es de uk ca …) — дописана позже до 25
- fixes257.js:28 `countryNotes87` — 11 стран, нет: 14 (nl rs ru us br jp fr es de uk ca …) — дописана позже до 25
- names271.js:263 `customDefault271` — 7 стран, нет: 18 (nl rs ru us fr de uk ca it au tr …) — в игре 7
- names271.js:881 `namingNotes256` — 10 стран, нет: 15 (nl rs ru us br fr es de uk ca mx …) — дописана позже до 25
- fixes27519.js:132 `region27519` — 14 стран, нет: nl rs ru fr es de uk it tr no pl — в игре 14
- fixes27519.js:138 `surrCost27519` — 11 стран, нет: 14 (rs jp fr es de kr cn it tr no id …) — в игре 11
- money344.js:147 `bankRates344` — 14 стран, нет: it au tr za th no in id eg ma pl — в игре 14

## Списки кодов стран и сравнения с кодом в коде

Списков кодов (массив, строка, регулярка) в коде: 85 в 23 файлах; по длине: 25×1, 13×1, 11×3, 10×1, 9×1, 8×1, 7×4, 6×1, 5×29, 4×18, 3×25. В data-файлах: 109.
Одни и те же группы стран, записанные в коде несколько раз: 8
- [br es mx] × 8: social255.js:22, names256.js:32, names256.js:37, names256.js:58, names256.js:71, names271.js:840, names271-freq.js:213, names271-freq.js:276
- [br ca mx us] × 5: family17.js:20, travel52.js:22, travel52.js:22, migr332.js:288, migr332.js:427
- [cn jp kr] × 5: creation36.js:9, names256.js:33, names256.js:46, names271.js:15, names271-freq.js:39
- [au br za] × 4: fixes2755.js:146, fixes27522.js:25, meet277.js:120, childhood300.js:333
- [de es fr it nl no pl] × 3: rights31.js:28, visas86.js:7, health284.js:947
- [de es fr] × 2: fixes257.js:11, fixes257.js:16
- [br es mx nl] × 2: names271.js:255, names271.js:520
- [eg id in th] × 2: fixes27522.js:25, meet277.js:298
Сравнений вида cc==='xx' / case 'xx': 202 в 51 файлах; по странам: nl 23, rs 12, ru 10, us 38, br 20, jp 17, fr 5, es 1, de 4, uk 11, ca 10, kr 2, cn 13, mx 6, it 0, au 1, tr 6, za 2, th 0, no 3, in 0, id 0, eg 14, ma 1, pl 3.
Больше всего сравнений: visas86.js 37, names271.js 34, health284.js 25, family17.js 16, local-events99.js 10, news333.js 8, names256.js 7, game.js 4, books326.js 4, school-languages73.js 3, continue2742.js 3, individual.js 2.

## Сборщики данных

- tools/names271_build.py → names271-data.js (источник: docs/names271; таблиц в выходе: 1)
- tools/names271_freq_build.py → names271-freq-data.js (источник: docs/names271; таблиц в выходе: 1)
- tools/org271_merge.py → tools/org271_build.py → org271-data.js (источник: docs/names271/roots285, docs/names271/org-roots.json; таблиц в выходе: 1)
- tools/unis2791_build.py → unis2791-data.js (источник: (внешний all.json — в репозиторий не кладётся); таблиц в выходе: 2)
- tools/meet277_build.py → meet277-data.js (источник: docs/meet, docs/meet/src; таблиц в выходе: 4)
- tools/concerts292_build.py → concerts292-data.js (источник: docs/plans/concerts; таблиц в выходе: 4)
- tools/stories271_build.py → stories271-data.js (источник: docs/stories271; таблиц в выходе: 0); в источнике не упомянуты: nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl
- tools/films_csv.py → films269-data.js (источник: docs/films.csv; таблиц в выходе: 1); в источнике не упомянуты: nl rs ru us br jp fr es uk ca kr cn mx it au tr za th eg pl; в выходе дыры: nl(1) rs(1) za(1) th(1) id(1) eg(1) ma(1)
- tools/prof290_build.py → prof290-data.js (источник: docs/prof290, docs/plans/prof279/country.md; таблиц в выходе: 37); в выходе дыры: nl(1) rs(1) ru(1) br(1) jp(1) fr(1) es(1) de(1) kr(1) cn(1) mx(1) it(1) tr(1) za(1) th(1) no(1) in(1) id(1) eg(1) ma(1) pl(1)
- tools/prof295_build.py → prof295-data.js (источник: docs/prof295/rules.json; таблиц в выходе: 13); в источнике не упомянуты: rs ca th; в выходе дыры: nl(7) rs(13) br(8) jp(6) fr(7) es(8) ca(13) kr(6) cn(11) mx(8) it(8) au(12) tr(8) za(12) th(13) no(10) in(7) id(12) eg(12) ma(9) pl(10) ru(3) us(1) de(2) uk(1)
- tools/districts288_build.js → districts288-data.js (источник: docs/plans/districts; таблиц в выходе: 3)
- tools/fertility335_fit.js → fertility335-data.js (источник: (подбор по fert335Country); таблиц в выходе: 1)

(2423 мс)
