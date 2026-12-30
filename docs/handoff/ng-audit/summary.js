'use strict';
// node summary.js path/to/mcd*.jsonl — файлы calibrate_death.js, DEATH=new.
// Смертность на днях рождения 16..60, как в health409_fit.js. Отдельно старты с 18.
const fs = require('fs'), assert = require('node:assert/strict');
function summarize(records) {
 const groups = {}, seen = new Set(), invalid = [];
 for (const r of records) {
  const {country,gender,age:start} = r.start || {}, last = r.years?.at(-1);
  if(country!=='ng'||!['m','f'].includes(gender)||![0,18].includes(start)||r.death!=='new')
   throw Error('Ожидался прямой прогон ng, возраст старта 0 или 18');
  const id = [r.policy,r.seed,r.idx,gender,start].join('/');
  if(seen.has(id)) throw Error('Повтор прогона '+id);
  seen.add(id);
  const a = groups[gender+'@'+start] ??= {total:0, incomplete:0, child:0, adult:0, before60:0, through60:0, sum:0};
  a.total++;
  if(r.fatal||r.timeout||r.errors?.length||!last?.dead||!Number.isInteger(last.age)||last.age<start||last.age>100){
   a.incomplete++; invalid.push(id); continue;
  }
  if(last.age<16){a.child++;continue;}
  a.adult++;
  a.sum+=last.age;
  if(last.age<60)a.before60++;
  if(last.age<=60)a.through60++;
 }
 for(const a of Object.values(groups)){
  if(a.adult && !a.incomplete){
   a.mean = +(a.sum/a.adult).toFixed(2);
   a.per1000 = Math.round(1000*a.through60/a.adult);
  }
  delete a.sum;
 }
 return {groups,invalid};
}
if(process.argv[2]==='--test'){
 const row=(age,idx,start=0)=>({policy:'random',seed:1,idx,death:'new',start:{country:'ng',gender:'m',age:start},years:[{age,dead:true}]});
 const r=summarize([row(15,1),row(16,2),row(60,3),row(61,4),row(65,5,18)]);
 assert.deepEqual(r.groups['m@0'],{total:4,incomplete:0,child:1,adult:3,before60:1,through60:2,mean:45.67,per1000:667});
 assert.equal(r.groups['m@18'].adult,1);
 const bad=summarize([row(40,1),{...row(50,2),timeout:true},{...row(58,3),years:[{age:58,dead:false}]}]);
 assert.equal(bad.invalid.length,2); assert.equal(bad.groups['m@0'].per1000,undefined);
 assert.throws(()=>summarize([row(19,1),row(19,1)]));
 console.log('OK');
}else{
 const files=process.argv.slice(2);
 assert(files.length,'Укажите файлы JSONL');
 const result=summarize(files.flatMap(f=>fs.readFileSync(f,'utf8').split(/\r?\n/).filter(Boolean).map(s=>JSON.parse(s))));
 console.table(result.groups);
 if(result.invalid.length){ console.error('Незавершённые или ошибочные записи:', result.invalid);process.exitCode=1; }
 console.log('Проверьте число строк по плану запуска. Отсутствующие файлы и оборванные до записи жизни в подсчёт не попадут.');
}
