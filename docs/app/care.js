const DAY=86400000;
export function foodSnapshot(food,now=Date.now()){
 if(!food||!Number.isFinite(food.remainingKg)||!Number.isFinite(food.dailyGrams)||food.dailyGrams<=0||!Number.isFinite(Date.parse(food.recordedAt)))return {configured:false};
 const elapsed=Math.max(0,(now-Date.parse(food.recordedAt))/DAY),remaining=Math.max(0,food.remainingKg-elapsed*food.dailyGrams/1000),days=remaining*1000/food.dailyGrams;
 return {configured:true,remaining,days,daysLabel:Math.ceil(days),ratio:Math.min(1,remaining/(food.capacityKg||food.remainingKg||1)),low:days<=(food.warningDays??7)};
}
export function courseSnapshot(health,now=Date.now()){
 if(!health?.courseName||!health.start||!health.end)return null;
 const start=Date.parse(health.start+'T00:00:00'),end=Date.parse(health.end+'T23:59:59');if(!Number.isFinite(start)||!Number.isFinite(end)||end<start)return null;
 const progress=Math.max(0,Math.min(1,(now-start)/(end-start)));
 return {progress,label:now<start?'尚未开始':now>end?'疗程日期已结束':`第 ${Math.floor((now-start)/DAY)+1} 天`,ended:now>end};
}
export const HEALTH_STATES={unknown:{label:'待记录',color:'#a9a394'},well:{label:'状态不错',color:'#a8c8a1'},watch:{label:'需要关注',color:'#e9b65f'},treatment:{label:'疗程中',color:'#e59980'}};
