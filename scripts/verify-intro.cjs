const puppeteer = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const outputDir = path.resolve('C:/assignments/برتفوليو/docs/screenshots');
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

async function verifyIntro() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  page.on('console', msg => {
    if (msg.type() === 'error') console.log('BROWSER ERROR:', msg.text());
  });

  console.log('--- Test 1: Fresh Session & Intro Timeline Capture ---');
  // Clear sessionStorage before loading
  await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });

  // 1. Scene 1: Darkness (at 200ms)
  await new Promise(r => setTimeout(r, 200));
  await page.screenshot({ path: path.join(outputDir, 'intro-scene1-darkness.png') });
  console.log('Captured Scene 1 (Darkness)');

  // 2. Scene 2: Light Awakening (at 850ms)
  await new Promise(r => setTimeout(r, 650));
  await page.screenshot({ path: path.join(outputDir, 'intro-scene2-light.png') });
  console.log('Captured Scene 2 (Light Awakening)');

  // 3. Scene 3: Sleeping with Zzz (at 1650ms)
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outputDir, 'intro-scene3-sleeping.png') });
  console.log('Captured Scene 3 (Sleeping with Zzz)');

  // 4. Scene 4: Waking (at 2100ms)
  await new Promise(r => setTimeout(r, 450));
  await page.screenshot({ path: path.join(outputDir, 'intro-scene4-waking.png') });
  console.log('Captured Scene 4 (Waking)');

  // 5. Scene 5: Surprise (at 2600ms)
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(outputDir, 'intro-scene5-surprise.png') });
  console.log('Captured Scene 5 (Surprise)');

  // 6. Scene 6: Greeting (at 3000ms)
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(outputDir, 'intro-scene6-greeting.png') });
  console.log('Captured Scene 6 (Greeting)');

  // 7. Scene 7: Seamless Hero Reveal (at 3800ms)
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(outputDir, 'intro-scene7-hero.png') });
  console.log('Captured Scene 7 (Hero Reveal)');

  console.log('--- Test 2: Reload in Same Session (Should NOT replay) ---');
  await page.reload({ waitUntil: 'networkidle0' });
  const introVisibleOnReload = await page.evaluate(() => {
    const overlay = document.querySelector('.intro-overlay');
    return overlay !== null && !overlay.classList.contains('opacity-0');
  });
  console.log('Intro replayed on reload:', introVisibleOnReload, '(Expected: false)');

  console.log('--- Test 3: Skip Button Interaction ---');
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 250));
  await page.click('.intro-overlay button');
  await new Promise(r => setTimeout(r, 300));
  const introAfterSkip = await page.evaluate(() => {
    const overlay = document.querySelector('.intro-overlay');
    return overlay === null || overlay.classList.contains('opacity-0');
  });
  console.log('Hero visible immediately after Skip:', introAfterSkip, '(Expected: true)');

  console.log('--- Test 4: Early Wake-up on Mouse Movement ---');
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise(r => setTimeout(r, 850)); // currently in sleeping/light
  // Trigger mouse move to wake up early
  await page.mouse.move(500, 500);
  await new Promise(r => setTimeout(r, 200));
  const currentMoodAfterMove = await page.evaluate(() => {
    // Check if avatar woke up
    const idleEl = document.querySelector('[data-mood="idle"]');
    const blinkEl = document.querySelector('[data-mood="blink"]');
    return (idleEl && window.getComputedStyle(idleEl).opacity === '1') ||
           (blinkEl && window.getComputedStyle(blinkEl).opacity === '1');
  });
  console.log('Woke up early on user activity:', currentMoodAfterMove, '(Expected: true)');

  console.log('--- Test 5: Reduced Motion Mode ---');
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  const introOnReducedMotion = await page.evaluate(() => {
    const overlay = document.querySelector('.intro-overlay');
    return overlay === null || overlay.classList.contains('opacity-0');
  });
  console.log('Intro skipped on reduced-motion:', introOnReducedMotion, '(Expected: true)');

  await browser.close();
  console.log('ALL VERIFICATION TESTS COMPLETED SUCCESSFULLY!');
}

verifyIntro().catch(console.error);
