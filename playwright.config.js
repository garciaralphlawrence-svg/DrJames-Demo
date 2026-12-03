import { defineConfig } from '@playwright/test';
const PORT=4173;
export default defineConfig({testDir:'./tests',testMatch:/.*\.spec\.js/,timeout:60000,fullyParallel:true,workers:3,reporter:'list',use:{baseURL:`http://127.0.0.1:${PORT}/`,trace:'off',timezoneId:'America/New_York'},webServer:{command:`node scripts/serve.mjs ${PORT}`,url:`http://127.0.0.1:${PORT}/`,reuseExistingServer:true,timeout:20000},projects:[
  {name:'chromium-1440',use:{browserName:'chromium',viewport:{width:1440,height:900}}},
  {name:'chromium-360',use:{browserName:'chromium',viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:2}},
  {name:'chromium-390',use:{browserName:'chromium',viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}},
  {name:'webkit-1440',use:{browserName:'webkit',viewport:{width:1440,height:900}}},
  {name:'webkit-360',use:{browserName:'webkit',viewport:{width:360,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:2}},
  {name:'webkit-390',use:{browserName:'webkit',viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}}
]});
