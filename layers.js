// portrait/2 · all planes use the same 448 × 648 stage.
const layerNames = {
  outfit: ['常服', '换装'],
  brow: ['自然', '舒展', '紧蹙'],
  eyes: ['平视', '含笑', '睁大'],
  nose: ['自然', '笑时', '紧张'],
  mouth: ['闭口', '微笑', '微张'],
  mask: ['取下', '戴上'],
}
const layerTitles = {
  outfit: '衣装',
  brow: '眉形',
  eyes: '眼神',
  nose: '鼻部',
  mouth: '口形',
  mask: '口罩',
}
function partsAt(frame, masked = false) {
  const mood = frame % 3
  return {
    outfit: frame >= 3 ? 1 : 0,
    brow: mood,
    eyes: mood,
    nose: mood,
    mouth: mood,
    mask: masked && frame >= 3 ? 1 : 0,
  }
}
function goodParts(v, masked) {
  return (
    !!v &&
    Object.keys(layerNames).every(
      (k) =>
        Number.isInteger(v[k]) &&
        v[k] >= 0 &&
        v[k] < layerNames[k].length &&
        (k !== 'mask' || masked || v[k] === 0),
    )
  )
}
function selection(parts) {
  return [
    'outfit' + parts.outfit,
    'base',
    'brow' + parts.brow,
    'eyes' + parts.eyes,
    'nose' + parts.nose,
    'mouth' + parts.mouth,
    ...(parts.mask ? ['mask'] : []),
  ]
}
function layerKeys(masked) {
  return [
    'base',
    'outfit0',
    'outfit1',
    ...['brow', 'eyes', 'nose', 'mouth'].flatMap((k) => [0, 1, 2].map((i) => k + i)),
    ...(masked ? ['mask'] : []),
  ]
}
// Values are validated on import. No user-supplied node labels become markup.
function layerStack(layers, parts) {
  return selection(parts)
    .map((k) => '<img data-plane="' + k + '" alt="" src="' + layers[k] + '">')
    .join('')
}
async function planeImage(src) {
  if (typeof src !== 'string' || !/^data:image\/(webp|png);base64,[a-z0-9+/=]+$/i.test(src))
    throw Error('需要透明 WebP 或 PNG。')
  const image = new Image()
  image.src = src
  await image.decode()
  if (image.width !== 448 || image.height !== 648) throw Error('每张图层应为 448 × 648 像素。')
  return image
}
async function verifyLayers(set) {
  if (!set || typeof set !== 'object') throw Error('缺少图层')
  const names = layerKeys(!!set.mask)
  if (Object.keys(set).length !== names.length) throw Error('图层数量不符')
  await Promise.all(names.map((k) => planeImage(set[k])))
}
