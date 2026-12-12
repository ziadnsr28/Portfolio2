/**
 * scripts/build-avatar-rig-2.cjs
 *
 * Master layer builder for Avatar Engine 2.0:
 * 1. torso.webp: Full body, crossed arms, shoulders, with generous dark collar/neck underlay (up to y=490)
 * 2. head-base.webp: Hair, forehead, ears, nose, jaw, beard, and clean eye socket sclera
 * 3. pupils.webp: High-precision left & right pupils/irises isolated with alpha antialiasing
 * 4. eyelids.webp: Clean blink overlay (closes over eyes)
 * 5. mouth-happy.webp: Smile morph overlay
 */

const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const fs = require('fs');
const path = require('path');

const ORIGINALS_DIR = path.resolve('C:/assignments/برتفوليو/assets-src/avatar/originals');
const PUBLIC_AVATAR = path.resolve('C:/assignments/برتفوليو/public/avatar');
const ASSETS_LAYERS = path.resolve('C:/assignments/برتفوليو/assets-src/avatar/layers');
const PUBLIC_LAYERS = path.resolve('C:/assignments/برتفوليو/public/avatar/layers');

[ASSETS_LAYERS, PUBLIC_LAYERS].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

async function buildAllLayers() {
  console.log('--- Building Avatar Engine 2.0 Clean Layers ---');

  const idleImg = await sharp(path.join(PUBLIC_AVATAR, 'idle.webp')).raw().toBuffer({ resolveWithObject: true });
  const blinkImg = await sharp(path.join(PUBLIC_AVATAR, 'blink.webp')).raw().toBuffer({ resolveWithObject: true });
  const happyImg = await sharp(path.join(PUBLIC_AVATAR, 'happy.webp')).raw().toBuffer({ resolveWithObject: true });
  const lookLeftImg = await sharp(path.join(PUBLIC_AVATAR, 'look-left.webp')).raw().toBuffer({ resolveWithObject: true });
  const lookRightImg = await sharp(path.join(PUBLIC_AVATAR, 'look-right.webp')).raw().toBuffer({ resolveWithObject: true });

  const w = idleImg.info.width;
  const h = idleImg.info.height;
  const numPixels = w * h;

  const idleData = idleImg.data;
  const blinkData = blinkImg.data;
  const happyData = happyImg.data;
  const leftData = lookLeftImg.data;
  const rightData = lookRightImg.data;

  function createBlank() {
    return Buffer.alloc(numPixels * 4);
  }

  // --- Anatomical boundary definition ---
  function isHeadPixel(x, y) {
    if (y < 430) {
      if (x < 330 && y >= 400) return false;
      if (x > 610 && y >= 400) return false;
      return true;
    }
    if (y > 552) return false;
    if (x < 350) return y <= 465;
    if (x > 575) return y <= 495;

    const dx = x - 460;
    const factor = dx < 0 ? (dx / 110) * (dx / 110) * 82 : (dx / 115) * (dx / 115) * 53;
    const jawBottomY = 548 - factor;
    return y <= jawBottomY;
  }

  // ─── 1. BUILD TORSO LAYER (with 45px collar/neck underlay) ───────────
  console.log('1. Building torso.webp (with generous underlay behind chin)...');
  const torsoBuf = createBlank();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (idleData[idx + 3] > 0) {
        if (!isHeadPixel(x, y)) {
          torsoBuf[idx] = idleData[idx];
          torsoBuf[idx + 1] = idleData[idx + 1];
          torsoBuf[idx + 2] = idleData[idx + 2];
          torsoBuf[idx + 3] = idleData[idx + 3];
        } else {
          // Curved underlay behind the chin: extends 45px upward into the neck zone
          const dx = x - 460;
          const factor = dx < 0 ? (dx / 110) * (dx / 110) * 82 : (dx / 115) * (dx / 115) * 53;
          const jawBottomY = 548 - factor;
          if (x >= 370 && x <= 550 && y >= jawBottomY - 45 && y <= jawBottomY) {
            torsoBuf[idx] = Math.min(idleData[idx], 28);
            torsoBuf[idx + 1] = Math.min(idleData[idx + 1], 24);
            torsoBuf[idx + 2] = Math.min(idleData[idx + 2], 24);
            torsoBuf[idx + 3] = 255;
          }
        }
      }
    }
  }

  // ─── 2. BUILD PUPILS & SCLERA EYE SOCKETS ────────────────────────────
  console.log('2. Extracting pupils and inpainting eye sclera on head-base...');
  const headBuf = createBlank();
  const pupilsBuf = createBlank();

  // First copy all head pixels into headBuf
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

  // Define pupil regions:
  // Left eye (viewer left): pupil center ~ (424, 407), radius ~ 12px
  // Right eye (viewer right): pupil center ~ (475, 393), radius ~ 11px
  const eyeZones = [
    {
      name: 'left',
      cx: 424,
      cy: 407,
      rx: 12.5,
      ry: 13,
      // Sclera color sample from surrounding eye white
      scleraR: 88,
      scleraG: 68,
      scleraB: 72,
    },
    {
      name: 'right',
      cx: 475,
      cy: 393,
      rx: 11.5,
      ry: 11.5,
      // Sclera color sample from surrounding eye white
      scleraR: 92,
      scleraG: 62,
      scleraB: 50,
    }
  ];

  for (const ez of eyeZones) {
    const xMin = Math.floor(ez.cx - ez.rx - 4);
    const xMax = Math.ceil(ez.cx + ez.rx + 4);
    const yMin = Math.floor(ez.cy - ez.ry - 4);
    const yMax = Math.ceil(ez.cy + ez.ry + 4);

    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const idx = (y * w + x) * 4;
        const dx = (x - ez.cx) / ez.rx;
        const dy = (y - ez.cy) / ez.ry;
        const distSq = dx * dx + dy * dy;

        if (distSq <= 1.45) {
          const r = idleData[idx];
          const g = idleData[idx + 1];
          const b = idleData[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;

          // Pupil / Iris pixels
          if (lum < 65 && idleData[idx + 3] > 100) {
            let alpha = 255;
            if (distSq > 1.0) {
              alpha = Math.round(255 * (1.45 - distSq) / 0.45);
            }

            // Copy to pupils layer
            pupilsBuf[idx] = r;
            pupilsBuf[idx + 1] = g;
            pupilsBuf[idx + 2] = b;
            pupilsBuf[idx + 3] = alpha;

            // In headBuf, inpaint with smooth sclera tone
            headBuf[idx] = ez.scleraR;
            headBuf[idx + 1] = ez.scleraG;
            headBuf[idx + 2] = ez.scleraB;
          }
        }
      }
    }
  }

  // ─── 3. BUILD EYELIDS LAYER ──────────────────────────────────────────
  console.log('3. Building eyelids.webp (clean 140ms blink overlay)...');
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

  // ─── 4. BUILD MOUTH-HAPPY LAYER ──────────────────────────────────────
  console.log('4. Building mouth-happy.webp...');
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

  // Save all 5 layers to both assets-src and public
  const layers = [
    { name: 'torso.webp', buf: torsoBuf, quality: 92 },
    { name: 'head-base.webp', buf: headBuf, quality: 92 },
    { name: 'pupils.webp', buf: pupilsBuf, quality: 95 },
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

  console.log('\n--- Master Layer Generation Complete! ---');
}

buildAllLayers().catch(console.error);
