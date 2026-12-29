// 同一切片逻辑用于工作台回填与离线打包。按各行的不透明像素投影寻找交界。
async function cutAtlas(source) {
  const im = new Image()
  im.src = source
  await im.decode()
  const { naturalWidth: w, naturalHeight: h } = im
  if (w < 480 || h < 480 || w * h > 18000000)
    throw Error('请提供宽高至少 480 像素、总像素不超过 1800 万的透明图集。')
  const raw = document.createElement('canvas')
  raw.width = w
  raw.height = h
  const ctx = raw.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(im, 0, 0)
  const pixels = ctx.getImageData(0, 0, w, h).data
  const mask = new Uint8Array(w * h)
  let area = 0
  for (let i = 0; i < mask.length; i++) area += mask[i] = +(pixels[i * 4 + 3] > 80)
  if (area > w * h * 0.87 || area < w * h * 0.12)
    throw Error('图集没有足够的透明留白或缺少主体，请检查背景。')
  function valley(count, center, span) {
    let best = Infinity,
      at = center
    for (let i = Math.floor(center - span); i <= center + span; i++) {
      const cost = count[i - 1] + 2 * count[i] + count[i + 1] + 0.04 * Math.abs(i - center)
      if (cost < best) {
        best = cost
        at = i
      }
    }
    return at
  }
  const rows = new Uint32Array(h)
  for (let k = 0; k < mask.length; k++) rows[Math.floor(k / w)] += mask[k]
  const row = valley(rows, h / 2, h * 0.076)
  if (rows[row] > w * 0.24) throw Error('不能识别上下两排。请使用三列两行、人物互不接触的图集。')
  const boxes = []
  for (const [top, bottom] of [
    [0, row],
    [row, h],
  ]) {
    const cols = new Uint32Array(w)
    for (let y = top; y < bottom; y++) for (let x = 0; x < w; x++) cols[x] += mask[y * w + x]
    const edges = [0, valley(cols, w / 3, w * 0.062), valley(cols, (w * 2) / 3, w * 0.062), w]
    if (edges.slice(1, 3).some((x) => cols[x] > h * 0.07))
      throw Error('有相邻人物重叠，请增加列间留白。')
    for (let col = 0; col < 3; col++) {
      let l = edges[col],
        r = edges[col + 1],
        a = top,
        b = bottom
      while (l < r && cols[l] < 5) l++
      while (l < r && cols[r - 1] < 5) r--
      const ink = (y) => {
        let s = 0
        for (let x = l; x < r; x++) s += mask[y * w + x]
        return s
      }
      while (a < b && ink(a) < 8) a++
      while (a < b && ink(b - 1) < (r - l) * 0.2) b--
      if (b - a < h * 0.3 || r - l < w * 0.14)
        throw Error('未能辨认六个完整半身像。请检查图集的分格。')
      boxes.push([l, a, r - l, b - a])
    }
  }
  const sprites = []
  for (const [x, y, sw, sh] of boxes) {
    const out = document.createElement('canvas')
    out.width = 448
    out.height = 648
    const s = Math.min(428 / sw, 632 / sh)
    const c = out.getContext('2d')
    c.imageSmoothingQuality = 'high'
    c.drawImage(raw, x, y, sw, sh, (448 - sw * s) / 2, 648 - sh * s, sw * s, sh * s)
    sprites.push(out.toDataURL('image/webp', 0.92))
  }
  return { boxes, sprites }
}
