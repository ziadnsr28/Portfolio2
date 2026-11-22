const puppeteer = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const outputDir = path.resolve('C:/assignments/برتفوليو/docs/screenshots');
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

const MOODS = [
  'idle', 'blink', 'wink', 'happy', 'wow',
  'sleepy', 'look-left', 'look-right', 'shades',
  'wave', 'laptop'
];

async function run() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  // Listen for console messages to verify no errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('PAGE ERROR:', msg.text());
    }
  });

  console.log('Navigating to http://localhost:5173/avatar-test.html...');
  await page.goto('http://localhost:5173/avatar-test.html', { waitUntil: 'networkidle0' });

  // Wait 1s for initial assets
  await new Promise(r => setTimeout(r, 1000));

  console.log('Taking screenshot for each mood...');
  for (const mood of MOODS) {
    // Click the mood button corresponding to this mood
    await page.evaluate((targetMood) => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const btn = buttons.find(b => b.textContent && b.textContent.includes(targetMood.toUpperCase()));
      if (btn) btn.click();
    }, mood);

    // Wait 300ms for mood state & potential scene crossfade (250ms)
    await new Promise(r => setTimeout(r, 350));

    const shotPath = path.join(outputDir, `avatar-mood-${mood}.png`);
    await page.screenshot({ path: shotPath, fullPage: false });
    console.log(`Captured ${mood} -> ${shotPath}`);
  }

  await browser.close();
  console.log('All 11 mood screenshots captured successfully!');
}

run().catch(err => {
  console.error('Error taking screenshots:', err);
  process.exit(1);
});
