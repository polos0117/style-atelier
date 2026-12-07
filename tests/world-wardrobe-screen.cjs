'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const HOME=path.resolve(__dirname,'../..');
(async()=>{
 const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),file=path.join(HOME,decodeURIComponent(url.pathname));if(!file.startsWith(HOME+'/')){res.writeHead(403);return res.end();}fs.readFile(file,(err,b)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.json')?'application/json':file.endsWith('.css')?'text/css':'text/html');res.end(b);});});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 try{for(const [name,key] of [['element','he'],['sam','축융'],['city','seoul']]){
  const K=require(path.join(HOME,name+'-atelier/tools/prompt-pack.cjs')),card=K.cardOf(key),settings=K.initSettings(card,[]),slots=K.slots(card,[]).filter(s=>s.kind==='world');
  const records=slots.map(s=>K.recordOf(card,settings,s));if(name!=='city')records.push(K.recordOf(card,settings,slots[0],2));
  for(const rec of records){
   const ctx=await browser.newContext();await ctx.addInitScript(({store,value})=>{if(!sessionStorage.once){localStorage.setItem(store,value);sessionStorage.once='1';}},{store:(name==='sam'?'samguk':name)+'_studio_v1',value:JSON.stringify(rec.storage)});
   await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/'+name+'-atelier/prompt.html?card='+encodeURIComponent(key)+'&o=world&world='+rec.world);
   await page.waitForFunction(()=>window.AtelierStudio?.prompt());assert.equal(await page.evaluate(()=>window.AtelierStudio.prompt()),rec.prompt,name+' reload '+rec.world);
   if(await page.locator('[data-open="sil"]').count()) await page.locator('[data-open="sil"]').first().click();
   for(let step=0;step<7&&await page.locator('[data-wardrobe]').count()===0;step++) await page.locator('[data-next]').first().click();await page.selectOption('[data-wardrobe]','original');
   assert(!(await page.evaluate(()=>window.AtelierStudio.prompt())).includes('Construction and finish:'));
   await page.selectOption('[data-wardrobe]','auto');const text=await page.evaluate(()=>window.AtelierStudio.prompt());assert(text.includes('Construction and finish:'));
   await page.reload();await page.waitForFunction(()=>window.AtelierStudio?.prompt());assert.equal(await page.evaluate(()=>window.AtelierStudio.prompt()),text);
   if(await page.locator('[data-open="sil"]').count()) await page.locator('[data-open="sil"]').first().click();
   for(let step=0;step<7&&await page.locator('[data-wardrobe]').count()===0;step++) await page.locator('[data-next]').first().click();await page.locator('#panel [data-pick]').first().click();
   assert(!await page.evaluate(()=>{const s=window.AtelierStudio.state();return s.shots[s.card+'|'+s.world]?.wardrobe;}),'silhouette clears old garment snapshot');
   assert.deepEqual(errors,[]);await ctx.close();
  }
  console.log('PASS '+name+' wardrobe controls and frozen records: '+records.length);
 }
 const ctx=await browser.newContext();await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/bestiary-atelier/index.html?c=gumiho&w=lore');await page.waitForSelector('#world-wardrobe');
 const original=await page.locator('#world .prompt pre').textContent();await page.selectOption('#world-wardrobe','auto');const changed=await page.locator('#world .prompt pre').textContent();
 assert(changed.includes('Construction and finish:'));assert.equal(changed.replace(/\nConstruction and finish:[^\n]+/,''),original);
 await page.reload();await page.waitForSelector('#world-wardrobe');assert.equal(await page.locator('#world .prompt pre').textContent(),changed);
 await page.selectOption('#world-wardrobe','original');assert.equal(await page.locator('#world .prompt pre').textContent(),original);assert.deepEqual(errors,[]);await ctx.close();console.log('PASS bestiary wardrobe select, save, reload and reset');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
