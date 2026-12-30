'use strict';
// Typical language combinations are authored school presets, not national legal requirements.
// [primary, public start, secondary pool, secondary start, public chance of second language]
const schoolLanguageCatalog73={
 uk:['fr',7,['es','de'],12,.65],fr:['en',6,['es','de'],12,1],nl:['en',10,['de','fr'],12,1],
 de:['en',8,['fr','es'],12,.8],es:['en',6,['fr'],12,.5],rs:['en',7,['de','fr','ru'],11,1],
 ru:['en',8,['de','fr'],12,.3],us:['es',12,['fr'],14,.25],br:['en',11,['es'],14,.4],
 jp:['en',8,['zh'],15,.15],kr:['en',9,['ja','zh'],15,.5],cn:['en',9,['ja'],15,.1],
 ca:['fr',9,['es'],13,.25],mx:['en',9,['fr'],13,.25],
 kz:['ru',7,['en'],7,1],ke:['en',6,['fr','de','zh'],14,.1], /* 366: Кения — учат на английском с начальной школы, суахили — обязательный предмет; иностранный — в старших классах редко (C) */ /* 358: Казахстан — трёхъязычие: в казахской школе русский с первого класса, английский рано (Б) */
 ar:['en',9,['pt','it','fr'],13,.25], /* 374 */
 ae:['en',6,['fr'],12,.3], /* 384 */
 ph:['en',6,['es','ja','ko','zh'],12,.15] /* 397 */,
 pe:['en',9,['pt','fr','zh'],13,.25], /* 570 */
 ng:['en',6,['fr','ar','zh'],12,.15], /* 569: C: английский; французский (соседи — франкоязычные), арабский на севере */
 jm:['en',6,['es','fr','zh'],12,.15], /* 572: C: английский; испанский — главный иностранный в школе */
 mn:['mn',7,['en','ru'],3,1] /* 573: C */,
 nz:['ja',9,['fr','zh','es'],13,.25], /* 571: японский — самый частый школьный язык; маори — по желанию (в игре нет; C) */
 sg:['zh',7,['fr','ja','de'],13,.1] /* 580: второй язык матери (китайский у китайских семей), третий — по выбору */,
 tz:['en',6,['fr','ar','zh'],14,.1] /* 581: C: начальная школа на суахили, английский — предмет с первого класса; в средней школе — французский или арабский */,
 np:['en',6,['hi','zh'],13,.15] /* 583: C: английский с первого класса; хинди и китайский — по желанию */
};
const schoolLanguageBase73={autonomousMonth,ensureUX,start,schoolMenu,studyCard60,personSections42,languagesView16};
function schoolIdentity73(person){return person?.id||s.saveId||s.name;}
function schoolProgram73(country,type,identity='school',city=''){const row=schoolLanguageCatalog73[country];if(!row)return null;const privateSchool=type!=='public',medium=country==='ca'&&/Монреаль|Квебек/.test(city)?'fr':country16[country][0],primary=country==='ca'&&medium==='fr'?'en':row[0],seed=visualHash49(identity+':'+country+':school-languages73'),second=row[2][Math.floor(seed*row[2].length)],hasSecond=privateSchool||visualHash49(identity+':'+country+':second73')<row[4];return {country,type,medium,primary,start:privateSchool?6:row[1],second:hasSecond?second:null,secondStart:privateSchool?Math.min(11,row[3]):row[3],primaryRate:privateSchool?.045:.03,secondRate:privateSchool?.028:.018,primaryCap:privateSchool?4.5:3.5,secondCap:privateSchool?3.5:2.5};}
function schoolData73(person=null){return person?(person.schoolLanguages73??={languages:{},last:s.clock.ticks,initialized:false,history:[]}):(s.schoolLanguages73??={last:s.clock.ticks,initialized:false,history:[]});}
function schoolLanguageMap73(person=null){return person?schoolData73(person).languages:path16().languages;}
function schoolHistoryCountry73(age){const at=s.clock.ticks-(s.age-age)*12,h=path16().residenceHistory.filter(h=>h.from<=at).sort((a,b)=>b.from-a.from)[0];return h?.country||s.birthCountry||s.school?.country||s.country;}
function schoolStep73(map,program,age,grades=65,attendance=1){const quality=.65+.35*Math.max(0,Math.min(100,grades))/100,childFactor=age<10?.7:1;const add=(lang,rate,cap)=>{const before=map[lang]||0;if(before<cap)map[lang]=Math.min(cap,before+rate*quality*childFactor*attendance);};if(age>=program.start)add(program.primary,program.primaryRate,program.primaryCap);if(program.second&&age>=program.secondStart)add(program.second,program.secondRate,program.secondCap);if(age>=6)add(program.medium,(map[program.medium]||0)<3?.12:.055,5);}
function initSchoolLanguages73(person=null){const z=schoolData73(person);if(z.initialized)return z;z.initialized=true;z.last=s.clock.ticks;const school=person?.school||s.school,type=school?.type||'public',age=person?.age??s.age,map=schoolLanguageMap73(person),estimate={};if(person)estimate[country16[person.birthCountry||person.country][0]]=6;
 const end=Math.min(18,age);for(let m=72;m<Math.floor(end*12);m++){const a=m/12,country=person?(school?.country||person.country):schoolHistoryCountry73(a),program=schoolProgram73(country,type,schoolIdentity73(person),person?.city18||residenceCity());if(program)schoolStep73(estimate,program,a,school?.grades??65);}
 for(const [lang,value]of Object.entries(estimate))map[lang]=Math.max(map[lang]||0,value);z.restored=age>6;return z;}
