/**
 * scripts/assemble-character-layers.cjs
 *
 * Extracts and reconstructs isolated character layers from public/avatar/idle.webp & blink.webp
 * Output: assets-src/avatar/layers/<layer>.webp
 */

const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const fs = require('fs');
const path = require('path');

const PUBLIC_AVATAR = path.resolve('C:/assignments/برتفوليو/public/avatar');
const LAYERS_DIR = path.resolve('C:/assignments/برتفوليو/assets-src/avatar/layers');

if (!fs.existsSync(LAYERS_DIR)) fs.mkdirSync(LAYERS_DIR, { recursive: true });

async function buildLayers() {
  console.log('Loading base assets...');
  const idleImg = await sharp(path.join(PUBLIC_AVATAR, 'idle.webp')).raw().toBuffer({ resolveWithObject: true });
  const blinkImg = await sharp(path.join(PUBLIC_AVATAR, 'blink.webp')).raw().toBuffer({ resolveWithObject: true });
  const lookLeftImg = await sharp(path.join(PUBLIC_AVATAR, 'look-left.webp')).raw().toBuffer({ resolveWithObject: true });
  const lookRightImg = await sharp(path.join(PUBLIC_AVATAR, 'look-right.webp')).raw().toBuffer({ resolveWithObject: true });
  const happyImg = await sharp(path.join(PUBLIC_AVATAR, 'happy.webp')).raw().toBuffer({ resolveWithObject: true });
  const waveImg = await sharp(path.join(PUBLIC_AVATAR, 'wave.webp')).raw().toBuffer({ resolveWithObject: true });

  const w = idleImg.info.width;
  const h = idleImg.info.height;
  const numPixels = w * h;

  const idleData = idleImg.data;
  const blinkData = blinkImg.data;
  const happyData = happyImg.data;

  // Helper to clone full canvas buffer with zero alpha
  function createBlankCanvas() {
    return Buffer.alloc(numPixels * 4); // all 0
  }

  // --- LAYER 1: TORSO & SHOULDERS (Y >= 680) ---
  console.log('Generating Layer 1: Torso & Chest...');
  const torsoBuf = createBlankCanvas();
  // Cut line: Y = 680 with soft inpaint blend upward to Y = 650 under the neck
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (idleData[idx + 3] > 0) {
        if (y >= 680) {
          torsoBuf[idx] = idleData[idx];
          torsoBuf[idx + 1] = idleData[idx + 1];
          torsoBuf[idx + 2] = idleData[idx + 2];
          torsoBuf[idx + 3] = idleData[idx + 3];
        } else if (y >= 650 && x >= 360 && x <= 560) {
          // Inpaint neck root under chin so head tilting up does not reveal gap
          const alphaFade = Math.round(((y - 650) / 30) * idleData[idx + 3]);
          torsoBuf[idx] = idleData[idx];
          torsoBuf[idx + 1] = idleData[idx + 1];
          torsoBuf[idx + 2] = idleData[idx + 2];
          torsoBuf[idx + 3] = alphaFade;
        }
      }
    }
  }
  await sharp(torsoBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(LAYERS_DIR, 'torso.webp'));

  // --- LAYER 2: HEAD BASE (Jaw, Ears, Skin, Back Hair: Y < 680) ---
  console.log('Generating Layer 2: Head Base (Skin & Ears)...');
  const headBuf = createBlankCanvas();
  for (let y = 0; y < 685; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (idleData[idx + 3] > 0) {
        headBuf[idx] = idleData[idx];
        headBuf[idx + 1] = idleData[idx + 1];
        headBuf[idx + 2] = idleData[idx + 2];
        headBuf[idx + 3] = idleData[idx + 3];
      }
    }
  }
  // Soft feather at bottom of head neck cut (Y: 675 to 685)
  for (let y = 675; y < 685; y++) {
    const fade = (685 - y) / 10;
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      headBuf[idx + 3] = Math.round(headBuf[idx + 3] * fade);
    }
  }
  await sharp(headBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(LAYERS_DIR, 'head-base.webp'));

  // --- LAYER 3: PUPILS (Left & Right Pupils isolated for 2D cursor tracking) ---
  console.log('Generating Layer 3: Left & Right Pupils...');
  const pupilsBuf = createBlankCanvas();
  // Left eye pupil (viewer's left): X: 370-420, Y: 360-405
  // Right eye pupil (viewer's right): X: 475-525, Y: 360-405
  for (let y = 350; y < 420; y++) {
    for (let x = 360; x < 540; x++) {
      const idx = (y * w + x) * 4;
      const isLeftEye = x >= 370 && x <= 425;
      const isRightEye = x >= 470 && x <= 530;
      if (isLeftEye || isRightEye) {
        // Pupil is dark iris (lum < 160)
        const lum = 0.299 * idleData[idx] + 0.587 * idleData[idx + 1] + 0.114 * idleData[idx + 2];
        if (lum < 160 && idleData[idx + 3] > 100) {
          pupilsBuf[idx] = idleData[idx];
          pupilsBuf[idx + 1] = idleData[idx + 1];
          pupilsBuf[idx + 2] = idleData[idx + 2];
          pupilsBuf[idx + 3] = idleData[idx + 3];
        }
      }
    }
  }
  await sharp(pupilsBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 95, alphaQuality: 100 })
    .toFile(path.join(LAYERS_DIR, 'pupils.webp'));

  // --- LAYER 4: EYELIDS (From blink.webp for natural blink cycle) ---
  console.log('Generating Layer 4: Eyelids (Blink)...');
  const eyelidsBuf = createBlankCanvas();
  for (let y = 300; y < 460; y++) {
    for (let x = 310; x < 610; x++) {
      const idx = (y * w + x) * 4;
      // Pixel difference between blink and idle in eye zone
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
  await sharp(eyelidsBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(LAYERS_DIR, 'eyelids.webp'));

  // --- LAYER 5: MOUTH (Happy smile morph shape) ---
  console.log('Generating Layer 5: Mouth morph shape...');
  const mouthBuf = createBlankCanvas();
  for (let y = 490; y < 560; y++) {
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
  await sharp(mouthBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(path.join(LAYERS_DIR, 'mouth-happy.webp'));

  console.log('All character rig layers built successfully under assets-src/avatar/layers/');
}

buildLayers().catch(console.error);
