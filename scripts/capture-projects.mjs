import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import path from 'node:path'

const PROJECTS = [
  { id: 'contacthub', title: 'ContactHub', url: 'https://ziadnsr28.github.io/assignment9/' },
  { id: 'quizmaster', title: 'QuizMaster', url: 'https://ziadnsr28.github.io/assignment12/' },
  { id: 'developer-portfolio', title: 'Developer Portfolio', url: 'https://portfolio-route.vercel.app/' },
  { id: 'cosmos', title: 'COSMOS', url: 'https://cosmos-space-dashboard-route.vercel.app/' },
  { id: 'pizza-house', title: 'Pizza House', url: 'https://pizza-house-ej1m.vercel.app/' },
  { id: 'social-app', title: 'Social App', url: 'https://app-liart-sigma-msdglc9qwe.vercel.app/' },
  { id: 'adasa', title: 'Adasa', url: 'https://assignment-14-smoky.vercel.app/' },
]

const OUT_DIR = path.resolve('public/projects')
const MAX_WIDTH = 1600
const MAX_HEIGHT = 2800
const MAX_BYTES = 250 * 1024

async function pngBufferToWebp(page, pngBuffer, width, height) {
  const b64 = pngBuffer.toString('base64')
  for (const quality of [0.84, 0.74, 0.64, 0.54]) {
    const webpDataUrl = await page.evaluate(
      async ({ src, w, h, q }) => {
        const img = new Image()
        img.src = `data:image/png;base64,${src}`
        await new Promise((resolve, reject) => {
          img.onload = resolve
          img.onerror = reject
        })
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, w, h)
        return canvas.toDataURL('image/webp', q)
      },
      { src: b64, w: width, h: height, q: quality }
    )
    const buf = Buffer.from(webpDataUrl.replace(/^data:image\/webp;base64,/, ''), 'base64')
    if (buf.length <= MAX_BYTES || quality === 0.54) {
      return buf
    }
  }
}

async function generateBrandedFallback(converterPage, page, title) {
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.setContent(
    `<!doctype html>
    <html>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@700&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            width: 1600px; height: 1000px;
            background: #0b0b0b; color: #f3f0e8;
            display: flex; flex-direction: column;
            align-items: center; justify-content: center;
            border: 1px solid #1f1f27;
            font-family: 'Manrope', sans-serif;
          }
          .tag {
            font-size: 18px; letter-spacing: 0.28em; text-transform: uppercase;
            color: #3d7bff; font-weight: 700; margin-bottom: 24px;
          }
          .title {
            font-family: 'Anton', sans-serif;
            font-size: 148px; line-height: 0.95;
            text-transform: uppercase; text-align: center;
            color: #f3f0e8; padding: 0 80px;
          }
          .bar {
            width: 120px; height: 4px; background: #3d7bff; margin-top: 36px;
          }
        </style>
      </head>
      <body>
        <div class="tag">ZIAD ELMEZAYEN · SELECTED WORK</div>
        <div class="title">${title}</div>
        <div class="bar"></div>
      </body>
    </html>`,
    { waitUntil: 'networkidle' }
  )
  const png = await page.screenshot({ type: 'png' })
  const buf = await pngBufferToWebp(converterPage, png, 1600, 1000)
  return { buf, width: 1600, height: 1000 }
}

async function launchBrowser() {
  for (const opts of [
    { headless: true, channel: 'chrome' },
    { headless: true, channel: 'msedge' },
    { headless: true },
  ]) {
    try {
      return await chromium.launch(opts)
    } catch {
      // try next
    }
  }
  throw new Error('No Chromium browser found')
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true })
  const browser = await launchBrowser()
  const context = await browser.newContext({ viewport: { width: MAX_WIDTH, height: 1000 } })
  const converterPage = await context.newPage()
  const manifest = {}
  const filterId = process.argv[2]
  const list = filterId ? PROJECTS.filter((p) => p.id === filterId) : PROJECTS

  for (const proj of list) {
    const outPath = path.join(OUT_DIR, `${proj.id}.webp`)
    const page = await context.newPage()
    let result = null

    try {
      const response = await page.goto(proj.url, { waitUntil: 'load', timeout: 20000 })
      const status = response?.status() ?? 0
      await page.evaluate(() =>
        Promise.race([
          Promise.all(
            Array.from(document.images).map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise((res) => {
                    img.addEventListener('load', res, { once: true })
                    img.addEventListener('error', res, { once: true })
                  })
            )
          ),
          new Promise((res) => setTimeout(res, 5000)),
        ])
      )
      await page.waitForTimeout(1800)
      const hasLoadingText = await page.evaluate(() =>
        /loading\s*(today|description|\.\.\.)/i.test(document.body?.innerText ?? '')
      )
      if (hasLoadingText) {
        await page.waitForTimeout(3500)
      }
      const stillLoading = await page.evaluate(() =>
        /loading\s*(today|description|\.\.\.)/i.test(document.body?.innerText ?? '')
      )
      const { scrollHeight, bodyLen } = await page.evaluate(() => ({
        scrollHeight: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, 1000),
        bodyLen: document.body?.innerText?.trim().length ?? 0,
      }))

      if (status >= 200 && status < 400 && bodyLen > 10 && !stillLoading) {
        const cropHeight = Math.min(scrollHeight, MAX_HEIGHT)
        const png = await page.screenshot({
          type: 'png',
          fullPage: true,
          clip: { x: 0, y: 0, width: MAX_WIDTH, height: cropHeight },
        })
        const buf = await pngBufferToWebp(converterPage, png, MAX_WIDTH, cropHeight)
        result = { buf, width: MAX_WIDTH, height: cropHeight }
        console.log(`[OK] ${proj.id} -> ${MAX_WIDTH}x${cropHeight} (${buf.length} bytes)`)
      } else {
        throw new Error(stillLoading ? 'Async loading text still active' : `status=${status} bodyLen=${bodyLen}`)
      }
    } catch (err) {
      console.warn(`[FALLBACK] ${proj.id} (${err.message}) -> generating 1600x1000 branded fallback`)
      result = await generateBrandedFallback(converterPage, page, proj.title)
    } finally {
      await page.close()
    }

    await fs.writeFile(outPath, result.buf)
    manifest[proj.id] = { width: result.width, height: result.height, bytes: result.buf.length }
  }

  console.log('MANIFEST:', JSON.stringify(manifest, null, 2))
  await converterPage.close()
  await browser.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
