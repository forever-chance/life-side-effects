'use strict';

// Public seasonal activities. The month is a gameplay window, not a claim
// that every city observes a particular tradition on the same date.
const localCalendar99 = {
 nl:[12,'Синтерклаас','В районе устраивают праздник и мастерскую подарков.'],
 rs:[7,'Летний музыкальный вечер','В городе готовят летний концерт на открытом воздухе.'],
 ru:[12,'Новогодняя ярмарка','В центре открылись ярмарка и праздничный каток.'],
 us:[10,'Хэллоуин в районе','Соседи украшают дома и зовут на прогулку по району.'],
 uk:[11,'Bonfire Night','В парке готовят вечерний праздник с фейерверком.'],
 fr:[6,'Fête de la Musique','На улицах и площадях вечером будут бесплатные концерты.'],
 de:[12,'Зимняя ярмарка','На городской площади открылись праздничные киоски.'],
 es:[1,'Кавалькада волхвов','По городу пройдёт праздничное шествие.'],
 ca:[7,'День Канады','В парке готовят концерт и площадку для пикника.'],
 br:[6,'Фешта Жунина'/* 275.75 */,'На районной площади готовят танцы и угощения.'],
 mx:[11,'Día de Muertos','В городе открывается выставка, посвящённая памяти близких.'],
 jp:[4,'Ханами','Знакомые обсуждают прогулку и пикник под цветущими деревьями.'],
 kr:[4,'Весенний фестиваль','В парке устроили прогулки и выступления к сезону цветения.'],
 cn:[4,'Весенняя прогулка','В районе на весенних выходных предлагают встретиться в парке.'],
 it:[8,'Ferragosto','На августовских выходных в городе устраивают вечер на открытом воздухе.'],
 au:[12,'Летний пикник','Знакомые предлагают встретиться на летнем барбекю.'],
 tr:[10,'День Республики','На городской площади пройдёт открытый концерт.'],
 za:[9,'Heritage Day','В районе устраивают встречу с музыкой и общим столом.'],
 th:[4,'Сонгкран','На нескольких улицах готовят водный праздник.'],
 no:[5,'17 мая','В центре готовят шествие и выступления.'],
 in:[11,'Осенний фестиваль огней','На местной площади готовят открытый вечер с огнями и музыкой.'],
 id:[8,'День независимости','Соседи готовят игры и небольшие соревнования на улице.'],
 eg:[4,'Весенние выходные','Знакомые собираются на весенний пикник.'],
 ma:[6,'Музыкальный вечер','В районе готовят открытый концерт и уличный рынок.'],
 pl:[12,'Зимняя ярмарка','В центре открылись праздничные лавки и выставка.'],
 kz:[3,'Наурыз','На площади поставили юрты, угощают наурыз-коже и баурсаками.'],ke:[6,'Мадарака','В День самоуправления в центре парад и музыка, во дворах жарят ньяма-чома.'], /* 366: Кения — 1 июня */ /* 360: Казахстан */
 ar:[5,'Двадцать пятое мая','День Майской революции: на площадях флаги и оркестр, на углах продают локро и эмпанадас.'], /* 374 */
 ae:[12,'День единения','В начале декабря — Национальный день: флаги на машинах и балконах, салют над заливом, на набережной концерты.'], /* 384; 387: декабрь (было 11 — ноябрь) */
 ph:[12,'Симбанг-габи','В декабре по утрам — девять предрассветных месс перед Рождеством. После службы у церкви продают путо-бумбонг и бибинку, соседи зовут позавтракать вместе.'] /* 397 */
};

