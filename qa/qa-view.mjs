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
const name=process.argv[2]||'qa-view'
const sel=s=>page.locator(s).first()
const click=async s=>{await page.locator(s).filter({visible:true}).first().click()}
const wait=async(ms=380)=>page.waitForTimeout(ms)
const shot=async (key,ms=440)=>{await wait(ms);await page.screenshot({path:'output/playwright/'+name+'-'+key+'.png',timeout:17000})}
const go=async (hash='')=>{await page.goto(base+hash,{waitUntil:'domcontentloaded',timeout:46000});await sel('.pet-identity').waitFor({state:'attached',timeout:26000})}
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
try{
await go('#health')
const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2)
await shot('health',670);check(!await overflow(),'health width')
await click('#health .link-more');await shot('pulse',550)
await click('#sheet-close');await wait(400)
await click('nav [data-nav=home]')
await sel('#room-scene canvas').waitFor({timeout:44000})
await shot('home',600);check(!await overflow(),'home width')
await click('#choose-view');await click('[data-camera=room]')
await shot('room',840);check(!await overflow(),'room width')
await click('nav [data-nav=jar]');await shot('jar',500)
check(!await overflow(),'jar width')
console.log('compact complete')
check(!problems.length,problems.join(';').slice(0,180));console.log('PASS',name)
}catch(e){console.log('FAILED',e.message.slice(0,300),e.stack?.split('\n').slice(-2).join(' '));await shot('fail',0).catch(()=>{});process.exitCode=1}finally{await browser.close()}
