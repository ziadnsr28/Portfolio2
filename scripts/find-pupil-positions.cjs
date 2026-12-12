const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function findPupilPositions() {
  const left = await sharp('C:/assignments/برتفوليو/public/avatar/look-left.webp').raw().toBuffer({ resolveWithObject: true });
  const right = await sharp('C:/assignments/برتفوليو/public/avatar/look-right.webp').raw().toBuffer({ resolveWithObject: true });
  const idle = await sharp('C:/assignments/برتفوليو/public/avatar/idle.webp').raw().toBuffer({ resolveWithObject: true });

  const w = idle.info.width;

  function findCenter(buf, x1, x2, y1, y2) {
    let sumX = 0, sumY = 0, count = 0;
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        const idx = (y * w + x) * 4;
        const lum = 0.299 * buf.data[idx] + 0.587 * buf.data[idx+1] + 0.114 * buf.data[idx+2];
        if (lum < 30 && buf.data[idx+3] > 200) {
          sumX += x;
          sumY += y;
          count++;
        }
      }
    }
    return count > 0 ? { cx: (sumX / count).toFixed(1), cy: (sumY / count).toFixed(1), count } : null;
  }

  console.log('LEFT EYE (x: 405..440, y: 395..420):');
  console.log('  idle:', findCenter(idle, 405, 440, 395, 420));
  console.log('  look-left:', findCenter(left, 405, 440, 395, 420));
  console.log('  look-right:', findCenter(right, 405, 440, 395, 420));

  console.log('RIGHT EYE (x: 460..505, y: 380..410):');
  console.log('  idle:', findCenter(idle, 460, 505, 380, 410));
  console.log('  look-left:', findCenter(left, 460, 505, 380, 410));
  console.log('  look-right:', findCenter(right, 460, 505, 380, 410));
}

findPupilPositions().catch(console.error);
