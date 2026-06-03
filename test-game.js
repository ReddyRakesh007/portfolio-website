import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.toString()));

  await page.goto('http://localhost:5173');
  console.log('Page loaded');
  
  // Wait for preloader to finish
  await new Promise(r => setTimeout(r, 2000));
  
  // Click start game
  console.log('Clicking start btn');
  await page.click('#start-btn').catch(e => console.log('Click error:', e.message));
  
  await new Promise(r => setTimeout(r, 1000));
  await browser.close();
})();
