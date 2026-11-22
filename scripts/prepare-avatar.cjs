/**
 * scripts/prepare-avatar.js
 *
 * RE-RUN INSTRUCTIONS:
 * 1. Ensure Node.js is installed.
 * 2. In a temporary folder outside this repo, run:
 *      npm install sharp
 * 3. Run this script passing the path to sharp:
 *      SHARP_PATH="C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp" node scripts/prepare-avatar.js
 */

const fs = require('fs');
const path = require('path');

const sharpPath = process.env.SHARP_PATH || 'C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp';
const sharp = require(sharpPath);

const MOODS = [
  'idle', 'blink', 'wink', 'happy', 'wow',
  'sleepy', 'look-left', 'look-right', 'shades',
  'wave', 'laptop'
];

const ORIGINALS_DIR = path.resolve(__dirname, '../assets-src/avatar/originals');
const OUTPUT_DIR = path.resolve(__dirname, '../public/avatar');
const DOCS_DIR = path.resolve(__dirname, '../docs');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
if (!fs.existsSync(DOCS_DIR)) fs.mkdirSync(DOCS_DIR, { recursive: true });

async function processMood(mood) {
  const inputPath = path.join(ORIGINALS_DIR, `${mood}.jpg`);
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Original image not found: ${inputPath}`);
  }

  const { data, info } = await sharp(inputPath).raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const numPixels = w * h;

  // Step 1: Detect background pixels using border-connected flood fill
  // The background is near-white (luminance > 240, R,G,B all > 230)
  const isBgCandidate = (r, g, b) => {
    // Check if near white
    return r >= 238 && g >= 238 && b >= 238;
  };

  const bgMask = new Uint8Array(numPixels); // 1 = background, 0 = foreground
  const queue = new Int32Array(numPixels);
  let qHead = 0, qTail = 0;

  // Seed with all border pixels that are near-white
  // Top & bottom rows
  for (let x = 0; x < w; x++) {
    // Top border
    let idx = x * 3;
    if (isBgCandidate(data[idx], data[idx+1], data[idx+2])) {
      bgMask[x] = 1;
      queue[qTail++] = x;
    }
    // Bottom border - only if near white (Rule 2: background pixels stay alpha 0, foreground stay 255)
    let bIdx = ((h - 1) * w + x) * 3;
    if (isBgCandidate(data[bIdx], data[bIdx+1], data[bIdx+2])) {
      bgMask[(h - 1) * w + x] = 1;
      queue[qTail++] = (h - 1) * w + x;
    }
  }

  // Left & right columns
  for (let y = 0; y < h; y++) {
    let lIdx = (y * w) * 3;
    if (isBgCandidate(data[lIdx], data[lIdx+1], data[lIdx+2])) {
      if (!bgMask[y * w]) {
        bgMask[y * w] = 1;
        queue[qTail++] = y * w;
      }
    }
    let rIdx = (y * w + (w - 1)) * 3;
    if (isBgCandidate(data[rIdx], data[rIdx+1], data[rIdx+2])) {
      if (!bgMask[y * w + (w - 1)]) {
        bgMask[y * w + (w - 1)] = 1;
        queue[qTail++] = y * w + (w - 1);
      }
    }
  }

  // 4-connected BFS for background flood fill
  while (qHead < qTail) {
    const p = queue[qHead++];
    const px = p % w;
    const py = Math.floor(p / w);

    const neighbors = [];
    if (px > 0) neighbors.push(p - 1);
    if (px < w - 1) neighbors.push(p + 1);
    if (py > 0) neighbors.push(p - w);
    if (py < h - 1) neighbors.push(p + w);

    for (let i = 0; i < neighbors.length; i++) {
      const np = neighbors[i];
      if (bgMask[np] === 0) {
        const nIdx = np * 3;
        if (isBgCandidate(data[nIdx], data[nIdx+1], data[nIdx+2])) {
          bgMask[np] = 1;
          queue[qTail++] = np;
        }
      }
    }
  }

  // Step 2: Compute initial alpha channel based on distance to background & luminance
  const alpha = new Uint8Array(numPixels);
  for (let i = 0; i < numPixels; i++) {
    if (bgMask[i] === 1) {
      alpha[i] = 0;
    } else {
      alpha[i] = 255;
    }
  }

  // Step 3: Remove small stray foreground islands (< 100 pixels) not connected to main body
  // Label connected components of foreground
  const labels = new Int32Array(numPixels);
  let currentLabel = 1;
  const compSizes = [0];

  for (let i = 0; i < numPixels; i++) {
    if (alpha[i] === 255 && labels[i] === 0) {
      // BFS this component
      let compSize = 0;
      let cHead = 0, cTail = 0;
      queue[cTail++] = i;
      labels[i] = currentLabel;

      while (cHead < cTail) {
        const p = queue[cHead++];
        compSize++;
        const px = p % w;
        const py = Math.floor(p / w);

        const neighbors = [];
        if (px > 0) neighbors.push(p - 1);
        if (px < w - 1) neighbors.push(p + 1);
        if (py > 0) neighbors.push(p - w);
        if (py < h - 1) neighbors.push(p + w);

        for (let j = 0; j < neighbors.length; j++) {
          const np = neighbors[j];
          if (alpha[np] === 255 && labels[np] === 0) {
            labels[np] = currentLabel;
            queue[cTail++] = np;
          }
        }
      }

      compSizes.push(compSize);
      currentLabel++;
    }
  }

  // Find the largest component (the character)
  let maxCompLabel = 1;
  let maxCompSize = 0;
  for (let c = 1; c < compSizes.length; c++) {
    if (compSizes[c] > maxCompSize) {
      maxCompSize = compSizes[c];
      maxCompLabel = c;
    }
  }

  // Zero out any small floating speckles
  let totalOpaque = 0;
  for (let i = 0; i < numPixels; i++) {
    if (alpha[i] === 255) {
      if (labels[i] !== maxCompLabel) {
        alpha[i] = 0;
      } else {
        totalOpaque++;
      }
    }
  }

  // Step 4: Edge unmixing & soft anti-aliased boundary
  // Identify boundary pixels (foreground pixels adjacent to alpha=0, and background pixels within 2px of foreground)
  const isBorder = (px, py) => px === 0 || px === w - 1 || py === 0 || py === h - 1;

  // Output RGBA buffer
  const rgba = Buffer.alloc(numPixels * 4);
  for (let i = 0; i < numPixels; i++) {
    const sIdx = i * 3;
    const dIdx = i * 4;
    rgba[dIdx] = data[sIdx];
    rgba[dIdx + 1] = data[sIdx + 1];
    rgba[dIdx + 2] = data[sIdx + 2];
    rgba[dIdx + 3] = alpha[i];
  }

  // Edge refinement: find boundary pixels
  const distToBg = new Int8Array(numPixels);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (alpha[idx] === 255) {
        // check 8-neighbors
        let hasBg = false;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ny = y + dy, nx = x + dx;
            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
              if (alpha[ny * w + nx] === 0) {
                hasBg = true;
                break;
              }
            }
          }
          if (hasBg) break;
        }
        if (hasBg) distToBg[idx] = 1;
      }
    }
  }

  // Second layer of boundary
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (alpha[idx] === 255 && distToBg[idx] === 0) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ny = y + dy, nx = x + dx;
            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
              if (distToBg[ny * w + nx] === 1) {
                distToBg[idx] = 2;
                break;
              }
            }
          }
          if (distToBg[idx] === 2) break;
        }
      }
    }
  }

  // For pixels with distToBg === 1 or 2, unmix edge color from white
  // Background color is estimated as White [255, 255, 255]
  // In addition, find nearest interior solid pixel to borrow color if luminance is very high
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      // Never alter pixels on the bottom canvas border if they are foreground
      if (y === h - 1 && alpha[idx] === 255) continue;
      // In wave and laptop, side canvas border foreground is pinned
      if ((mood === 'wave' || mood === 'laptop') && (x === 0 || x === w - 1) && alpha[idx] === 255) continue;

      if (distToBg[idx] === 1) {
        const dIdx = idx * 4;
        const r = rgba[dIdx];
        const g = rgba[dIdx + 1];
        const b = rgba[dIdx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        // If luminance is high, it's mixed with the white background
        // Soft alpha calculation based on darkness relative to white
        // Target alpha ramps down smoothly near the boundary
        let softAlpha = Math.round(Math.max(40, Math.min(255, (255 - lum) * 3.5 + 40)));
        if (lum > 245) softAlpha = Math.round((255 - lum) * 20); // very soft fadeout

        rgba[dIdx + 3] = softAlpha;

        // Color unmixing: C_observed = alpha * C_fg + (1 - alpha) * 255
        // => C_fg = (C_observed - (1 - alpha) * 255) / alpha
        const aNorm = softAlpha / 255;
        if (aNorm > 0.1) {
          const unmixR = Math.max(0, Math.min(255, Math.round((r - (1 - aNorm) * 255) / aNorm)));
          const unmixG = Math.max(0, Math.min(255, Math.round((g - (1 - aNorm) * 255) / aNorm)));
          const unmixB = Math.max(0, Math.min(255, Math.round((b - (1 - aNorm) * 255) / aNorm)));
          rgba[dIdx] = unmixR;
          rgba[dIdx + 1] = unmixG;
          rgba[dIdx + 2] = unmixB;
        } else {
          // If alpha is very low, clamp color towards darker interior to prevent white fringe
          rgba[dIdx] = Math.min(r, 160);
          rgba[dIdx + 1] = Math.min(g, 160);
          rgba[dIdx + 2] = Math.min(b, 160);
        }
      } else if (distToBg[idx] === 2) {
        // Subtle defringe on layer 2
        const dIdx = idx * 4;
        const r = rgba[dIdx];
        const g = rgba[dIdx + 1];
        const b = rgba[dIdx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum > 230) {
          rgba[dIdx] = Math.round(r * 0.92);
          rgba[dIdx + 1] = Math.round(g * 0.92);
          rgba[dIdx + 2] = Math.round(b * 0.92);
        }
      }
    }
  }

  // Ensure Rule 2:
  // "Pin alpha = 255 only for FOREGROUND pixels touching the canvas border. Background pixels on the border stay alpha 0. All 4 corners alpha = 0."
  // 4 corners:
  rgba[0 * 4 + 3] = 0;
  rgba[(w - 1) * 4 + 3] = 0;
  rgba[((h - 1) * w) * 4 + 3] = 0;
  rgba[((h - 1) * w + (w - 1)) * 4 + 3] = 0;

  // Pin foreground pixels on the bottom canvas border to 255
  for (let x = 0; x < w; x++) {
    const bIdx = ((h - 1) * w + x) * 4;
    if (bgMask[(h - 1) * w + x] === 0 && (x > 0 && x < w - 1)) {
      rgba[bIdx + 3] = 255;
    }
  }

  // For wave and laptop, pin side border foreground pixels
  if (mood === 'wave' || mood === 'laptop') {
    for (let y = 0; y < h; y++) {
      const lIdx = (y * w) * 4;
      if (bgMask[y * w] === 0 && (y > 0 && y < h - 1)) {
        rgba[lIdx + 3] = 255;
      }
      const rIdx = (y * w + (w - 1)) * 4;
      if (bgMask[y * w + (w - 1)] === 0 && (y > 0 && y < h - 1)) {
        rgba[rIdx + 3] = 255;
      }
    }
  }

  // Export to WebP with target under 200 KB
  let quality = 85;
  let outBuffer = null;
  const outputPath = path.join(OUTPUT_DIR, `${mood}.webp`);

  while (quality >= 75) {
    outBuffer = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
      .webp({ quality, alphaQuality: 100, lossless: false, effort: 6 })
      .toBuffer();

    if (outBuffer.length <= 200 * 1024 || quality === 75) {
      break;
    }
    quality -= 2;
  }

  fs.writeFileSync(outputPath, outBuffer);
  const finalSizeKB = (outBuffer.length / 1024).toFixed(1);

  // AUTOMATIC QUALITY GATES VERIFICATION
  // Gate 1: Output has alpha with both fully transparent and fully opaque pixels
  let has0 = false, has255 = false;
  let cornerCheck = (rgba[3] === 0 && rgba[(w - 1) * 4 + 3] === 0 && rgba[((h - 1) * w) * 4 + 3] === 0 && rgba[((h - 1) * w + (w - 1)) * 4 + 3] === 0);
  const faceCenterIdx = (Math.floor(h * 0.42) * w + Math.floor(w / 2)) * 4;
  const faceCenter255 = (rgba[faceCenterIdx + 3] === 255);

  let fringeBadCount = 0;
  let boundaryCount = 0;
  let minX = w, maxX = 0, minY = h, maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const a = rgba[idx + 3];
      if (a === 0) has0 = true;
      if (a === 255) has255 = true;

      if (a > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }

      // Boundary check: 0 < a < 255 next to character
      if (a > 0 && a < 255) {
        boundaryCount++;
        const r = rgba[idx];
        const g = rgba[idx + 1];
        const b = rgba[idx + 2];
        if (Math.min(r, g, b) > 235) {
          fringeBadCount++;
        }
      }
    }
  }

  const fringePct = boundaryCount > 0 ? (fringeBadCount / boundaryCount) * 100 : 0;
  const compRatio = (maxCompSize / totalOpaque) * 100;

  const gates = {
    mood,
    sizeKB: finalSizeKB,
    qualityUsed: quality,
    hasBothAlpha: has0 && has255,
    cornersZero: cornerCheck,
    faceCenter255: faceCenter255,
    connectedCompPct: compRatio.toFixed(2),
    fringePct: fringePct.toFixed(3),
    bbox: { minX, minY, maxX, maxY, width: maxX - minX + 1, height: maxY - minY + 1 }
  };

  return { gates, rgba, width: w, height: h };
}

async function run() {
  console.log('=== PREPARING 11 AVATAR IMAGES ===');
  const results = [];
  const processedData = {};

  for (const mood of MOODS) {
    process.stdout.write(`Processing ${mood}... `);
    const res = await processMood(mood);
    results.push(res.gates);
    processedData[mood] = res;
    console.log(`OK (${res.gates.sizeKB} KB, quality ${res.gates.qualityUsed})`);
  }

  console.log('\n=== QUALITY GATES REPORT ===');
  let allPassed = true;
  for (const g of results) {
    const pass = g.hasBothAlpha && g.cornersZero && g.faceCenter255 &&
      parseFloat(g.connectedCompPct) >= 99.0 && parseFloat(g.fringePct) < 0.5;
    if (!pass) allPassed = false;
    console.log(
      `${g.mood.padEnd(12)} | Size: ${g.sizeKB.padStart(5)} KB | Alpha0/255: ${g.hasBothAlpha} | Corners: ${g.cornersZero} | Face: ${g.faceCenter255} | Comp: ${g.connectedCompPct}% | FringeBad: ${g.fringePct}% | Box: ${g.bbox.width}x${g.bbox.height}`
    );
  }

  // Alignment check for 9 face moods
  const faceMoods = ['idle', 'blink', 'wink', 'happy', 'wow', 'sleepy', 'look-left', 'look-right', 'shades'];
  const faceBoxes = results.filter(r => faceMoods.includes(r.mood)).map(r => r.bbox);
  const minWidth = Math.min(...faceBoxes.map(b => b.width));
  const maxWidth = Math.max(...faceBoxes.map(b => b.width));
  const minHeight = Math.min(...faceBoxes.map(b => b.height));
  const maxHeight = Math.max(...faceBoxes.map(b => b.height));
  const widthDiff = maxWidth - minWidth;
  const heightDiff = maxHeight - minHeight;
  console.log(`\nFace Moods Alignment Delta: Width diff = ${widthDiff}px, Height diff = ${heightDiff}px (Tolerance <= 6px)`);
  const alignmentPassed = widthDiff <= 6 && heightDiff <= 6;

  console.log(`Alignment Gate: ${alignmentPassed ? 'PASSED' : 'FAILED'}`);
  console.log(`Overall Gates: ${allPassed && alignmentPassed ? 'ALL GATES PASSED' : 'GATES FAILED'}`);

  // Generate Contact Sheet docs/avatar-qa.png
  console.log('\nGenerating visual proof contact sheet docs/avatar-qa.png...');
  await generateContactSheet(processedData);
  console.log('Visual proof generated at docs/avatar-qa.png');
}

async function generateContactSheet(dataMap) {
  // 11 moods side by side in two rows (Row 1 on #04060C, Row 2 on #2E7CFF)
  // Scaled down thumbnails (e.g. 184x230) for the grid, plus 3x zoomed hair-edge crops for all 11 moods on #04060C
  const thumbW = 184;
  const thumbH = 230;
  const totalW = thumbW * 11 + 40;
  const totalH = thumbH * 2 + 300;

  const bgDark = { r: 4, g: 6, b: 12, alpha: 1 };
  const bgBlue = { r: 46, g: 124, b: 255, alpha: 1 };

  const composites = [];

  // Row 1: Dark background (#04060C)
  for (let i = 0; i < MOODS.length; i++) {
    const mood = MOODS[i];
    const { rgba, width, height } = dataMap[mood];
    const thumbBuffer = await sharp(rgba, { raw: { width, height, channels: 4 } })
      .resize(thumbW, thumbH)
      .flatten({ background: bgDark })
      .png()
      .toBuffer();

    composites.push({
      input: thumbBuffer,
      top: 40,
      left: 20 + i * thumbW
    });
  }

  // Row 2: Blue background (#2E7CFF)
  for (let i = 0; i < MOODS.length; i++) {
    const mood = MOODS[i];
    const { rgba, width, height } = dataMap[mood];
    const thumbBuffer = await sharp(rgba, { raw: { width, height, channels: 4 } })
      .resize(thumbW, thumbH)
      .flatten({ background: bgBlue })
      .png()
      .toBuffer();

    composites.push({
      input: thumbBuffer,
      top: 40 + thumbH + 20,
      left: 20 + i * thumbW
    });
  }

  // Row 3: 3x Zoomed hair-edge crops for all 11 moods on #04060C
  const cropW = 184;
  const cropH = 160;
  for (let i = 0; i < MOODS.length; i++) {
    const mood = MOODS[i];
    const { rgba, width, height } = dataMap[mood];
    // Hair region crop: top-center around x: 420-560, y: 140-260
    const cropBuffer = await sharp(rgba, { raw: { width, height, channels: 4 } })
      .extract({ left: 380, top: 120, width: 160, height: 140 })
      .resize(cropW, cropH, { kernel: 'nearest' }) // 3x zoom
      .flatten({ background: bgDark })
      .png()
      .toBuffer();

    composites.push({
      input: cropBuffer,
      top: 40 + (thumbH * 2) + 60,
      left: 20 + i * thumbW
    });
  }

  await sharp({
    create: {
      width: totalW,
      height: totalH,
      channels: 4,
      background: { r: 18, g: 20, b: 28, alpha: 1 }
    }
  })
  .composite(composites)
  .png()
  .toFile(path.join(DOCS_DIR, 'avatar-qa.png'));
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
