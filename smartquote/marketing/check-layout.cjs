const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage();p.setDefaultTimeout(3000)
await p.goto(require('url').pathToFileURL(require('path').resolve('../../联通智报.html')).href)
for(const [width,height] of [[1447,889],[1280,720],[390,844]]){
await p.setViewportSize({width,height})
const nav=i=>p.locator('nav button').nth(i).click()
await nav(0);await p.locator('.columns').waitFor()
assert.equal(await p.locator('.stats,.tools .demo').count(),0)
await nav(1)
const info=()=>p.evaluate(()=>[scrollY,document.documentElement.scrollHeight,...['.customerPage .primary','.th','button.tr'].map(s=>document.querySelector(s).getBoundingClientRect().y)])
const a=await info();await p.locator('button.tr').nth(1).hover();await p.mouse.wheel(0,1900);await p.waitForTimeout(240)
const c=await info();console.log(width,a,c);assert.deepEqual(a.slice(0,4),c.slice(0,4));assert(c[4]<a[4]);assert.equal(c[1],height)
await p.locator('.customerPage .seg button').nth(1).click();assert.equal(await p.locator('.table').evaluate(t=>t.scrollTop),0)
await nav(2);await p.locator('.result').waitFor();assert.equal(await p.locator('.result>.line>small').count(),0)
}
}finally{await b.close()}})()
