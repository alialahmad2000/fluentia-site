import { createRequire } from 'module';
const require = createRequire('/Users/dr.ali/projects/fluentia-lms/node_modules/');
const { chromium } = require('playwright'); const fs=require('fs');
const B='https://fluentia.academy';
async function get(u){for(let i=0;i<4;i++){try{const r=await fetch(u);if(r.ok)return await r.text()}catch(e){await new Promise(r=>setTimeout(r,1500))}}return ''}
const idx=await get(B+'/sitemap.xml'); let locs=[...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]); let urls=[];
for(const l of locs){ if(/sitemap.*\.xml$/.test(l)&&!/\/sitemap\.xml$/.test(l)||/sitemap-/.test(l)){const x=await get(l);urls.push(...[...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]))} else urls.push(l)}
urls=[...new Set([B+'/',...urls])].filter(u=>!/\.xml$/.test(u));
const pats={waitlist:/قائمة الانتظار/,iphone:/تطبيق الآيفون|تطبيق الايفون/,fee:/رسوم تأكيد الجدية/,vip:/VIP/i,telegram:/تيليجرام|Telegram/i,
 app:/آيفون|ايفون|آيباد|iPhone|iPad|App Store|آب ستور|Google Play|قوقل بلاي|تطبيق طلاقة|تطبيقات طلاقة|تطبيق الأكاديمية|تطبيقنا|Fluentia app|\bour apps?\b|native apps?|\bThe apps\b|للماك|macOS/i};
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const res={},errs=[];
async function one(u){for(let t=0;t<3;t++){const pg=await b.newPage();try{await pg.goto(u,{waitUntil:'load',timeout:45000});await pg.waitForTimeout(2000);
  await pg.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
  const txt=await pg.evaluate(()=>document.body.innerText); await pg.close(); if(txt.length<200)throw new Error('short '+txt.length); return txt}catch(e){await pg.close().catch(()=>{});if(t==2)return 'ERR '+String(e).slice(0,80)}}}
for(const u of urls){const t=await one(u); if(t.startsWith('ERR')){errs.push(u+' '+t);continue}
  const h={};for(const [k,re] of Object.entries(pats)){const g=new RegExp(re.source,re.flags.replace('g','')+'g');let m,a=[];while((m=g.exec(t))&&a.length<5)a.push(t.slice(Math.max(0,m.index-50),m.index+m[0].length+50).replace(/\s+/g,' '));if(a.length)h[k]=a}
  if(Object.keys(h).length)res[u]=h}
fs.writeFileSync('sweep.json',JSON.stringify({n:urls.length,errs,res},null,1));
const tot={};for(const h of Object.values(res))for(const k of Object.keys(h))tot[k]=(tot[k]||0)+1;
console.log('pages',urls.length,'errors',errs.length,'pages-with-hits per pattern',JSON.stringify(tot));
await b.close();
