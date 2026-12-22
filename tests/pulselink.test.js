import test from 'node:test'
import assert from 'node:assert/strict'
import {createCollar} from '../docs/app/collar.js'
import {createPairing,monitor,controls} from '../docs/app/pulselink.js'

function fixture(enabled=true) {
  const collar=createCollar(enabled)
  const saved=[], turns=[], jobs=[]
  const clock={setTimeout(fn,ms){jobs.push({fn,ms});return jobs.length},clearTimeout(){}}
  const pair=createPairing(collar,()=>turns.push(pair.state()),v=>saved.push(v),clock)
  return {collar,pair,turns,saved,jobs}
}

test('退出演示立即隐藏全部模拟读数，只保存偏好',()=>{
 const {pair,collar,saved}=fixture()
 assert.match(monitor(collar,pair.state()),/86%/)
 pair.select('off')
 const html=monitor(collar,pair.state())
 assert.equal((html.match(/>—<\/strong>/g)||[]).length,3)
 assert.doesNotMatch(html,/86%|强|bpm/)
 assert.deepEqual(saved,[false])
})
test('旧的搜索超时回调不会取消重新打开的演示',()=>{
 const {pair,collar,saved,jobs}=fixture(false)
 pair.select('search')
 assert.equal(pair.state(),'search')
 assert.equal(jobs[0].ms,2600)
 pair.select('off')
 pair.select('demo')
 jobs[0].fn()
 assert.equal(pair.state(),'demo')
 assert.equal(collar.enabled,true)
 assert.deepEqual(saved,[true])
})
test('模拟搜索结果不冒充已连接硬件，可以直接重试或退出',()=>{
 const {pair,turns,saved,jobs}=fixture(false)
 pair.select('search')
 jobs[0].fn()
 assert.equal(pair.state(),'empty')
 assert.match(controls(pair.state()),/重新搜索/)
 pair.select('search')
 pair.select('off')
 assert.deepEqual(turns,['search','empty','search','off'])
 assert.deepEqual(saved,[])
})
test('产品卡片读取原 H5 项圈的心率、信号与电量',()=>{
 const {collar,pair}=fixture()
 const before=collar.snapshot().pulse
 collar.motion({state:'walk',steps:2})
 collar.beat()
 const snap=collar.snapshot()
 assert.ok(snap.pulse>before)
 const markup=monitor(collar,pair.state())
 for(const [key,value] of [['pulse',snap.pulse],['battery',snap.battery+'%'],['signal',snap.signal]]){
  assert.ok(markup.includes('data-device="'+key+'">'+value+'<'))
 }
 assert.equal(snap.samples.at(-1),snap.pulse)
})

