// 580 «Сингапур, К0 и Д1»: правила Сингапура, которые не ложатся в общие таблицы.
//  1. Пенсия CPF — только гражданам и постоянным жителям (PR): иностранцу по рабочей визе стаж в Сингапуре пенсии
//     не даёт (как ОАЭ в 388). Доля Сингапура в расчёте pensionCalc283 обнуляется; окно, подсказка и запись — честно.
// Сингапур пока неготовая страна (ready:false): у остальных стран доли 'sg' в пенсии нет, поведение прежнее.
// Отрисовка не пишет, случайные числа не тратятся.
const B580={};
for(const k of ['pensionCalc283','pensionNowText283','pensionHint283','log'])B580[k]=typeof window[k]==='function'?window[k]:null;
function sgLocal580(){
 try{
  if(!s)return false;
  if((s.citizenships||[]).includes('sg')||s.citizenship==='sg')return true;
  const P=typeof path16==='function'?path16():null;
  return !!(P&&(P.permits||[]).some(p=>p&&p.country==='sg'&&p.permanent));
 }catch(e){return false;}
}
if(B580.pensionCalc283)pensionCalc283=function(...a){
 const out=B580.pensionCalc283.apply(this,a);
 try{
  if(out&&Array.isArray(out.parts)&&!sgLocal580()){
   let v=0;
   for(const p of out.parts)if(p&&p.cc==='sg'&&p.amount>0){v+=p.amount;p.amount=0;p.ok=false;p.sg580=1;}
   /* 580 по проверке: Silver Support (минимальная pensionTable283.sg.min) — тоже только гражданам и PR */
   const fl=s&&s.country==='sg'&&out.floor>0?out.floor:0;
   if(fl)out.floor=0;
   if(v>0||fl){
    const cut=Number(out.cut)||0;
    out.contrib=Math.max(0,(out.contrib||0)-v);
    out.net=Math.max(0,(out.net||0)-v*(1-cut));
    out.amount=Math.max(0,Math.max(out.net,out.floor||0,out.legacy||0));
    out.sg580=v;
   }
  }
 }catch(e){console.error(e);}
 return out;
};
function sgForeign580(){return !!(s&&s.country==='sg'&&!sgLocal580());}
if(B580.pensionNowText283)pensionNowText283=function(c,...r){if(sgForeign580()&&!(c?.amount>=.5))return T580.now;return B580.pensionNowText283.call(this,c,...r);};
if(B580.pensionHint283)pensionHint283=function(...r){
 try{if(sgForeign580()){const b=ben283();if(!(b.pension>=.5)&&!(b.ub>=.5)&&!(pensionCalc283({early:false}).amount>=.5))return T580.hint;}}catch(e){}
 return B580.pensionHint283.apply(this,r);
};
if(B580.log)log=function(title,text,...rest){
 try{if(title==='Пенсии нет'&&sgForeign580())text=T580.pension;}catch(e){}
 return B580.log.call(this,title,text,...rest);
};
