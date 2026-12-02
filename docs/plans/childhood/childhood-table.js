// Данные для сборок «Жизнь у родителей» (пункты 85, 73) и «Детство» / подростковые риски (пункты 69, 86, 88).
// Справочник — data-childhood.md (рядом). Уверенность: В — подтверждено поиском 02.12.2026 или общеизвестно,
// С — по памяти, порядок верен, Н — оценка, проверить по источнику до кода. Метки c:'В'|'С'|'Н' — на всю строку (худшая из частей).
// Страны (25): nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl.
//
// Формат шагов — как parentLaw27519 (fixes27519.js): [год, значение], значение действует с этого года; до первого шага:
//   alc / alcSoft / tob — 0 (нет ограничения), abort — 'ban', minor — 'parent'. Будущее после 2026 — как в 2026, пока
//   «Новости страны» не допишут шаг (teenLaw[cc].tob.push([2031,21]) и т. п.). Читать только через lawTeen(cc, year).
//
// Коды abort: 'ban' запрещён; 'life' только жизнь; 'health' +здоровье матери; 'indic' по показаниям (изнасилование, пороки плода,
//   здоровье, иногда соц.); 'indicN' то же с лимитом N нед.; 'broadN' широкие (соц.-экономические) показания с одобрением врача
//   до N нед.; 'reqN' по желанию до N нед.; 'reqNL' по желанию, законного срока нет; 'state' по региону/штату; 'vacuum' —
//   запрет признан неконституционным, замены нет (Корея с 2021).
// Коды minor (несовершеннолетняя до 18): 'parent' согласие родителя/опекуна; 'parentOrCourt' родитель или суд;
//   'self' решает сама (зрелая несовершеннолетняя); 'selfN' сама с N лет, моложе — родитель; 'accomp' сама, со взрослым по выбору
//   (Франция); 'state' по региону.
// ВАЖНО: определения у стран разные (Eurostat считает студентов под содержанием родителей «живущими с родителями»; США, Корея,
//   Китай — физическое проживание). Не сравнивать страны напрямую по s2534.