// An additional public outing for each country gives the year a second window.
const localOutings100 = {
 nl:[4,'День короля','На улице разворачивают блошиный рынок. Знакомые собираются пройтись между палатками.'],
 rs:[6,'Выходные у реки','Знакомые зовут к реке. Можно взять с собой еду или просто встретиться на набережной.'],
 ru:[7,'Летний вечер во дворе','Соседи вынесли столы во двор. Кто-то принёс чай, кто-то предлагает сыграть в настольную игру.'],
 us:[7,'Летний пикник в парке','В парке готовят вечерний концерт. Знакомые предлагают занять место на траве.'],
 uk:[5,'Викторина по соседству','В районе проводят вечернюю викторину. Команде знакомых не хватает ещё одного человека.'],
 fr:[7,'Вечер на площади','Знакомые зовут прогуляться. На площади готовят открытый концерт и столы с угощениями.'],
 de:[9,'Осенняя ярмарка','У площади открыли ярмарку. Знакомые собираются посмотреть мастерские и послушать музыку.'],
 es:[9,'Вечерняя фиеста','Знакомые предлагают дождаться, пока спадёт жара, и выйти на районную площадь.'],
 ca:[2,'Выходные на катке','В парке открыли каток. Можно покататься или просто встретиться у входа.'],
 br:[12,'Музыкальный вечер на улице','После дневной жары на площади выступают местные музыканты.'],
 mx:[12,'Вечерняя ярмарка','Уличные лавки открылись до позднего вечера. Знакомые предлагают встретиться у площади.'],
 jp:[8,'Летний фестиваль','На улице зажгли фонари. Знакомые зовут прогуляться между киосками.'],
 kr:[10,'Осенний пикник','Знакомые зовут в парк. Можно принести еду или просто пройтись среди деревьев.'],
 cn:[9,'Вечер фонарей','В районе открылась выставка фонарей. Знакомые собираются заглянуть после ужина.'],
 it:[5,'Ярмарка ремёсел','На площади открылись мастерские. Знакомые предлагают заглянуть на выставку.'],
 au:[1,'Вечер у воды','Знакомые зовут на вечернюю прогулку у воды и предлагают принести что-нибудь к столу.'],
 tr:[5,'Чай во дворе','Соседи вынесли столики. Можно заглянуть на чай и поговорить или устроить тихий вечер дома.'],
 za:[4,'Общий стол во дворе','Знакомые готовят браай и зовут на общий стол. Можно прийти на время.'],
 th:[11,'Лойкратхонг','Знакомые зовут смотреть на огни у воды. Можно просто пройтись вдоль берега.'],
 no:[6,'Sankthans','Знакомые предлагают встретиться на летнем вечере у воды.'],
 in:[7,'Рынок после дождя','На площади снова открылись лавки. Знакомые собираются пройтись, пока дождь стих.'],
 id:[7,'Вечер соседей','В районе собираются на небольшой вечер с музыкой и едой.'],
 eg:[10,'Вечер после жары','Знакомые зовут на прогулку и предлагают встретиться, когда станет прохладнее.'],
 ma:[10,'Прогулка по рынку','Знакомые предлагают встретиться у рынка и пройтись по лавкам.'],
 pl:[5,'Длинные выходные','В парке готовят небольшой пикник. Знакомые предлагают взять плед и встретиться там.'],
 kz:[7,'Выезд за город','Знакомые собираются на выходные за город — к реке или в горы. Можно поехать на день или просто встретиться вечером.'],ke:[8,'Выезд к озеру','Знакомые собираются на выходные к озеру Найваша или в горы. Можно поехать на день или просто встретиться вечером.'], /* 360: Казахстан */
 ar:[3,'Асадо у знакомых','Знакомые зовут на воскресное асадо во дворе: мясо на углях и разговоры до вечера. Можно заглянуть ненадолго или остаться до темноты.'], /* 374 */
 ae:[1,'Пикник в пустыне','Знакомые зовут на выходные в пустыню: костёр, мангал и звёзды, пока зима и не жарко.'], /* 384 */
 ph:[5,'Фиеста баранггая','Знакомые зовут на фиесту квартала: процессия со святым, караоке до ночи и столы с лечоном для всех, кто зашёл.'] /* 397 */
};

const namedHolidays130 = {
 nl: ['День короля','Синтерклаас'],
 th: ['Сонгкран','Лойкратхонг'],
 kz: ['Наурыз','Курбан айт','День Независимости'],ke:['Мадарака','Машуджаа','Джамхури','Ид-уль-Фитр'], /* 366: Кения; 370: Ид-уль-Фитр */ /* 360: Казахстан */
 ar:['Двадцать пятое мая','День независимости','Карнавал'], /* 374 */
 ae:['День единения','Рамадан','День памяти'], /* 384; 387: названия событий, которые правда приходят (localCalendar99, addedHolidays178, regionalHoliday178) */
 ph:['Симбанг-габи','Святая неделя','День независимости','Синулог','Динаганг','Панагбенга','Кадаяван','Ундас','Бер-месяцы'] /* 397; 398: праздники городов, Ундас, начало рождественского сезона */
};

