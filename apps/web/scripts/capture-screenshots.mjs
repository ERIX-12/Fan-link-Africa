import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const output = path.join(root, 'screenshots');
const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
const routes = [
  ['home','/'],['discover','/discover'],['listing-detail','/discover/00000000-0000-4000-8000-000000000001'],
  ['login','/login'],['register','/register'],['supporter-dashboard','/dashboard'],
  ['supporter-bookings','/dashboard/bookings'],['supporter-saved','/dashboard/saved'],['supporter-profile','/dashboard/profile'],
  ['business-landing','/business'],['business-registration','/business/register'],['business-portal','/business/portal'],
  ['business-listings','/business/listings'],['business-bookings','/business/bookings'],['business-availability','/business/availability'],['business-insights','/business/insights'],
  ['partners-landing','/partners'],['partner-portal','/partners/portal'],['partner-campaigns','/partners/campaigns'],['partner-reports','/partners/reports'],
  ['admin-overview','/admin'],['admin-businesses','/admin/businesses'],['admin-listings','/admin/listings'],['admin-users','/admin/users'],
  ['admin-finance','/admin/finance'],['admin-support','/admin/support'],['admin-audit','/admin/audit'],['admin-partner-campaigns','/admin/partner-campaigns'],['admin-automation','/admin/automation'],['help-centre','/help'],
];
const viewports=[['desktop',{width:1440,height:1000},false],['mobile',{width:390,height:844},true]];
await mkdir(output,{recursive:true});
const launchOptions={headless:true,args:['--no-sandbox']};
if(process.env.CHROMIUM_PATH)launchOptions.executablePath=process.env.CHROMIUM_PATH;
const browser=await chromium.launch(launchOptions);
const results=[];const failures=[];
try{
 for(const [screen,route] of routes){
  for(const [viewportName,viewport,isMobile] of viewports){
   const context=await browser.newContext({viewport,isMobile,deviceScaleFactor:1});
   const page=await context.newPage();const pageErrors=[];
   page.on('pageerror',error=>pageErrors.push(error.message));
   let status=0;
   try{
    const response=await page.goto(new URL(route,baseUrl).toString(),{waitUntil:'domcontentloaded',timeout:15000});
    status=response?.status()??0;
    await page.waitForTimeout(500);
    await page.screenshot({path:path.join(output,screen+'-'+viewportName+'.png'),fullPage:true,animations:'disabled'});
    if(!response||status>=400)failures.push({screen,route,viewport:viewportName,status,error:'HTTP response failure'});
    if(pageErrors.length)failures.push({screen,route,viewport:viewportName,status,error:pageErrors.join(' | ')});
    results.push({screen,route,viewport:viewportName,status,title:await page.title(),file:screen+'-'+viewportName+'.png',pageErrors});
   }catch(error){failures.push({screen,route,viewport:viewportName,status,error:error instanceof Error?error.message:String(error)});}
   await context.close();
  }
 }
}finally{await browser.close();}
const manifest={baseUrl,generatedAt:new Date().toISOString(),screens:routes.length,viewports:viewports.map(v=>v[0]),results,failures};
await writeFile(path.join(output,'screenshots-manifest.json'),JSON.stringify(manifest,null,2));
console.log('Captured '+results.length+' screenshots across '+routes.length+' routes. Failures: '+failures.length);
for(const item of failures)console.error(item.route+' ('+item.viewport+') '+item.status+' '+item.error);
if(failures.length)process.exitCode=1;
