/**
 * scripts/assemble-clean-rig-layers.cjs
 *
 * Generates anatomically correct character layers:
 * 1. Torso: FULL body, shoulders (from y=460+), arms, chest, plus black collar inpaint under jaw
 * 2. Head-Base: ONLY hair, forehead, eyes, ears, jaw & beard (no shoulders, no chest)
 * 3. Eyelids: Clean blink overlay for 140ms blinks
 * 4. Mouth-Happy: Smile morph shape
 */

const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const fs = require('fs');
const path = require('path');

const PUBLIC_AVATAR = path.resolve('C:/assignments/برتفوليو/public/avatar');
const ASSETS_LAYERS = path.resolve('C:/assignments/برتفوليو/assets-src/avatar/layers');
const PUBLIC_LAYERS = path.resolve('C:/assignments/برتفوليو/public/avatar/layers');

[ASSETS_LAYERS, PUBLIC_LAYERS].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

async function buildCleanRig() {
  console.log('Loading base assets...');
  const idleImg = await sharp(path.join(PUBLIC_AVATAR, 'idle.webp')).raw().toBuffer({ resolveWithObject: true });
  const blinkImg = await sharp(path.join(PUBLIC_AVATAR, 'blink.webp')).raw().toBuffer({ resolveWithObject: true });
  const happyImg = await sharp(path.join(PUBLIC_AVATAR, 'happy.webp')).raw().toBuffer({ resolveWithObject: true });

  const w = idleImg.info.width;
  const h = idleImg.info.height;
  const numPixels = w * h;

  const idleData = idleImg.data;
  const blinkData = blinkImg.data;
  const happyData = happyImg.data;

  function createBlank() {
    return Buffer.alloc(numPixels * 4);
  }

  /**
   * Precise anatomical test: is pixel (x, y) part of the Head & Beard?
   * Head encompasses:
   * - Hair top: y from ~47 to 250, x in [320..630]
   * - Forehead & eyes & nose: y from 200 to 450, x in [330..600]
   * - Left ear: x in [325..365], y in [300..460]
   * - Right ear: x in [560..605], y in [300..495]
   * - Jawline & beard: curves from left ear (360, 470) down to chin (460, 545) and up to right ear (565, 495)
   * - NO shoulders or chest! (Shoulders start at x<340 and x>570 from y=450+)
   */
  function isHeadPixel(x, y) {
    if (y < 430) {
      // Exclude any outer shoulder pixels if any exist at this height
      if (x < 330 && y >= 400) return false;
      if (x > 610 && y >= 400) return false;
      return true;
    }
    if (y > 552) {
      // Bottom of chin is at y=545; definitely not head below 552
      return false;
    }
    // Jaw/beard contour:
    // Left side:
    if (x < 350) {
      return y <= 465; // left ear lobe
    }
    if (x > 575) {
      return y <= 495; // right ear lobe
    }
    // Parabolic jawline from x=350 to x=575:
    // Center at x=460, peak depth at y=548.
    // At x=350 (dx=-110): y <= 548 - (-1.1)^2 * 68 = 548 - 82 = 466
    // At x=575 (dx=+115): y <= 548 - (1.15)^2 * 40 = 548 - 53 = 495
    const dx = x - 460;
    const factor = dx < 0 ? (dx / 110) * (dx / 110) * 82 : (dx / 115) * (dx / 115) * 53;
    const jawBottomY = 548 - factor;
    return y <= jawBottomY;
  }

  // ─── 1. BUILD HEAD-BASE LAYER ─────────────────────────────────
  console.log('Generating Layer: Head Base (Strict Head & Beard)...');
  const headBuf = createBlank();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (idleData[idx + 3] > 0 && isHeadPixel(x, y)) {
        headBuf[idx] = idleData[idx];
        headBuf[idx + 1] = idleData[idx + 1];
        headBuf[idx + 2] = idleData[idx + 2];
        headBuf[idx + 3] = idleData[idx + 3];
      }
    }
  }

  // ─── 2. BUILD TORSO LAYER ─────────────────────────────────────
  // Torso MUST have the full shoulders, chest, arms, and body.
  // And to prevent any gap when head moves up/sideways:
  // Torso extends the dark collar upward under the beard (x: [360..560], y: [490..560])
  console.log('Generating Layer: Torso & Shoulders (Full Body + Collar Underlay)...');
  const torsoBuf = createBlank();

  // First: copy all pixels that are NOT head (the full body, full shoulders, arms, chest)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (idleData[idx + 3] > 0) {
        if (!isHeadPixel(x, y)) {
          // Definitely torso pixel
          torsoBuf[idx] = idleData[idx];
          torsoBuf[idx + 1] = idleData[idx + 1];
          torsoBuf[idx + 2] = idleData[idx + 2];
          torsoBuf[idx + 3] = idleData[idx + 3];
        } else {
          // Curved anatomical collar underlay matching the jawline curve
          const dx = x - 460;
          const factor = dx < 0 ? (dx / 110) * (dx / 110) * 82 : (dx / 115) * (dx / 115) * 53;
          const jawBottomY = 548 - factor;
          // Extend collar smoothly 14px upward behind chin without square steps
          if (x >= 390 && x <= 530 && y >= jawBottomY - 14 && y <= jawBottomY) {
            torsoBuf[idx] = Math.min(idleData[idx], 32);
            torsoBuf[idx + 1] = Math.min(idleData[idx + 1], 28);
            torsoBuf[idx + 2] = Math.min(idleData[idx + 2], 26);
            torsoBuf[idx + 3] = 255;
          }
        }
      }
    }
  }

  // ─── 3. BUILD EYELIDS LAYER ───────────────────────────────────
  console.log('Generating Layer: Eyelids (Blink)...');
  const eyelidsBuf = createBlank();
  for (let y = 290; y < 460; y++) {
    for (let x = 310; x < 610; x++) {
      const idx = (y * w + x) * 4;
      const dr = Math.abs(blinkData[idx] - idleData[idx]);
      const dg = Math.abs(blinkData[idx + 1] - idleData[idx + 1]);
      const db = Math.abs(blinkData[idx + 2] - idleData[idx + 2]);
      if (dr > 25 || dg > 25 || db > 25) {
        eyelidsBuf[idx] = blinkData[idx];
        eyelidsBuf[idx + 1] = blinkData[idx + 1];
        eyelidsBuf[idx + 2] = blinkData[idx + 2];
        eyelidsBuf[idx + 3] = blinkData[idx + 3];
      }
    }
  }

  // ─── 4. BUILD MOUTH-HAPPY LAYER ───────────────────────────────
  console.log('Generating Layer: Mouth-Happy...');
  const mouthBuf = createBlank();
  for (let y = 490; y < 540; y++) {
    for (let x = 380; x < 550; x++) {
      const idx = (y * w + x) * 4;
      const dr = Math.abs(happyData[idx] - idleData[idx]);
      const dg = Math.abs(happyData[idx + 1] - idleData[idx + 1]);
      const db = Math.abs(happyData[idx + 2] - idleData[idx + 2]);
      if (dr > 30 || dg > 30 || db > 30) {
        mouthBuf[idx] = happyData[idx];
        mouthBuf[idx + 1] = happyData[idx + 1];
        mouthBuf[idx + 2] = happyData[idx + 2];
        mouthBuf[idx + 3] = happyData[idx + 3];
      }
    }
  }

  // Save all layers to both assets-src and public
  const layers = [
    { name: 'torso.webp', buf: torsoBuf, quality: 92 },
    { name: 'head-base.webp', buf: headBuf, quality: 92 },
    { name: 'eyelids.webp', buf: eyelidsBuf, quality: 90 },
    { name: 'mouth-happy.webp', buf: mouthBuf, quality: 90 },
  ];

  for (const layer of layers) {
    const assetPath = path.join(ASSETS_LAYERS, layer.name);
    const publicPath = path.join(PUBLIC_LAYERS, layer.name);

    await sharp(layer.buf, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality: layer.quality, alphaQuality: 100 })
      .toFile(assetPath);

    fs.copyFileSync(assetPath, publicPath);
    const size = fs.statSync(publicPath).size;
    console.log(`✓ Saved ${layer.name} (${size} bytes)`);
  }

  console.log('\nAll layers cleanly assembled without horizontal seams or artificial gaps!');
}

buildCleanRig().catch(console.error);
