/**
 * scripts/generate-proof-montage.cjs
 *
 * Assembles side-by-side visual proof composites for documentation and review:
 * 1. Head Rotation 8-directional montage
 * 2. Independent Eye Tracking close-up montage
 */

const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const path = require('path');
const fs = require('fs');

const BRAIN_DIR = 'C:/Users/MSI/.gemini/antigravity/brain/9c83c3ad-2844-4ce0-ad33-b0ec010745ea';
const DOCS_DIR = 'C:/assignments/برتفوليو/docs';

async function buildMontages() {
  console.log('Generating Head Rotation 7-direction proof sheet...');

  // Dimensions of avatar card crop: roughly 436x536
  const shots = [
    { title: 'Neutral', file: '01-neutral-avatar.png' },
    { title: 'Head Left', file: '02-head-turned-left-avatar.png' },
    { title: 'Head Right', file: '03-head-turned-right-avatar.png' },
    { title: 'Looking Up', file: '04-head-looking-up-avatar.png' },
    { title: 'Looking Down', file: '05-head-looking-down-avatar.png' },
    { title: 'Bottom-Left', file: '06-bottom-left-avatar.png' },
    { title: 'Bottom-Right', file: '07-bottom-right-avatar.png' },
  ];

  const thumbW = 200;
  const thumbH = 260;

  const thumbs = await Promise.all(shots.map(async s => {
    const buf = await sharp(path.join(BRAIN_DIR, s.file))
      .resize(thumbW, thumbH, { fit: 'cover' })
      .png()
      .toBuffer();
    return { ...s, buf };
  }));

  // Create composite 4 columns x 2 rows
  const gridW = thumbW * 4 + 20 * 5;
  const gridH = thumbH * 2 + 30 * 3;

  const parts = [];
  shots.forEach((s, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    parts.push({
      input: thumbs[idx].buf,
      left: 20 + col * (thumbW + 20),
      top: 30 + row * (thumbH + 30),
    });
  });

  const headSheetPath = path.join(BRAIN_DIR, 'proof-head-rotation-grid.png');
  await sharp({
    create: {
      width: gridW,
      height: gridH,
      channels: 4,
      background: { r: 11, g: 18, b: 32, alpha: 1 }
    }
  })
  .composite(parts)
  .png()
  .toFile(headSheetPath);

  fs.copyFileSync(headSheetPath, path.join(DOCS_DIR, 'proof-head-rotation-grid.png'));
  console.log('✓ Head rotation proof grid saved to proof-head-rotation-grid.png');

  // Eye close-ups montage: 3x2 grid
  console.log('Generating Independent Eye Tracking close-up proof sheet...');
  const eyeShots = [
    '08-eyes-closeup-neutral.png',
    '08-eyes-closeup-left.png',
    '08-eyes-closeup-right.png',
    '08-eyes-closeup-up.png',
    '08-eyes-closeup-down.png',
    '08-eyes-closeup-bottom-right.png',
  ];

  const eyeThumbW = 260;
  const eyeThumbH = 140;

  const eyeThumbs = await Promise.all(eyeShots.map(async f => {
    return sharp(path.join(BRAIN_DIR, f))
      .resize(eyeThumbW, eyeThumbH, { fit: 'cover' })
      .png()
      .toBuffer();
  }));

  const eyeGridW = eyeThumbW * 3 + 20 * 4;
  const eyeGridH = eyeThumbH * 2 + 25 * 3;

  const eyeParts = [];
  eyeShots.forEach((f, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    eyeParts.push({
      input: eyeThumbs[idx],
      left: 20 + col * (eyeThumbW + 20),
      top: 25 + row * (eyeThumbH + 25),
    });
  });

  const eyeSheetPath = path.join(BRAIN_DIR, 'proof-eye-tracking-grid.png');
  await sharp({
    create: {
      width: eyeGridW,
      height: eyeGridH,
      channels: 4,
      background: { r: 11, g: 18, b: 32, alpha: 1 }
    }
  })
  .composite(eyeParts)
  .png()
  .toFile(eyeSheetPath);

  fs.copyFileSync(eyeSheetPath, path.join(DOCS_DIR, 'proof-eye-tracking-grid.png'));
  console.log('✓ Eye tracking proof grid saved to proof-eye-tracking-grid.png');
}

buildMontages().catch(console.error);
