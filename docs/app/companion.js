import {dateKey,moveDay,dailyView} from './daily.js?v=16';

// On-device, supervised intent retrieval. Each row contains example utterances
// and an optional care note. Only local records and curated text enter replies.
const topics=[
 ['water','饮水|喝水|喝了多少水|还差多少水|今天水喝够了吗|要不要补水|不爱喝水|饮水目标|喝得少|喝了几次|水量|补充水分|喝水少怎么办|水喝得多了|口渴'],
 ['stock','狗粮还有多少|余粮|剩几天|要买粮吗|库存|够吃几天|补粮|买狗粮|粮食快没了|哪天买粮|还剩多少粮|还有几天吃完'],
 ['heart','心率|脉搏|心跳|心脏跳动|每分钟几次|心跳太快|心跳慢|bpm'],
 ['meal','饿了|饥饿程度|吃了多少|上次进食|吃了几顿|喂过了吗|喂饭|吃饭|饱了没|食量|吃了多少克|吃饱了吗'],
 ['status','健康值|活力|精神如何|今天怎么样|状态怎么样|健康状况|记录了什么|今天发生了什么|今天的记录|做了什么|小结|总结|最近状态|今天情况|今天过得怎么样|精神状态'],
 ['plan','计划|下次复诊|什么时候该驱虫|提醒|什么时候打疫苗|待办|安排|预约|什么时候体检|今天有什么事|下次打针'],
 ['photo','照片|收集罐|贴纸|拍照|拍了几张|怎么记一笔|收藏|如何记录'],
 ['play','陪玩|怎么玩|室内游戏|无聊|玩具|嗅闻|下雨天怎么玩|在家玩什么|精力旺盛|互动','试试找玩具。先让它看着你把熟悉的玩具藏在毛巾边，找到后夸它，再慢慢增加难度。玩具要足够大，游戏时在旁边看护。'],
 ['walk','遛狗|散步多久|出门|运动量|遛几次|遛弯|外出|运动多久|跑步','把散步拆成几次轻松的小段，留时间让它停下来闻一闻。按年龄、天气和体力调整，出现不适就停下，避免高温和滚烫路面。'],
 ['training','训练|教它坐下|握手|召回|定点大小便|不听话|乱尿|乱拉|上厕所|咬东西|拆家|咬手|一直叫|吠叫','先选一个具体动作，在它做对的瞬间用夸奖或一小份奖励强化。每次只练几分钟，保持口令一致。突然出现排泄或行为变化，先和兽医确认身体情况。'],
 ['anxiety','害怕|分离焦虑|怕打雷|独自在家|独处|躲起来|紧张|应激|怕生|刚到家|搬家|适应新家','给它留一处能自己退回去的安静角落，保持熟悉的气味和日常作息。从短时间练习开始，别强迫接触。持续焦虑或影响进食时请咨询兽医。'],
 ['fur','梳毛|掉毛|毛发|换毛|打结|洗澡|多久洗一次|清洁|洗护','先顺着毛发生长方向轻梳，短时间分几次完成。洗护使用适合宠物的产品。局部秃毛、皮肤发红或持续抓挠时，拍清部位并联系兽医。'],
 ['oral','牙齿|刷牙|口腔|口臭|牙膏|牙结石','可以先让它适应碰触嘴边，再逐步用宠物专用牙刷和牙膏清洁。出现疼痛、出血或明显口臭时，安排口腔检查。'],
 ['sleep','睡觉|睡眠|休息|睡多久|总是睡|睡眠时间|睡不着','给它安静、通风、能自行进出的休息处。记录睡眠与平时有什么不同，以及醒来后的精神和食欲。突然嗜睡或难以唤醒需及时就医。'],
 ['nutrition','喂多少|喂食量|喂几次|喂几顿|喂多少克|选粮|换粮|吃什么好|挑选狗粮|零食|幼犬怎么喂|猫粮|减肥|发胖|太胖|体重|长胖','以符合年龄阶段的完整均衡宠粮为主，先看包装上的喂食指南，量出全天份量并算入零食。具体份量还取决于体况和活动量，可带上包装与体重记录请兽医调整。'],
 ['prevent','疫苗|驱虫|体检|狂犬|接种|打针|绝育|跳蚤|蜱虫','具体时间取决于年龄、既往记录和生活环境。先核对接种本或上次就诊记录，和兽医确认下一次日期后，可以存成养护计划。'],
 ['ill','不吃饭|不肯吃|没精神|食欲不振|没胃口|呕吐|吐了|拉稀|腹泻|软便|便秘|咳嗽|生病了|发烧|瘙痒|抓挠|皮肤病|耳朵痒|跛行|打喷嚏|流眼泪|流鼻涕|不舒服|疼痛|发抖|生病怎么办|不喝水|异常','先联系兽医说明情况，记录开始时间、次数、精神、饮食和排泄变化，方便判断何时就诊。不要自行给药。若反复加重、出血、虚弱或呼吸异常，请立刻联系急诊。'],
 ['foodsafe','能吃吗|可以吃吗|不能吃什么|哪些不能吃|吃什么会中毒|能不能吃|食物禁忌|人吃的食物|可以喂吗','先不要喂不确定的食物。巧克力、葡萄及葡萄干、洋葱、木糖醇等对宠物有风险。若已经误食，立刻联系宠物急诊，带上包装，说明吃了多少和时间，不自行催吐。']
];
const clean=s=>s.toLowerCase().replace(/我家|狗狗|小狗|宠物|猫咪|请问|一下|帮我|[，。！？、,.?!\s]/g,'');
function grams(s){
 const tokens=new Set();
 for(const n of [1,2,3])for(let i=0;i<=s.length-n;i++)tokens.add(s.slice(i,i+n));
 return tokens;
}
const corpus=topics.flatMap(([key,samples])=>samples.split('|').map(s=>({key,features:grams(clean(s))})));
const df=new Map();
for(const row of corpus)for(const term of row.features)df.set(term,(df.get(term)||0)+1);
function vector(s){
 const v=new Map();let norm=0;
 for(const term of s){if(!df.has(term))continue;const weight=Math.log(1+corpus.length/df.get(term))*(term.length===1?.45:1);norm+=weight**2;v.set(term,weight);}
 for(const [k,w] of v)v.set(k,w/Math.sqrt(norm));
 return v;
}
for(const row of corpus)row.v=vector(row.features);
export function classify(question){
 const q=clean(question);
 if(/不吃(饭|东西|粮)|不肯吃|吃不下|不喝水|没精神|呕吐|拉稀|腹泻|流血|喘得|食欲不振|没胃口|持续咳嗽|老是吐|干呕/.test(q))return 'ill';
 if(/心率|心跳|脉搏|bpm/.test(q))return 'heart';
 if(/能(不能)?吃|可以(吃|喂)/.test(q)&&!/几天|多久|多少(天|克)/.test(q))return 'foodsafe';
 const v=vector(grams(q)),scores=[];
 for(const row of corpus){
  let score=0,matched=0,bigram=false;
  for(const [term,w] of v)if(row.v.has(term)){matched++;bigram||=term.length>1;score+=w*row.v.get(term);}
  if((bigram||matched>=2)&&score>.19)scores.push([row.key,score]);
 }
 const votes=new Map();
 for(const [id,score] of scores.sort((a,b)=>b[1]-a[1]).slice(0,5))votes.set(id,(votes.get(id)||0)+score**3);
 return [...votes].sort((a,b)=>b[1]-a[1])[0]?.[0];
}
export function reply(question,data,previous={}){
 const q=clean(question);
 if(/喘不上|不能呼吸|呼吸困难|喘不过|张口呼吸|无法呼吸|窒息|昏迷|晕倒|抽搐|抽筋|叫不醒|站不起来|吐血|便血|血便|尿不出|不排尿|无尿|中毒|误食|吞了|吃了.*(巧克力|葡萄|木糖醇|洋葱|药|老鼠药)|大出血|肚子胀.*干呕/.test(q)){
  return {key:'urgent',text:'请立即联系最近的宠物急诊并准备出发，不要等下一条回复。说明症状和发生时间。若可能误食，带上包装，未经兽医指导不要催吐或给药。',source:'emergency'};
 }
 if(/药量|剂量|用药|人用药|布洛芬|阿莫西林|吃什么药|怎么治|诊断|开药|几毫克/.test(q))return {key:'med',text:'用药和剂量需要兽医结合体重、病史和检查结果确认。请把药品包装、已用剂量和时间告诉兽医。若误服人用药，请立即联系宠物急诊。'};
 const today=dateKey(),relative=/前天/.test(q)?-2:/昨天|昨日/.test(q)?-1:/今天|今日/.test(q)?0:null;
 const day=relative!=null?moveDay(today,relative):/^(那|还|水|心率|饮水|吃饭|进食|狗粮|余粮)?.{0,4}呢$/.test(q)?previous.day||today:today;
 const key=(/^(那|还有)?(前天|昨天|昨日|今天|今日)?(呢|怎么样|如何|够吗|多少|还差多少)?$/.test(q)&&previous.key)?previous.key:classify(q);
 const v=data.read?data.read(day):dailyView(day,data), who=data.profile.name,when=day===today?'今天':day.slice(5).replace('-','月')+'日';
 let text='',action='',source='';
 if(key==='water'){
  text=v.water==null?`${who}${when}没有饮水记录。`:`${who}${when}记录了 ${v.water} mL 饮水。`;
  text+=v.target?`以你设的 ${v.target} mL 目标计算，${v.waterText}。`:'还没有设置饮水目标。';
  text+='记录量不一定等于实际摄入。随时提供清水，饮水或排尿突然改变请联系兽医。';action='check';
 }else if(key==='stock'){text=v.food.configured?`按上次登记的日用量，${when}估计剩 ${v.food.remaining.toFixed(2)} kg，约够吃 ${v.food.daysLabel} 天。${v.food.low?'已到你设的补粮提醒线。':'实际库存有变化时可以重新称量。'}`:'还没有这一天的库存数据。填入余粮和每天用量，就能估算能吃几天。';action='food';
 }else if(key==='heart'){text=v.heart?`${when}${v.demo?.heart?'演示心率为':'最近一次手动记录为'} ${v.heart} 次/分。`:`${when}还没有心率记录。`;text+='请同时记下当时是在休息还是刚运动过。有异常请联系兽医，单次读数不能判断健康状况。';action='check';
 }else if(key==='meal'){text=`${when}${v.grams==null?'还没有进食克数记录':'累计记录进食 '+v.grams+' g'}，${v.hunger?'最近观察为「'+v.hunger+'」':'尚未记录饱腹感'}。小屋里的吃饭动画不会计入实际喂食。`;action='check';
 }else if(key==='status'){text=`${who}${when}的状态${v.health?'记录为「'+v.status+'」':'还没填写'}。${v.water!=null?'饮水 '+v.water+' mL。':''}${v.heart?(v.demo?.heart?'演示心率 ':'手动记录心率 ')+v.heart+' 次/分。':''}${v.grams!=null?'进食 '+v.grams+' g。':''}当天共 ${v.timeline.length} 条动态，其中 ${v.timeline.filter(e=>e.kind==='scene').length} 条来自虚拟小屋。`;action='history';
 }else if(key==='plan'){const plan=data.plans.filter(p=>!p.done&&p.date>=today).sort((a,b)=>a.date.localeCompare(b.date))[0];text=plan?`下一项计划是 ${plan.date} 的「${plan.title}」。打开养护计划可以加入手机日历。`:'暂无已安排的后续事项。可以把和兽医确认的日期加入养护计划。';action='plans';
 }else if(key==='photo'){text=`已有 ${data.records.length} 条照片记录，${data.records.filter(r=>r.sticker).length} 枚贴纸。到「收集」拍照或选图，确认轮廓后就能入罐，原照会一起留档。`;action='jar';
 }else{
  text=topics.find(row=>row[0]===key)?.[2];
  if(key==='ill'||key==='fur')action='health';
  if(key==='prevent')action='plans';
  if(key==='foodsafe'||key==='ill')source='emergency';
  if(key==='nutrition')source='nutrition';
  if(!text)text='我暂时没能确定你的意思。可以问我饮水、余粮、心率、养护计划，或描述具体的喂养和行为问题。身体不适请联系兽医。';
 }
 if(day!==today&&['food','health'].includes(action))action='history';
 if(v.demo&&['water','stock','heart','meal','status'].includes(key)){
  const usesDemo=key==='status'||(key==='meal'?(v.demo.grams||v.demo.hunger):v.demo[key==='stock'?'food':key]);
  if(usesDemo)text='【含演示数据】'+text;
 }
 return {key,day,text,action,source};
}
