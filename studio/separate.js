// 眼角确定局部坐标系，鼻尖和唇中线独立平移。只需一份头部底稿和两套服装。
function board() {
  const c = document.createElement('canvas')
  c.width = 448
  c.height = 648
  return c
}
async function flatten(set, parts, format = 'image/png') {
  const c = board(),
    ctx = c.getContext('2d')
  const images = await Promise.all(selection(parts).map((k) => planeImage(set[k])))
  for (const image of images) ctx.drawImage(image, 0, 0)
  return c.toDataURL(format)
}
function axes(m) {
  const [x, y, r, s, nx, ny, ux, uy, lx, ly, cx, cy] = m
  const d = Math.hypot(r - x, s - y)
  if (!(d > 35 && d < 200 && r > x && cy > ly && ly > ny))
    throw Error('请检查两眼外角、鼻尖、唇心与下巴的顺序。')
  return {
    x: (x + r) / 2,
    y: (y + s) / 2,
    d,
    t: Math.atan2(s - y, r - x),
    nose: [nx, ny],
    mouth: [(ux + lx) / 2, (uy + ly) / 2],
    chin: cy,
  }
}
function aligned(src, from, to, part) {
  const c = board(),
    ctx = c.getContext('2d')
  const [x, y] = to[part] || [to.x, to.y],
    [u, v] = from[part] || [from.x, from.y]
  ctx.translate(x, y)
  ctx.rotate(to.t - from.t)
  const scale = to.d / from.d
  ctx.scale(scale, scale)
  ctx.drawImage(src, -u, -v)
  return c
}
function faded(a, b, s) {
  const t = Math.min(1, Math.max(0, (s - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
function plane(src, cut) {
  const c = board(),
    ctx = c.getContext('2d')
  ctx.drawImage(src, 0, 0)
  const pixels = ctx.getImageData(0, 0, 448, 648)
  for (let y = 0; y < 648; y++)
    for (let x = 0; x < 448; x++) {
      const k = (y * 448 + x) * 4 + 3
      if (pixels.data[k]) pixels.data[k] *= cut(x, y)
    }
  ctx.putImageData(pixels, 0, 0)
  return c.toDataURL('image/webp', 0.98)
}
async function separate(sprites, points, mask = false) {
  const images = await Promise.all(sprites.slice(0, 4).map(planeImage))
  const loc = points.map(axes),
    ref = loc[0],
    out = {}
  const neck = Math.round(ref.chin + 5)
  const seam = (x) => neck + Math.min(0, Math.max(-20, (x - points[0][10] + 27) * 0.48))
  const cs = Math.cos(ref.t) / ref.d,
    sn = Math.sin(ref.t) / ref.d
  function coordinates(x, y) {
    const dx = x - ref.x,
      dy = y - ref.y
    return [dx * cs + dy * sn, dy * cs - dx * sn]
  }
  const [nx, ny] = coordinates(...ref.nose)
  const [mx, my] = coordinates(...ref.mouth)
  const border = (ny + my) / 2 + 0.009
  const bands = {
    brow: [0, 0.69, -0.39, -0.118, 0.058, 0.03],
    eyes: [0, 0.637, -0.118, 0.21, 0.07, 0.03],
    nose: [nx, 0.238, 0.22, border, 0.055, 0.023],
    mouth: [mx, 0.397, border, 0.93, 0.045, 0.026],
  }
  // The centre of each feature is removed from the base. Narrow overlap feathers
  // skin edges, with an opaque underlay only along the seam.
  function weight(band, x, y) {
    const [cx, r, lo, hi, fx, fy] = band
    return (
      faded(r, r - fx, Math.abs(x - cx)) * faded(lo - fy, lo + fy, y) * faded(hi + fy, hi - fy, y)
    )
  }
  const regions = Object.values(bands)
  const clip = board().getContext('2d')
  clip.drawImage(images[0], 0, 0)
  const alpha = clip.getImageData(0, 0, 448, 648).data
  out.base = plane(images[0], (x, y) => {
    const edge = seam(x)
    if (y >= edge + 4) return 0
    if (y >= edge) return faded(edge + 4, edge, y)
    const [u, v] = coordinates(x, y)
    return regions.some((b) => weight(b, u, v) >= 0.999) ? 0 : 1
  })
  for (const [i, j] of [0, 3].entries()) {
    const delta = mask ? 0 : Math.round(loc[j].chin - ref.chin)
    const dx = Math.round(loc[j].x - ref.x)
    const c = board(),
      ctx = c.getContext('2d')
    for (let row = neck - 22; row < 648; row++) {
      const factor = faded(neck + 55, neck, row)
      ctx.drawImage(
        images[j],
        0,
        Math.round(row + delta * factor),
        448,
        1,
        Math.round(-dx * factor),
        row,
        448,
        1,
      )
    }
    out['outfit' + i] = plane(c, (x, y) => +(y >= seam(x)))
  }
  for (const [part, band] of Object.entries(bands))
    for (let i = 0; i < 3; i++) {
      const source = i ? aligned(images[i], loc[i], ref, part) : images[0]
      out[part + i] = plane(
        source,
        (x, y) => weight(band, ...coordinates(x, y)) * (alpha[(y * 448 + x) * 4 + 3] / 255),
      )
    }
  if (mask) {
    const c = aligned(images[3], loc[3], ref, 'eyes')
    out.mask = plane(c, (x, y) => {
      const [u, v] = coordinates(x, y)
      const top = 0.247 - Math.max(0, 0.045 - Math.abs(u) * 0.2)
      const w = 0.78 - Math.max(0, v - 0.57) * 0.5
      const edge = Math.min(v - top, 1.205 - v, w - Math.abs(u), 1.205 - 0.73 * u * u - v)
      return faded(-0.015, 0.018, edge)
    })
  }
  return out
}
