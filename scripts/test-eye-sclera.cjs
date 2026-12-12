const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function testEyeSclera() {
  const idle = await sharp('C:/assignments/برتفوليو/public/avatar/idle.webp').raw().toBuffer({ resolveWithObject: true });
  const w = idle.info.width;
  const d = idle.data;

  // Let's print a detailed grid of the Left Eye (x: 400..435, y: 385..415)
  console.log('--- LEFT EYE (x: 400..435, y: 385..415) ---');
  for (let y = 385; y <= 415; y += 3) {
    let line = `y=${y}: `;
    for (let x = 400; x <= 435; x += 3) {
      const idx = (y * w + x) * 4;
      const r = d[idx], g = d[idx+1], b = d[idx+2];
      const lum = Math.round(0.299*r + 0.587*g + 0.114*b);
      line += `${lum.toString().padStart(3)} `;
    }
    console.log(line);
  }

  // Right Eye (x: 460..495, y: 385..415)
  console.log('\n--- RIGHT EYE (x: 460..495, y: 385..415) ---');
  for (let y = 385; y <= 415; y += 3) {
    let line = `y=${y}: `;
    for (let x = 460; x <= 495; x += 3) {
      const idx = (y * w + x) * 4;
      const r = d[idx], g = d[idx+1], b = d[idx+2];
      const lum = Math.round(0.299*r + 0.587*g + 0.114*b);
      line += `${lum.toString().padStart(3)} `;
    }
    console.log(line);
  }
}

testEyeSclera().catch(console.error);
