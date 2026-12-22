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
const name=process.argv[2]||'room'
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
await state(['walk','idle','eat']);console.log("READY",await sel('#room-scene').getAttribute('data-state'))
await shot('home',350)
await view('room');await shot('room',550)
await tools('feed');await state(['eat']);await shot('meal',440)
await state(['happy','idle'])
console.log('MEAL',await sel('#space-head .m-meal').innerText())
await tools('rest');await state(['bed','rest']);console.log('NAP')
await shot('nap',550);await tools('rest')
await view('pet');await view('live')
await page.waitForFunction(()=>document.querySelector('video').currentTime>0.05,null,{timeout:20000})
await shot('live')
await click('nav [data-nav=health]');await wait(300)
check(await sel('video').evaluate(v=>v.paused),'video in background')
await click('nav [data-nav=home]')
await view('room')
await tools('scan');await shot('scan',480);const chooser=page.waitForEvent('filechooser')
await click('[data-action=floorphoto]')
await (await chooser).setFiles('docs/app/assets/demo-home-corgi.jpg')
await sel('#floor-sample-canvas').waitFor()
await wait(500)
const box=await sel('#floor-sample-canvas').boundingBox()
await page.mouse.click(box.x+box.width*.33,box.y+box.height*.86)
console.log('COLOR',await sel('#sample-hex').innerText())
await click('[data-action=confirmfloor]')
await sel('[data-action=applyscan]').waitFor({timeout:27000})
await shot('scan-result',470);await click('[data-action=applyscan]')
await wait(750)
check(!await sel('#overlay').isVisible(),'scan did not apply'); await shot('applied')

check(!problems.length,problems.join(';').slice(0,180));console.log('PASS',name)
}catch(e){console.log('FAILED',e.message.slice(0,300),e.stack?.split('\n').slice(-2).join(' '));await shot('fail',0).catch(()=>{});process.exitCode=1}finally{await browser.close()}
