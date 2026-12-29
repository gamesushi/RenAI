let mix = {},
  chosen = null,
  only = null
const isMasked = (p) => !!p.layers?.mask
function lineParts(p, line) {
  return p.combos[line.tag] ?? partsAt(line.frame, isMasked(p))
}
function partsSummary(m) {
  return Object.keys(layerNames)
    .map((k) => (k === 'mask' && !m.mask ? '' : layerNames[k][m[k]]))
    .filter(Boolean)
    .join(' · ')
}
function drawMix() {
  const p = get(),
    ok = p.layers && p.baseline === key(p)
  $('composer').hidden = !p.layers
  $('maskRow').hidden = !isMasked(p)
  $('hero').hidden = !!p.layers
  $('composite').hidden = !p.layers
  $('applyMix').disabled = !ok || !chosen
  $('oneLayer').disabled = !ok || !only
  $('replaceLabel').hidden = !ok || !only
  $('archive').disabled = !ok
  if (!p.layers) return
  if (only && !p.layers[only]) only = null
  $('composite').innerHTML = only
    ? '<img alt="" data-plane="' + only + '" src="' + p.layers[only] + '">'
    : layerStack(p.layers, mix)
  $('frameTitle').textContent = only
    ? '单层 · ' + only
    : (mix.outfit ? '换装' : '常服') +
      '　' +
      (mix.mask ? '白口罩' : '') +
      (chosen ? ' · ' + chosen.node : '')
  $('bindTarget').textContent = chosen ? '写入「' + chosen.node + '」' : '先点选右侧剧情节点'
  for (const k of Object.keys(layerNames)) {
    const g = $(k + 'Row')
    g.querySelectorAll('button').forEach((b, i) => b.classList.toggle('active', i === mix[k]))
  }
  $('isolate').replaceChildren(
    new Option('查看合成', ''),
    ...Object.keys(p.layers).map((k) => new Option(k, k)),
  )
  $('isolate').value = only || ''
}
for (const [k, options] of Object.entries(layerNames)) {
  const row = make('div', '')
  row.id = k + 'Row'
  row.className = 'partsRow'
  row.append(make('b', layerTitles[k]))
  options.forEach((name, i) => {
    const btn = make('button', name)
    btn.onclick = () => {
      mix[k] = i
      only = null
      drawMix()
    }
    row.append(btn)
  })
  $('controls').append(row)
}
$('isolate').onchange = (e) => {
  only = e.target.value
  drawMix()
}
$('applyMix').onclick = () => {
  if (!chosen) return
  get().combos[chosen.tag] = { ...mix }
  only = null
  paintPlan()
  drawMix()
  notify('已写入 ' + chosen.node + '。导出角色包后，在游戏设置中试用。')
}
$('oneLayer').onclick = () => {
  if (only) save(dataBlob(get().layers[only]), get().name + '-' + only + '.webp')
}
function dataBlob(uri) {
  return new Blob([Uint8Array.from(atob(uri.split(',')[1]), (c) => c.charCodeAt(0))], {
    type: 'image/webp',
  })
}
action('archive', 'onclick', async (p) => {
  const files = []
  for (const [name, data] of Object.entries(p.layers))
    files.push([name + '.webp', new Uint8Array(await dataBlob(data).arrayBuffer())])
  files.push(['nodes.json', new TextEncoder().encode(JSON.stringify(exportNodes(p), null, 2))])
  save(zipStored(files), p.name + '-独立图层.zip')
})
function exportNodes(p) {
  return plan(p).map((t) => ({ node: t.node, frame: t.frame, parts: lineParts(p, t) }))
}
// Offline uncompressed ZIP. Entries are fixed ASCII filenames, data is already compressed.
function zipStored(files) {
  const chunks = [],
    index = []
  function header(n, ...fields) {
    const a = new Uint8Array(n),
      v = new DataView(a.buffer)
    for (const [offset, value, size] of fields)
      size === 4 ? v.setUint32(offset, value, true) : v.setUint16(offset, value, true)
    return a
  }
  let start = 0,
    size = 0
  for (const [filename, bytes] of files) {
    const name = new TextEncoder().encode(filename)
    let crc = -1
    for (const byte of bytes) {
      crc ^= byte
      for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    const base = [
      [4, 20],
      [12, 33],
      [14, ~crc, 4],
      [18, bytes.length, 4],
      [22, bytes.length, 4],
      [26, name.length],
    ]
    chunks.push(header(30, [0, 0x04034b50, 4], ...base), name, bytes)
    index.push(
      header(46, [0, 0x02014b50, 4], [4, 20], ...base.map(([pos, v, n]) => [pos + 2, v, n]), [
        42,
        start,
        4,
      ]),
      name,
    )
    start += 30 + name.length + bytes.length
    size += 46 + name.length
  }
  return new Blob(
    [
      ...chunks,
      ...index,
      header(
        22,
        [0, 0x06054b50, 4],
        [8, files.length],
        [10, files.length],
        [12, size, 4],
        [16, start, 4],
      ),
    ],
    { type: 'application/zip' },
  )
}
// Calibrate imported drawings offline. Five landmarks in each of four cells.
let calibrating = null
const targets = ['画面左侧的眼睛外眼角', '画面右侧的眼睛外眼角', '鼻尖', '双唇中心', '下巴最低点']
function startCalibration() {
  const p = get()
  if (p.sprites.length !== 6) return
  calibrating = { p, coords: [], sprites: p.sprites }
  $('maskedArt').checked = isMasked(p)
  $('calibration').showModal()
  updateGuide()
}
function updateGuide() {
  const a = calibrating,
    n = a.coords.length,
    col = Math.min(3, Math.floor(n / 5))
  $('calImage').src = a.sprites[col]
  $('instruction').textContent =
    n === 20
      ? '标注完成。请检查最后一格后确认。'
      : col + 1 + ' / 4　' + labels[col] + '　·　请点' + targets[n % 5]
  $('confirmCut').disabled = n !== 20
  $('undoPoint').disabled = n === 0
  $('points').replaceChildren()
  for (const [x, y] of a.coords.slice(col * 5)) {
    const mark = make('i', '')
    mark.style.left = (x / 448) * 100 + '%'
    mark.style.top = (y / 648) * 100 + '%'
    $('points').append(mark)
  }
}
$('calImage').onclick = (e) => {
  const r = e.target.getBoundingClientRect()
  if (calibrating.coords.length >= 20) return
  calibrating.coords.push([
    (448 * (e.clientX - r.x)) / r.width,
    (648 * (e.clientY - r.y)) / r.height,
  ])
  updateGuide()
}
$('undoPoint').onclick = () => {
  calibrating.coords.pop()
  updateGuide()
}
$('align').onclick = startCalibration
$('cancelCut').onclick = () => $('calibration').close()
$('confirmCut').onclick = async () => {
  const { coords, p, sprites } = calibrating
  const points = []
  for (let i = 0; i < 20; i += 5)
    points.push([...coords.slice(i, i + 4).flat(), ...coords[i + 3], ...coords[i + 4]])
  $('confirmCut').disabled = true
  try {
    const result = await separate(sprites, points, $('maskedArt').checked)
    if (get() !== p || p.sprites !== sprites) return
    p.layers = result
    p.combos = {}
    $('calibration').close()
    select(0)
    refresh()
    notify('已建立独立图层，请在透明背景上检查对齐。')
  } catch (e) {
    $('instruction').textContent = e.message + ' 可撤销重选。'
    $('confirmCut').disabled = false
  }
}
loadRole('er')

action('replacePart', 'onchange', async (p, input) => {
  const file = input.files[0],
    plane = only
  if (!file || !plane || !p.layers) return
  const image = await planeImage(await fileAsImage(file))
  if (get() !== p || !only || plane !== only || p.baseline !== key(p)) return
  const c = board(),
    ctx = c.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const data = ctx.getImageData(0, 0, 448, 648).data
  let area = 0
  for (let j = 3; j < data.length; j += 4) area += +(data[j] > 80)
  if (!area || area > 220000 || (/^(eyes|brow|nose|mouth)/.test(plane) && area > 15000))
    throw Error('请导入对应的透明局部图，保留整张画布。')
  p.layers = { ...p.layers, [plane]: c.toDataURL('image/webp', 0.99) }
  p.sprites = await Promise.all(
    labels.map((_, i) => flatten(p.layers, partsAt(i, isMasked(p)), 'image/webp')),
  )
  if (p !== get()) return
  only = null
  displayGrid()
  refresh()
  notify('已替换 ' + plane + '。内置原图不变，请导出草稿保存改动。')
})
