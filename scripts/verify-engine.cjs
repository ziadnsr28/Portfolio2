const puppeteer = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/puppeteer-core');

async function test() {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/avatar-test.html', { waitUntil: 'networkidle0' });

  const rects = await page.evaluate(async () => {
    const moods = ['idle', 'blink', 'wink', 'happy', 'wow', 'sleepy', 'look-left', 'look-right', 'shades', 'wave', 'laptop'];
    const results = [];
    const buttons = Array.from(document.querySelectorAll('button'));
    const avatar = document.querySelector('[role="img"]');

    for (const m of moods) {
      const btn = buttons.find(b => b.textContent && b.textContent.includes(m.toUpperCase()));
      if (btn) btn.click();
      await new Promise(r => setTimeout(r, 60));
      const rect = avatar.getBoundingClientRect();
      results.push({ mood: m, w: rect.width, h: rect.height, top: Math.round(rect.top), left: Math.round(rect.left) });
    }
    return results;
  });

  console.log('Bounding boxes across all moods (Layout Shift check):');
  console.log(rects);

  // Reduced motion test
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await new Promise(r => setTimeout(r, 100));
  const reducedMotionActive = await page.evaluate(() => {
    const avatar = document.querySelector('[role="img"]');
    return avatar.style.transform === 'none';
  });
  console.log('Reduced motion disables parallax transform:', reducedMotionActive);

  await browser.close();
}

test().catch(console.error);