// Gregorian Easter (Meeus/Jones/Butcher). The game offers outings by month.
function easter178(year){
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4;
 const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3);
 const h=(19*a+b-d-g+15)%30,l=(32+2*e+2*Math.floor(c/4)-h-c%4)%7;
 const m=Math.floor((a+11*h+22*l)/451),day=h+l-7*m+114;
 return Date.UTC(year,Math.floor(day/31)-1,day%31+1);
}
function holidayDate178(country,year){
 const day=86400000;
 if(country==='br'||country==='ar')return new Date(easter178(year)-47*day); /* 387: и Аргентина — карнавал (addedHolidays178.ar с 374 не приходил: даты не было) */
 if(country==='es')return new Date(easter178(year)-2*day);
 if(country==='ph')return new Date(easter178(year)-3*day); /* 397: Филиппины — Страстная неделя (Великий четверг), А */
 /* 360: Казахстан — Курбан айт по лунному календарю: каждый год на 11 дней раньше (16 июня 2024), как eid329Month */
 if(country==='kz')return new Date(Date.UTC(year,0,1)+Math.floor(((166-10.875*(year-2024))%365.25+365.25)%365.25)*day);
 /* 370: Кения — Ид-уль-Фитр (конец Рамадана) по лунному календарю: каждый год на 11 дней раньше (10 апреля 2024), В */
 if(country==='ke')return new Date(Date.UTC(year,0,1)+Math.floor(((100-10.875*(year-2024))%365.25+365.25)%365.25)*day);
 /* 387: ОАЭ — начало Рамадана по лунному календарю: каждый год на 11 дней раньше (11 марта 2024), В */
 if(country==='ae')return new Date(Date.UTC(year,0,1)+Math.floor(((70-10.875*(year-2024))%365.25+365.25)%365.25)*day);
 if(country==='us'||country==='ca'){
  const month=country==='us'?10:9;
  const first=new Date(Date.UTC(year,month,1));
  return new Date(Date.UTC(year,month,1+((country==='us'?4:1)-first.getUTCDay()+7)%7+(country==='us'?21:7)));
 }
 return null;
}
const addedHolidays178={
 br:['Карнавал','В городе готовятся к карнавалу. Можно посмотреть выступление или встретиться с близкими.'],
 es:['Semana Santa','В городе готовятся к Страстной неделе. Можно провести время с близкими или посмотреть шествие.'],
 us:['День благодарения','Есть повод собраться за столом с близкими.'],
 ca:['День благодарения','Знакомые обсуждают, где собраться на осенний обед.'],
 kz:['Курбан айт','Соседи готовят угощение и зовут к столу. Двери в домах сегодня не закрывают.'] ,ke:['Ид-уль-Фитр','Соседи-мусульмане зовут на пилау и сладкий чай. За столом сегодня всем хватает места.'], /* 370: Кения */ /* 360: Казахстан */
 ar:['Карнавал','Во дворах и на улицах — мурги: барабаны, блёстки и пена из баллончиков. Можно посмотреть шествие или встретиться с близкими.'], /* 374 */
 ae:['Рамадан','По вечерам после заката — ифтар: в шатрах у мечетей бесплатно кормят всех, кто пришёл. Можно разделить ужин со знакомыми.'], /* 384 */
 ph:['Святая неделя','На Страстной неделе город пустеет: многие уезжают к родне в провинцию, по улицам идут процессии, в четверг и пятницу почти всё закрыто.'] /* 397 */
};
function regionalHoliday178(country,city,month){
 if(country==='uk'&&city==='Белфаст'&&month===3)return [3,'День святого Патрика','В центре Белфаста готовится шествие.'];
 if(country==='kz'&&month===12)return [12,'День Независимости','В центре вечером концерт и фейерверк. Знакомые зовут прогуляться.']; /* 360: Казахстан — 16 декабря */
 if(country==='ke'&&month===10)return [10,'Машуджаа','В День героев в центре концерт, по радио вспоминают борцов за независимость. Знакомые зовут прогуляться.']; /* 370: Кения — 20 октября, В */
 if(country==='ke'&&month===12)return [12,'Джамхури','В День Республики в центре парад и фейерверк. Знакомые зовут на ньяма-чома.']; /* 370: Кения — 12 декабря, В */
 if(country==='ph'&&city==='Себу'&&month===1)return [1,'Синулог','В третье воскресенье января весь Себу танцует: шествие в честь Санто-Ниньо идёт по улицам с утра до ночи, барабаны слышно в каждом квартале. Знакомые зовут посмотреть.']; /* 398: Филиппины — Синулог, Себу, А */
 if(country==='ph'&&city==='Илоило'&&month===1)return [1,'Динаганг','В конце января в Илоило — Динаганг: танцоры в гриме и перьях, барабаны на площадях, в каждом дворе жарят мясо. Знакомые зовут на шествие.']; /* 398: Филиппины — Динаганг, Илоило, А */
 if(country==='ph'&&city==='Багио'&&month===2)return [2,'Панагбенга','В феврале Багио встречает праздник цветов: по улицам едут платформы из живых роз и хризантем, в парках ярмарки. Знакомые зовут прогуляться.']; /* 398: Филиппины — Панагбенга, Багио, А */
 if(country==='ph'&&city==='Давао'&&month===8)return [8,'Кадаяван','В августе Давао празднует урожай: фрукты горами на улицах, танцы народов Минданао, вечером — концерты. Знакомые зовут на дуриан и шествие.']; /* 398: Филиппины — Кадаяван, Давао, А */
 if(country==='ph'&&month===9)return [9,'Бер-месяцы','С сентября в торговых центрах уже играют рождественские песни, на окнах — фонари-парол: здесь Рождество празднуют месяцами. Знакомые зовут на первый рождественский базар.']; /* 398: Филиппины — начало рождественского сезона «бер-месяцев», А */
 if(country==='ph'&&month===11)return [11,'Ундас','1 ноября семьи едут на кладбища к своим: чистят могилы, зажигают свечи, сидят до ночи с едой и разговорами. Родные зовут поехать вместе.']; /* 398: Филиппины — Ундас (День всех святых), А */
 if(country==='ph'&&month===6)return [6,'День независимости','12 июня в центре парад и флаги на домах, вечером — салют. Знакомые зовут прогуляться.']; /* 397: Филиппины — 12 июня, А */
 if(country==='ae'&&month===11)return [11,'День памяти','В День памяти в полдень — минута молчания, флаги приспущены. Вечером на набережной зажигают огни.']; /* 387: ОАЭ — 30 ноября, А */
 return null;
}
function slavaHost130() {
 if(s.country!=='rs')return null;
 return s.people.find(p=>p.alive&&p.country==='rs'&&p.bond>=50
  &&['Мать','Отец','Бабушка','Дедушка'].includes(p.role)
  &&[...String(p.id)].reduce((sum,character)=>sum+character.codePointAt(0),0)%3===0);
}

