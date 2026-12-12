const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function inspectEyeColors() {
  const crop = await sharp('C:/assignments/برتفوليو/docs/eyes-magnified-idle.png')
    .resize(155, 60, { kernel: 'nearest' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = crop.info.width;
  const d = crop.data;

  // Let's sample across horizontal row y=20 (original y=390)
  console.log('Row y=20 (y=390 in canvas):');
  for (let x = 0; x < w; x += 3) {
    const idx = (20 * w + x) * 3;
    console.log(`x=${(380 + x).toString().padStart(3)}: [${d[idx].toString().padStart(3)}, ${d[idx+1].toString().padStart(3)}, ${d[idx+2].toString().padStart(3)}] lum=${Math.round(0.299*d[idx]+0.587*d[idx+1]+0.114*d[idx+2])}`);
  }
}

inspectEyeColors().catch(console.error);
