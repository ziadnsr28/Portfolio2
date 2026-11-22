/**
 * scripts/capture-layered-avatar.cjs
 *
 * Captures screenshots of the LayeredAvatar test page and original idle
 * for visual comparison.
 */

const puppeteer = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUTPUT_DIR = path.resolve('C:/assignments/برتفوليو/docs');

async function capture() {
  console.log('Launching Chrome...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--window-size=1400,900'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 900 });

  console.log('Navigating to test page...');
  await page.goto('http://localhost:5174/layered-avatar-test.html', {
    waitUntil: 'networkidle0',
    timeout: 15000,
  });

  // Wait for images to load
  await page.waitForSelector('img[src*="torso"]', { timeout: 5000 });
  await new Promise(r => setTimeout(r, 2000)); // wait for all layers

  // Full page screenshot
  const fullPath = path.join(OUTPUT_DIR, 'layered-avatar-test-full.png');
  await page.screenshot({ path: fullPath, fullPage: true });
  console.log('Full page screenshot saved:', fullPath);

  // Just the layered avatar
  const avatarEl = await page.$('[role="img"]');
  if (avatarEl) {
    const avatarPath = path.join(OUTPUT_DIR, 'layered-avatar-isolated.png');
    await avatarEl.screenshot({ path: avatarPath });
    console.log('Isolated avatar screenshot saved:', avatarPath);
  }

  await browser.close();
  console.log('Done!');
}

capture().catch(console.error);
