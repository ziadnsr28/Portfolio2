const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');

async function testBlinkValues() {
  const blink = await sharp('C:/assignments/برتفوليو/public/avatar/blink.webp').raw().toBuffer({ resolveWithObject: true });
  const w = blink.info.width;
  const d = blink.data;

  // Right Eye (x: 460..495, y: 385..415) in BLINK
  console.log('--- RIGHT EYE IN BLINK (x: 460..495, y: 385..415) ---');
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

testBlinkValues().catch(console.error);
