import { createRequire } from 'module';
const require = createRequire('/Users/dr.ali/projects/fluentia-lms/node_modules/');
const { chromium } = require('playwright');
const br = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
for (const [id,delay] of [['packages_whatsapp',200],['packages_whatsapp',6000],['menu_whatsapp',6000]]) { let tt=0,ga=0,hv=0,hrefs=[];
 for (let i=0;i<10;i++){
  const c=await br.newContext({viewport:{width:390,height:844}});
  await c.addInitScript(()=>{try{localStorage.setItem('fluentia_cookie_consent_v1',JSON.stringify({essential:true,analytics:true,marketing:true,ts:Date.now(),v:1}))}catch(e){}});
  const pg=await c.newPage(); let t=false,g=false,h=false;
  c.on('request',r=>{const u=decodeURIComponent(r.url()+' '+(r.postData()||''));
    if(/tiktok/.test(r.url())&&/"event":"Contact"/.test(u)){t=true; if(/hero_variant/.test(u))h=true;}
    if(/g\/collect/.test(r.url())&&/whatsapp_click/.test(u)){g=true}});
  for(let k=0;k<4;k++){try{await pg.goto('https://fluentia.academy/?h='+(i%2?'b':'a'),{waitUntil:'commit'});break}catch(e){await pg.waitForTimeout(1500)}}
  await pg.waitForLoadState('domcontentloaded'); await pg.waitForTimeout(delay);
  const sel=id==='menu_whatsapp'?'a[href*="wa.me"]:not([data-cta="packages_whatsapp"])':'a[data-cta="'+id+'"]';
  await pg.evaluate(s=>{const e=document.querySelector(s); e&&e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}))},sel).catch(()=>{});
  for(let w=0;w<60;w++){ await pg.waitForTimeout(200); if(t&&g) break; }
  if(t)tt++; if(g)ga++; if(h)hv++; await c.close(); }
 console.log(JSON.stringify({id,tapAfterMs:delay,tiktok_Contact:tt+'/10',tiktok_hv:hv+'/10',ga4_whatsapp_click:ga+'/10'}));
}
await br.close();
