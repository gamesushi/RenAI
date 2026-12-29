// Build from the same playable projects that passed the browser and SDK checks.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const project = resolve('vertical/out/yueluowa')
const portraits = readFileSync(resolve(project, 'game/portraits.rpy'), 'utf8')
const planes = [...portraits.matchAll(/"(art\/\w+\/\w+\.webp)"/g)].map((x) => 'game/' + x[1])
assert.equal(new Set(planes).size, 76, 'Review the portrait layer count before packaging')
const files = [
  'game/portrait.rpy', 'game/portraits.rpy', 'game/script.rpy',
  'game/map0.png', 'game/map1.png', 'game/slice.json', ...new Set(planes),
]
const [web, zip] = ['Yueluowa.html', 'Yueluowa-RenPy.zip']
mkdirSync('review', { recursive: true })
const archive = resolve('review', zip)
const tar = (...args) => execFileSync('tar.exe', args, { windowsHide: true, encoding: 'utf8' })
// Never include an SDK, a local font, saves, caches, test cases or screenshots.
tar('-a', '-cf', archive, '-C', resolve('scripts'), 'Play.cmd', '-C', project, ...files)
const entries = tar('-tf', archive).trim().split(/\r?\n/).map((p) => p.replaceAll('\\', '/'))
assert.deepEqual(entries.sort(), ['Play.cmd', ...files].sort())
copyFileSync('月落洼·时珞庄案.html', resolve('review', web))
const sums = [web, zip].map((name) => {
  const hash = createHash('sha256').update(readFileSync(resolve('review', name))).digest('hex')
  return hash + '  ' + name
})
writeFileSync('review/SHA256SUMS', sums.join('\n') + '\n')
console.log(sums.join('\n'))
