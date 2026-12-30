'use strict';
// 533 «Предельный возраст службы, рейсы моряка и пилота» — числа и тексты. Код — prof533.js, что сделано и что нет —
// CHANGES-533.txt. В LIVE_DATA text_audit. Числа — по памяти, правятся здесь без кода.
//
// limit533 — предельный возраст на работе по стране (лет; null — предела нет, работа идёт до пенсии 283):
//  силовые 488 — soldier (военнослужащий по контракту, рядовой и сержантский состав), police, investigator, customs,
//  borderguard, firefighter, rescuer; транспорт 489 — pilot (коммерческие полёты: ICAO — 65, в Японии — до 68),
//  flightattendant (законного предела почти нигде нет; где авиакомпании и закон держат свой — он).
//  c — уверенность: A — закон известен точно, B — по памяти уверенно, C — приблизительно (в жизни у страны свои
//  исключения: офицеры, продления, служба по особым условиям — в игре одно число).
const limit533={
 nl:{soldier:60,police:null,investigator:null,customs:null,borderguard:null,firefighter:null,rescuer:null,pilot:65,flightattendant:null,c:'C'},
 rs:{soldier:55,police:60,investigator:60,customs:null,borderguard:60,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'},
 ru:{soldier:50,police:60,investigator:65,customs:60,borderguard:50,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'B'},
 us:{soldier:62,police:65,investigator:57,customs:57,borderguard:57,firefighter:65,rescuer:null,pilot:65,flightattendant:null,c:'B'},
 br:{soldier:50,police:60,investigator:null,customs:null,borderguard:null,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'},
 jp:{soldier:54,police:60,investigator:60,customs:60,borderguard:60,firefighter:60,rescuer:60,pilot:68,flightattendant:null,c:'B'},
 fr:{soldier:57,police:57,investigator:57,customs:null,borderguard:57,firefighter:57,rescuer:57,pilot:65,flightattendant:null,c:'C'},
 es:{soldier:61,police:65,investigator:65,customs:null,borderguard:65,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'},
 de:{soldier:62,police:62,investigator:62,customs:null,borderguard:62,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'B'},
 uk:{soldier:55,police:60,investigator:null,customs:null,borderguard:null,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'},
 ca:{soldier:60,police:65,investigator:null,customs:null,borderguard:null,firefighter:65,rescuer:null,pilot:65,flightattendant:null,c:'C'},
 kr:{soldier:55,police:60,investigator:60,customs:60,borderguard:60,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'B'},
 cn:{soldier:55,police:60,investigator:60,customs:60,borderguard:55,firefighter:55,rescuer:55,pilot:63,flightattendant:null,c:'C'},
 mx:{soldier:50,police:65,investigator:null,customs:null,borderguard:null,firefighter:null,rescuer:null,pilot:65,flightattendant:null,c:'C'},
 it:{soldier:60,police:60,investigator:60,customs:null,borderguard:60,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'},
 au:{soldier:60,police:null,investigator:null,customs:null,borderguard:null,firefighter:null,rescuer:null,pilot:65,flightattendant:null,c:'C'},
 tr:{soldier:56,police:60,investigator:null,customs:null,borderguard:56,firefighter:null,rescuer:null,pilot:65,flightattendant:60,c:'C'},
 za:{soldier:60,police:60,investigator:60,customs:null,borderguard:60,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'},
 th:{soldier:60,police:60,investigator:60,customs:60,borderguard:60,firefighter:60,rescuer:60,pilot:65,flightattendant:60,c:'B'},
 no:{soldier:60,police:65,investigator:65,customs:null,borderguard:65,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'B'},
 in:{soldier:50,police:60,investigator:60,customs:60,borderguard:60,firefighter:60,rescuer:60,pilot:65,flightattendant:58,c:'C'},
 id:{soldier:53,police:58,investigator:58,customs:58,borderguard:53,firefighter:58,rescuer:58,pilot:65,flightattendant:56,c:'C'},
 eg:{soldier:50,police:60,investigator:60,customs:60,borderguard:50,firefighter:60,rescuer:60,pilot:65,flightattendant:60,c:'C'},
 ma:{soldier:55,police:60,investigator:60,customs:63,borderguard:55,firefighter:60,rescuer:60,pilot:65,flightattendant:60,c:'C'},
 pl:{soldier:60,police:60,investigator:60,customs:60,borderguard:60,firefighter:60,rescuer:null,pilot:65,flightattendant:null,c:'C'},
 kz:{soldier:50,police:60,investigator:60,customs:60,borderguard:50,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'},
 ke:{soldier:58,police:60,investigator:60,customs:60,borderguard:60,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'},
 ar:{soldier:55,police:60,investigator:null,customs:null,borderguard:60,firefighter:null,rescuer:null,pilot:65,flightattendant:null,c:'C'},
 ae:{soldier:60,police:60,investigator:60,customs:60,borderguard:60,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'},
 ph:{soldier:56,police:56,investigator:null,customs:null,borderguard:56,firefighter:56,rescuer:56,pilot:65,flightattendant:null,c:'B'},
 pe:{soldier:50,police:60,investigator:60,customs:65,borderguard:50,firefighter:null,rescuer:65,pilot:65,flightattendant:null,c:'C'} /* 570 */,
 ng:{"soldier":56,"police":60,"investigator":60,"customs":60,"borderguard":60,"firefighter":60,"rescuer":60,"pilot":65,"flightattendant":null,"c":"C"} /* 569: C */,
 jm:{"soldier":55,"police":60,"investigator":60,"customs":65,"borderguard":65,"firefighter":60,"rescuer":60,"pilot":65,"flightattendant":null,"c":"C"} /* 572: C */,
 mn:{"soldier":50,"police":55,"investigator":55,"customs":55,"borderguard":50,"firefighter":55,"rescuer":55,"pilot":60,"flightattendant":null,"c":"C"} /* 573: C */,
 nz:{soldier:60,police:null,investigator:null,customs:null,borderguard:null,firefighter:null,rescuer:null,pilot:65,flightattendant:null,c:'C'}, /* 571: копия au, C */
 sg:{soldier:50,police:60,investigator:62,customs:62,borderguard:60,firefighter:55,rescuer:55,pilot:65,flightattendant:null,c:'C'} /* 580 */,
 tz:{soldier:58,police:60,investigator:60,customs:60,borderguard:60,firefighter:60,rescuer:60,pilot:65,flightattendant:null,c:'C'} /* 581: C: как ke */,
 np:{soldier:50,police:58,investigator:58,customs:58,borderguard:58,firefighter:58,rescuer:58,pilot:65,flightattendant:50,c:'C'} /* 583: C */
};

const cfg533={
 // Какие профессии — «служба» (запись «Конец службы»), какие — «полёты» («Последний рейс»).
 svc:['soldier','police','investigator','customs','borderguard','firefighter','rescuer'],
 fly:['pilot','flightattendant'],
 // Моряк торгового флота: рейс на судне cycle месяцев по кругу — on месяцев в море, остальные дома (контракт и отпуск);
 // сдвиг круга — по зерну работодателя. Усталость месяца: в море +sea, дома между рейсами home (меньше нуля — отдых).
 sea:{prof:['seafarer'],cycle:6,on:4,fat:{sea:2,home:-1.5}},
 // Пилот и бортпроводник: дома между рейсами, но ночёвки вне дома — усталость месяца +fat.
 // Дальние рейсы, когда вы правда далеко, — прежние командировки 275.77 («Дальний рейс»).
 flyFat:1
};

const T533={
 rec:{
  svc:'Конец службы',fly:'Последний рейс',
  svcText:'Вам исполнилось {A} — это предельный возраст службы {C}. Последняя смена, сдали форму и пропуск; дальше — гражданская жизнь.',
  pilotText:'Вам исполнилось {A}. {C} в этом возрасте за штурвал пассажирского самолёта уже не пускают — последний рейс позади.',
  faText:'Вам исполнилось {A}. Авиакомпании {C} бортпроводников этого возраста в салон больше не ставят — последний рейс позади.',
  // 533 ревью: срок прошёл раньше (старое сохранение, продолжение 274) — вам уже больше предела.
  svcLate:'Предельный возраст службы {C} — {L}, а вам уже {A}. Последняя смена, сдали форму и пропуск; дальше — гражданская жизнь.',
  pilotLate:'{C} за штурвал пассажирского самолёта пускают только до {L}, а вам уже {A} — последний рейс позади.',
  faLate:'Авиакомпании {C} ставят бортпроводников в салон только до {L}, а вам уже {A} — последний рейс позади.',
  pension:' Выслуги хватает — дальше будет пенсия за выслугу лет.'
 },
 // Причина у вакансии, когда возраст уже не позволяет.
 why:'Предельный возраст на этой работе {C} — {A}',
 // Пометка прогноза «Финансов» в месяц конца работы.
 forecast:{svc:'конец службы по возрасту',fly:'последний рейс по возрасту'},
 // «Трудовая история» — как закончилась работа.
 workWhy:'предельный возраст',
 // Где герой (278, 416) и неделя 276.
 where:{sea:'в рейсе на судне'},
 at:{sea:'Вы в рейсе на судне — вернётесь {W}'},
 bdWin:{sea:'Вам исполнится {A}. В этот день вы в рейсе на судне — праздника дома не будет. Можно позвонить домой.'},
 line:{sea:' · в рейсе на судне',home:' · дома между рейсами',fly:' · рейсы и ночёвки вне дома'}
};
