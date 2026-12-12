const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function checkSymmetry() {
  const idle = await sharp('C:/assignments/برتفوليو/public/avatar/idle.webp').raw().toBuffer({ resolveWithObject: true });
  const w = idle.info.width;
  const h = idle.info.height;

  // Let's find left border and right border of the body at various Y levels:
  console.log('Body silhouette:');
  for (let y = 100; y < 1100; y += 100) {
    let minX = -1, maxX = -1;
    for (let x = 0; x < w; x++) {
      if (idle.data[(y * w + x) * 4 + 3] > 50) {
        if (minX === -1) minX = x;
        maxX = x;
      }
    }
    const center = minX !== -1 ? ((minX + maxX) / 2).toFixed(1) : 'none';
    const width = minX !== -1 ? maxX - minX : 0;
    console.log(`y=${y.toString().padStart(4)}: left=${minX} right=${maxX} center=${center} width=${width}`);
  }
}

checkSymmetry().catch(console.error);
