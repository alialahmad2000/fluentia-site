import { createRequire } from 'module';
const require = createRequire('/Users/dr.ali/projects/fluentia-lms/node_modules/');
const { chromium } = require('playwright');
const br = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const ids=process.argv.slice(2); const RUNS=10;
for (const id of ids) { let tt=0, tthv=0, ga=0, gahv=0, navd=0;
 for (let i=0;i<RUNS;i++){
  const c=await br.newContext({viewport:{width:390,height:844}});
  await c.addInitScript(()=>{try{localStorage.setItem('fluentia_cookie_consent_v1',JSON.stringify({essential:true,analytics:true,marketing:true,ts:Date.now(),v:1}))}catch(e){}});
  const pg=await c.newPage(); let t=false,thv=false,g=false,ghv=false;
  c.on('request',r=>{const u=decodeURIComponent(r.url()+' '+(r.postData()||''));
    if(/tiktok/.test(r.url())&&/ClickButton/.test(u)){t=true; if(/hero_variant\W+[ab]/.test(u))thv=true;}
    if(/g\/collect/.test(r.url())&&/cta_click|whatsapp_click/.test(u)){g=true; if(/hero_variant=[ab]|hero_variant\W+[ab]/.test(u))ghv=true;}});
  let ok=false; for(let k=0;k<4&&!ok;k++){try{await pg.goto('https://fluentia.academy/?h='+(i%2?'b':'a'),{waitUntil:'commit'});ok=true}catch(e){await pg.waitForTimeout(1500)}}
  await pg.waitForLoadState('domcontentloaded'); await pg.waitForTimeout(200);
  const startUrl=pg.url();
  await pg.evaluate(s=>{const e=document.querySelector('a[data-cta="'+s+'"]'); e&&e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}))},id).catch(()=>{});
  for(let w=0;w<45;w++){ await pg.waitForTimeout(200); if(t&&g) break; }
  if(pg.url()!==startUrl&&!pg.url().includes('#')) navd++;
  if(t)tt++; if(thv)tthv++; if(g)ga++; if(ghv)gahv++; await c.close(); }
 console.log(JSON.stringify({id,tiktok:tt+'/10',tiktok_hv:tthv+'/10',ga4:ga+'/10',ga4_hv:gahv+'/10',navigated:navd+'/10'}));
}
await br.close();
