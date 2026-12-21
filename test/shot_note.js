const { chromium } = require('playwright-core'); const path=require('path'); const {pathToFileURL}=require('url');
(async()=>{
 const url=pathToFileURL(path.join(__dirname,'..','夜暄.html')).href;
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const p=await b.newPage({viewport:{width:1440,height:1000}});
 await p.goto(url+'#qimen',{waitUntil:'load'}); await p.waitForTimeout(600);
 const el=p.locator('#qmResult .method-note');
 await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
 const box=await el.boundingBox();
 await p.screenshot({path:path.join(__dirname,'shots','i-method-note.png'), clip:{x:box.x-20,y:box.y-110,width:Math.min(box.width+40,780),height:box.height+150}});
 await b.close();
})();
