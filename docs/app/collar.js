import {dateKey} from './daily.js?v=16';

// A session-only preview. The owner journal, manual totals and exports stay untouched.
export function createCollar(enabled=true,initial=new Date()){
 let started=initial,day=dateKey(started),state='idle',steps=4386,grams=95,motionSeconds=2760;
 let pulse=82,phase=0;
 const samples=[78,80,84,82,81,85,84,83,86,88,86,81,78,79,82,83,82,81,80,82];
 function roll(now){
  if(day===dateKey(now))return;
  day=dateKey(now);started=now;grams=95;steps=4386;motionSeconds=2760;
 }
 function motion(event,now=new Date()){
  roll(now);
  state=event.state;
  if(!enabled)return;
  steps+=event.steps||0;motionSeconds+=event.moving||0;
  if(event.finished)grams=Math.min(180,grams+35);
 }
 function beat(){
  if(!enabled)return;
  const target=({walk:106,eat:92,rest:73,bed:72,happy:98,hop:106})[state]||82;
  phase++;
  pulse=Math.round(pulse+(target-pulse)*.52+2*Math.sin(phase*1.7)+Math.sin(phase*.44));
  samples.shift();samples.push(pulse);
 }
 function project(raw,now=new Date()){
  roll(now);
  if(!enabled||raw.day!==day)return raw;
  const demo={heart:raw.heart==null,water:raw.water==null,grams:raw.grams==null,
   hunger:!raw.hunger,health:!raw.health,food:!raw.food.configured};
  const target=raw.target||(demo.water?600:null);
  const water=demo.water?Math.min(420,Math.round(target*.7)):raw.water;
  const entries=[];
  function add(key,minutes,title,detail){
   const at=new Date(Math.max(+new Date(day+'T00:00:00'),+started-minutes*60000)).toISOString();
   entries.push({id:'demo-'+key,kind:'collar',at,title,detail:'项圈演示 · '+detail});
  }
  if(demo.water)add('water',6,'喝了 '+Math.min(65,water)+' mL 水','今日共 '+water+' mL');
  add('walk',14,'完成了一次散步','户外活动 18 分钟');
  if(demo.grams)add('meal',52,'吃了 95 g 狗粮','智能粮碗');
  add('rest',85,'睡醒了','休息了 42 分钟');
  const remaining=Number((2.46-(grams-95)/1000).toFixed(3));
  const timeline=[...raw.timeline,...entries].sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0));
  return {...raw,demo,timeline,heart:raw.heart??pulse,water,target,grams:raw.grams??grams,
   hunger:raw.hunger||(state==='eat'?'进食中':grams>95?'吃饱了':'有点饿'),
   waterText:!target?'未设目标':water>=target?'已达目标':'还差 '+(target-water)+' mL',
   health:raw.health||{state:'well',energy:5,score:96},
   status:demo.health?'状态不错':raw.status,
   food:demo.food?{configured:true,remaining,daysLabel:Math.ceil(remaining/.18),low:false,ratio:remaining/5}:raw.food};
 }
 function snapshot(){
  return {pulse,battery:86,signal:'强',sleep:'8 小时 26',samples:[...samples],steps,active:Math.floor(motionSeconds/60),distance:(steps*.00051).toFixed(2),
   state:({walk:'走动中',eat:'进食中',rest:'休息中',bed:'休息中',happy:'玩耍中',hop:'跳跃中'})[state]||'放松中'};
 }
 return {project,beat,motion,snapshot,get enabled(){return enabled},set enabled(v){enabled=v}};
}

