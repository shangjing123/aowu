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
const name=process.argv[2]||'sticker'
const sel=s=>page.locator(s).first()
const click=async s=>{await page.locator(s).filter({visible:true}).first().click()}
const wait=async(ms=380)=>page.waitForTimeout(ms)
const shot=async (key,ms=440)=>{await wait(ms);await page.screenshot({path:'output/playwright/'+name+'-'+key+'.png',timeout:17000})}
const go=async (hash='')=>{await page.goto(base+hash,{waitUntil:'domcontentloaded',timeout:46000});await sel('.pet-identity').waitFor({state:'attached',timeout:26000})}
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
try{

const media=[]
page.on('response',r=>{if(/wasm|tflite/.test(r.url()))media.push(r.status()+' '+r.url().split('/').at(-1))})
await go('#jar')
await sel('#jar.active').waitFor()
await click('[data-action=shake]');await shot('jar',800)
await click('#collect-head [data-action=capture]');await shot('capture',600)
await click('#overlay [data-action=sample]');await sel('#crop-canvas').waitFor();await shot('crop',610)
if(await sel('[data-action=generate]').isDisabled())await click('#crop-canvas')
await click('[data-action=generate]')
await sel('#refine-canvas').waitFor({timeout:48000});await shot('mask',530)
check(media.includes('200 magic_touch.tflite')&&media.some(m=>m.endsWith('.wasm')),'model missing')
console.log('MASK',media, (await sel('#sheet-content').innerText()).slice(0,90))
await click('[data-action=confirmmask]')
await sel('#record-form').waitFor()
await sel('#record-form [name=title]').fill('小宝的暖绿午后')
await shot('saved',580)
await click('[form=record-form]')
await sel('[data-action=donejar]').waitFor()
await shot('success',500)
const download=page.waitForEvent('download')
await click('#overlay [data-download]')
await (await download).saveAs('output/playwright/real-sticker.png')
await click('[data-action=donejar]');await wait(600)
check((await sel('#jar-count').textContent())==='1','missing sticker')
await page.reload()
await sel('#jar.active').waitFor()
check((await sel('#collection-count').innerText()).trim()==='1','missing reload')
await click('#basic-settings [data-action=profile]');await shot('profile',520)
await click('#sheet-close');await wait(500)
await click('#basic-settings [data-action=worldsettings]');await shot('decor',540)

check(!problems.length,problems.join(';').slice(0,180));console.log('PASS',name)
}catch(e){console.log('FAILED',e.message.slice(0,300),e.stack?.split('\n').slice(-2).join(' '));await shot('fail',0).catch(()=>{});process.exitCode=1}finally{await browser.close()}
