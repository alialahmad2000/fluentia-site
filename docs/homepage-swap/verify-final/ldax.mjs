import { createRequire } from 'module';
const require = createRequire('/Users/dr.ali/projects/fluentia-lms/node_modules/');
const { chromium } = require('playwright'); const fs=require('fs');
const axeSrc=fs.readFileSync('/Users/dr.ali/.npm/_npx/73f94c5fc85ce598/node_modules/axe-core/axe.min.js','utf8');
const br = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const norm=s=>String(s).replace(/\s+/g,' ').trim();
for (const q of ['','?h=b']) for (const [w,h,mob] of [[390,844,true],[1440,900,false]]) {
  const c=await br.newContext({viewport:{width:w,height:h},isMobile:mob,deviceScaleFactor:mob?2:1}); const pg=await c.newPage(); const errs=[];
  pg.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,140))}); pg.on('pageerror',e=>errs.push(String(e).slice(0,140)));
  for(let k=0;k<4;k++){try{await pg.goto('https://fluentia.academy/'+q,{waitUntil:'load'});break}catch(e){await pg.waitForTimeout(1500)}}
  await pg.waitForTimeout(2500);
  await pg.evaluate(axeSrc);
  const v=await pg.evaluate(async()=>{const x=await axe.run(document,{resultTypes:['violations']});return x.violations.map(v=>[v.id,v.impact,v.nodes.length])});
  let ld=null;
  if(q===''&&w===390){
    ld=await pg.evaluate(()=>{const out=[];document.querySelectorAll('script[type="application/ld+json"]').forEach(s=>{try{out.push({ok:true,j:JSON.parse(s.textContent)})}catch(e){out.push({ok:false,err:String(e)})}});return out});
    const faq=[];const walk=o=>{if(Array.isArray(o))o.forEach(walk);else if(o&&typeof o==='object'){if([].concat(o['@type']||[]).includes('Question'))faq.push([o.name,o.acceptedAnswer&&o.acceptedAnswer.text]);Object.values(o).forEach(walk)}};
    ld.forEach(b=>b.ok&&walk(b.j));
    const dom=norm(await pg.evaluate(()=>document.body.textContent));
    // visible FAQ question list: summaries / buttons inside faq section
    const vis=await pg.evaluate(()=>[...document.querySelectorAll('#faq summary,#faq button,[id*=faq] summary,[id*=faq] button')].map(e=>e.textContent.replace(/\s+/g,' ').trim()));
    console.log(JSON.stringify({jsonld_blocks:ld.length,all_parse:ld.every(b=>b.ok),types:ld.map(b=>b.ok?(b.j['@type']||(b.j['@graph']||[]).map(x=>x['@type']).join('|')):'ERR'),
      faq_in_jsonld:faq.length,faq_q_in_dom:faq.filter(f=>dom.includes(norm(f[0]))).length,faq_a_in_dom:faq.filter(f=>dom.includes(norm(f[1]))).length,visible_faq_controls:vis.length,visible_faq:vis}));
  }
  console.log(JSON.stringify({page:'/'+q,viewport:w,axe_violations:v,serious_or_critical:v.filter(x=>['serious','critical'].includes(x[1])).length,console_errors:errs}));
  await c.close();
}
await br.close();
