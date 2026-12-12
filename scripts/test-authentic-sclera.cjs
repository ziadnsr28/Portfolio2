const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function testAuthenticSclera() {
  const left = await sharp('C:/assignments/برتفوليو/public/avatar/look-left.webp').raw().toBuffer({ resolveWithObject: true });
  const right = await sharp('C:/assignments/برتفوليو/public/avatar/look-right.webp').raw().toBuffer({ resolveWithObject: true });
  const idle = await sharp('C:/assignments/برتفوليو/public/avatar/idle.webp').raw().toBuffer({ resolveWithObject: true });

  const w = idle.info.width;

  // Let's sample the pixels at (424, 406) - where the left pupil was in idle:
  // In look-right, where is the left pupil? It moved to the right!
  // In look-left, where is the left pupil? It moved to the left!
  const getRGB = (buf, x, y) => {
    const idx = (y * w + x) * 4;
    return [buf.data[idx], buf.data[idx+1], buf.data[idx+2]];
  };

  console.log('Left eye center (424, 406):');
  console.log('  idle:', getRGB(idle, 424, 406));
  console.log('  look-left:', getRGB(left, 424, 406));
  console.log('  look-right:', getRGB(right, 424, 406));

  console.log('Right eye center (475, 393):');
  console.log('  idle:', getRGB(idle, 475, 393));
  console.log('  look-left:', getRGB(left, 475, 393));
  console.log('  look-right:', getRGB(right, 475, 393));
}

testAuthenticSclera().catch(console.error);
