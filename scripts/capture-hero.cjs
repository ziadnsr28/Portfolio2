const puppeteer = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const outputDir = path.resolve('C:/assignments/برتفوليو/docs/screenshots');
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

const SIZES = [
  { width: 375, height: 812, name: '375' },
  { width: 768, height: 1024, name: '768' },
  { width: 1440, height: 900, name: '1440' }
];

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') console.log('BROWSER ERROR:', msg.text());
  });

  // Capture for English and Arabic
  for (const lang of ['en', 'ar']) {
    for (const size of SIZES) {
      await page.setViewport({ width: size.width, height: size.height });
      await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });

      // Switch language in localStorage if needed
      await page.evaluate((targetLang) => {
        localStorage.setItem('language', targetLang);
        document.documentElement.setAttribute('lang', targetLang);
        document.documentElement.setAttribute('dir', targetLang === 'ar' ? 'rtl' : 'ltr');
      }, lang);

      // Reload to ensure full reactive hydration with desired language
      await page.reload({ waitUntil: 'networkidle0' });
      await new Promise(r => setTimeout(r, 800));

      // Verify no horizontal overflow
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      console.log(`[${lang.toUpperCase()} - ${size.name}px] Horizontal scroll: ${hasHorizontalScroll}`);

      // Capture screenshot of hero section specifically
      const heroEl = await page.$('#hero');
      const shotPath = path.join(outputDir, `hero-${lang}-${size.name}.png`);
      if (heroEl) {
        await heroEl.screenshot({ path: shotPath });
      } else {
        await page.screenshot({ path: shotPath });
      }
      console.log(`Saved screenshot -> ${shotPath}`);
    }
  }

  // Interactive mood check: hover on primary CTA triggers 'happy' mood
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await page.hover('#hero a[data-avatar-mood="happy"]');
  await new Promise(r => setTimeout(r, 200));
  const happyActive = await page.evaluate(() => {
    const happyEl = document.querySelector('[data-mood="happy"]');
    return happyEl ? window.getComputedStyle(happyEl).opacity === '1' : false;
  });
  console.log('CTA hover triggers happy mood:', happyActive);

  await browser.close();
  console.log('All 6 screenshots captured successfully!');
}

capture().catch(console.error);
