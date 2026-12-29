import { chromium } from 'playwright-core'
import { studio } from './server.mjs'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { strict as a } from 'node:assert'
const er = readFileSync(new URL('original/er.png', import.meta.url))
let reqs = 0
const provider = createServer(async (req, res) => {
  const chunks = []
  for await (const c of req) chunks.push(c)
  const raw = Buffer.concat(chunks)
  a(raw.includes('name="image"'))
  a(raw.includes('name="prompt"'))
  a(raw.includes('墨色甲'))
  a(!raw.includes('不得外传'))
  reqs++
  res.end(JSON.stringify({ data: [{ b64_json: er.toString('base64') }] }))
})
async function start(s) {
  s.listen(0, '127.0.0.1')
  await once(s, 'listening')
  return 'http://127.0.0.1:' + s.address().port
}
const url = await start(provider)
const server = studio({ url })
const origin = await start(server)
const b = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const errors = []
  const page = async (width) => {
    const p = await b.newPage({ viewport: { width, height: 840 } })
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.message)
    })
    p.setDefaultTimeout(10000)
    p.on('dialog', (d) => d.accept())
    return p
  }
  const p = await page(1310)
  const offline = new URL('立绘工坊.html', import.meta.url).href
  await p.goto(offline)
  const download = async (selector) => {
    const dl = p.waitForEvent('download')
    await p.click(selector)
    const file = await dl
    return await file.path()
  }
  a(await p.isDisabled('#generate'))
  for (const id of ['an', 'wu', 'rui', 'er', 'fei']) {
    await p.evaluate((id) => loadRole(id), id)
    a.equal(await p.locator('#grid img').count(), 6)
    a(
      await p.evaluate(async () => {
        const images = [...document.querySelectorAll('#grid img')]
        await Promise.all(images.map((i) => i.decode()))
        return images.every((i) => i.naturalWidth === 448 && i.naturalHeight === 648)
      }),
    )
  }
  await p.evaluate(() => loadRole('er'))
  await p.selectOption('#nodes .node:first-child select', '4')
  const file = await download('#pack')
  const pack = JSON.parse(readFileSync(file, 'utf8'))
  a.equal(pack.nodes[0].frame, 4)
  a(!pack.reference && !pack.plot)
  const game = await page(390)
  await game.goto(new URL('../月落洼·时珞庄案.html', import.meta.url).href)
  await game.evaluate(() => {
    state.intro.page = 'gate'
    render()
    roster()
  })
  a.equal(await game.locator('.headArt').count(), 0)
  await game.evaluate(() => {
    hide()
    state.intro.page = 'talk'
    state.intro.last = 3
    render()
    options()
  })
  a.equal(await game.getAttribute('.sceneArt', 'data-frame'), '3')
  await game.setInputFiles('.importArt input', file)
  await game.waitForSelector('.sceneArt[data-frame="4"]')
  await game.evaluate(() => {
    hide()
    toggleArt()
  })
  a.equal(await game.locator('.sceneArt').count(), 0)
  await game.evaluate(() => {
    toggleArt()
    state.intro.page = 'finish'
    go(1)
    choosePerson(0)
    record = '白屋来信'
    render()
  })
  a.equal(await game.getAttribute('.testArt', 'data-frame'), '0')
  await game.evaluate(() => {
    add('白屋来信')
    render()
  })
  a.equal(await game.getAttribute('.testArt', 'data-frame'), '5')
  await game.evaluate(() => choosePerson(0))
  a.equal(await game.getAttribute('.testArt', 'data-frame'), '0')
  console.log('OK 30 sprites, offline export, game override, visibility and costume recovery')
  const changes = await p.evaluate(async () => {
    const audit = {}
    for (const [id, l] of Object.entries(planes)) {
      await verifyLayers(l)
      let hashes = new Set()
      for (const k of Object.keys(l)) {
        const im = await planeImage(l[k])
        const c = board(),
          ctx = c.getContext('2d')
        ctx.drawImage(im, 0, 0)
        const { data } = ctx.getImageData(0, 0, 448, 648)
        let ink = 0
        for (let i = 3; i < data.length; i += 4) if (data[i] > 160) ink++
        if (!ink || ink > 220000) throw Error(id + ' ' + k + ' invalid alpha ' + ink)
        if (/^(brow|eyes|nose|mouth)/.test(k) && ink > 8500)
          throw Error('full frame instead of cropped feature')
        hashes.add(l[k])
      }
      if (hashes.size !== Object.keys(l).length) throw Error('duplicate parts')
      audit[id] = hashes.size
    }
    return audit
  })
  a.deepEqual(changes, { an: 15, wu: 15, rui: 15, er: 16, fei: 15 })
  await p.click('#nodes .node:first-child button')
  await p.click('#browRow button:nth-of-type(3)')
  await p.click('#eyesRow button:nth-of-type(2)')
  await p.click('#noseRow button:nth-of-type(1)')
  await p.click('#mouthRow button:nth-of-type(3)')
  await p.click('#maskRow button:nth-of-type(1)')
  const stack = () =>
    p.locator('#composite img').evaluateAll((els) => els.map((e) => e.dataset.plane))
  const before = await stack()
  a.deepEqual(before, ['outfit1', 'base', 'brow2', 'eyes1', 'nose0', 'mouth2'])
  await p.click('#outfitRow button:first-of-type')
  a.deepEqual(await stack(), ['outfit0', ...before.slice(1)])
  await p.click('#applyMix')
  await p.selectOption('#isolate', 'eyes1')
  a.deepEqual(await stack(), ['eyes1'])
  const eye = readFileSync(await download('#oneLayer'))
  a.equal(eye.toString('ascii', 8, 12), 'WEBP')
  const oldEye = await p.evaluate(() => get().layers.eyes1)
  await p.setInputFiles('#replacePart', {
    name: 'eye.webp',
    mimeType: 'image/webp',
    buffer: readFileSync(new URL('./parts/er/eyes2.webp', import.meta.url)),
  })
  await p.waitForFunction((old) => !only && get().layers.eyes1 !== old, oldEye)
  a.deepEqual(await stack(), ['outfit0', ...before.slice(1)])
  const zip = readFileSync(await download('#archive'))
  a.equal(zip.readUInt32LE(0), 0x04034b50)
  a.equal(zip.readUInt16LE(zip.length - 12), 17)
  await p.selectOption('#isolate', '')
  const newPack = await download('#pack')
  const pack2 = JSON.parse(readFileSync(newPack, 'utf8'))
  a.equal(pack2.format, 'portrait/2')
  a(!pack2.sprites)
  const newDraft = await download('#saveDraft')
  await p.setInputFiles('#openDraft', newDraft)
  await p.waitForFunction(() => !!get().combos[plan(get())[0].tag])
  await game.evaluate(() => {
    state.intro.page = 'talk'
    state.intro.last = 3
    render()
    options()
  })
  await game.setInputFiles('.importArt input', newPack)
  await game.waitForSelector('.sceneArt[data-look="outfit0 base brow2 eyes1 nose0 mouth2"]')
  const legacy = await p.evaluate(() =>
    JSON.stringify({
      id: 'er',
      format: 'portrait/1',
      sprites: samples.er,
      nodes: [{ node: 'talk', frame: 2 }],
    }),
  )
  await game.evaluate(() => {
    hide()
    options()
  })
  await game.setInputFiles('.importArt input', {
    name: 'old.json',
    mimeType: 'application/json',
    buffer: Buffer.from(legacy),
  })
  await game.waitForSelector('img.sceneArt[data-frame="2"]')
  console.log(
    'OK: 76 transparent planes, mixed features, outfit isolation, draft, ZIP and v1/v2 round trips',
  )
  await p.goto(origin)
  await p.click('#new')
  await p.setInputFiles('#picture', { name: 'role.png', mimeType: 'image/png', buffer: er })
  await p.waitForFunction(() => get().version === 1)
  await p.setInputFiles('#biofile', {
    name: '设定.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('穿长衫，头发稍乱'),
  })
  await p.waitForFunction(() => get().bio === '穿长衫，头发稍乱')
  await p.fill('#name', '小云')
  await p.fill('#a', '蓝衣')
  await p.fill('#b', '白衣')
  await p.fill('#style', '墨色甲')
  await p.fill('#trigger', '下雨|病房')
  await p.fill('#plot', 'a｜不得外传\nb｜他笑了\nc｜下雨时非常紧张')
  a.deepEqual(await p.evaluate(() => plan(get()).map((o) => o.frame)), [0, 1, 5])
  const draft = await download('#saveDraft')
  await p.fill('#name', '新的名字')
  await p.setInputFiles('#openDraft', draft)
  await p.waitForFunction(() => get().name === '小云')
  const job = JSON.parse(readFileSync(await download('#task'), 'utf8'))
  a(!JSON.stringify(job).includes('不得外传'))
  await p.click('#generate')
  await p.waitForFunction(() => !working && get().sprites.length === 6)
  a.equal(reqs, 1)
  await p.fill('#style', '新风格')
  a(await p.isDisabled('#pack'))
  await p.setInputFiles('#sheet', { name: 'sheet.png', mimeType: 'image/png', buffer: er })
  await p.waitForFunction(() => !document.getElementById('pack').disabled)
  a.equal((await fetch(origin + '/render', { method: 'POST' })).status, 403)
  await p.click('#align')
  await p.check('#maskedArt')
  const coords = JSON.parse(readFileSync(new URL('marks.json', import.meta.url), 'utf8')).er
  for (const k of coords) {
    for (const i of [0, 2, 4, 6, 10]) {
      const r = await p.locator('#calImage').boundingBox()
      await p.mouse.click(r.x + (k[i] * r.width) / 448, r.y + (k[i + 1] * r.height) / 648)
    }
  }
  await p.click('#confirmCut')
  await p.waitForFunction(() => get().layers?.mask)
  a.equal(await p.locator('#composite img').count(), 6)
  console.log('OK: user atlas registration')
  await p.setViewportSize({ width: 390, height: 844 })
  a(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  a.deepEqual(errors, [])
  console.log(
    'OK local mock generation, private text, local draft, re-import, 390px, origin checks',
  )
} finally {
  await b.close()
  server.close()
  provider.close()
}
