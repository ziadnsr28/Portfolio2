const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function analyze() {
  const crop = await sharp('C:/assignments/برتفوليو/docs/eyes-magnified-idle.png')
    .resize(155, 60, { kernel: 'nearest' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = crop.info.width;
  const h = crop.info.height;
  const d = crop.data;

  // Let's print ASCII representation of the 155x60 crop
  // Each pixel: is it eye white? is it pupil? is it skin?
  console.log('Size:', w, 'x', h);
  for (let y = 0; y < h; y += 2) {
    let line = y.toString().padStart(2) + ' ';
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 3;
      const r = d[idx], g = d[idx + 1], b = d[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      
      // Sclera (whites of eye): very bright, near neutral
      const isWhite = lum > 210 && Math.abs(r - g) < 20 && Math.abs(g - b) < 20;
      // Pupil (dark center): lum < 60
      const isPupil = lum < 60;
      // Iris: lum between 60 and 130 with brownish tint (r > b)
      const isIris = lum >= 60 && lum < 130 && r > b + 10;
      
      if (isWhite) line += 'W';
      else if (isPupil) line += '@';
      else if (isIris) line += 'o';
      else if (lum > 150) line += '.'; // skin
      else line += ' '; // shadow / other
    }
    console.log(line);
  }
}

analyze().catch(console.error);
