const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const path = require('path');
const fs = require('fs');

async function extractPupilsAndSclera() {
  const idle = await sharp('C:/assignments/برتفوليو/public/avatar/idle.webp').raw().toBuffer({ resolveWithObject: true });
  const w = idle.info.width;
  const h = idle.info.height;
  const d = idle.data;

  // Let's create two buffers:
  // 1. pupilsBuf: only the pupils (RGBA)
  // 2. headBaseScleraBuf: copy of idle, but with pupil pixels replaced by sclera tone
  const pupilsBuf = Buffer.alloc(w * h * 4);
  const headScleraBuf = Buffer.from(d);

  // Left eye pupil: center (424, 406), radius ~11
  // Right eye pupil: center (475, 393), radius ~11
  const eyes = [
    {
      name: 'left',
      cx: 424,
      cy: 406,
      rx: 11,
      ry: 12,
      // Sclera sample color nearby
      scleraColor: [90, 72, 75]
    },
    {
      name: 'right',
      cx: 475,
      cy: 393,
      rx: 11,
      ry: 11,
      // Sclera sample color nearby
      scleraColor: [85, 55, 45]
    }
  ];

  for (const eye of eyes) {
    for (let y = eye.cy - eye.ry - 4; y <= eye.cy + eye.ry + 4; y++) {
      for (let x = eye.cx - eye.rx - 4; x <= eye.cx + eye.rx + 4; x++) {
        const dx = (x - eye.cx) / eye.rx;
        const dy = (y - eye.cy) / eye.ry;
        const distSq = dx * dx + dy * dy;

        if (distSq <= 1.4) {
          const idx = (y * w + x) * 4;
          const r = d[idx], g = d[idx+1], b = d[idx+2], a = d[idx+3];
          const lum = 0.299*r + 0.587*g + 0.114*b;

          // If dark (pupil / iris)
          if (lum < 60 && a > 100) {
            // Soft feathering at the outer edge
            let alpha = 255;
            if (distSq > 1.0) {
              alpha = Math.round(255 * (1.4 - distSq) / 0.4);
            }

            // Copy to pupils layer
            pupilsBuf[idx] = r;
            pupilsBuf[idx+1] = g;
            pupilsBuf[idx+2] = b;
            pupilsBuf[idx+3] = alpha;

            // Inpaint in headSclera layer with surrounding sclera color
            headScleraBuf[idx] = eye.scleraColor[0];
            headScleraBuf[idx+1] = eye.scleraColor[1];
            headScleraBuf[idx+2] = eye.scleraColor[2];
            // alpha stays 255
          }
        }
      }
    }
  }

  // Save both
  await sharp(pupilsBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 95, alphaQuality: 100 })
    .toFile('C:/assignments/برتفوليو/docs/test-pupils-extracted.webp');

  await sharp(headScleraBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 95, alphaQuality: 100 })
    .toFile('C:/assignments/برتفوليو/docs/test-head-sclera.webp');

  // Let's also composite pupils shifted by (+8, -6) to see gaze looking top-right!
  const shiftedPupils = await sharp(pupilsBuf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: 350, top: 350, width: 200, height: 100 })
    .png()
    .toBuffer();

  const shiftedComp = await sharp(headScleraBuf, { raw: { width: w, height: h, channels: 4 } })
    .composite([
      { input: shiftedPupils, left: 350 + 8, top: 350 - 6 }
    ])
    .extract({ left: 350, top: 350, width: 200, height: 100 })
    .png()
    .toFile('C:/assignments/برتفوليو/docs/test-gaze-top-right.png');

  console.log('✓ Successfully extracted pupils & reconstructed sclera!');
  console.log('✓ Generated gaze test at docs/test-gaze-top-right.png');
}

extractPupilsAndSclera().catch(console.error);
