const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function analyzeDiffs() {
  const idle = await sharp('C:/assignments/برتفوليو/docs/eyes-idle-crop.png').raw().toBuffer({ resolveWithObject: true });
  const left = await sharp('C:/assignments/برتفوليو/docs/eyes-look-left-crop.png').raw().toBuffer({ resolveWithObject: true });
  const right = await sharp('C:/assignments/برتفوليو/docs/eyes-look-right-crop.png').raw().toBuffer({ resolveWithObject: true });

  const w = idle.info.width;
  const h = idle.info.height;

  // Print where the differences are
  let countLeftDiff = 0;
  let countRightDiff = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const dL = Math.abs(idle.data[idx] - left.data[idx]) + Math.abs(idle.data[idx+1] - left.data[idx+1]) + Math.abs(idle.data[idx+2] - left.data[idx+2]);
      const dR = Math.abs(idle.data[idx] - right.data[idx]) + Math.abs(idle.data[idx+1] - right.data[idx+1]) + Math.abs(idle.data[idx+2] - right.data[idx+2]);
      if (dL > 50) countLeftDiff++;
      if (dR > 50) countRightDiff++;
    }
  }

  console.log('idle vs look-left eye diff pixels:', countLeftDiff);
  console.log('idle vs look-right eye diff pixels:', countRightDiff);
}

analyzeDiffs().catch(console.error);