const parentsTable={
 // leave — средний возраст окончательного ухода {m, f, y — год, c — уверенность}; tr — [[год, возраст всех]] тренд;
 // s2534 — доля 25–34 лет с родителями, % {m, f, c}; norm — early | late | marriage | patri;
 // after — где живёт молодая пара: neo | groom | mixed; multi — % трёхпоколенных / многопоколенных; elder — % 65+ с детьми.
 nl:{leave:{m:24.1,f:22.6,y:2023,c:'В'},tr:[[2020,24.3],[2024,23.8]],s2534:{m:11,f:7,c:'Н'},norm:'early',after:'neo',multi:3,elder:3,c:'С'},
 rs:{leave:{m:33.5,f:28.5,y:2023,c:'С'},tr:[[2021,31.4]],s2534:{m:66,f:50,c:'Н'},norm:'late',after:'mixed',multi:15,elder:35,c:'Н'},
 ru:{leave:{m:25.5,f:24,y:2020,c:'Н'},s2534:{m:42,f:32,c:'Н'},norm:'late',after:'mixed',multi:11,elder:25,c:'Н'},
 us:{leave:{m:23,f:22,y:2021,c:'Н'},s2534:{m:20,f:15,c:'В',note:'метро 2023; 18–34: м36/ж30 (2021)'},norm:'early',after:'neo',multi:18,elder:12,c:'С'},
 br:{leave:{m:26,f:24,y:2020,c:'Н'},s2534:{m:30,f:22,c:'Н'},norm:'late',after:'mixed',multi:16,elder:25,c:'Н'},
 jp:{leave:{m:25,f:25,y:2020,c:'Н'},s2534:{m:38,f:30,c:'Н'},norm:'late',after:'neo',multi:5.5,elder:35,c:'Н'},
 fr:{leave:{m:24.2,f:22.7,y:2023,c:'С'},tr:[[2024,23.8]],s2534:{m:14,f:8,c:'Н'},norm:'early',after:'neo',multi:3,elder:6,c:'С'},
 es:{leave:{m:30.5,f:29.4,y:2024,c:'В'},tr:[[2022,30.5],[2023,30.4],[2024,30.0]],s2534:{m:53.7,f:42,c:'В'},norm:'late',after:'neo',multi:8,elder:16,c:'В'},
 de:{leave:{m:24.7,f:23.1,y:2023,c:'В'},tr:[[2022,23.8],[2023,23.9],[2025,24.1]],s2534:{m:22,f:13,c:'Н'},norm:'early',after:'neo',multi:3,elder:7,c:'В'},
 uk:{leave:{m:25.5,f:24,y:2020,c:'Н'},s2534:{m:19,f:11,c:'Н',note:'20–34 (ONS 2024): м33,7/ж22,1'},norm:'early',after:'neo',multi:3.5,elder:10,c:'С'},
 ca:{leave:{m:25,f:23.5,y:2021,c:'Н'},s2534:{m:21,f:14,c:'Н',note:'20–34: 35% (2021)'},norm:'early',after:'neo',multi:8,elder:14,c:'С'},
 kr:{leave:{m:27.5,f:26,y:2022,c:'Н'},s2534:{m:60,f:55,c:'Н',note:'неженатые; 19–34 все: 54,4% (2024)'},norm:'late',after:'groom',multi:4.5,elder:16,c:'Н'},
 cn:{leave:{m:28,f:26,y:2020,c:'Н',note:'уход через брак; студентов считать отдельно'},s2534:{m:65,f:60,c:'Н',note:'неженатые в городах'},norm:'marriage',after:'groom',multi:18,elder:45,c:'Н'},
 mx:{leave:{m:25.5,f:23,y:2020,c:'Н'},s2534:{m:38,f:30,c:'Н'},norm:'late',after:'mixed',multi:26,elder:30,c:'Н'},
 it:{leave:{m:30.8,f:29.2,y:2023,c:'С',note:'всего 30,0 (В)'},tr:[[2023,30.0]],s2534:{m:55,f:40,c:'Н',note:'18–34: 67,4% (Istat)'},norm:'late',after:'neo',multi:8,elder:15,c:'С'},
 au:{leave:{m:24.5,f:23,y:2021,c:'Н'},s2534:{m:15,f:9,c:'Н',note:'20–24: м51/ж43 (В)'},norm:'early',after:'neo',multi:4,elder:10,c:'С'},
 tr:{leave:{m:29,f:25.5,y:2020,c:'Н',note:'женщины — через брак'},s2534:{m:51.5,f:30,c:'С'},norm:'marriage',after:'groom',multi:11.5,elder:20,c:'Н'},
 za:{leave:{m:27,f:26,y:2020,c:'Н'},s2534:{m:45,f:40,c:'Н'},norm:'late',after:'mixed',multi:32,elder:35,c:'Н'},
 th:{leave:{m:26,f:25,y:2020,c:'Н'},s2534:{m:40,f:38,c:'Н'},norm:'late',after:'mixed',multi:27,elder:35,c:'Н'},
 no:{leave:{m:22.5,f:21.3,y:2023,c:'Н'},s2534:{m:6,f:3,c:'Н'},norm:'early',after:'neo',multi:3,elder:3,c:'Н'},
 in:{leave:{m:null,f:21,y:2020,c:'С',note:'сын остаётся с родителями (патрилокальность); дочь уходит замуж'},s2534:{m:65,f:12,c:'Н',note:'ж: после брака в доме свёкра'},norm:'patri',after:'groom',multi:45,elder:75,c:'Н'},
 id:{leave:{m:27,f:23,y:2020,c:'Н'},s2534:{m:32,f:22,c:'Н'},norm:'marriage',after:'mixed',multi:22,elder:57,c:'Н'},
 eg:{leave:{m:29,f:23.5,y:2020,c:'С',note:'уход = брак; одинокая женщина отдельно почти не живёт'},s2534:{m:55,f:30,c:'Н'},norm:'marriage',after:'groom',multi:27,elder:70,c:'Н'},
 ma:{leave:{m:31,f:25.5,y:2014,c:'С',note:'перепись 2014: возраст первого брака м31,2/ж25,5'},s2534:{m:55,f:35,c:'Н'},norm:'marriage',after:'groom',multi:27,elder:75,c:'Н'},
 pl:{leave:{m:28.5,f:26.5,y:2023,c:'Н',note:'всего 27,4–28,9 (источники расходятся)'},tr:[[2003,29.1],[2025,27.4]],s2534:{m:62,f:45,c:'Н',note:'всего 53,9% (2024, В)'},norm:'late',after:'neo',multi:7,elder:25,c:'С'}
};

