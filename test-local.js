import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  
  await page.goto('http://localhost:5173');
  await page.waitForTimeout(3000);
  
  // check visibility of Technical Skills
  const isVisible = await page.evaluate(() => {
    const el = document.querySelector('#skills');
    const title = document.querySelector('#skills .section-title');
    return {
      sectionVisible: el ? window.getComputedStyle(el).visibility : 'null',
      titleVisible: title ? window.getComputedStyle(title).visibility : 'null',
      titleOpacity: title ? window.getComputedStyle(title).opacity : 'null',
      titleRect: title ? title.getBoundingClientRect() : null
    };
  });
  console.log('Visibility:', isVisible);
  
  await browser.close();
})();
