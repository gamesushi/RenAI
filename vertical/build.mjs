import { mkdirSync, copyFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('.', import.meta.url))
const path = (...xs) => resolve(root, ...xs)
const sdk = process.env.RENPY_SDK || path('../../../../renpy')
const test = process.argv.includes('--test')
const sample = process.argv.includes('--template')
const target = path('out', (sample ? 'starter' : 'yueluowa') + (test ? '-test' : ''), 'game')
const read = (f) => readFileSync(path(f), 'utf8')
const copy = (src, name) => {
  mkdirSync(resolve(target, name, '..'), { recursive: true })
  copyFileSync(path(src), resolve(target, name))
}
copy('template/portrait.rpy', 'portrait.rpy')
copy(resolve(sdk, 'sdk-fonts/SourceHanSansLite.ttf'), 'SourceHanSansLite.ttf')
const project = sample ? 'starter' : 'case'
const script = read(project + '/script.rpy')
writeFileSync(
  resolve(target, 'script.rpy'),
  test ? script.replace(/(define config\.save_directory = ".+?)"/, '$1-Test"') : script,
)
if (test) copy(project + '/test.rpy', 'test.rpy')
if (!sample) {
  // Only the game's trusted, checked-in sources run here. Never run arbitrary uploaded scripts.
  const src = ['case', 'prologue', 'chapters', 'portraits', 'art']
    .map((f) => read('../' + f + '.js'))
    .join('\n')
  const { sites, cards, links, memories, people, chapters, bios, retell, maps } = runInNewContext(
    src +
      '\n;({sites,cards,links,memories,people,chapters,bios,retell,maps:[drawing(0),drawing(1)]})',
    {},
    { timeout: 2000 },
  )
  const rooms = ['厨房', '小山北坡'].map((name) => sites.find((s) => s[0] === name))
  const evidence = rooms.flatMap((s) => s[5])
  const witnesses = [
    [0, 'an'],
    [4, 'fei'],
  ].map(([i, id]) => {
    const [, word, key, react, ask, reply] = memories[i].find((row) => row[0] === 'knife')
    return {
      id,
      word,
      key,
      react,
      ask,
      reply,
      bio: bios[id],
      intro: people[i][2],
      frame: retell[id][key] ?? 0,
    }
  })
  const keys = [...evidence, ...witnesses.map((w) => w.key)]
  const matches = links.filter(
    ([phase, a, b]) => phase <= 1 && keys.includes(a) && keys.includes(b),
  )
  assert.equal(matches.length, 2)
  assert.equal(keys.length, 8)
  const data = {
    rooms: rooms.map((s) => [s[0], s[4], s[5], s[1], s[2]]),
    cards: Object.fromEntries(keys.map((k) => [k, cards[k]])),
    witnesses,
    matches,
    chapter: chapters[1],
  }
  writeFileSync(resolve(target, 'slice.json'), JSON.stringify(data, null, 2))
  const art = '../studio/renpy-export/game/'
  if (!existsSync(path(art, 'portraits.rpy'))) {
    if (!existsSync(path('../studio/manifest.json')))
      execFileSync(process.execPath, [path('../studio/build.mjs')], { stdio: 'inherit' })
    execFileSync(process.execPath, [path('../studio/export-renpy.mjs')], { stdio: 'inherit' })
  }
  copy(art + 'portraits.rpy', 'portraits.rpy')
  for (const [, file] of read(art + 'portraits.rpy').matchAll(/"(art\/\w+\/\w+\.webp)"/g))
    copy(art + file, file)
  const { chromium } = await import('playwright-core')
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage({
      viewport: { width: 700, height: 510 },
      deviceScaleFactor: 1.5,
    })
    for (const [i, map] of maps.entries()) {
      await page.setContent('<style>body{margin:0}svg{display:block}</style>' + map)
      await page.screenshot({ path: resolve(target, 'map' + i + '.png') })
    }
  } finally {
    await browser.close()
  }
}
console.log(target)
