'use strict';
// Запуск из корня игры. Один браузер. Не смешивать каталоги разных версий.
// По одной записи на жизнь. Пропущенные строки видны даже после полного обрыва.
// node docs/handoff/ng-audit/cohort.cjs /путь/к/результатам [--run]
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const dir=process.argv[2], run=process.argv.includes('--run');
assert(dir && !dir.startsWith('--'),'Нужен каталог для результатов');
if(run)fs.mkdirSync(dir,{recursive:true});
const files=[], missing=[];
let completed=0;
for(let i=0;i<50;i++){
 const seed=582463+i, policy=['random','worker','care'][i%3];
 const file=path.resolve(dir,seed+'.jsonl');
 const read=()=>fs.existsSync(file)?fs.readFileSync(file,'utf8').trim().split(/\n/).filter(Boolean).map(s=>JSON.parse(s)):[];
 function check(rows){
  assert(rows.length<=2,file);
  for(const [idx,r] of rows.entries()){
   assert(r.idx===idx && r.seed===seed && r.policy===policy && r.death==='new',file);
   assert(r.start?.age===0 && r.start.country==='ng' && r.start.gender===['m','f'][idx],file);
   assert(!r.fatal && !r.timeout && !r.errors?.length && !r.issues && r.years.at(-1)?.dead,file+' — неполная жизнь, проверьте журнал');
  }
 }
 let rows=read();check(rows);
 if(run && rows.length<2){
  if(rows.length && !fs.readFileSync(file,'utf8').endsWith('\n'))fs.appendFileSync(file,'\n');
  const result=spawnSync(process.execPath,['tools/calibrate_death.js',file,'2','100',policy,String(seed),'new'],{
   stdio:'inherit',env:{...process.env,COUNTRIES:'ng',GENDERS:'m,f',RNG:'1',START_AGE:'0',RESUME_FROM:String(rows.length)}
  });
  assert.equal(result.status,0,file);
  rows=read();check(rows);
 }
 completed+=rows.length;
 if(rows.length===2)files.push(file);
 else missing.push(seed+':'+(rows.length?'f':'m,f'));
}
console.log('Готово',completed,'из 100. Осталось',missing.join(' '));
if(missing.length)process.exitCode=1;
else process.exitCode=spawnSync(process.execPath,[path.join(__dirname,'summary.js'),...files],{stdio:'inherit'}).status??1;
