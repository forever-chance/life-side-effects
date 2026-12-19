'use strict';
// Сборка 275.15 «Решения 30.11» (решения владелицы, owner-requests-2511.md п. 61). Мелкие данные и правила, только обёртки.
//  1. Клички «Негро» и «Негрита» не возвращаются: их нет ни в пулах имён и кличек, ни в источниках docs/names271 (проверяет
//     verify27515_decisions.js); «Барро Негро» в корнях названий мексиканских мастерских — название места, не кличка.
//  2. ЮАР, школьные языки: африкаанс ('af') и зулу ('zu') заведены в lang16 и в клубы по языкам (как у языков 279.1.3), школа
//     ЮАР учит их вместо подмены французским и немецким. В Кейптауне, Претории, Блумфонтейне, Стелленбосе и Гкеберхе первый
//     из них африкаанс, в Дурбане и Йоханнесбурге — зулу; второй — другой из двух, у части школ. Что школа в ЮАР уже научила
//     (французский, немецкий) и язык, в который сохранённая жизнь уже входила, остаются как есть.
//  3. Возраст книг клуба: «Голодные игры» (B0843) и «Крабат» (B0903) — с 12 лет; восемь явно взрослых книг, что читали с 14,
//     — с 16 (adult27515). Каталог 245 правится здесь, при загрузке, файл данных не тронут.
//  4. Дубли книг: «Шахерезада» (B1221) → «Тысяча и одна ночь» (B1240), «Царь обезьян Сунь Укун» (B1038) → «Путешествие на
//     Запад» (B0483). Дубли убраны из каталога; в сохранениях id книги клуба и прошлых программ переписан на основной
//     (bookAlias27515), «Тысяча и одна ночь» читают и в Египте, как читали «Шахерезаду».
//  5. Налог 266: авторские выплаты за книги (creativeMonth27) идут в творческий доход (tax266().creative); гонорары за
//     доклады (conferences197.js) в налог не попадают, и так остаётся. Выплаты своего издательства (house272) идут на счёт
//     дела и автору не начисляются — их здесь не видно.

// ---------- 2. ЮАР: африкаанс и зулу ----------
const saLangs27515={af:'Африкаанс',zu:'Зулу'};
// Города ЮАР, где первый местный язык школы — зулу (остальные города — африкаанс).
const zuCities27515=['Дурбан','Йоханнесбург'];
if(typeof lang16!=='undefined')for(const [l,name] of Object.entries(saLangs27515))if(!lang16[l])lang16[l]=name;
// Клубы по языкам заведены для языков, что были при загрузке language-clubs53.js; новым — такие же, как испанскому.
if(typeof clubsCatalog19!=='undefined'&&typeof lang16!=='undefined')for(const l of Object.keys(saLangs27515))for(const kind of ['speaking53_','reading53_']){
 const tpl=clubsCatalog19[kind+'es'];
 if(tpl&&!clubsCatalog19[kind+l])clubsCatalog19[kind+l]={...tpl,name:String(tpl.name).replace(lang16.es,lang16[l]),language53:l,topics:[...(tpl.topics||[])]};
}
// [основной иностранный, с какого возраста, варианты второго, с какого возраста второй, доля школ со вторым]; зулу и
// африкаанс меняются местами по городу (обёртка ниже). Прежняя запись: ['fr',10,['de','pt'],13,.15].
if(typeof schoolLanguageCatalog73!=='undefined')schoolLanguageCatalog73.za=['af',6,['zu'],7,.6];
if(typeof schoolProgram73==='function'){
 const schoolProgramBase27515=schoolProgram73;
 schoolProgram73=function(country,type,identity,city,...rest){
  const p=schoolProgramBase27515.call(this,country,type,identity,city,...rest);
  try{
   if(p&&country==='za'&&zuCities27515.includes(String(city||''))&&p.primary==='af'){
    p.primary='zu';
    if(p.second==='zu')p.second='af';
   }
  }catch(e){console.error(e);}
  return p;
 };
}

