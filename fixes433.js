'use strict';
/* 433 «Тексты: хвосты»: своя фамилия на экране новой жизни — поле «Фамилия» рядом с именем. Здесь только вид:
   читает поле names271.js (startFamily271). Пустое поле — всё как было; s не пишется, Math.random не тратится.
   В Египте фамилии по наследству нет (имя отца и деда) — поле там не действует и выключено. */
const T433={label:'Фамилия',ph:'Оставить на волю случая',eg:'В Египте — имена отца и деда'};
function surnameState433(){
 const f=document.getElementById('surname433');if(!f)return;
 const off=document.getElementById('country')?.value==='eg';
 f.disabled=off;f.placeholder=off?T433.eg:T433.ph;
}
function surnameField433(){
 const name=document.getElementById('name')?.closest('.field');
 if(!name||document.getElementById('surname433'))return;
 name.insertAdjacentHTML('afterend',`<label class="field wide">${T433.label}<input id="surname433" maxlength="35" autocomplete="off" placeholder="${T433.ph}"></label>`);
 surnameState433();
}
if(typeof intro==='function'){
 const base=intro;
 intro=function(...args){const r=base.apply(this,args);try{surnameField433();}catch(e){console.error(e);}return r;};
}
document.addEventListener('change',e=>{if(e.target?.id==='country')surnameState433();});
