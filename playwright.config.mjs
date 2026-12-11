import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir: './tests/browser', workers: 1, timeout: 60000,
 use: { baseURL:'http://127.0.0.1:4173', browserName:'chromium', launchOptions:{channel:'chrome'}, reducedMotion:'reduce' },
 webServer: {command:'npm start',url:'http://127.0.0.1:4173',reuseExistingServer:false},
 reporter:[['list'],['html',{open:'never'}]]
});