const teenLaw={
 // alc — крепкий алкоголь; alcSoft — пиво/вино, если иначе; tob — табак; abort, minor — см. коды выше; med — общий возраст
 // самостоятельного медицинского согласия (без родителей), число или код: 'mature' по зрелости.
 nl:{alc:[[1990,18]],alcSoft:[[1990,16],[2014,18]],tob:[[1990,16],[2014,18]],
  abort:[[1984,'req24']],minor:[[1984,'self16']],med:16,c:'С'},
 rs:{alc:[[2010,18]],tob:[[2010,18]],abort:[[1990,'req10']],minor:[[1990,'parent']],med:15,c:'Н'},
 ru:{alc:[[1995,18]],tob:[[2001,18]],abort:[[1990,'req12']],minor:[[1990,'self15']],med:15,c:'С'},
 us:{alc:[[1990,21]],tob:[[1990,18],[2019,21]],abort:[[1973,'req24'],[2022,'state']],minor:[[1973,'state']],med:18,c:'В'},
 br:{alc:[[1990,18]],tob:[[1990,18]],abort:[[1990,'indic']],minor:[[1990,'parent']],med:18,c:'С'},
 jp:{alc:[[1990,20]],tob:[[1990,20]],abort:[[1990,'broad22']],minor:[[1990,'parent']],med:15,c:'С'},
 fr:{alc:[[1990,16],[2009,18]],tob:[[1990,16],[2009,18]],abort:[[1990,'req10'],[2001,'req12'],[2022,'req14']],minor:[[1990,'parent'],[2001,'accomp']],med:18,c:'В'},
 es:{alc:[[1990,16],[2002,18]],tob:[[1990,16],[2005,18]],abort:[[1990,'indic'],[2010,'req14']],minor:[[1990,'parent'],[2010,'self16'],[2015,'parent'],[2023,'self16']],med:16,c:'С'},
 de:{alc:[[1990,18]],alcSoft:[[1990,16]],tob:[[1990,16],[2007,18]],abort:[[1990,'req12']],minor:[[1990,'self16']],med:'mature',c:'С'},
 uk:{alc:[[1990,18]],tob:[[1990,16],[2007,18]],abort:[[1990,'broad24']],minor:[[1990,'self']],med:16,c:'В'},
 ca:{alc:[[1990,19]],tob:[[1990,19]],abort:[[1990,'reqNL']],minor:[[1990,'self']],med:'mature',c:'С'},
 kr:{alc:[[1990,19]],tob:[[1990,19]],abort:[[1990,'indic24'],[2021,'vacuum']],minor:[[1990,'parent']],med:19,c:'С'},
 cn:{alc:[[2006,18]],tob:[[2006,18]],abort:[[1990,'req14']],minor:[[1990,'parent']],med:18,c:'Н'},
 mx:{alc:[[1990,18]],tob:[[2008,18]],abort:[[1990,'indic'],[2023,'state']],minor:[[1990,'parent']],med:18,c:'Н'},
 it:{alc:[[1990,16],[2012,18]],tob:[[1990,16],[2012,18]],abort:[[1990,'broad13']],minor:[[1990,'parentOrCourt']],med:18,c:'С'},
 au:{alc:[[1990,18]],tob:[[1990,18]],abort:[[1990,'state'],[2023,'req22']],minor:[[1990,'self']],med:16,c:'С'},
 tr:{alc:[[1990,18]],tob:[[1996,18]],abort:[[1990,'req10']],minor:[[1990,'parent']],med:18,c:'С'},
 za:{alc:[[2003,18]],tob:[[1990,16],[2008,18]],abort:[[1990,'indic'],[1997,'req12']],minor:[[1990,'parent'],[1997,'self']],med:12,c:'С'},
 th:{alc:[[1990,18],[2008,20]],tob:[[1990,18],[2017,20]],abort:[[1990,'health'],[2021,'req12']],minor:[[1990,'parent']],med:18,c:'С'},
 no:{alc:[[1990,20]],alcSoft:[[1990,18]],tob:[[1990,18]],abort:[[1990,'req12'],[2022,'req18']],minor:[[1990,'self16']],med:16,c:'С'},
 in:{alc:[[1990,21]],tob:[[2004,18]],abort:[[1990,'broad20'],[2021,'broad24']],minor:[[1990,'parent']],med:18,c:'Н',note:'алкоголь 18–25 по штату, в Гуджарате и Бихаре запрет'},
 id:{alc:[[2013,21]],tob:[[2012,18],[2024,21]],abort:[[1990,'life'],[2009,'indic']],minor:[[1990,'parent']],med:18,c:'Н',note:'2024 — PP 28/2024, подзаконные акты на июль 2026 не вышли'},
 eg:{alc:[[1990,21]],tob:[[2018,18]],abort:[[1990,'life']],minor:[[1990,'parent']],med:18,c:'Н',note:'алкоголь — практически для немусульман'},
 ma:{alc:[[1990,18]],tob:[[1990,18]],abort:[[1990,'health']],minor:[[1990,'parent']],med:18,c:'Н',note:'мусульманам продажа алкоголя запрещена'},
 pl:{alc:[[1990,18]],tob:[[1996,18]],abort:[[1990,'broad12'],[1993,'indic']],minor:[[1990,'parentOrCourt']],med:18,c:'С'}
};

