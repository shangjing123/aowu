import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
mkdirSync('output/playwright',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})

const base=process.env.H5_URL||'http://127.0.0.1:4173/app/'
const view=process.env.SCREEN||'390x844'
const [width,height]=view.split('x').map(Number)
const page=await browser.newPage({viewport:{width,height},isMobile:width<800,hasTouch:width<800})
page.on('requestfailed',r=>{console.log("request failed",r.url().slice(0,100), r.failure()?.errorText)})
const problems=[]
page.setDefaultTimeout(12000)
page.on('console',m=>{if(m.type()==='error'){problems.push(m.text().slice(0,150));console.log('ERROR',problems.at(-1))}})
page.on('pageerror',e=>{problems.push(e.message);console.log('EXCEPTION',e.message.slice(0,180),e.stack?.slice(0,200))})
page.on('response',r=>{if(r.status()>=400)problems.push('HTTP '+r.status()+' '+r.url().slice(0,115))})
const name=process.argv[2]||'voice'
const sel=s=>page.locator(s).first()
const click=async s=>{await page.locator(s).filter({visible:true}).first().click()}
const wait=async(ms=380)=>page.waitForTimeout(ms)
const shot=async (key,ms=440)=>{await wait(ms);await page.screenshot({path:'output/playwright/'+name+'-'+key+'.png',timeout:17000})}
const go=async (hash='')=>{await page.goto(base+hash,{waitUntil:'domcontentloaded',timeout:46000});await sel('.pet-identity').waitFor({state:'attached',timeout:26000})}
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
try{

await go()
await sel('#room-scene canvas').waitFor({timeout:39000})
await wait(800)
const view=async lens=>{await click('#choose-view');await click('[data-camera='+lens+']');await wait(390);check(await sel('#room-wrap').getAttribute('data-source')===lens,'wrong view')}
const state=async list=>page.waitForFunction(list=>list.includes(document.querySelector('#room-scene').dataset.state),list,{timeout:84000})
const tools=key=>click('.tool-dock [data-action='+key+']')
const last=page.locator('#live-event button').last()
const expectLine=async kind=>{
 await page.waitForFunction(k=>document.querySelector('#live-event button:last-child')?.dataset.voice===k,kind,{timeout:18000})
 console.log(kind,await last.innerText())
 const problems=await last.evaluate(el=>{
  const deck=document.querySelector('#live-event')
  return [...deck.children].some(b=>b.scrollHeight > b.clientHeight+1 || b.scrollWidth > b.clientWidth+1 || b.getBoundingClientRect().right>document.querySelector('.tool-dock').getBoundingClientRect().left)
 })
 check(!problems,'line overflow')
}
await expectLine('hello')
await shot('hello',500)
await view('room')
await expectLine('wait')
await shot('wait',490)
await tools('feed')
await expectLine('feed')
await shot('feed',450)
await expectLine('eat')
await shot('eat',530)
await expectLine('full')
await shot('full',600)
await tools('rest')
await expectLine('rest')
await shot('sofa',520)
await state(['rest'])
await expectLine('sleep')
await shot('nap',540)
await wait(3200)
check(await last.getAttribute('data-voice')==='sleep','talk during nap')
await tools('rest')
await expectLine('wake')
await shot('wake',520)
await last.click()
await sel('#history.active').waitFor()
check(!(await sel('#history').innerText()).includes('主人，我好想你'),'diary includes conversation')
await shot('history',300)
await click('nav [data-nav=home]')
await tools('feed');await expectLine('sniff')
await state(['eat'])
await tools('feed');await expectLine('pause')
await wait(2700)
check(await last.getAttribute('data-voice')==='pause','old meal timer leaked')
await shot('pause')
check(!problems.length,problems.join(';').slice(0,180));console.log('PASS',name)
}catch(e){console.log('FAILED',e.message.slice(0,300),e.stack?.split('\n').slice(-2).join(' '));await shot('fail',0).catch(()=>{});process.exitCode=1}finally{await browser.close()}

