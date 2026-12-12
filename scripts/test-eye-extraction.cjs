const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const path = require('path');
const fs = require('fs');

async function testEyeExtraction() {
  const idleImg = await sharp('C:/assignments/برتفوليو/assets-src/avatar/originals/idle.jpg').raw().toBuffer({ resolveWithObject: true });
  const w = idleImg.info.width;
  const h = idleImg.info.height;
  const d = idleImg.data;

  // Let's inspect the bounding box of the eyes.
  // We want to find:
  // 1. Where are the whites (sclera)?
  // 2. Where are the pupils/irises?
  // 3. Where are the eyelids / eye contours?
  
  // Left eye: roughly x in [380..445], y in [370..425]
  // Right eye: roughly x in [470..530], y in [370..425]

  // Let's output a 10x magnified SVG or PNG of both eye regions
  await sharp('C:/assignments/برتفوليو/assets-src/avatar/originals/idle.jpg')
    .extract({ left: 380, top: 370, width: 155, height: 60 })
    .resize(155 * 4, 60 * 4, { kernel: 'nearest' })
    .toFile('C:/assignments/برتفوليو/docs/eyes-magnified-idle.png');

  console.log('Magnified eyes saved to docs/eyes-magnified-idle.png');
}

testEyeExtraction().catch(console.error);
