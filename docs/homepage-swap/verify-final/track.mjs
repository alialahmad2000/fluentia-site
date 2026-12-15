import { createRequire } from 'module';
const require = createRequire('/Users/dr.ali/projects/fluentia-lms/node_modules/');
const { chromium } = require('playwright');
const br = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const TRK=/googletagmanager|google-analytics|analytics\.google|doubleclick|tiktok|bzr\.openai|google\.com\/(rmkt|ccm|pagead)/;
async function run(path, consent, label, wait=9000){
  const c=await br.newContext({viewport:{width:390,height:844}});
  if(consent) await c.addInitScript(()=>{try{localStorage.setItem('fluentia_cookie_consent_v1',JSON.stringify({essential:true,analytics:true,marketing:true,ts:Date.now(),v:1}))}catch(e){}});
  const pg=await c.newPage(); const reqs=[],errs=[];
  c.on('request',r=>{if(TRK.test(r.url()))reqs.push({u:r.url(),b:r.postData()||''})});
  pg.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,140))}); pg.on('pageerror',e=>errs.push('pageerror '+String(e).slice(0,140)));
  for(let k=0;k<4;k++){try{await pg.goto('https://fluentia.academy'+path,{waitUntil:'load'});break}catch(e){await pg.waitForTimeout(1500)}}
  await pg.waitForTimeout(1500); await pg.mouse.wheel(0,400); await pg.waitForTimeout(wait);
  const dec=s=>decodeURIComponent(s);
  const ga=reqs.filter(r=>/g\/collect/.test(r.u)&&/tid=G-19G2SJ1WYL/.test(r.u));
  const gapv=ga.filter(r=>/en=page_view/.test(r.u+r.b));
  const tt=reqs.filter(r=>/tiktok.*\/api\/v2\/pixel$/.test(r.u.split('?')[0]));
  const ttev=[...new Set(tt.map(r=>(r.b.match(/"event":"(\w+)"/)||[])[1]))];
  const tthv=tt.filter(r=>/hero_variant/.test(r.b)).length;
  const oai=reqs.filter(r=>/bzr\.openai/.test(r.u)).length;
  const out={label,path,consent,total_tracking_requests:reqs.length,ga4_collect:ga.length,ga4_page_view:gapv.length,ga4_hero_variant:ga.filter(r=>/hero_variant/.test(r.u+r.b)).length,
   ga4_hv_values:[...new Set(ga.map(r=>(r.u+r.b).match(/hero_variant=(\w)/)?.[1]).filter(Boolean))],tiktok_events:ttev,tiktok_with_hero_variant:tthv,openai:oai,console_errors:errs};
  console.log(JSON.stringify(out)); await c.close();
}
await run('/?h=a',true,'home A consent'); await run('/?h=b',true,'home B consent');
await run('/?h=a',false,'home A no-consent (banner untouched)',6000);
await run('/home-dark',true,'home-dark consent');
await run('/home-dark?h=b&utm_source=tiktok',true,'home-dark consent+utm');
await br.close();
