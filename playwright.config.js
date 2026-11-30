const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({
 testDir:'./tests/e2e',
 fullyParallel:true,
 use:{baseURL:'http://127.0.0.1:8765',viewport:{width:1280,height:800},trace:'retain-on-failure',launchOptions:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{}},
 webServer:{command:'npm run serve',url:'http://127.0.0.1:8765',reuseExistingServer:!process.env.CI},
 reporter:process.env.CI?'github':'list'
});
