import fs from 'node:fs';
import { chromium } from 'playwright';
const {projects}=JSON.parse(fs.readFileSync('profile/config.json','utf8'));
fs.mkdirSync('profile/screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
for(const [i,[name,,url]] of projects.entries()){
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 try{
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
 if(!response?.ok())throw Error('HTTP '+response?.status());
 await page.waitForLoadState('networkidle',{timeout:10000}).catch(()=>{});
 // Use the static product view for NEXUS, since the cinematic video can be black in headless Chromium.
 if(name==='NEXUS'){
  await page.getByRole('button',{name:'Macro Still',exact:true}).click({timeout:10000});
  await page.waitForFunction(()=>{const img=document.querySelector('img[alt="Nexus AI Smart Cane Studio Product"]');return img?.complete&&img.naturalWidth>0;},undefined,{timeout:15000});
  await page.mouse.move(0,0);
 }
 await page.waitForTimeout(2000);
 await page.screenshot({path:'profile/screenshots/project-'+i+'.jpg',type:'jpeg',quality:75,animations:'disabled'});
 console.log('Captured '+name);
 }catch(e){console.warn('Could not capture '+name+': '+e.message)}finally{await page.close()}
}
}finally{await browser.close()}
