// PulseLink 只预览概念设备。三处 UI 读取同一个 collar，演示开关是唯一持久化的设备信息。
const symbols = {
 battery:'M4 6h14q2 0 2 2v8q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Zm19 4v4M6 10v4m4-4v4m4-4v4',
 signal:'M4 18v-2m5 2v-6m5 6V8m5 10V4',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 arrow:'M9 5l7 7-7 7'
}
const icon=k=>`<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[k]}"/></svg>`

// 模拟搜索不调用蓝牙。取消或开启演示后，上一轮超时回调不得再改变状态。
export function createPairing(collar,refresh,save,clock=globalThis){
 let pending=null,failed=false,attempt=0
 function state(){return collar.enabled?'demo':pending!==null?'search':failed?'empty':'off'}
 function select(action){
  const before=collar.enabled
  if(pending!==null)clock.clearTimeout(pending)
  const serial=++attempt
  pending=null;failed=false
  if(action==='search'){
   if(collar.enabled)return
   pending=clock.setTimeout(()=>{
    if(serial!==attempt)return
    pending=null;failed=true;refresh()
   },2600)
  }else collar.enabled=action==='demo'
  refresh()
  if(before!==collar.enabled)save(collar.enabled)
 }
 return {select,state}
}

const label={demo:'演示模式',search:'模拟搜索中',empty:'暂未发现设备',off:'项圈未连接'}
export function controls(state,modal=false){
 const button=(id,title,extra='')=>`<button type="button" data-link="${id}" ${extra}>${title}</button>`
 const toggle=modal?'id="toggle-demo"':''
 if(state==='demo')return button('off',modal?'关闭演示数据':'退出演示',toggle)
 if(state==='search')return button('off','取消搜索')
 return button('search',state==='empty'?'重新搜索':'模拟连接')+button('demo',modal?'开启演示数据':'开启演示',toggle)
}

export function monitor(collar,state){
 const s=collar.snapshot(),live=collar.enabled
 const rows=[['battery','电量',s.battery+'%'],['signal','信号',s.signal],['pulse','心率',s.pulse]]
 return `<section class="link-device" data-state="${state}" aria-label="PulseLink 智能陪伴项圈">
   <div class="link-photo">
     <span class="link-mode" role="status"><i></i>${label[state]}</span>
     <div><h2>PulseLink</h2><p>智能陪伴项圈</p></div>
     <div class="link-actions">${controls(state)}</div>
   </div>
   <button class="link-readings" data-action="collar" aria-label="查看项圈详情">
   ${rows.map(([key,title,value])=>`<span><strong data-device="${key}">${live?value:'—'}</strong><small>${icon(key)}${title}${key==='pulse'&&live?' bpm':''}</small></span>`).join('')}
   </button>
   <button class="link-more" data-action="collar"><span>${live?'模拟读数，不采集真实生命体征':state==='empty'?'搜索仅演示，未连接真实设备':'设备未连接，仅显示本机记录'}</span><b>项圈详情 ${icon('arrow')}</b></button>
 </section>`
}
export function offlinePanel(state){
 return `<div class="pair-offline" role="status">
  <div class="link-sample" aria-hidden="true"></div>
  <h3>${label[state]}</h3>
  <p>${state==='search'?'正在演示查找附近项圈的过程。':state==='empty'?'本页只模拟搜索流程，无法配对真实硬件。可开启演示体验项圈动态。':'现在只显示本机记录。开启演示可查看模拟心率、活动和睡眠。'}</p>
 </div>`
}
