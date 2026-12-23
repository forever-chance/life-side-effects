'use strict';
// 421 «Деньги и работа: хвосты» — числа и тексты (в LIVE_DATA text_audit). Код — fixes421.js.
const cfg421={
 // Своё дело даёт опыт: месяц владения — доля месяца стажа по режиму (business263.modes) и направление/профессия по виду
 // дела (bzKind272). Профессии нет — только направление и общий стаж.
 biz:{
  mode:{self:1,partial:.5,manager:.25},
  kind:{
   publishing:['media','bookeditor'],photo:['arts','photographer'],design:['arts','designer'],salon:['service','hair'],
   grooming:['service','groomer38'],repair:['trade','mechanic16'],school:['education','tutor'],bookshop:['media','bookshop'],
   florist:['service','retail'],grocery:['business','store'],food:['service','cook16'],cinema:['arts',null],
   theatre:['arts',null],leisure:['service',null],trade:['business','store'],mixed:['service','cook16'],
   craft:['trade',null],farm:['trade',null],service:['service',null],lodging:['service','hotel'],creative:['arts',null],
   rental:['service',null],production:['trade','technician'],tourism:['service','hotel']
  }
 },
 // Прибавка за стаж: в годовщину работы у того же работодателя — доля к зарплате по году стажа (первые годы — больше),
 // не выше верхней границы вилки 275.24 и не у места стажёра 305.
 tenure:{rates:[[5,.02],[10,.01]],minPct:.3,rec:[1,2,3,5,10]},
 // «Ждали человека с опытом» — только там, где опыт правда нужен: профессия с дипломом или подготовкой выше этой.
 entrySkill:20
};
const T421={
 tripLine:'Поездка · {C}',tripNote:'оплата при отъезде',
 occLine:'Повод · {N}',occNote:'ваша часть — при начале',
 tenTitle:'Прибавка за стаж',
 tenText:'{Y} на одном месте — {W}: зарплата {A} → {B} в год.',
 tenYear1:'Год',
 tenTop:' Это верхняя граница вилки для этой должности.',
 tenNote:'прибавка за стаж',
 searchNone:'стоит: в неделю не помещается даже подработка — освободите часы',
 searchFull:' (неделя забита — место можно будет принять, освободив часы)',
 weekWhy:'Неделя не сходится: на это место сейчас не выйти',
 why:['Взяли того, кто откликнулся раньше.','Место закрыли, не дождавшись конца отбора.','Выбрали кандидата, который живёт ближе.','Не сошлись в графике.']
};
