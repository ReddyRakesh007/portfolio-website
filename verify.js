import puppeteer from 'puppeteer';

(async () => {
  console.log("Starting Puppeteer verification...");
  
  // Launch the browser
  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();
  
  // The Vite server is running locally. Give it plenty of time just in case.
  page.setDefaultNavigationTimeout(60000);

  const viewports = [
    { width: 375, height: 812, name: 'mobile-small' },
    { width: 768, height: 1024, name: 'tablet' },
    { width: 1024, height: 768, name: 'laptop-small' },
    { width: 1440, height: 900, name: 'desktop' }
  ];

  for (const vp of viewports) {
    console.log(`Testing viewport: ${vp.name} (${vp.width}x${vp.height})`);
    await page.setViewport({ width: vp.width, height: vp.height });
    
    // Go to the local development server
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
    
    // The portfolio has a preloader that takes about 1-2 seconds, and 3D assets to load.
    // Wait for 4 seconds to ensure everything is fully rendered and the preloader is gone.
    await new Promise(r => setTimeout(r, 4000));
    
    // Take a full page screenshot to verify there is no overflow
    const filename = `responsive-verify-${vp.name}.png`;
    await page.screenshot({ path: filename, fullPage: true });
    console.log(`Saved screenshot: ${filename}`);
  }

  await browser.close();
  console.log("Verification complete!");
})();