const localEventsBase99={autonomousMonth,decisionRecord24,decisionActive24,decisionItems24,openDecision24};
function localEvent99() {
 if(s.dead || s.age<6 || travelActive52() || courtCustody94()) return;
 const tick=s.clock.ticks, previous=s.localEvent99, season=localCalendar99[s.country];
 if(!season || decisionActive24({kind:'local99',id:previous?.id})) return;
 const window=s.clock.month+1;
 const outing=localOutings100[s.country];
 const host=window===12?slavaHost130():null;
 const date=holidayDate178(s.country,s.year);
 const special=date?.getUTCMonth()+1===window?[window,...addedHolidays178[s.country]]:regionalHoliday178(s.country,residenceCity(),window);
 const event=host?[12,'Семейная слава',host.name+' приглашает на семейный обед по случаю славы.']:
  season[0]===window?season:special|| (outing?.[0]===window?outing:null);
 const holiday=host||event&&event===special||namedHolidays130[s.country]?.includes(event?.[1]);
 const holidayKey=holiday?s.country+':'+event[1]:null;
 if(holidayKey){
  const last=s.localHolidayOffers130?.[holidayKey]??(previous?.title===event[1]&&previous.country===s.country?previous.tick:-24);
  if(tick-last<10)return;
 }else if(tick-(previous?.tick??-24)<6)return;
 const recent=s.lastNeighborhood104?.[s.country]??-24;
 const candidate=!event&&tick-recent>=18&&typeof neighborhoodOffer104==='function'
  ?neighborhoodOffer104(s.country,residenceCity(),window):null;
 const incident=candidate&&chance(.75)?candidate:null;
 if(!chance(event ? .55 : incident ? .085 : .045)) return;
 if(holidayKey)(s.localHolidayOffers130??={})[holidayKey]=tick;
 if(incident)(s.lastNeighborhood104??={})[s.country]=tick;
 const contact=s.people.filter(p=>p.alive&&p.age>=6&&p.country===s.country&&(!p.city18||p.city18===residenceCity())&&p.bond>=40);
 const family=holiday?contact.find(p=>['Мать','Отец','Бабушка','Дедушка','Брат','Сестра','Партнер','Ребенок','Сын','Дочь'].includes(p.role)):null;
 s.localEvent99={id:'local99-'+tick,tick,expires:tick+2,status:'offered',country:s.country,city:residenceCity(),
  title:event?event[1]:incident?.title||'Вечер в районе',
  text:event?event[2]:incident?.text||'На этой неделе в районе будет встреча на открытом воздухе. Можно заглянуть ненадолго или провести вечер по-своему.',
  ...(incident?{neighborhood104:incident}:{}),
  companion:host?.id??(contact.length?pick(contact).id:null),holiday130:!!holiday,family178:host?.id||family?.id||null,price:Math.max(1,Math.round(c().cost*.0008))};
}

