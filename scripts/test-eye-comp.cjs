const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const path = require('path');

async function testComposite() {
  const sclera = await sharp('C:/assignments/برتفوليو/assets-src/avatar/layers/sclera.webp').toBuffer();
  const pupils = await sharp('C:/assignments/برتفوليو/assets-src/avatar/layers/pupils.webp').toBuffer();
  const headBase = await sharp('C:/assignments/برتفوليو/public/avatar/layers/head-base.webp').toBuffer();

  // Let's composite sclera + pupils
  const eyeComp = await sharp({
    create: {
      width: 921,
      height: 1152,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
  .composite([
    { input: sclera },
    { input: pupils }
  ])
  .png()
  .toFile('C:/assignments/برتفوليو/docs/test-eyes-composite.png');

  console.log('Test eyes composite saved to docs/test-eyes-composite.png');
}

testComposite().catch(console.error);
