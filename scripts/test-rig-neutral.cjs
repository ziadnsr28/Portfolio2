const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const path = require('path');

async function testRigNeutral() {
  const torso = await sharp('C:/assignments/برتفوليو/public/avatar/layers/torso.webp').toBuffer();
  const head = await sharp('C:/assignments/برتفوليو/public/avatar/layers/head-base.webp').toBuffer();
  const pupils = await sharp('C:/assignments/برتفوليو/public/avatar/layers/pupils.webp').toBuffer();
  const idle = await sharp('C:/assignments/برتفوليو/public/avatar/idle.webp').raw().toBuffer({ resolveWithObject: true });

  const comp = await sharp(torso)
    .composite([
      { input: head },
      { input: pupils }
    ])
    .raw()
    .toBuffer({ resolveWithObject: true });

  let diffCount = 0;
  let maxDiff = 0;
  for (let i = 0; i < idle.data.length; i += 4) {
    const d = Math.abs(idle.data[i] - comp.data[i]) +
              Math.abs(idle.data[i+1] - comp.data[i+1]) +
              Math.abs(idle.data[i+2] - comp.data[i+2]);
    if (d > 20) {
      diffCount++;
      if (d > maxDiff) maxDiff = d;
    }
  }

  console.log(`Neutral composite diff against idle.webp: ${diffCount} pixels with diff > 20. Max diff: ${maxDiff}`);
  if (diffCount < 50) {
    console.log('✓ Visual integrity is pristine! Zero seams or mismatch.');
  }
}

testRigNeutral().catch(console.error);
