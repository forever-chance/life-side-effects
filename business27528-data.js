'use strict';
// 275.28: свой театр во всех 25 странах. В каталоге 253 театр был только в Великобритании (BZ023 «Камерный театр») и
// Испании (BZ038 «Независимый театр»); в остальных странах «Театры и культурные площадки» давали один кинотеатр.
// Новые варианты — BZ149…BZ171, по одному на страну (где театр уже был, нового нет). Прежние id не сдвигаются.
// Тип — culture253, как у BZ023/BZ038: в названии нет «Кинотеатр», поэтому bzKind272 даёт профиль «театр» (bzKinds272.theatre),
// а business265 не ставит им кинопрокатные 47% переменных расходов. Экономика — та же модель culture253, что у BZ023/BZ038.
// Подключается сразу после business-catalog253.js: всё, что читает каталог дальше (меню, события 254, корни названий,
// восстановление сохранения), видит театр как обычный вариант каталога.
const theatres27528=[
 {"id":"BZ149","country":"Нидерланды","name":"Театр в пакгаузе","type":"culture253"},
 {"id":"BZ150","country":"Сербия","name":"Камерная сцена","type":"culture253"},
 {"id":"BZ151","country":"Россия","name":"Театр в подвале","type":"culture253"},
 {"id":"BZ152","country":"Франция","name":"Карманный театр","type":"culture253"},
 {"id":"BZ153","country":"Германия","name":"Свободный театр","type":"culture253"},
 {"id":"BZ154","country":"Италия","name":"Камерный театр","type":"culture253"},
 {"id":"BZ155","country":"Норвегия","name":"Свободная сцена","type":"culture253"},
 {"id":"BZ156","country":"Польша","name":"Альтернативный театр","type":"culture253"},
 {"id":"BZ157","country":"Турция","name":"Частный театр","type":"culture253"},
 {"id":"BZ158","country":"США","name":"Независимая сцена","type":"culture253"},
 {"id":"BZ159","country":"Канада","name":"Театр на бывшей фабрике","type":"culture253"},
 {"id":"BZ160","country":"Бразилия","name":"Театр-студия","type":"culture253"},
 {"id":"BZ161","country":"Мексика","name":"Театр в старом особняке","type":"culture253"},
 {"id":"BZ162","country":"Япония","name":"Малый театр","type":"culture253"},
 {"id":"BZ163","country":"Южная Корея","name":"Малая сцена","type":"culture253"},
 {"id":"BZ164","country":"Китай","name":"Экспериментальный театр","type":"culture253"},
 {"id":"BZ165","country":"Таиланд","name":"Драматическая студия","type":"culture253"},
 {"id":"BZ166","country":"Индия","name":"Театральная студия","type":"culture253"},
 {"id":"BZ167","country":"Индонезия","name":"Театр-студия","type":"culture253"},
 {"id":"BZ168","country":"Австралия","name":"Театр на сто мест","type":"culture253"},
 {"id":"BZ169","country":"ЮАР","name":"Театр-мастерская","type":"culture253"},
 {"id":"BZ170","country":"Египет","name":"Независимый театр","type":"culture253"},
 {"id":"BZ171","country":"Марокко","name":"Театр в риаде","type":"culture253"}
];
for(const b of theatres27528){
 if(businessById253[b.id])continue;
 businessCatalog253.push(b);businessById253[b.id]=b;enterpriseSpecialties153[b.type][b.id]=b.name;
}
