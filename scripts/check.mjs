// Создаёт отдельную учебную находку и добавляет к ней тестовый JPEG.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { campusClock } from '../src/lib/clock.ts';
const root=fileURLToPath(new URL('..',import.meta.url)),base=(process.argv[2]??'http://localhost:8081').replace(/\/$/,'');
const number=JSON.parse(readFileSync(join(root,'variant.json'),'utf8')).variant,seed=JSON.parse(readFileSync(join(root,'src/data/seed.json'),'utf8')).variants[number];
let failed=0;const rows=[];function check(ok,name){rows.push({ok,name});if(!ok)failed++;console.log(`[${ok?'OK':'!!'}] ${name}`)}
async function request(path,body){try{const r=await fetch(base+path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return{status:r.status,body:await r.json().catch(()=>null)}}catch{return{status:0,body:null}}}
check(Boolean(seed),'Вариант выбран');
if(seed){
 const list=await request('/api/items');check(list.status===200&&seed.items.every(x=>list.body?.items?.some(y=>y._id===x._id)),'Базовый список сохранён');
 const body={title:'Самопроверка фото',category:seed.categories[0].id,description:'Учебная находка для проверки изображения',extra:number===1?'214':number===4?'00:00':'А-101',foundAt:campusClock().date,detail:number===2?'INV-001':'',phone:'+70000000000',handedToOffice:false};
 const created=await request('/api/items',body);check(created.status===201,'Завершённая форма №4 создаёт находку');
 if(created.status===201){const path='/api/items/'+encodeURIComponent(created.body.item._id),photoPath=path+'/photo';
  const base64=readFileSync(join(root,'assets/sample-small.jpg')).toString('base64');
  const uploaded=await request(photoPath,{base64});check(uploaded.status===200&&uploaded.body?.item?.photo?.bytes>0,'Загрузка JPEG');
  const old=JSON.stringify(uploaded.body?.item?.photo);
  const bad=await request(photoPath,{base64:'not a jpeg'});check(bad.status===400,'Неверное изображение: 400');
  const huge=await request(photoPath,{base64:'A'.repeat(430000)});check(huge.status===413,'Большое тело: 413');
  const after=await request(path);check(after.status===200&&JSON.stringify(after.body?.item?.photo)===old&&Boolean(after.body?.item?.photo),'Отказ сохраняет предыдущее фото');
  const missing=await request('/api/items/P05-MISSING/photo',{base64});check(missing.status===404,'Несуществующая находка: 404');
  const refreshed=await request('/api/items');check(refreshed.body?.items?.every(x=>!x.photo),'Список не пересылает полные фотографии');
  check(!JSON.stringify([after.body,refreshed.body]).includes(body.phone),'Контакт не раскрывается');
  console.log('[INFO] Создана учебная находка '+created.body.item._id+'. Прежние находки не менялись.');
 }
 const walk=d=>readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(join(d,x.name)):[join(d,x.name)]);
 const source=walk(join(root,'src')).filter(f=>/\.(ts|tsx)$/.test(f));
 for(const marker of ['P05-PERMISSION','P05-RESIZE','P05-UPLOAD','P05-PRIVACY'])check(!source.some(f=>readFileSync(f,'utf8').includes('TODO '+marker)),marker);
 check(!readFileSync(join(root,'release-checklist.md'),'utf8').includes('TODO P05-RELEASE'),'P05-RELEASE: заполнен чек-лист');
 try{const audit=JSON.parse(readFileSync(join(root,'audit-result.json'),'utf8').replace(/^\uFEFF/,''));check(Boolean(audit.metadata?.vulnerabilities),'Отчёт npm audit получен');}catch{check(false,'Создайте audit-result.json и объясните результат в README')}
 try{const tracked=execFileSync('git',['ls-files','--','.'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']});check(!tracked.split('\n').some(f=>/(^|\/)\.env/.test(f)),'.env не отслеживается Git')}catch{check(false,'Создайте Git-репозиторий проекта')}
 check(!source.some(f=>/mongodb(?:\+srv)?:\/\/[^\s:@/]+:[^\s@/]+@/.test(readFileSync(f,'utf8'))),'В исходниках нет пароля MongoDB');
}
writeFileSync(join(root,'check-result.md'),['# Самопроверка практической 05','',`Вариант ${number}. ${base}`,'','| Результат | Проверка |','|---|---|',...rows.map(x=>`| ${x.ok?'OK':'!!'} | ${x.name} |`),'',`Не пройдено: ${failed}.`,'','Отдельно покажите камеру, отказ, настройки и сохранение фото на телефоне.'].join('\n'));
console.log('Не пройдено: '+failed);process.exitCode=failed?1:0;