function schoolLanguageStudents73(){return (s.people||[]).filter(p=>p.alive&&p.age>=6&&p.age<18&&ownChild53(p));}
function schoolLanguageMonth73(){if(!s||s.dead)return;familySchoolState();for(const person of [null,...schoolLanguageStudents73()]){const z=initSchoolLanguages73(person);if(z.last>=s.clock.ticks)continue;z.last=s.clock.ticks;const age=person?.age??s.age;if(age<6||age>=18||!person&&(path16().study||s.study||s.studyTrack))continue;
 const school=person?.school||s.school,country=person?.country||s.country,city=person?.city18||residenceCity(),program=schoolProgram73(country,school?.type||'public',schoolIdentity73(person),city);if(!program)continue;const key=[country,city,school?.type].join(':');if(z.key!==key){z.history.push({tick:s.clock.ticks,country,city,type:school?.type,primary:program.primary,second:program.second});z.history=z.history.slice(-30);z.key=key;}
 const illness=person?.child55?.illness,attendance=person?(illness?.status==='active'||campAway54(person.id)?0:person.child55?.skipUntil===s.clock.ticks&&!person.child55.skipClub ? .5 : 1):(s.illness||travelActive52()?.status==='away'||languageStayActive53()?.status==='away'?0:Math.max(.4,1-s.clock.fatigue/160));schoolStep73(schoolLanguageMap73(person),program,age,school?.grades??65,attendance);}}
