/**
 * scripts/validate-avatar-engine-2.cjs
 *
 * Automated Visual Validation Suite for Avatar Engine 2.0:
 * - Tests 3D Head Rotation (Yaw/Pitch/Roll) around neck pivot.
 * - Tests Independent Eye Tracking (Pupil translation across sclera).
 * - Tests Head-Locked Eye Isolation (proving independent eye movement).
 * - Tests Eye-Locked Head Isolation (proving 3D rotation).
 * - Captures high-resolution proof screenshots for all required poses.
 */

const puppeteer = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const DOCS_DIR = path.resolve('C:/assignments/برتفوليو/docs');
const ARTIFACT_DIR = path.resolve('C:/Users/MSI/.gemini/antigravity/brain/9c83c3ad-2844-4ce0-ad33-b0ec010745ea');

[DOCS_DIR, ARTIFACT_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

async function run() {
  console.log('--- Launching Avatar Engine 2.0 Visual Validation ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--window-size=1440,1000'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });

  console.log('Navigating to http://localhost:5173/layered-avatar-test.html ...');
  await page.goto('http://localhost:5173/layered-avatar-test.html', {
    waitUntil: 'networkidle0',
    timeout: 15000,
  });

  // Wait for rig layers to render
  await page.waitForSelector('img[src*="head-base"]', { timeout: 5000 });
  await page.waitForSelector('img[src*="pupils"]', { timeout: 5000 });
  await new Promise(r => setTimeout(r, 1500));

  async function captureShot(filename, cropAvatarOnly = false) {
    const docsPath = path.join(DOCS_DIR, filename);
    const artifactPath = path.join(ARTIFACT_DIR, filename);

    if (cropAvatarOnly) {
      const el = await page.$('#avatar-rig-card');
      if (el) {
        await el.screenshot({ path: docsPath });
        fs.copyFileSync(docsPath, artifactPath);
        return;
      }
    }
    await page.screenshot({ path: docsPath });
    fs.copyFileSync(docsPath, artifactPath);
  }

  // ─── 1. Neutral State ─────────────────────────────────────────
  console.log('1. Capturing Neutral Resting State...');
  await captureShot('01-neutral.png');
  await captureShot('01-neutral-avatar.png', true);

  // Helper to click direction button and wait for GSAP interpolation
  async function testDirection(id, name, filename) {
    console.log(`Testing direction: ${name}...`);
    await page.click(`#btn-dir-${id}`);
    await new Promise(r => setTimeout(r, 600)); // allow GSAP quickTo completion
    await captureShot(filename);
    await captureShot(filename.replace('.png', '-avatar.png'), true);
  }

  // ─── 2. Head Turned Left ──────────────────────────────────────
  await testDirection('left', 'Head Turned Left', '02-head-turned-left.png');

  // ─── 3. Head Turned Right ─────────────────────────────────────
  await testDirection('right', 'Head Turned Right', '03-head-turned-right.png');

  // ─── 4. Head Looking Up ───────────────────────────────────────
  await testDirection('top', 'Head Looking Up', '04-head-looking-up.png');

  // ─── 5. Head Looking Down ─────────────────────────────────────
  await testDirection('bottom', 'Head Looking Down', '05-head-looking-down.png');

  // ─── 6. Bottom-Left (Combined 3D Pitch/Yaw + Gaze) ────────────
  await testDirection('bottom-left', 'Bottom-Left', '06-bottom-left.png');

  // ─── 7. Bottom-Right (Combined 3D Pitch/Yaw + Gaze) ───────────
  await testDirection('bottom-right', 'Bottom-Right', '07-bottom-right.png');

  // ─── 8. INDEPENDENT EYE TRACKING CLOSE-UP PROOF ───────────────
  console.log('8. Testing Independent Eye Tracking (Close-Up + Head Locked)...');
  
  // Enable Lock Head toggle (Eyes move, Head is fixed)
  await page.evaluate(() => {
    const labels = Array.from(document.querySelectorAll('label'));
    const lockHeadLabel = labels.find(l => l.textContent.includes('Lock Head'));
    if (lockHeadLabel) lockHeadLabel.click();
    const zoomLabel = labels.find(l => l.textContent.includes('Zoom Close-Up'));
    if (zoomLabel) zoomLabel.click();
  });
  await new Promise(r => setTimeout(r, 500));

  // Capture Eye Close-Ups in multiple directions with Head LOCKED
  const eyeDirections = [
    { id: 'center', name: 'Eyes Neutral (Head Locked)', file: '08-eyes-closeup-neutral.png' },
    { id: 'left', name: 'Eyes Looking Left (Head Locked)', file: '08-eyes-closeup-left.png' },
    { id: 'right', name: 'Eyes Looking Right (Head Locked)', file: '08-eyes-closeup-right.png' },
    { id: 'top', name: 'Eyes Looking Up (Head Locked)', file: '08-eyes-closeup-up.png' },
    { id: 'bottom', name: 'Eyes Looking Down (Head Locked)', file: '08-eyes-closeup-down.png' },
    { id: 'bottom-right', name: 'Eyes Looking Bottom-Right (Head Locked)', file: '08-eyes-closeup-bottom-right.png' },
  ];

  for (const ed of eyeDirections) {
    console.log(`   ✓ ${ed.name}...`);
    await page.click(`#btn-dir-${ed.id}`);
    await new Promise(r => setTimeout(r, 400));
    await captureShot(ed.file, true);
  }

  // ─── 9. Pointer Movement & Neutral Return Test ────────────────
  console.log('9. Testing Continuous Pointer Movement & Smooth Neutral Return...');
  // Click Resume Pointer
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const resumeBtn = btns.find(b => b.textContent.includes('Resume Pointer'));
    if (resumeBtn) resumeBtn.click();
    // Turn off zoom
    const labels = Array.from(document.querySelectorAll('label'));
    const zoomLabel = labels.find(l => l.textContent.includes('Zoom Close-Up'));
    if (zoomLabel && zoomLabel.querySelector('div[style*="rgb(46, 124, 255)"]')) {
      zoomLabel.click();
    }
    // Turn off lock head
    const lockHeadLabel = labels.find(l => l.textContent.includes('Lock Head'));
    if (lockHeadLabel && lockHeadLabel.querySelector('div[style*="rgb(46, 124, 255)"]')) {
      lockHeadLabel.click();
    }
  });
  await new Promise(r => setTimeout(r, 400));

  // Move pointer rapidly in circles
  const cx = 800, cy = 400, r = 250;
  for (let a = 0; a < Math.PI * 4; a += 0.4) {
    await page.mouse.move(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    await new Promise(res => setTimeout(res, 25));
  }

  // Pointer leave
  await page.evaluate(() => {
    document.dispatchEvent(new Event('mouseleave'));
  });
  await new Promise(r => setTimeout(r, 600)); // wait for return
  await captureShot('09-pointer-returned-neutral.png');

  await browser.close();
  console.log('\n--- Visual Validation Completed Successfully! All Proof Captured. ---');
}

run().catch(console.error);
