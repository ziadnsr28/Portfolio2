const fs = require('fs');
const path = require('path');
const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function run() {
  const idle = await sharp('C:/assignments/برتفوليو/assets-src/avatar/both-eyes-idle.png').raw().toBuffer({ resolveWithObject: true });
  const w = idle.info.width;
  const h = idle.info.height;
  const d = idle.data;

  // Let's create an SVG visualization of the RGB image where we can see the colors clearly
  // Or let's inspect the actual RGB of the eyes:
  // Where is the pupil?
  // Let's find all pixels in the crop with R, G, B:
  console.log('Analyzing crop of both eyes: width=', w, 'height=', h);
  
  // Find darkest pixels (pupil candidates)
  let darkestLeft = { lum: 999, x: 0, y: 0 };
  let darkestRight = { lum: 999, x: 0, y: 0 };
  
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 3;
      const r = d[idx], g = d[idx + 1], b = d[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (x < w / 2) {
        if (lum < darkestLeft.lum) darkestLeft = { lum, x, y, r, g, b };
      } else {
        if (lum < darkestRight.lum) darkestRight = { lum, x, y, r, g, b };
      }
    }
  }
  
  console.log('Darkest pixel left half:', darkestLeft, 'absolute:', { x: 360 + darkestLeft.x, y: 340 + darkestLeft.y });
  console.log('Darkest pixel right half:', darkestRight, 'absolute:', { x: 360 + darkestRight.x, y: 340 + darkestRight.y });
}

run();
