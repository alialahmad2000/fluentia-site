import { createRequire } from 'module';
const require = createRequire('/Users/dr.ali/projects/fluentia-lms/node_modules/');
const { chromium } = require('playwright'); const fs=require('fs');
const out='/Users/dr.ali/worktrees/homepage-swap/docs/homepage-swap/after';
const b = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
for (const [w,h] of [[390,844],[1440,900]]) for (const v of ['a','b']) {
  const c = await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce',deviceScaleFactor:1});
  const pg = await c.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e))); pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  for(let k=0;k<4;k++){try{await pg.goto(`https://fluentia.academy/?h=${v}`,{waitUntil:'load'});break}catch(e){await pg.waitForTimeout(1500)}}
  await pg.waitForTimeout(5000);
  await pg.screenshot({path:`${out}/prod-${w}-${v}.png`});
  console.log(w,v,await pg.evaluate(()=>document.documentElement.dataset.hero),'errs',errs.length);
  await c.close();
}
await b.close();
