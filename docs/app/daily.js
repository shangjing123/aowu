import {foodSnapshot, HEALTH_STATES} from './care.js?v=9';
export function dateKey(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function moveDay(day,n){const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+n);return dateKey(d)}
export function dayTheme(mode,d=new Date()){return mode==='auto'?(d.getHours()>=7&&d.getHours()<19?'day':'night'):mode}
export function dailyView(day,{events,care,records,plans},now=new Date()){
 const today=dateKey(now), live=day===today;
 const log=[...(care.log||[])];
 if(!log.some(e=>e.kind==='health')&&care.health?.updatedAt)log.push({kind:'health',at:care.health.updatedAt,value:care.health});
 if(!log.some(e=>e.kind==='food')&&care.food?.recordedAt)log.push({kind:'food',at:care.food.recordedAt,value:care.food});
 const until=live?now.getTime():new Date(day+'T23:59:59.999').getTime();
 const ordered=[...log,...events].filter(e=>Date.parse(e.at)<=until).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||(b.savedAt||0)-(a.savedAt||0));
 const items=ordered.filter(e=>dateKey(new Date(e.at))===day);
 const readings=items.filter(e=>e.kind==='check');
 const latest=key=>readings.find(e=>e[key]!=null)?.[key]??null;
 const health=items.find(e=>e.kind==='health')?.value;
 const food=foodSnapshot(ordered.find(e=>e.kind==='food')?.value,until);
 const target=ordered.find(e=>e.kind==='check'&&e.goal!=null)?.goal;
 const drinks=readings.filter(e=>e.water!=null);
 const water=drinks.length?drinks.reduce((sum,e)=>sum+e.water,0):null;
 const hunger=latest('hunger'),heart=latest('heart'),grams=readings.some(e=>e.meal!=null)?readings.reduce((n,e)=>n+(e.meal||0),0):null;
 const status=HEALTH_STATES[health?.state]?.label||'待记录';
 const timeline=items.map(e=>{
  if(e.kind==='health')return {...e,title:'健康自评 · '+(HEALTH_STATES[e.value.state]?.label||'待记录'),detail:[e.value.energy?'活力 '+e.value.energy+'/5':'',e.value.note,e.value.courseName,e.value.start&&e.value.end?e.value.start+' 至 '+e.value.end:''].filter(Boolean).join(' · ')};
  if(e.kind==='food')return {...e,title:'更新了狗粮库存',detail:e.value.remainingKg+' kg · 每天 '+e.value.dailyGrams+' g'};
  if(e.kind==='scene')return e;
  const parts=[e.water!=null?'饮水 '+e.water+' mL':'',e.meal!=null?'进食 '+e.meal+' g':'',e.heart?'心率 '+e.heart+' bpm':'',e.hunger,e.goal?'饮水目标 '+e.goal+' mL':''].filter(Boolean);
  return {...e,title:parts.shift()||'日常观察',detail:[...parts,e.note].filter(Boolean).join(' · ')};
 });
 records.filter(r=>r.date===day).forEach(r=>timeline.push({kind:'photo',at:dateKey(new Date(r.createdAt))===day?r.createdAt:null,title:r.title,detail:[r.demo?'示例照片':r.kind,r.sticker?'已入罐':'原照',r.note].filter(Boolean).join(' · '),record:r.id}));
 plans.filter(p=>p.date===day).forEach(p=>timeline.push({kind:'plan',title:p.title,detail:p.done?'计划已完成':'待办计划',plan:p.id}));
 timeline.sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0));
 return {day,timeline,health,status,heart,hunger,water,grams,food,target,
   waterText:water==null?'待记录':!target?'未设目标':water>=target?'已达目标':'还差 '+(target-water)+' mL'};
}
export function monthGrid(month){
 const start=new Date(month+'-01T12:00:00'),gap=(start.getDay()+6)%7;
 const days=new Date(start.getFullYear(),start.getMonth()+1,0).getDate();
 return [...Array(gap).fill(null),...Array.from({length:days},(_,i)=>month+'-'+String(i+1).padStart(2,'0'))];
}