const teenRisk={
 // birth — рождаемость 15–19 на 1000: [[1990,x],[2000,y],[2010,z],[2022,w]]; рождаемость 15–17 ≈ 0,25–0,30 × (nl jp kr no it), ≈ 0,35–0,45 × (za mx br in id eg ma).
 // use — доля 15–16 лет, пробовавших хоть раз, %: alc [от,до], cig [от,до]; sex: 'eq' девочки ≈ мальчики, 'boys' мальчики ≫ девочки.
 nl:{birth:[[1990,9],[2000,6],[2010,5.5],[2022,2.5]],use:{alc:[60,70],cig:[25,30],sex:'eq'},c:'С'},
 rs:{birth:[[1990,50],[2000,28],[2010,20],[2022,12]],use:{alc:[80,90],cig:[40,50],sex:'eq'},c:'Н'},
 ru:{birth:[[1990,56],[2000,28],[2010,25],[2022,14]],use:{alc:[75,85],cig:[40,50],sex:'eq'},c:'Н'},
 us:{birth:[[1990,59.9],[2000,47.7],[2010,34.2],[2022,13.5]],use:{alc:[35,45],cig:[8,12],sex:'eq',note:'10 кл., MTF 2023; 1990-е: alc ~70, cig ~50–60'},c:'В'},
 br:{birth:[[1990,75],[2000,78],[2010,66],[2022,42]],use:{alc:[63,70],cig:[18,23],sex:'eq',note:'13–17, PeNSE 2019 (В)'},c:'Н'},
 jp:{birth:[[1990,4],[2000,4],[2010,4.6],[2022,2.3]],use:{alc:[25,30],cig:[4,6],sex:'eq'},c:'Н'},
 fr:{birth:[[1990,9],[2000,9],[2010,7],[2022,4]],use:{alc:[80,86],cig:[35,40],sex:'eq'},c:'Н'},
 es:{birth:[[1990,15],[2000,8],[2010,12],[2022,5]],use:{alc:[72,78],cig:[32,38],sex:'eq'},c:'Н'},
 de:{birth:[[1990,14],[2000,12],[2010,8],[2022,6]],use:{alc:[70,78],cig:[22,28],sex:'eq',note:'12–17 (BZgA 2023): alc м65,1/ж60,8, cig ~16–17'},c:'С'},
 uk:{birth:[[1990,33],[2000,30],[2010,25],[2022,10]],use:{alc:[65,72],cig:[27,33],sex:'eq'},c:'Н'},
 ca:{birth:[[1990,24],[2000,20],[2010,12],[2022,5]],use:{alc:[50,58],cig:[12,18],sex:'eq'},c:'Н'},
 kr:{birth:[[1990,9],[2000,3],[2010,2.2],[2022,1]],use:{alc:[35,40],cig:[8,10],sex:'boys'},c:'Н'},
 cn:{birth:[[1990,9],[2000,8],[2010,8],[2022,6]],use:{alc:[30,40],cig:[10,15],sex:'boys'},c:'Н'},
 mx:{birth:[[1990,85],[2000,70],[2010,66],[2022,54]],use:{alc:[40,48],cig:[18,22],sex:'eq',note:'12–17 alc: 33,9 (2025)'},c:'Н'},
 it:{birth:[[1990,10],[2000,7],[2010,5],[2022,2.5]],use:{alc:[78,83],cig:[42,48],sex:'eq'},c:'Н'},
 au:{birth:[[1990,25],[2000,17],[2010,13],[2022,6]],use:{alc:[48,54],cig:[13,17],sex:'eq'},c:'Н'},
 tr:{birth:[[1990,55],[2000,45],[2010,28],[2022,16]],use:{alc:[15,20],cig:[15,20],sex:'boys'},c:'Н'},
 za:{birth:[[1990,90],[2000,70],[2010,60],[2022,65]],use:{alc:[35,40],cig:[15,20],sex:'eq'},c:'Н'},
 th:{birth:[[1990,60],[2000,50],[2010,42],[2022,24]],use:{alc:[40,45],cig:[18,22],sex:'boys'},c:'Н'},
 no:{birth:[[1990,25],[2000,12],[2010,8],[2022,3]],use:{alc:[55,60],cig:[20,25],sex:'eq'},c:'Н'},
 in:{birth:[[1990,86],[2000,72],[2010,40],[2022,13]],use:{alc:[5,10],cig:[8,15],sex:'boys'},c:'Н'},
 id:{birth:[[1990,55],[2000,50],[2010,44],[2022,26]],use:{alc:[10,15],cig:[30,38],sex:'boys',note:'курят: м ~35%, ж ~5%; GYTS current любой табак 19,4% (13–15)'},c:'Н'},
 eg:{birth:[[1990,50],[2000,50],[2010,50],[2022,42]],use:{alc:[2,5],cig:[13,19],sex:'boys',note:'GYTS 13–15 ever cigarettes 13,3 (В)'},c:'Н'},
 ma:{birth:[[1990,40],[2000,30],[2010,32],[2022,28]],use:{alc:[2,5],cig:[10,15],sex:'boys'},c:'Н'},
 pl:{birth:[[1990,34],[2000,17],[2010,14],[2022,8]],use:{alc:[88,92],cig:[42,48],sex:'eq'},c:'Н'}
};

