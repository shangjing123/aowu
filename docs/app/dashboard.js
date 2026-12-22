import {createPetVoice,sampleVoice} from './pet-voice.js?v=24';
import {monitor,createPairing,controls,offlinePanel} from './pulselink.js?v=23';
import {createCollar} from './collar.js?v=23';
import {dateKey,moveDay,dailyView,dayTheme,monthGrid} from './daily.js?v=16';
import {reply} from './companion.js?v=18';
import {createPortrait} from './portrait.js?v=16';

const $=s=>document.querySelector(s);
const paths={
 day:'M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.4 1.4 M17.6 17.6 19 19 M19 5l-1.4 1.4 M6.4 17.6 5 19 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 night:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z M18 3v5m-2.5-2.5h5',
 status:'M12 21C8 17 2 14 2 8.5A5.5 5.5 0 0 1 12 5.4 5.5 5.5 0 0 1 22 8.5C22 14 16 17 12 21Z',
 heart:'M2 12h5l3-8 4 16 3-8h5',
 water:'M12 2C10 5 5 10 5 14a7 7 0 1 0 14 0c0-4-5-9-7-12Z M8.5 14a3 3 0 0 0 2.5 3',
 meal:'M2 11h20l-3 8H5z M5 11a4 4 0 0 1 4-4 4 4 0 0 1 7 0 4 4 0 0 1 3 4',
 arrow:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',plus:'M5 12h14M12 5v14',close:'M5 5l14 14M19 5 5 19',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4M17 3v4M3 10h18M8 15h2m4 0h2',
 lens:'M5 3H3v5M19 3h2v5M3 16v5h5M21 16v5h-5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 scan:'M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5M12 6l5 3v6l-5 3-5-3V9l5-3ZM7 9l5 3 5-3m-5 3v6',
 shirt:'M8 3 2 7l3 5 2-1v10h10V11l2 1 3-5-6-4a4 4 0 0 1-8 0Z',
 frame:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M8 12h8m-4-4v8',
 sparkle:'M10 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9ZM19 2v5m-2.5-2.5h5',
 paw:'M8 13c2-3 6-3 8 0l2 3c2 4-1 6-4 5l-2-.6-2 .6c-3 1-6-1-4-5ZM6 10a1.7 2.5-23 1 1-3-2 1.7 2.5-23 1 1 3 2ZM11 6a1.7 2.6 0 1 1-3.4 0A1.7 2.6 0 1 1 11 6ZM16.5 6a1.7 2.6 0 1 1-3.4 0 1.7 2.6 0 1 1 3.4 0ZM21 10a1.7 2.5 23 1 1-3-1.5A1.7 2.5 23 1 1 21 10Z',
 edit:'m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 send:'M12 20V4m-7 7 7-7 7 7'
};
const glyph=k=>`<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const shortDate=d=>d.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'});
const timeOf=t=>new Date(t).toTimeString().slice(0,5);
const entries=(data)=>[...data.events,...(data.care.log||[])];
const numberInput=(name,label,unit,placeholder,max=50000)=>`<label class="field"><span>${label} · ${unit}</span><input inputmode="numeric" name="${name}" type="number" step="1" min="${['heart','goal'].includes(name)?1:0}" max="${max}" placeholder="${placeholder}"></label>`;

export function createDashboard(api,settings){
 const {esc,nav,open,close,footer,toast,put,remove,get,uid}=api;
 let events=settings.filter(x=>x.kind==='check'||x.kind==='scene'),light=settings.find(x=>x.id==='light')?.mode||'day';
 let avatar=settings.find(x=>x.id==='jar-avatar')?.recordId,portrait,selected=dateKey(),month=selected.slice(0,7),expanded=false;
 let currentDay=dateKey(),lastEvent='',lastEventTime=0;
 const data=()=>({...get(),events});
 const read=d=>collar.project(dailyView(d,data()));
 let mealDelta=0;
 const collar=createCollar(settings.find(x=>x.id==='demo-collar')?.enabled!==false);
 // 项圈卡、顶部入口和详情共用同一状态，搜索不会写入档案。
 const panelOpen=()=>!$('#overlay').hidden&&$('.sheet').dataset.stage==='collar';
 const pairing=createPairing(collar,()=>{
   const inPanel=panelOpen()
   render()
   api.refreshCare()
   if(inPanel)openCollar()
 },async enabled=>{
   try{await put('settings',{id:'demo-collar',enabled})}
   catch{toast('仅本次切换，偏好未保存')}
 })
 function collarBadge(){
  const button=$('.collar-entry');
  button.dataset.online=String(collar.enabled);
  button.setAttribute('aria-label',collar.enabled?'PulseLink 智感项圈，查看演示数据':'PulseLink 智感项圈，开启演示数据');
  button.querySelector('em').textContent=collar.enabled?'演示':pairing.state()==='search'?'搜索中':'未连接';
 }
 function updatePanel(){
  if(!panelOpen()||!$('#live-pulse'))return;
  const s=collar.snapshot();
  $('#live-pulse').textContent=s.pulse;
  const points=s.samples.map((n,i)=>[i*15,Math.max(5,Math.min(73,76-(n-68)*1.46))]);
  const path='M'+points.map(p=>p.join(',')).join(' L');
  $('#pulse-chart').innerHTML=`<defs><linearGradient id="pulse-glow" x2="0" y2="1"><stop stop-color="#ff9c92" stop-opacity=".32"/><stop offset="1" stop-color="#ff9c92" stop-opacity="0"/></linearGradient></defs><path d="${path} L285,78 L0,78Z" fill="url(#pulse-glow)"/><path d="${path}" stroke="currentColor" stroke-linejoin="round" stroke-width="2.4" fill="none"/><circle cx="285" cy="${points.at(-1)[1]}" r="3.4" fill="currentColor"/>`;
 }
 function openCollar(){
  const s=collar.snapshot(),v=read(dateKey());
  const rows=[['今日步数',s.steps.toLocaleString('zh-CN'),'步'],['活动时长',s.active,'分钟'],['行走距离',s.distance,'km'],['昨夜睡眠',s.sleep,'分'],[v.demo?.water?'今日饮水':'饮水 · 手动',v.water,'mL'],[v.demo?.grams?'今日进食':'进食 · 手动',v.grams,'g']];
  open('PulseLink · 智感项圈',collar.enabled?`<div class="link-status"><b>模拟连接</b><span>${esc(get().profile.name)} · ${s.state}</span><strong>电量 ${s.battery}% · 信号${s.signal}</strong></div>
    <div class="pulse-card"><span>${glyph('heart')} 心率 · 演示</span><div><b id="live-pulse"></b> 次/分</div><svg id="pulse-chart" viewBox="-4 0 295 80" aria-hidden="true"></svg><small>最近 30 秒</small></div>
    <div class="sensor-grid">${rows.map(([title,value,u])=>`<div><span>${title}</span><b>${value} <small>${u}</small></b></div>`).join('')}</div>
    <p class="link-note">曲线为模拟心率。饮水、进食优先展示手动记录，模拟读数不会写入健康档案。</p>`:offlinePanel(pairing.state()),null,'collar');
  footer(`<div class="link-footer"><button class="primary-button yellow" data-do="history">查看今日动态</button>${controls(pairing.state(),true)}</div>`);
  updatePanel();
 }
 function syncPulse(){
  if(!collar.enabled)return;
  collar.beat();
  updatePanel();
  // 仅更新实时数字，避免打断滚动、输入和屏幕阅读器。手动值始终优先。
  const heart=collar.snapshot().pulse;
  const pulse=$('[data-device="pulse"]')
  if(pulse)pulse.textContent=heart
  for(const live of document.querySelectorAll('.m-heart[data-sim]')){
    live.querySelector('b').firstChild.nodeValue=heart;
    live.setAttribute('aria-label','心率 '+heart+' 次/分 · 项圈演示');
  }
 }
 function motion(event){
  const hunger=event.cue==='feed'?read(dateKey()).hunger:null;
  present(voice.react(event,hunger));
  const before=event.finished?read(dateKey()).grams:null;
  collar.motion(event);
  if(event.finished)mealDelta=read(dateKey()).grams-before;
  if(collar.enabled&&get().page==='home'){
   const v=read(dateKey());
   if(v.demo?.hunger){
    const meal=$('.space-stats .m-meal');
    if(meal){meal.querySelector('b').firstChild.nodeValue=v.hunger;meal.setAttribute('aria-label','饱腹感 '+v.hunger+' · 演示')}
   }
   if(event.finished)api.refreshCare();
  }
 }
 setInterval(()=>{if(!document.hidden&&(['home','health','history'].includes(get().page)||panelOpen()))syncPulse()},1500);

 const header=(title,after='')=>`<div class="page-bar"><button class="circle-btn" data-do="back" aria-label="返回">${glyph('back')}</button><h1>${title}</h1>${after||'<span></span>'}</div>`;
 const iconButton=(id,label,action,extra='')=>`<button class="tool-btn" data-action="${action}" ${extra}>${glyph(id)}<span>${label}</span></button>`;
 $('#space-head').innerHTML=`<div class="profile-line"><button class="pet-identity" data-action="profile"><i class="pet-face"></i><span><b data-pet-name></b><small id="today-label"></small></span></button><div class="light-pick" role="group" aria-label="日夜模式">${['auto','day','night'].map((mode,i)=>`<button data-light="${mode}" aria-label="${['跟随时间','日间模式','夜间模式'][i]}">${i?glyph(mode):'自动'}</button>`).join('')}</div><span class="collar-slot"></span></div><div class="space-stats"></div>`;
 $('.collar-slot').append($('.collar-entry'));
 $('#space-foot').innerHTML=`<div class="view-chips"><div class="lens-picker"><button id="choose-view" aria-controls="lens-strip" aria-expanded="false" aria-label="切换视角">${glyph('lens')}视角<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/></svg></button><div id="lens-strip" class="lens-strip" role="group" aria-label="可选视角" hidden>${[['pet','paw','狗狗视角'],['room','scan','小屋全景'],['live','camera','客厅实景']].map(([id,icon,name])=>`<button data-camera="${id}">${glyph(icon)}${name}<i aria-hidden="true"></i></button>`).join('')}</div></div><button class="stock-chip" data-action="food">${glyph('meal')}<span id="hud-stock"></span></button></div><div id="live-event" role="log" aria-live="polite" aria-relevant="additions" aria-label="宠物心声，轻点查看当天记录"></div><div class="tool-dock">${iconButton('meal','喂食','feed')+iconButton('night','小睡','rest')+iconButton('scan','采集','scan','aria-label="采集空间"')+iconButton('shirt','装扮','worldsettings')}</div>`;
 $('#records').insertAdjacentHTML('afterbegin',header('照片与记录'));
 $('#plans').insertAdjacentHTML('afterbegin',header('养护计划'));
 $('#collect-head').innerHTML=header('贴纸收集',`<button class="circle-btn" data-action="profile" aria-label="编辑宠物资料">${glyph('edit')}</button>`)+`<div class="pet-card"><div id="card-text"></div><div class="portrait-bay"><canvas id="card-model" aria-label="左右拖动，转动宠物立体形象"></canvas><i class="pet-face" hidden></i></div></div><div class="section-line"><h2>我的收藏罐</h2><button class="accent" data-action="capture">${glyph('camera')} 拍照收集</button></div>`;
 $('#basic-settings').innerHTML=`<div class="section-line"><h2>基本设置</h2></div>${menu([['me','宠物资料','profile'],['camera','更换立体形象','avatar'],['home','空间装扮','worldsettings'],['plans','小宝心声设置','voice-settings','API Key'],['about','关于嗷呜与数据','about']])}`;
 function menu(rows){return `<div class="care-menu">${rows.map(([img,title,action,hint])=>`<button ${action==='voice-settings'?'data-do':'data-action'}="${action}"><img src="assets/ui/${img}.svg" alt=""><b>${title}</b><small>${hint||''}</small>${glyph('arrow')}</button>`).join('')}</div>`}
 function refreshLight(){
  const mode=dayTheme(light);
  document.body.dataset.light=mode;
  document.querySelector('meta[name=theme-color]').content=mode==='day'?'#fff9ed':'#232b1d';
  document.querySelectorAll('[data-light]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.light===light)));
  get().room?.lightMode(mode);
  labelView();
 }
 function metrics(v,home=false){
  const score=v.health?.score,self=v.health?.energy;
  const list=[
   ['status',score?'健康值':'健康自评',score||self||(v.status==='待记录'?'—':v.status),score?'/100':self?'/5':'',self?v.status:'按活力打分','health'],
   ['heart','心率',v.heart??'—',v.heart?'次/分':'',v.demo?.heart?'项圈模拟记录':v.heart?'手动记录':'待测量','heart'],
   ['water','饮水',v.water??'—',v.water!=null?'mL':'',v.waterText,'water'],
   ['meal','饱腹感',v.hunger||'—','',v.grams!=null?'进食 '+v.grams+' g':'待记录进食','meal']
  ];
  return list.map(([icon,label,value,unit,note,action])=>`<button class="metric m-${icon}" ${v.demo?.[icon==='status'?'health':icon==='meal'?'hunger':icon]?'data-sim':''} ${action==="health"&&v.day!==dateKey()?'disabled':`data-do="${action}"`} aria-label="${label} ${value} ${unit} ${note}"><span>${glyph(icon)}${label}</span><b>${value}<em>${unit}</em></b>${!home?`<small>${note}</small>`:icon==='water'&&v.target&&v.water!=null?`<i class="water-line" style="--amount:${Math.min(100,100*v.water/v.target)}%" title="${note}"></i>`:''}</button>`).join('');
 }
 const stack=$('#live-event');
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 const voice=createPetVoice();
 let timer=0,due=0,sceneReady=false;
 const petView=()=>$('#room-wrap').dataset.lens==='pet';
 function labelView(){
  const {source,shot}=$('#room-wrap').dataset;
  $('#today-label').textContent=source==='live'?(shot==='meal'?'3D · 进食':shot==='nap'?'3D · 小睡':'客厅 · 模拟直播'):petView()?'狗狗第一视角':shortDate(new Date());
 }
 // 小屋只播放小宝当下的心声。记录仍由 activity 单独维护，换视角不重播。
 function showLine({kind,text}) {
  const row=document.createElement('button')
  row.type='button'
  row.dataset.do='history'
  row.dataset.voice=kind
  row.className='pet-line'
  row.innerHTML='<i aria-hidden="true"></i><span><strong data-pet-name></strong>：<b></b></span>'
  row.querySelector('strong').textContent=get().profile.name
  // 尽量在逗号、问号处换行，避免把“回来？”挤到最后一行。
  for(const part of text.match(/[^，。？！…]+[，。？！…]*/gu)||[text]){
   const phrase=document.createElement('em')
   phrase.textContent=part
   row.querySelector('b').append(phrase)
  }
  row.title='查看当天记录'
  const previous=stack.lastElementChild
  if(stack.childElementCount>=2)stack.firstElementChild.remove()
  stack.append(row)
  // 由气泡真实高度计算上移距离，让窄屏的长句也能完整换行。
  if(!still.matches&&previous?.animate){
   previous.animate([{transform:'translateY('+(row.offsetHeight+7)+'px)'},{transform:'translateY(0)'}],
     {duration:380,easing:'cubic-bezier(.2,.76,.23,1)'})
  }
 }
 function scheduleTalk(){
  clearTimeout(timer)
  if(!due||document.hidden||get().page!=='home')return
  timer=setTimeout(()=>{
   if(document.hidden||get().page!=='home')return
   if(!$('#overlay').hidden||stack.matches(':focus-within, :active')){
    due=Date.now()+1000
    scheduleTalk()
    return
   }
   due=0
   present(voice.next())
  },Math.max(0,due-Date.now()))
 }
 function present(line){
  if(!line)return
  if(line.text)showLine(line)
  due=line.delay?Date.now()+line.delay:0
  scheduleTalk()
 }
 function viewChanged(){
  labelView()
  // 等三维首帧或实景备用画面就绪，再开始第一句的阅读时间。
  if(sceneReady&&get().page==='home'&&!stack.childElementCount)present(voice.hello())
  else scheduleTalk()
 }
 function card(){
  const {profile:p,records}=get();
  const today=dateKey(),age=p.birthday?Number(today.slice(0,4))-Number(p.birthday.slice(0,4))-Number(today.slice(5)<p.birthday.slice(5)):null;
  const weight=p.weight||records.find(r=>r.weight&&!r.demo)?.weight;
  const bio=[p.breed||p.species,p.sex&&p.sex!=='未填写'?p.sex:null,age!=null&&age>=0?(age?age+' 岁':'不满 1 岁'):null].filter(Boolean).join(' · ');
  const active=records.find(r=>r.id===avatar&&r.sticker);
  $('#card-text').innerHTML=`<h2>${esc(p.name)}</h2><p>${esc(bio)}</p><span>${weight?esc(weight)+' kg · ':''}${records.filter(r=>r.sticker).length} 枚贴纸</span><button class="avatar-cta" data-action="avatar">${glyph('scan')}${active?'更换形象':'定制立体形象'}</button>`;
  try{
   $('#card-model').hidden=false;$('.portrait-bay i').hidden=true;portrait??=createPortrait($('#card-model'));portrait.show(true);
   portrait.load(active?.id||'corgi',active?.relief||active?.sticker).catch(fallback);
  }catch{fallback()}
  function fallback(){
   $('#card-model').hidden=true;const img=$('.portrait-bay i');img.hidden=false;
   img.style.background='';if(active)img.style.background='center / contain no-repeat url("'+active.sticker+'")';
  }
 }
 function render(){
  const {page,plans,records,profile}=get(),today=dateKey(),v=read(today);
  refreshLight();collarBadge();
  $('.space-stats').innerHTML=metrics(v,true);
  viewChanged();
  portrait?.show(page==='jar');
  if(page==='jar')card();
  if(page==='history')renderHistory();
  if(page!=='health')return;
  const next=plans.filter(p=>!p.done).sort((a,b)=>a.date.localeCompare(b.date))[0];
  $('#health').innerHTML=`<div class="health-head"><div><span class="date-kicker">${shortDate(new Date())}</span><h1>日常守护</h1></div><button class="mini-pet" data-action="profile"><i class="pet-face"></i><b>${esc(profile.name)}</b></button></div>
  ${monitor(collar,pairing.state())}
  <button class="ai-entry" data-do="chat"><i class="ai-orb">${glyph('sparkle')}</i><span><strong>问问嗷呜 <em>照护助手</em></strong><small>查日常记录，聊喂养和照护</small></span>${glyph('arrow')}</button>
  <div class="section-line"><h2>今日概览</h2><button class="history-link" data-do="history">${glyph('calendar')}历史记录</button></div>
  <div class="health-grid">${metrics(v)}</div>
  <div class="entry-pair"><button class="accent" data-do="check">${glyph('plus')}记一笔</button><button data-action="capture">${glyph('camera')}拍照留档</button></div>
  <div class="section-line"><h2>日常管理</h2></div>${menu([['health','健康状态与疗程','health',v.status],['food','狗粮管理','food',v.food.configured?'约剩 '+v.food.daysLabel+' 天':'添加余粮'],['plans','养护计划','plans',next?next.date:'暂无待办'],['records','照片与记录','records',records.length+' 条'],['me','宠物资料','profile',profile.breed?esc(profile.breed):'编辑']])}`;
 }
 function renderHistory(){
  const v=read(selected),today=dateKey(),marked=new Set();
  const d=data();
  for(const e of entries(d))marked.add(dateKey(new Date(e.at)));
  for(const r of [...d.records,...d.plans])marked.add(r.date);
  for(const at of [d.care.health?.updatedAt,d.care.food?.recordedAt])if(at)marked.add(dateKey(new Date(at)));
  const days=expanded?monthGrid(month):Array.from({length:7},(_,i)=>moveDay(selected,i-Math.min(6,Math.max(3,6-Math.round((new Date(today+'T12:00')-new Date(selected+'T12:00'))/86400000)))));
  const cal=days.map(day=>day?`<button data-date="${day}" aria-label="${day}${marked.has(day)?' 有记录':''}" aria-pressed="${day===selected}" class="${marked.has(day)?'marked':''}" ${day>today?'disabled':''}>${expanded?'':`<small>${'日一二三四五六'[new Date(day+'T12:00').getDay()]}</small>`}${Number(day.slice(-2))}</button>`:'<span></span>').join('');
  const title=expanded?month.replace('-',' 年 ')+' 月':selected.replaceAll('-','.');
  $('#history').innerHTML=header('历史记录','<button class="today-btn" data-do="today">今天</button>')+`<div class="date-panel"><div class="calendar-head"><button data-shift="-1" aria-label="上一${expanded?'月':'天'}">${glyph('back')}</button><button data-do="calendar" aria-expanded="${expanded}">${glyph('calendar')}${title}</button><button data-shift="1" aria-label="下一${expanded?'月':'天'}" ${(expanded?month>=today.slice(0,7):selected>=today)?'disabled':''}>${glyph('arrow')}</button></div><div class="days">${expanded?[...'一二三四五六日'].map(d=>'<small>'+d+'</small>').join(''):''}${cal}</div></div>
  <div class="section-line"><h2>${selected===today?'今天':shortDate(new Date(selected+'T12:00'))}</h2><button data-do="check" class="history-link">${glyph('plus')}${selected===today?'记一笔':'补记'}</button></div>
  <div class="day-snapshot">${v.demo?'<button class="sim-label" data-action="collar">含演示数据</button>':''}<div class="history-stats">${metrics(v,true)}</div><p>进食 ${v.grams==null?'未记录':v.grams+' g'}　·　饮水${v.waterText}　·　余粮${v.food.configured?'约 '+v.food.daysLabel+' 天':'未登记'}</p></div>
  <div class="section-line"><h2>全天动态</h2><small>${v.timeline.length} 条</small></div>
  <div class="event-list">${v.timeline.map(e=>`<button ${e.record?'data-record="'+e.record+'"':e.plan?'data-plan-edit="'+e.plan+'"':e.kind==='check'?'data-edit="'+e.id+'"':'disabled'}><time>${e.at?timeOf(e.at):'全天'}</time><i class="dot-${e.kind}"></i><span><b>${esc(e.title)}</b><small>${esc(e.detail||(e.kind==='scene'?'虚拟小屋互动':'主人记录'))}</small></span>${e.record||e.plan||e.kind==='check'?glyph('arrow'):''}</button>`).join('')||'<p class="day-empty">这一天还没有记录，可以从上方添加。</p>'}</div>`;
 }
 function visitHistory(day=dateKey()){
  selected=day;month=day.slice(0,7);expanded=false;nav('history');
 }
 function selectDay(day){selected=day;month=day.slice(0,7);expanded=false;renderHistory();}
 function openCheck(which='check',existing=null,onDay=null){
  const v=dailyView(onDay||(get().page==='history'?selected:dateKey()),data());
  open(existing?'编辑日常记录':v.day===dateKey()?'记一笔':'补记日常',`<form id="daily-form">
   <div class="field-grid"><label class="field"><span>日期</span><input name="day" type="date" value="${v.day}" max="${dateKey()}" required></label><label class="field"><span>时间</span><input name="time" type="time" value="${timeOf(existing?.at||Date.now())}" required></label></div>
   <div class="field-grid">${numberInput('water','这次喝水','mL','增加饮水量')+numberInput('goal','每日目标','mL',v.target?'沿用 '+v.target:'按需设置')}</div>
   <div class="field-grid">${numberInput('heart','心率','次/分','手动测量',1000)+numberInput('meal','这次进食','g','实际吃下的量')}</div>
   <label class="field"><span>饱腹感 · 主人观察</span><select name="hunger"><option value="">未记录</option><option>很饿</option><option>有点饿</option><option>刚刚好</option><option>吃饱了</option></select></label>
   <label class="field"><span>备注</span><input name="note" maxlength="180" placeholder="例如，散步回来后喝水"></label>
   <p class="help-line">仅填写你观察到的项目。饮水量和进食量按次累加，目标会沿用到下次修改。余粮按狗粮管理里的用量估算。</p>
   <button class="primary-button yellow" type="submit">保存记录</button>${existing?'<button class="danger-button" type="button" id="drop-check">删除这条记录</button>':''}</form>`,null,'check');
  const form=$('#daily-form');
  if(existing){
   for(const field of form.elements)if(field.name&&existing[field.name]!=null)field.value=existing[field.name];
   $('#drop-check').onclick=async e=>{if(!e.target.dataset.sure){e.target.dataset.sure='yes';e.target.textContent='确认删除这条记录';return;}try{await remove('settings',existing.id);events=events.filter(x=>x.id!==existing.id);render();close();toast('已删除记录')}catch{toast('删除失败，请重试')}};
  }
  if(which!=='check')form.elements[which]?.closest('label')?.classList.add('focus-field');
  form.onsubmit=async e=>{
   e.preventDefault();const f=Object.fromEntries(new FormData(form));const at=new Date(f.day+'T'+f.time);
   if(!Number.isFinite(+at)||at>Date.now()){toast('请填写已经发生的时间');return;}
   const item={id:existing?.id||uid(),kind:'check',savedAt:Date.now(),at:at.toISOString(),hunger:f.hunger||null,note:f.note.trim()};
   for(const k of ['water','goal','heart','meal'])item[k]=f[k]===''?null:Number(f[k]);
   if(!item.hunger&&!item.note&&['water','goal','heart','meal'].every(k=>item[k]==null)){toast('至少填写一项再保存');return;}
   const btn=$('#sheet-footer button');btn.disabled=true;
   try{await put('settings',item);events=[item,...events.filter(x=>x.id!==item.id)];selected=f.day;month=selected.slice(0,7);render();close();toast('已保存到 '+f.day)}
   catch{btn.disabled=false;toast('记录未保存，请检查浏览器存储')}
  };
 }

 let chat=[],context={};
 function openChat(){
  open('嗷呜 · 养护问答',`<div class="chat-header"><i class="ai-orb">${glyph('sparkle')}</i><h3>想了解${esc(get().profile.name)}的哪件事？</h3><p>根据本机记录和养护知识回答</p><small>仅供日常照护参考，无法诊断或开药。</small></div><div id="conversation" role="log" aria-live="polite"></div>`,null,'chat');
  footer(`<div class="chat-tools"><div class="prompts">${['今天喝够水了吗','狗粮还剩几天','今天状态怎么样','在家怎么玩','下次复诊'].map(t=>`<button data-prompt="${t}">${t}</button>`).join('')}</div><form id="ask-form"><input aria-label="宠物问题" name="question" placeholder="问问饮水、喂养、行为…" maxlength="300" required autocomplete="off"><button class="send-btn" aria-label="发送">${glyph('send')}</button></form></div>`);
  function messages(){
   const links={check:'记一笔',food:'管理余粮',history:'查看当天',health:'记录健康状态',plans:'养护计划',jar:'打开收藏罐'};
   $('#conversation').innerHTML=chat.map(({q,a})=>`<p class="chat-q">${esc(q)}</p><div class="chat-a">${esc(a.text)}${a.source?`<a href="${a.source==='emergency'?'https://vcahospitals.com/know-your-pet/common-emergencies-in-dogs':'https://wsava.org/global-guidelines/global-nutrition-guidelines/'}" target="_blank" rel="noopener noreferrer">${a.source==='emergency'?'VCA · 宠物急症参考':'WSAVA · 营养参考'}</a>`:''}${a.action?`<button data-answer="${a.action}" data-when="${a.day||dateKey()}">${a.action==='check'&&a.day!==dateKey()?'补记当天':links[a.action]}${glyph('arrow')}</button>`:''}</div>`).join('');
   $('#sheet-content').scrollTop=$('#sheet-content').scrollHeight;
  }
  function ask(q){
   q=q.trim();if(!q)return;
   const a=reply(q,{...data(),read},context);context=a;chat.push({q,a});chat=chat.slice(-24);messages();$('#ask-form').reset();
  }
  $('#ask-form').onsubmit=e=>{e.preventDefault();ask(e.target.elements.question.value)};
  document.querySelectorAll('[data-prompt]').forEach(b=>b.onclick=()=>ask(b.dataset.prompt));
  messages();
 }
 async function chooseAvatar(id){
  try{await put('settings',{id:'jar-avatar',recordId:id});avatar=id;close();if(get().page==='jar'){render();window.scrollTo({top:0,behavior:'instant'})}else nav('jar');toast(id?'立体形象已更新':'已恢复默认柯基')}
  catch{toast('形象未能保存，请重试')}
 }
 function openAvatar(){
  const stickers=get().records.filter(r=>r.sticker);
  open('定制立体形象',`<div class="avatar-intro"><i class="pet-face"></i><h3>让它出现在收藏卡上</h3><p>拍下正面照，确认轮廓后做成立体浮雕。左右拖动卡片上的宠物，可以看到侧面的厚度。</p></div><button class="primary-button yellow" data-do="portrait-photo">拍照或选照片</button>${stickers.length?`<div class="section-line"><h2>用已收藏的贴纸</h2></div><div class="pick-portraits">${stickers.map(r=>`<button data-avatar="${r.id}" aria-label="用${esc(r.title)}作为形象"><img alt="" src="${r.sticker}"></button>`).join('')}</div>`:''}<button class="secondary-button restore-model" data-avatar="">恢复默认柯基</button>`,null,'avatar');
 }
 function voiceSettings(){
  const local=location.hostname==='127.0.0.1'
  open('小宝心声 · API Key',`
   <div class="about-block"><h3>主人，我给你留了半边沙发。</h3>
   <p>平时小宝会用内置台词回应你的动作。想给它换一句新台词，可以在电脑上配置自己的模型服务。</p></div>
   <div class="about-block"><h3>${local?'本机配置':'公开体验版'}</h3>
   <p>${local?'在项目根目录的 .env.local 填入接口地址、模型名和 API Key。点击生成才会调用一次，服务商可能收费。只发送固定的创作提示，照片和养护记录留在本机。':'这个页面不收集密钥。下载项目后，在本机的 .env.local 文件中填写 API Key。公开体验版继续使用内置台词。'}</p>
   <a href="https://github.com/shangjing123/aowu#api-key" target="_blank" rel="noopener noreferrer">查看本机配置方法 ↗</a></div>
   <div class="about-block" id="line-result" role="status"></div>`,null,'voice-settings')
  footer('<button class="primary-button" id="new-line">'+(local?'生成一句新心声':'随机听听小宝的心声')+'</button>')
  const button=$('#new-line'), result=$('#line-result')
  button.onclick=async()=>{
   let line
   button.disabled=true
   result.textContent='想一想…'
   try{
    if(local){
     const response=await fetch('/api/voice',{method:'POST',headers:{'X-Aowu-Action':'voice'},credentials:'omit',redirect:'error'})
     const data=await response.json()
     if(data.error==='empty'){
      result.textContent='还没配置完整。请填写 .env.local 的三项内容，保存后再试。'
      return
     }
     if(!data.line)throw new Error()
     line=data.line
    }else{
     line=sampleVoice()
    }
    if(!result.isConnected)return
    result.textContent=line
    const use=document.createElement('button')
    use.className='secondary-button'
    use.style.marginTop='12px'
    use.textContent='到小屋里看这句话'
    use.onclick=()=>{nav('home');present({kind:'wander',text:line,delay:7700})}
    result.append(use)
   }catch{result.textContent='生成未完成。请用项目启动器运行，并检查模型、密钥和完整的 HTTPS 接口地址。'}
   finally{button.disabled=false}
  }
 }
 const handlers={
  'voice-settings':voiceSettings,
  back:api.back,history:()=>visitHistory(),calendar:()=>{expanded=!expanded;month=selected.slice(0,7);renderHistory()},today:()=>selectDay(dateKey()),
  check:()=>openCheck(),meal:()=>openCheck('meal'),water:()=>openCheck('water'),heart:()=>openCheck('heart'),
  food:api.food,health:api.health,chat:openChat,'portrait-photo':api.avatarCapture
 };
 document.addEventListener('click',async e=>{
  const el=e.target.closest('button');if(!el)return;const a=el.dataset;
  if(a.link){pairing.select(a.link);return;}
  if(a.do){handlers[a.do]?.();return;}
  if(a.light){
   light=a.light;refreshLight();
   try{await put('settings',{id:'light',mode:light});toast(light==='auto'?'自动模式 · 7:00 日间，19:00 夜间':light==='day'?'已切换到日间':'已切换到夜间')}catch{toast('仅本次切换，偏好未保存')}
  }
  if(a.date)selectDay(a.date);
  if(a.shift){
   if(!expanded)selectDay(moveDay(selected,Number(a.shift)));
   else{const d=new Date(month+'-01T12:00:00');d.setMonth(d.getMonth()+Number(a.shift));month=dateKey(d).slice(0,7);renderHistory();}
  }
  if(a.edit)openCheck('check',events.find(x=>x.id===a.edit));
  if(a.avatar!=null)await chooseAvatar(a.avatar);
  if(a.answer){
   if(a.answer==='history'||a.answer==='plans'||a.answer==='jar'){close();if(a.answer==='history')visitHistory(a.when);else nav(a.answer);}
   else if(a.answer==='check')openCheck('check',null,a.when);
   else handlers[a.answer]?.();
  }
 });
 async function activity(title,automatic=false){
  if(get().page!=='home'||!$('#overlay').hidden)return;
  const now=Date.now();if(lastEvent===title&&now-lastEventTime<(title.includes('散了会儿步')?600000:10000))return;
  lastEvent=title;lastEventTime=now;
  const e={id:uid(),kind:'scene',title,at:new Date().toISOString()};
  if(automatic){
   e.automatic=true;e.detail='自动漫游 · 虚拟小屋';
   if(title.startsWith('吃完')&&mealDelta>0)e.detail+=' · 演示进食 '+mealDelta+' g';
   let kept=0;
   events=events.filter(item=>!item.automatic||++kept<32);
  }
  events.unshift(e);
  if(automatic)return;
  try{await put('settings',e)}catch{e.detail='虚拟小屋互动 · 仅本次可见'}
 }
 function checkTime(){
  if(currentDay!==dateKey()){currentDay=dateKey();render();api.refreshCare();}
  else if(document.body.dataset.light!==dayTheme(light))refreshLight();
  else if(get().page==='home'&&$('#overlay').hidden){api.refreshCare();}
 }
 setInterval(()=>{if(!document.hidden)checkTime()},30000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkTime();viewChanged()}else clearTimeout(timer)});
 return {render,refreshLight,activity,motion,openCollar,viewChanged,ready(){sceneReady=true;viewChanged()},openAvatar,openChat,visitHistory,today:()=>read(dateKey()),async setAvatar(id){await put('settings',{id:'jar-avatar',recordId:id});avatar=id;}};
}

