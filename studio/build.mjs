import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const labels = ['neutral', 'smile', 'alarm']
const png = (p) => 'data:image/png;base64,' + readFileSync(p).toString('base64')
const read = (p) => readFileSync(p, 'utf8')
const people = JSON.parse(read('cast.json')),
  marks = JSON.parse(read('marks.json'))
const bundle = {},
  planes = {},
  reference = {},
  manifest = {}
const b = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await b.newPage()
  for (const f of ['../layers.js', 'split.js', 'separate.js'])
    await page.addScriptTag({ content: read(f) })
  for (const [i, [id, profile]] of Object.entries(people).entries()) {
    const file = 'original/' + id + '.png'
    const cut = await page.evaluate(
      async ([s, points, mask]) => {
        const { sprites, boxes } = await cutAtlas(s)
        const layers = await separate(sprites, points, mask)
        return { sprites, boxes, layers }
      },
      [png(file), marks[id], id === 'er'],
    )
    mkdirSync('sprites/' + id, { recursive: true })
    mkdirSync('parts/' + id, { recursive: true })
    planes[id] = cut.layers
    bundle[id] = cut.sprites
    for (const [k, v] of Object.entries(cut.layers))
      writeFileSync('parts/' + id + '/' + k + '.webp', Buffer.from(v.split(',')[1], 'base64'))
    const paths = cut.sprites.map((data, j) => {
      const path =
        'sprites/' + id + '/' + (j < 3 ? 'everyday' : 'alternate') + '-' + labels[j % 3] + '.webp'
      writeFileSync(path, Buffer.from(data.split(',')[1], 'base64'))
      return path
    })
    manifest[id] = {
      ...profile,
      source: file,
      boxes: cut.boxes,
      paths,
      layers: Object.keys(cut.layers),
    }
    if (process.env.PORTRAIT_COVERS) {
      const cover = join(process.env.PORTRAIT_COVERS, 'p00' + (i + 1) + '.png')
      if (existsSync(cover)) reference[id] = png(cover)
    }
  }
} finally {
  await b.close()
}
writeFileSync('manifest.json', JSON.stringify(manifest, null, 2))
writeFileSync('../portraitData.js', 'const portraitData=' + JSON.stringify(planes) + ';\n')
const safe = (v) => JSON.stringify(v).replaceAll('<', '\\u003c')
const file = read('workbench.html').replace(
  '/*BUNDLE*/',
  () =>
    'const cast=' +
    safe(people) +
    ',samples=' +
    safe(bundle) +
    ',planes=' +
    safe(planes) +
    ',refs=' +
    safe(reference) +
    ';\n' +
    ['../layers.js', 'split.js', 'separate.js', 'workbench.js', 'editor.js']
      .map((f) => read(f))
      .join('\n'),
)
writeFileSync('立绘工坊.html', file)
console.log('Built layered portraits', Object.keys(planes), file.length)