// Базовая модель побега (оценка, пункт 86; порядок величины [Н]): доля подростков 13–17 лет за год.
const runawayBase={night:[0.5,1.5],thrown:[0.2,0.5],returnWeek:[0.7,0.8],mult:{lgbtOrPregnantInConservativeHome:[5,10]},
 note:'побег = ночь вне дома; выгнали = родители отказали в проживании; хоть раз до 16–18 лет — 6–11% (UK 11% В, US 6–8% в год по MTF В)'};

// Службы помощи (только существование): helpline — телефон доверия для детей и подростков; shelter — места для подростков
// без дома: 'yes' развитая сеть, 'limited' есть, но мало, 'family' основной приют — родня и опека.
const helpServices={
 nl:{helpline:true,shelter:'yes',c:'С'},rs:{helpline:true,shelter:'limited',c:'Н'},ru:{helpline:true,shelter:'limited',c:'С'},
 us:{helpline:true,shelter:'yes',c:'В'},br:{helpline:true,shelter:'limited',c:'С'},jp:{helpline:true,shelter:'limited',c:'С'},
 fr:{helpline:true,shelter:'yes',c:'В'},es:{helpline:true,shelter:'yes',c:'С'},de:{helpline:true,shelter:'yes',c:'В'},
 uk:{helpline:true,shelter:'yes',c:'В'},ca:{helpline:true,shelter:'yes',c:'С'},kr:{helpline:true,shelter:'yes',c:'С'},
 cn:{helpline:true,shelter:'limited',c:'Н'},mx:{helpline:true,shelter:'limited',c:'Н'},it:{helpline:true,shelter:'limited',c:'С'},
 au:{helpline:true,shelter:'yes',c:'В'},tr:{helpline:true,shelter:'limited',c:'Н'},za:{helpline:true,shelter:'limited',c:'С'},
 th:{helpline:true,shelter:'limited',c:'Н'},no:{helpline:true,shelter:'yes',c:'В'},in:{helpline:true,shelter:'limited',c:'С'},
 id:{helpline:true,shelter:'limited',c:'Н'},eg:{helpline:true,shelter:'limited',c:'Н'},ma:{helpline:true,shelter:'family',c:'Н'},
 pl:{helpline:true,shelter:'yes',c:'С'}
};

