const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const path = require('path');

async function testGazeOffsets() {
  const headSclera = await sharp('C:/assignments/برتفوليو/docs/test-head-sclera.webp').toBuffer();
  
  // Extract just the pupils bbox from pupils.webp
  // Left: 380, Top: 370, Width: 130, Height: 60
  const pupilsSprite = await sharp('C:/assignments/برتفوليو/docs/test-pupils-extracted.webp')
    .extract({ left: 390, top: 375, width: 110, height: 50 })
    .png()
    .toBuffer();

  const offsets = [
    { name: 'center', dx: 0, dy: 0 },
    { name: 'left', dx: -6, dy: 0 },
    { name: 'right', dx: 6, dy: 0 },
    { name: 'up', dx: 0, dy: -5 },
    { name: 'down', dx: 0, dy: 5 },
    { name: 'top-left', dx: -5, dy: -4 },
    { name: 'top-right', dx: 5, dy: -4 },
    { name: 'bottom-left', dx: -5, dy: 4 },
    { name: 'bottom-right', dx: 5, dy: 4 },
  ];

  const crops = [];

  for (const o of offsets) {
    const comp = await sharp(headSclera)
      .composite([
        {
          input: pupilsSprite,
          left: 390 + o.dx,
          top: 375 + o.dy
        }
      ])
      .extract({ left: 370, top: 360, width: 170, height: 80 })
      .png()
      .toBuffer();

    crops.push({ name: o.name, buffer: comp });
  }

  // Create a 3x3 montage grid of eye gazes!
  const cellW = 170;
  const cellH = 80;
  const gridW = cellW * 3 + 20 * 4;
  const gridH = cellH * 3 + 20 * 4;

  const montageParts = [];
  const gridMap = [
    ['top-left', 0, 0], ['up', 1, 0], ['top-right', 2, 0],
    ['left', 0, 1], ['center', 1, 1], ['right', 2, 1],
    ['bottom-left', 0, 2], ['down', 1, 2], ['bottom-right', 2, 2],
  ];

  for (const item of gridMap) {
    const crop = crops.find(c => c.name === item[0]);
    montageParts.push({
      input: crop.buffer,
      left: 20 + item[1] * (cellW + 20),
      top: 20 + item[2] * (cellH + 20),
    });
  }

  await sharp({
    create: {
      width: gridW,
      height: gridH,
      channels: 4,
      background: { r: 11, g: 18, b: 32, alpha: 1 }
    }
  })
  .composite(montageParts)
  .png()
  .toFile('C:/assignments/برتفوليو/docs/test-8-directional-eyes-grid.png');

  console.log('✓ Generated 3x3 eye tracking montage -> docs/test-8-directional-eyes-grid.png');
}

testGazeOffsets().catch(console.error);
