// Emit only artwork and controlled attribute names. No script, covers or biographies.
import { readFileSync, mkdirSync, copyFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const target = resolve(root, 'renpy-export/game')
const sdk = process.env.RENPY_SDK || resolve(root, '../../../../renpy')
const font = resolve(sdk, 'sdk-fonts/SourceHanSansLite.ttf')
const manifest = JSON.parse(readFileSync(resolve(root, 'manifest.json'), 'utf8'))
const slots = ['outfit', 'base', 'brow', 'eyes', 'nose', 'mouth', 'mask']
const ids = ['an', 'wu', 'rui', 'er', 'fei']
const overrides = new Map()
for (const file of process.argv.slice(2)) {
  const { id, format, layers } = JSON.parse(readFileSync(file, 'utf8'))
  if (format !== 'portrait/2' || !ids.includes(id) || overrides.has(id))
    throw Error('需要不同角色的 portrait/2 分层包')
  overrides.set(id, layers)
}
const output = []
const images = []
const names = []
for (const id of ids) {
  const { name, layers } = manifest[id]
  names.push(name)
  const custom = overrides.get(id)
  const expected = slots.flatMap((s) =>
    s === 'base'
      ? [s]
      : s === 'mask'
        ? id === 'er'
          ? [s]
          : []
        : Array.from({ length: s === 'outfit' ? 2 : 3 }, (_, i) => s + i),
  )
  const source = custom ? Object.keys(custom) : layers
  if (source.length !== expected.length || !expected.every((key) => source.includes(key)))
    throw Error(id + ' 的图层与本案配置不匹配')
  output.push('layeredimage ylw_' + id + ':')
  for (const slot of slots) {
    const keys = expected.filter((key) => key.startsWith(slot))
    if (keys.length > 1) output.push('    group ' + slot + ':')
    for (const key of keys) {
      const path = 'art/' + id + '/' + key + '.webp'
      if (custom && !/^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(custom[key]))
        throw Error('请用工坊导出的 WebP 图层包')
      const data = custom
        ? Buffer.from(custom[key].split(',')[1], 'base64')
        : readFileSync(resolve(root, 'parts', id, key + '.webp'))
      if (data.toString('ascii', 8, 12) !== 'WEBP') throw Error(path)
      images.push([path, data])
      if (keys.length === 1)
        output.push(
          slot === 'base' ? '    always:' : '    attribute mask:',
          '        "' + path + '"',
        )
      else
        output.push(
          '        attribute ' + key + (key === keys[0] ? ' default:' : ':'),
          '            "' + path + '"',
        )
    }
  }
  output.push('')
}
mkdirSync(target, { recursive: true })
for (const id of ids) mkdirSync(resolve(target, 'art', id), { recursive: true })
for (const [path, data] of images) writeFileSync(resolve(target, path), data)
output.push(
  'define cast_tags = ' + JSON.stringify(ids.map((id) => 'ylw_' + id)),
  'define cast_names = ' + JSON.stringify(names),
  '',
)
writeFileSync(resolve(target, 'portraits.rpy'), output.join('\n'))
copyFileSync(resolve(root, 'portrait-demo.rpy'), resolve(target, 'script.rpy'))
if (existsSync(font)) copyFileSync(font, resolve(target, 'SourceHanSansLite.ttf'))
else console.warn('请设置 RENPY_SDK 指向含 sdk-fonts/SourceHanSansLite.ttf 的 SDK 后再导出示例。')
console.log(images.length, 'planes ->', target)