function stepTeen(list,year,def){let v=def;for(const [y,x] of list||[])if(year>=y)v=x;return v;}
function lawTeen(cc,year){
 const t=teenLaw[cc]||{};
 return {cc,year,alc:stepTeen(t.alc,year,0),alcSoft:stepTeen(t.alcSoft||t.alc,year,0),tob:stepTeen(t.tob,year,0),
  abort:stepTeen(t.abort,year,'ban'),minor:stepTeen(t.minor,year,'parent'),med:t.med};
}

if(typeof module!=='undefined')module.exports={parentsTable,teenLaw,teenRisk,runawayBase,helpServices,stepTeen,lawTeen};

// Проверка: node childhood-table.js — все 25 стран во всех таблицах, шаги по возрастанию, коды известны.
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module){
 const CC='nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl'.split(' ');
 const abortOk=/^(ban|life|health|indic\d*|broad\d+|req\d+|reqNL|state|vacuum)$/,minorOk=/^(parent|parentOrCourt|self\d*|accomp|state)$/;
 let bad=0;const fail=m=>{console.log('FAIL',m);bad++;};
 for(const [name,tab] of Object.entries({parentsTable,teenLaw,teenRisk,helpServices})){
  for(const cc of CC)if(!tab[cc])fail(name+' нет '+cc);
  for(const cc of Object.keys(tab))if(!CC.includes(cc))fail(name+' лишняя '+cc);
 }
 for(const cc of CC){
  const t=teenLaw[cc];
  for(const k of ['alc','alcSoft','tob','abort','minor']){
   const l=t[k];if(!l)continue;
   for(let i=1;i<l.length;i++)if(l[i][0]<=l[i-1][0])fail(cc+'.'+k+' шаги не по возрастанию');
  }
  for(const [,v] of t.abort)if(!abortOk.test(v))fail(cc+' abort код '+v);
  for(const [,v] of t.minor)if(!minorOk.test(v))fail(cc+' minor код '+v);
  const r=teenRisk[cc];if(!r.birth||r.birth.length!==4||!r.use||r.use.alc[0]>r.use.alc[1]||r.use.cig[0]>r.use.cig[1])fail(cc+' teenRisk');
  const p=parentsTable[cc];if(!p.leave||!p.s2534||!['early','late','marriage','patri'].includes(p.norm)||!['neo','groom','mixed'].includes(p.after))fail(cc+' parentsTable');
 }
 const L=lawTeen('us',2030),P=lawTeen('pl',2022),F=lawTeen('fr',2000);
 if(L.tob!==21||L.abort!=='state'||P.abort!=='indic'||F.alc!==16||F.tob!==16)fail('lawTeen');
 console.log(bad?('ошибок: '+bad):'ok: 25 стран во всех таблицах, шаги и коды корректны');
 process.exit(bad?1:0);
}
