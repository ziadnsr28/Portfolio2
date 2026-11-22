/**
 * scripts/generate-sclera-layer.cjs
 *
 * Reconstructs the eye sclera (whites) from the original idle.jpg
 * where the white pixels are intact (they were removed in WebP by background extraction).
 *
 * Output: assets-src/avatar/layers/sclera.webp
 */

const sharp = require('C:/Users/MSI/AppData/Local/Temp/img-tool/node_modules/sharp');
const fs = require('fs');
const path = require('path');

const ORIGINALS_DIR = path.resolve('C:/assignments/برتفوليو/assets-src/avatar/originals');
const PUBLIC_AVATAR = path.resolve('C:/assignments/برتفوليو/public/avatar');
const LAYERS_DIR = path.resolve('C:/assignments/برتفوليو/assets-src/avatar/layers');

if (!fs.existsSync(LAYERS_DIR)) fs.mkdirSync(LAYERS_DIR, { recursive: true });

async function buildScleraLayer() {
  console.log('Loading original idle.jpg (has intact eye whites)...');
  
  // Load the original JPG and the processed WebP
  const idleJpgRaw = await sharp(path.join(ORIGINALS_DIR, 'idle.jpg'))
    .resize(921, 1152, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  
  const idleWebpRaw = await sharp(path.join(PUBLIC_AVATAR, 'idle.webp'))
    .raw()
    .toBuffer({ resolveWithObject: true });
  
  const w = idleWebpRaw.info.width;
  const h = idleWebpRaw.info.height;
  const jpgW = idleJpgRaw.info.width;
  const jpgH = idleJpgRaw.info.height;
  const jpgChannels = idleJpgRaw.info.channels;
  
  console.log(`WebP: ${w}x${h} (4ch), JPG resized: ${jpgW}x${jpgH} (${jpgChannels}ch)`);
  
  const webpData = idleWebpRaw.data;
  const jpgData = idleJpgRaw.data;
  
  const scleraBuf = Buffer.alloc(w * h * 4); // blank RGBA canvas
  
  // Eye regions from the analysis:
  // Left eye (viewer's left): X=[320..459], Y=[300..452]
  // Right eye (viewer's right): X=[470..609], Y=[302..476]
  // We'll be more conservative and focus on the sclera area
  const eyeRegions = [
    { name: 'left', xMin: 315, xMax: 465, yMin: 295, yMax: 455 },
    { name: 'right', xMin: 465, xMax: 615, yMin: 295, yMax: 480 },
  ];
  
  let scleraPixelCount = 0;
  
  for (const region of eyeRegions) {
    for (let y = region.yMin; y <= region.yMax; y++) {
      for (let x = region.xMin; x <= region.xMax; x++) {
        const webpIdx = (y * w + x) * 4;
        const jpgIdx = (y * jpgW + x) * jpgChannels;
        
        // In WebP: this pixel is transparent (sclera was removed)
        // In JPG: this pixel is white/near-white (sclera intact)
        const webpAlpha = webpData[webpIdx + 3];
        
        const jpgR = jpgData[jpgIdx];
        const jpgG = jpgData[jpgIdx + 1];
        const jpgB = jpgData[jpgIdx + 2];
        
        // Sclera pixels: transparent in WebP but bright/white in JPG
        const jpgLum = 0.299 * jpgR + 0.587 * jpgG + 0.114 * jpgB;
        
        if (webpAlpha < 30 && jpgLum > 200) {
          // This is a sclera pixel - white area that was removed
          scleraBuf[webpIdx] = jpgR;
          scleraBuf[webpIdx + 1] = jpgG;
          scleraBuf[webpIdx + 2] = jpgB;
          scleraBuf[webpIdx + 3] = 255;
          scleraPixelCount++;
        }
      }
    }
  }
  
  console.log(`Found ${scleraPixelCount} sclera pixels`);
  
  if (scleraPixelCount < 100) {
    console.error('WARNING: Very few sclera pixels found! Trying broader luminance threshold...');
    // Try again with broader thresholds
    for (const region of eyeRegions) {
      for (let y = region.yMin; y <= region.yMax; y++) {
        for (let x = region.xMin; x <= region.xMax; x++) {
          const webpIdx = (y * w + x) * 4;
          const jpgIdx = (y * jpgW + x) * jpgChannels;
          
          const webpAlpha = webpData[webpIdx + 3];
          const jpgR = jpgData[jpgIdx];
          const jpgG = jpgData[jpgIdx + 1];
          const jpgB = jpgData[jpgIdx + 2];
          const jpgLum = 0.299 * jpgR + 0.587 * jpgG + 0.114 * jpgB;
          
          if (webpAlpha < 50 && jpgLum > 180) {
            scleraBuf[webpIdx] = jpgR;
            scleraBuf[webpIdx + 1] = jpgG;
            scleraBuf[webpIdx + 2] = jpgB;
            scleraBuf[webpIdx + 3] = 255;
          }
        }
      }
    }
  }
  
  const outputPath = path.join(LAYERS_DIR, 'sclera.webp');
  await sharp(scleraBuf, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 95, alphaQuality: 100 })
    .toFile(outputPath);
  
  const stat = fs.statSync(outputPath);
  console.log(`Sclera layer saved: ${outputPath} (${stat.size} bytes)`);
}

buildScleraLayer().catch(console.error);
