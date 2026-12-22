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
const name=process.argv[2]||'pulse'
const sel=s=>page.locator(s).first()
const click=async s=>{await page.locator(s).filter({visible:true}).first().click()}
const wait=async(ms=380)=>page.waitForTimeout(ms)
const shot=async (key,ms=440)=>{await wait(ms);await page.screenshot({path:'output/playwright/'+name+'-'+key+'.png',timeout:17000})}
const go=async (hash='')=>{await page.goto(base+hash,{waitUntil:'domcontentloaded',timeout:46000});await sel('.pet-identity').waitFor({state:'attached',timeout:26000})}
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
try{

await go('#health')
const at=(s)=>sel(s).innerText()
const readings=async()=>page.locator('.link-readings strong').allTextContents()
const sheet=async()=>{await sel('#overlay:not([hidden])').waitFor();await wait(370)}
const back=async()=>{await click('#sheet-close');await wait(380)}
const card=s=>click('#health '+s)
const toggle=s=>card('[data-link='+s+']')
console.log('before',await readings())
await shot('health',750)
await card('.link-readings')
await sheet();await sel('#live-pulse').waitFor()
check(await page.evaluate(()=>new Set(['#live-pulse','.link-readings [data-device=pulse]','#health .m-heart b'].map(s=>document.querySelector(s).firstChild.textContent)).size===1),'pulse out of sync')
await shot('detail',540);await back()
await toggle('off');check((await readings()).every(v=>v==='—'),'fake data after exit')
await shot('off');await toggle('search');await toggle('off');await wait(2800)
check(await at('.link-mode')==='项圈未连接','cancelled search leaked')
await toggle('search');await page.locator('.link-device[data-state=empty]').waitFor();await shot('search')
await page.reload({waitUntil:'domcontentloaded'});await sel('.link-mode').waitFor()
check((await readings()).every(v=>v==='—'),'reset after reload')
await toggle('demo')
await card('.entry-pair .accent')
await sheet()
await sel('[name=heart]').fill('89');await sel('[name=water]').fill('156')
await shot('record')
await click('#sheet-footer [form=daily-form]')
await sel('#overlay').waitFor({state:'hidden'});await wait(1800)
check(await at('#health .m-heart b')==='89次/分','manual overwritten')
await card('.link-more');await sheet()
check((await at('.sensor-grid')).includes('156'),'manual water')
await click('#sheet-footer [data-do=history]')
await sel('#history.active').waitFor();await shot('history')
check((await at('#history .m-heart b')).startsWith('89'),'history')
await click('nav [data-nav=home]')
await click('.collar-entry');await sheet()
await click('#toggle-demo')
await sel('.pair-offline').waitFor()
check((await at('#space-head .m-heart b')).startsWith('89'),'manual lost on disconnect')
await shot('pair');await click('#toggle-demo');await sel('#live-pulse').waitFor()
await back()
await click('nav [data-nav=health]');await card('.ai-entry')
await sheet()
await click('[data-prompt]');await sel('.chat-a').waitFor()
console.log('reply',(await at('.chat-a')).slice(0,75))
await shot('answer');await back()
await card('[data-action=food]');await sheet();await shot('food');await back()
await card('[data-action=health]');await sheet();await shot('therapy');await back()
await card('[data-action=plans]');await shot('plans');await click('#plans [data-action=newplan]');await sheet()
await sel('#plan-form [name=title]').fill('带小宝去体检');await sel('#plan-form [name=date]').fill(new Date(Date.now()+7*86400000).toISOString().slice(0,10))
await click('#sheet-footer [form=plan-form]');await sel('.success-title').waitFor({timeout:4300});console.log('plan saved')
const cal=page.waitForEvent('download');await click('#overlay [data-plan-calendar]')
await (await cal).saveAs('output/playwright/plan.ics')
await back();await click('nav [data-nav=home]')
await click('[data-light=night]');await click('nav [data-nav=health]');await shot('night')
check(await page.evaluate(()=>document.body.dataset.light==='night'),'night')

check(!problems.length,problems.join(';').slice(0,180));console.log('PASS',name)
}catch(e){console.log('FAILED',e.message.slice(0,300),e.stack?.split('\n').slice(-2).join(' '));await shot('fail',0).catch(()=>{});process.exitCode=1}finally{await browser.close()}