function schoolLanguageSummary73(person=null){initSchoolLanguages73(person);const p=schoolProgram73(person?.country||s.country,person?.school?.type||s.school?.type||'public',schoolIdentity73(person),person?.city18||residenceCity()),age=person?.age??s.age,map=schoolLanguageMap73(person);if(!p)return '';return [[p.primary,p.start],[p.second,p.secondStart]].filter(([l,a])=>l&&age>=a).map(([l])=>lang16[l]+' '+cefr16[Math.floor(Math.min(6,map[l]||0))]).join(' · ')||'Иностранные языки начнутся позже';}
autonomousMonth=function(){schoolLanguageBase73.autonomousMonth();schoolLanguageMonth73();};
function schoolLanguageDetails73(person=null){const p=schoolProgram73(person?.country||s.country,person?.school?.type||s.school?.type||'public',schoolIdentity73(person),person?.city18||residenceCity());initSchoolLanguages73(person);const map=schoolLanguageMap73(person),age=person?.age??s.age;return 'Язык обучения: '+lang16[p.medium]+'.\nОсновной иностранный: '+lang16[p.primary]+' с '+p.start+' лет'+(age>=p.start?' · '+cefr16[Math.floor(Math.min(6,map[p.primary]||0))]:'')+'.'+(p.second?'\nВторой: '+lang16[p.second]+' с '+p.secondStart+' лет.':'\nВ этой школьной программе один иностранный язык.')+'\nПрогресс идёт автоматически в школьные месяцы и зависит от успеваемости и посещения. Частная школа и интернат дают более интенсивную подготовку; свободное владение не гарантировано.\nВыученное не пропадает при переезде и смене школы; после школы язык держится, пока им пользуются, а без практики несколько лет понемногу забывается.';} /* 434: забывание */
schoolMenu=function(id='self'){const person=id==='self'?null:living(id);if(id!=='self'&&!person)return;const old=show;show=function(title,text,opts,...rest){if(title.startsWith('Школа · '))text+='\n'+schoolLanguageDetails73(person);return old(title,text,opts,...rest);};try{return schoolLanguageBase73.schoolMenu(id);}finally{show=old;}};
studyCard60=function(){const html=schoolLanguageBase73.studyCard60();return s.age>=6&&s.age<18&&!path16().study&&!s.study&&!s.studyTrack?html.replace('</button>','<small>'+esc(schoolLanguageSummary73())+'</small></button>'):html;};
personSections42=function(p){const sections=schoolLanguageBase73.personSections42(p);if(p.schoolLanguages73){const map=p.schoolLanguages73.languages,rows=Object.entries(map).filter(([,n])=>n>0).map(([l,n])=>fact20(lang16[l],cefr16[Math.floor(Math.min(6,n))]+' · '+Math.round((n%1)*100)+'% к следующему'));if(rows.length)sections.push(section20('Языки из школы',rows));}return sections;};
languagesView16=function(){
 const school=s.age>=6&&s.age<18&&!path16().study?schoolLanguageSummary73():'';
 return schoolLanguageBase73.languagesView16()+(school?'<p class="sub">Школьные языки: '+esc(school)+'.</p>':'');
};
ensureUX=function(){const r=schoolLanguageBase73.ensureUX();if(s){initSchoolLanguages73();for(const p of schoolLanguageStudents73())initSchoolLanguages73(p);}return r;};
start=function(){const r=schoolLanguageBase73.start();initSchoolLanguages73();save();return r;};
if(s){initSchoolLanguages73();for(const p of schoolLanguageStudents73())initSchoolLanguages73(p);}
function schoolLanguagePrograms73(){show('Языки в школьных программах','Типичные игровые варианты. Конкретный второй язык закрепляется за школьной программой; переезд меняет программу, но сохраняет выученное.',Object.entries(schoolLanguageCatalog73).filter(([country])=>!countryHidden357(country)/* 357 */).map(([country,row])=>({label:countries[country].name,fn:()=>{const details=type=>{const p=schoolProgram73(country,type,'catalog');return lang16[p.primary]+' с '+p.start+' лет; второй — '+row[2].map(l=>lang16[l]).join(' / ')+' с '+p.secondStart+' лет'+(type==='public'&&row[4]<1?' (в части программ)':'')+'.';};show(countries[country].name,'Государственная: '+details('public')+'\nЧастная / интернат: '+details('private')+'\nЧастная программа начинается раньше и даёт более интенсивную языковую подготовку.',[]);}})));}
const schoolLanguagesView73=languagesView16;
languagesView16=function(){return schoolLanguagesView73()+'<button class="small" onclick="schoolLanguagePrograms73()">Языки в школах по странам</button>';};
