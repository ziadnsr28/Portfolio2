const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function mapDiffs() {
  const idle = await sharp('C:/assignments/برتفوليو/docs/eyes-idle-crop.png').raw().toBuffer({ resolveWithObject: true });
  const left = await sharp('C:/assignments/برتفوليو/docs/eyes-look-left-crop.png').raw().toBuffer({ resolveWithObject: true });
  const right = await sharp('C:/assignments/برتفوليو/docs/eyes-look-right-crop.png').raw().toBuffer({ resolveWithObject: true });

  const w = idle.info.width;
  const h = idle.info.height;

  console.log('--- MAP OF CHANGES: IDLE vs LOOK-LEFT (step 2x2) ---');
  for (let y = 0; y < h; y += 3) {
    let line = y.toString().padStart(2) + ' ';
    for (let x = 0; x < w; x += 2) {
      const idx = (y * w + x) * 4;
      const dL = Math.abs(idle.data[idx] - left.data[idx]) + Math.abs(idle.data[idx+1] - left.data[idx+1]) + Math.abs(idle.data[idx+2] - left.data[idx+2]);
      if (dL > 120) line += '#';
      else if (dL > 60) line += '.';
      else line += ' ';
    }
    console.log(line);
  }
}

mapDiffs().catch(console.error);