function localChoice99(id,choice) {
 const q=s.localEvent99;
 if(!decisionActive24({kind:'local99',id}))return false;
 if(q.neighborhood104&&typeof neighborhoodChoice104==='function')return neighborhoodChoice104(q,choice);
 if(!['free','paid','rest','skip','family'].includes(choice))return false;
 const relative=choice==='family'&&living(q.family178);
 if(choice==='family'&&(!relative||relative.country!==s.country||relative.city18&&relative.city18!==residenceCity()))return false;
 if(choice==='paid'&&(s.age<18||expenseAvailable231()<q.price||!spend231(q.price,q.title,q.id)))return false;
 q.status=choice==='skip'?'declined':choice==='rest'?'rested':'attended';
 if(choice==='rest'){
  s.clock.fatigue=clamp(s.clock.fatigue-4);
  log(q.title,'Вы остались дома и немного отдохнули.','Быт');
 }else if(choice!=='skip'){
  s.mood=clamp(s.mood+(choice==='paid'?5:3));
  const companion=relative||(q.companion&&living(q.companion));
  const attendedTogether=companion?.country===s.country
   && (q.title==='Семейная слава'||!companion.city18||companion.city18===residenceCity());
  if(attendedTogether){companion.bond=clamp(companion.bond+(relative?4:2));if(relative)remember(companion,'Провели праздник вместе: '+q.title);}
  if(q.holiday130)s.clock.fatigue=clamp(s.clock.fatigue+2);
  log(q.title,attendedTogether?'Провели время вместе: '+companion.name+'.':'Вы провели немного времени на местном празднике.','Быт');
 }
 save();
 return true;
}

autonomousMonth=function(){localEventsBase99.autonomousMonth();localEvent99();};
decisionRecord24=function(ref){
 if(ref?.kind!=='local99')return localEventsBase99.decisionRecord24(ref);
 return s.localEvent99?.id===ref.id?s.localEvent99:null;
};
decisionActive24=function(ref){
 if(ref?.kind!=='local99')return localEventsBase99.decisionActive24(ref);
 const q=decisionRecord24(ref);
 return !!(q&&!s.dead&&q.status==='offered'&&q.country===s.country&&q.city===residenceCity()&&q.expires>=s.clock.ticks&&!travelActive52()&&!courtCustody94());
};
decisionItems24=function(){
 const items=localEventsBase99.decisionItems24(),q=s.localEvent99,ref={kind:'local99',id:q?.id};
 if(decisionActive24(ref)&&(s.notices59?.snoozed?.['local99:'+q.id]??-1)<=s.clock.ticks)items.push({q,ref,title:q.title,note:q.city,expires:q.expires});
 return items;
};
openDecision24=function(kind,id){
 if(kind!=='local99')return localEventsBase99.openDecision24(kind,id);
 if(!decisionActive24({kind,id}))return toast('Приглашение уже закрыто.');
 const q=s.localEvent99;
 if(q.neighborhood104&&typeof neighborhoodMenu104==='function')return neighborhoodMenu104(q);
 show(q.title,q.text,[
  {label:'Заглянуть ненадолго',fn:()=>localChoice99(id,'free')},
  ...(q.family178&&living(q.family178)?[{label:'Провести праздник вместе · '+living(q.family178).name,fn:()=>localChoice99(id,'family')}]:[]),
  ...(s.age>=18?[{label:'Зайти и взять угощение · '+money(q.price),disabled:expenseAvailable231()<q.price,fn:()=>localChoice99(id,'paid')}]:[]),
  {label:'Отдохнуть дома',fn:()=>localChoice99(id,'rest')},
  {label:'Пропустить',fn:()=>localChoice99(id,'skip')}
 ]);
};