// ---------- 3 и 4. Книги клуба ----------
const bookAlias27515={B1221:'B1240',B1038:'B0483'};
const adult27515=['B0097','B0065','B0128','B0133','B0150','B0435','B0683','B0730'];
if(typeof catalog245!=='undefined'&&Array.isArray(catalog245.books)){
 for(const b of catalog245.books){
  if(b.id==='B0843'||b.id==='B0903')b.minAge=Math.max(b.minAge,12);
  if(adult27515.includes(b.id))b.minAge=Math.max(b.minAge,16);
  // «Тысяча и одна ночь» — марокканская запись; «Шахерезаду» читали в Египте, поэтому и её теперь читают там.
  if(b.id==='B1240')b.also27515=['Египет'];
 }
 catalog245.books=catalog245.books.filter(b=>!Object.prototype.hasOwnProperty.call(bookAlias27515,b.id));
}
function workId27515(id){return Object.prototype.hasOwnProperty.call(bookAlias27515,id)?bookAlias27515[id]:id;}
// В сохранениях id дубля заменяется основным: книга клуба сейчас и прошлые программы.
function migrateBooks27515(){
 const list=(typeof s!=='undefined'&&s&&s.clubs19&&Array.isArray(s.clubs19.memberships))?s.clubs19.memberships:[];
 for(const m of list){
  if(m&&m.program245&&m.program245.work)m.program245.work=workId27515(m.program245.work);
  if(m&&Array.isArray(m.programHistory245))for(const p of m.programHistory245)if(p&&p.work)p.work=workId27515(p.work);
 }
}
if(typeof clubPool245==='function'){
 const clubPoolBase27515=clubPool245;
 clubPool245=function(m,...rest){
  const out=clubPoolBase27515.call(this,m,...rest);
  try{
   if(typeof clubKind245==='function'&&clubKind245(m)==='book'){
    const country=countries[m.country]?.name;
    for(const w of catalog245.books)
     if(w.also27515&&w.also27515.includes(country)&&w.minAge<=s.age&&(s.age>=14||w.children)&&!out.includes(w))out.push(w);
   }
  }catch(e){console.error(e);}
  return out;
 };
}
if(typeof clubWork245==='function'){
 const clubWorkBase27515=clubWork245;
 clubWork245=function(m,...rest){
  const w=clubWorkBase27515.call(this,m,...rest);
  if(w||!m||!m.program245||!m.program245.work)return w;
  const id=workId27515(m.program245.work);
  return id!==m.program245.work?catalog245.books.find(b=>b.id===id)||null:w;
 };
}
if(typeof ensureUX==='function'){
 const ensureUXBase27515=ensureUX;
 ensureUX=function(...a){
  const r=ensureUXBase27515.apply(this,a);
  try{migrateBooks27515();}catch(e){console.error(e);}
  return r;
 };
}
if(typeof autonomousMonth==='function'){
 const autonomousMonthBase27515=autonomousMonth;
 autonomousMonth=function(...a){
  try{migrateBooks27515();}catch(e){console.error(e);}
  return autonomousMonthBase27515.apply(this,a);
 };
}
try{migrateBooks27515();}catch(e){console.error(e);}

// ---------- 5. Налог: авторские выплаты за книги ----------
if(typeof creativeMonth27==='function'){
 const creativeMonthBase27515=creativeMonth27;
 creativeMonth27=function(...a){
  const before=new Map();
  try{if(typeof s!=='undefined'&&s&&s.creative27&&Array.isArray(s.creative27.projects))for(const p of s.creative27.projects)before.set(p.id,Number(p.income)||0);}catch(e){}
  const out=creativeMonthBase27515.apply(this,a);
  try{
   if(typeof s!=='undefined'&&s&&!s.dead&&s.creative27&&Array.isArray(s.creative27.projects)){
    let paid=0;
    for(const p of s.creative27.projects){const d=(Number(p.income)||0)-(before.get(p.id)||0);if(Number.isFinite(d)&&d>0)paid+=d;}
    if(paid>0&&typeof tax266==='function')tax266().creative+=paid;
   }
  }catch(e){console.error(e);}
  return out;
 };
}
// Подсказка о налоге — в карточке книги, как у творческих заказов (taxes266.js).
if(typeof bookMenu27==='function'&&typeof taxRate266==='function'){
 const bookMenuBase27515=bookMenu27;
 bookMenu27=function(...a){
  const showBase=show;let done=false;
  show=function(title,text,...rest){
   if(done)return showBase.call(this,title,text,...rest);
   done=true;show=showBase;
   const p=typeof creative27==='function'?creative27().projects.find(p=>p.id===a[0]):null;
   const note=p&&p.status==='published'&&typeof text==='string'&&!p.house272&&!/налог/.test(text)?(taxRate266()>0?' С авторских выплат — налог '+Math.round(taxRate266()*100)+'% в конце года.':' Налога с авторских выплат здесь нет.') /* 384: ставка 0 (ОАЭ) */:'';
   return showBase.call(this,title,text+note,...rest);
  };
  try{return bookMenuBase27515.apply(this,a);}finally{show=showBase;}
 };
}
