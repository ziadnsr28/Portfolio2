const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const path = require('path');
const fs = require('fs');

const inputIdle = path.resolve('C:/assignments/برتفوليو/public/avatar/idle.webp');
const outputMap = path.resolve('C:/assignments/برتفوليو/docs/avatar-rig-layers-map.png');

async function generateLayerMap() {
  const { data, info } = await sharp(inputIdle).raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;

  // Clone buffer to draw overlay boxes
  const overlayBuf = Buffer.from(data);

  // Helper to draw rectangle border
  function drawRect(x0, y0, x1, y1, r, g, b) {
    for (let x = x0; x <= x1; x++) {
      for (let thick = 0; thick < 3; thick++) {
        if (y0 + thick < h) {
          const idx = ((y0 + thick) * w + x) * 4;
          overlayBuf[idx] = r; overlayBuf[idx+1] = g; overlayBuf[idx+2] = b; overlayBuf[idx+3] = 255;
        }
        if (y1 - thick >= 0) {
          const idx = ((y1 - thick) * w + x) * 4;
          overlayBuf[idx] = r; overlayBuf[idx+1] = g; overlayBuf[idx+2] = b; overlayBuf[idx+3] = 255;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let thick = 0; thick < 3; thick++) {
        if (x0 + thick < w) {
          const idx = (y * w + (x0 + thick)) * 4;
          overlayBuf[idx] = r; overlayBuf[idx+1] = g; overlayBuf[idx+2] = b; overlayBuf[idx+3] = 255;
        }
        if (x1 - thick >= 0) {
          const idx = (y * w + (x1 - thick)) * 4;
          overlayBuf[idx] = r; overlayBuf[idx+1] = g; overlayBuf[idx+2] = b; overlayBuf[idx+3] = 255;
        }
      }
    }
  }

  // 1. Eyes tracking box (Cyan: [300, 310] to [647, 440])
  drawRect(300, 310, 647, 440, 0, 240, 255);

  // 2. Mouth expression box (Magenta: [385, 490] to [545, 550])
  drawRect(385, 490, 545, 550, 255, 0, 180);

  // 3. Head & Hair separation line (Yellow: [180, 45] to [750, 680])
  drawRect(180, 45, 750, 680, 255, 230, 0);

  // 4. Torso & Chest breathing box (Lime: [100, 700] to [820, 1151])
  drawRect(100, 700, 820, 1151, 70, 255, 50);

  // Side-by-side composite: Original vs Annotated Rig Map on dark #04060C background
  const thumbW = 460;
  const thumbH = 576;

  const originalThumb = await sharp(inputIdle)
    .resize(thumbW, thumbH)
    .flatten({ background: { r: 4, g: 6, b: 12 } })
    .png()
    .toBuffer();

  const annotatedThumb = await sharp(overlayBuf, { raw: { width: w, height: h, channels: 4 } })
    .resize(thumbW, thumbH)
    .flatten({ background: { r: 4, g: 6, b: 12 } })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: thumbW * 2 + 60,
      height: thumbH + 80,
      channels: 4,
      background: { r: 11, g: 18, b: 32, alpha: 1 } // #0B1220
    }
  })
  .composite([
    { input: originalThumb, top: 40, left: 20 },
    { input: annotatedThumb, top: 40, left: thumbW + 40 }
  ])
  .png()
  .toFile(outputMap);

  console.log('Rig layer mapping reference generated ->', outputMap);
}

generateLayerMap().catch(console.error);
