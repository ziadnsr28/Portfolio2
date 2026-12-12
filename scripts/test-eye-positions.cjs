const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const path = require('path');

async function testEyePositions() {
  const idle = await sharp('C:/assignments/برتفوليو/public/avatar/idle.webp').raw().toBuffer({ resolveWithObject: true });
  const lookLeft = await sharp('C:/assignments/برتفوليو/public/avatar/look-left.webp').raw().toBuffer({ resolveWithObject: true });
  const lookRight = await sharp('C:/assignments/برتفوليو/public/avatar/look-right.webp').raw().toBuffer({ resolveWithObject: true });

  const w = idle.info.width;
  const h = idle.info.height;

  // Let's crop the eye region (x: 350..550, y: 350..430) and save PNGs of all 3
  const cropBox = { left: 360, top: 350, width: 190, height: 80 };

  await sharp('C:/assignments/برتفوليو/public/avatar/idle.webp')
    .extract(cropBox)
    .png()
    .toFile('C:/assignments/برتفوليو/docs/eyes-idle-crop.png');

  await sharp('C:/assignments/برتفوليو/public/avatar/look-left.webp')
    .extract(cropBox)
    .png()
    .toFile('C:/assignments/برتفوليو/docs/eyes-look-left-crop.png');

  await sharp('C:/assignments/برتفوليو/public/avatar/look-right.webp')
    .extract(cropBox)
    .png()
    .toFile('C:/assignments/برتفوليو/docs/eyes-look-right-crop.png');

  console.log('Saved eyes-idle-crop.png, eyes-look-left-crop.png, eyes-look-right-crop.png');
}

testEyePositions().catch(console.error);
