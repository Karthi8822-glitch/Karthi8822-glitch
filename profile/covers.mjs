import fs from 'node:fs';
import { chromium } from 'playwright';
const queries=['Chennai Metro train station','SQL query editor screenshot','smart walking stick ultrasonic sensor blind','coffee cup roasted coffee beans'];
const dir='profile/covers';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
const credits=[];
const clean=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
try{
for(const [i,q] of queries.entries()){
try{
const api=new URL('https://commons.wikimedia.org/w/api.php');
api.search=new URLSearchParams({action:'query',generator:'search',gsrsearch:q+' filetype:bitmap',gsrnamespace:'6',gsrlimit:'15',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'1000',format:'json'});
const res=await fetch(api,{headers:{'User-Agent':'Karthi8822-glitch profile cover generator (https://github.com/Karthi8822-glitch)'}});
if(!res.ok)throw Error('Commons HTTP '+res.status);
const data=await res.json();
const candidates=Object.values(data.query?.pages||{}).sort((a,b)=>a.index-b.index);
let done=false;
for(const p of candidates){
const a=p.imageinfo?.[0],m=a?.extmetadata||{},license=clean(m.LicenseShortName?.value);
if(!a?.thumburl||! /^(CC BY(?:-SA)? [\d.]+|CC0|Public domain)$/i.test(license))continue;
const page=await browser.newPage({viewport:{width:1000,height:563}});
try{
const response=await page.goto(a.thumburl,{timeout:25000});if(!response?.ok())continue;
await page.evaluate(()=>{document.body.style.cssText='margin:0;background:#140a0b';const im=document.querySelector('img');if(!im)throw Error('Not an image');im.style.cssText='display:block;width:100vw;height:100vh;object-fit:cover;margin:0';});
await page.screenshot({path:dir+'/project-'+i+'.jpg',type:'jpeg',quality:80});
credits.push({index:i,title:p.title,author:clean(m.Artist?.value),license,licenseUrl:m.LicenseUrl?.value||'',source:a.descriptionurl});done=true;break;
}catch(e){console.warn(e.message)}finally{await page.close()}
}
if(!done)console.warn('No eligible cover for '+q);
}catch(e){console.warn(q+': '+e.message)}
}
}finally{await browser.close()}
fs.writeFileSync(dir+'/credits.json',JSON.stringify(credits,null,2));
