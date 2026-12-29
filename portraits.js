// 只用当前场景和已经取得的记录。回忆中的服装不改动人物簿和通常问话。
const stageRoles = {
  boys: ['wu', 1],
  read: ['wu', 0],
  wait: ['rui', 2],
  girls: ['fei', 1],
  flower: ['fei', 2],
  shanghai: ['fei', 0],
  returning: ['an', 2],
  argument: ['rui', 2],
  leaving: ['wu', 0],
  corridor: ['rui', 2],
  promise: ['fei', 0],
  bundle: ['er', 5],
  incident: ['rui', 2],
  cloth: ['an', 2],
}
const retell = {
  an: { 白屋来信: 5, 白衣人的称呼: 3, 门后的半段话: 5, 六月的莲花: 0 },
  wu: { 舅舅的酒话: 5, 吾特的差事: 3, 一条干净腰带: 2, 两个喊惯了的称呼: 2 },
  rui: { 两次醒来: 5, 递水人的口供: 2, 隔水赴约: 0, 寄给谁的信: 1 },
  er: { 六号病床: 5, 十两一个: 2, 一次排演: 5, 尔芙的药: 5, 写好的一天: 2, 护士长说的花语: 4 },
  fei: { 另一份狗食: 2, 门外的人: 3, 给第几个人做饭: 4, 没署名的第二封信: 2, 同一本书的结尾: 1 },
}
let artEnabled = true
try {
  artEnabled = localStorage.getItem('ylw-art') !== 'off'
} catch {}
const packs = new Map()
function artSwitch() {
  return (
    '<button class="sub" onclick="toggleArt()">' +
    (artEnabled ? '隐藏人物立绘' : '显示人物立绘') +
    '</button><label class="sub importArt">试用工坊角色包<input type="file" accept=".json" hidden onchange="tryPack(this)"></label><p class="desc">试用仅本次有效，刷新恢复内置立绘。</p>'
  )
}
function toggleArt() {
  artEnabled = !artEnabled
  try {
    localStorage.setItem('ylw-art', artEnabled ? 'on' : 'off')
  } catch {}
  hide()
  render()
}
async function tryPack(input) {
  const f = input.files[0]
  if (!f) return
  try {
    if (f.size > 14000000) throw Error()
    const v = JSON.parse(await f.text())
    if (!castIds.includes(v.id) || !Array.isArray(v.nodes) || v.nodes.length > 18000) throw Error()
    if (v.format === 'portrait/2') {
      await verifyLayers(v.layers)
      if (v.nodes.some((t) => !goodParts(t.parts, !!v.layers.mask))) throw Error()
    } else if (v.format === 'portrait/1' && Array.isArray(v.sprites) && v.sprites.length === 6) {
      for (const uri of v.sprites) await planeImage(uri)
    } else throw Error()
    if (
      v.nodes.some(
        (t) =>
          typeof t.node !== 'string' || !Number.isInteger(t.frame) || t.frame < 0 || t.frame > 5,
      )
    )
      throw Error()
    packs.set(v.id, v)
    artEnabled = true
    hide()
    render()
    openBox('<h2>' + bios[v.id][0] + ' · 立绘已替换</h2><p>本次试用不修改存档和原始文件。</p>')
  } catch {
    openBox(
      '<h2>无法导入</h2><p>请选择工坊导出的《月落洼》角色包 JSON，支持分层包和旧版六张整图包。</p>',
    )
  }
}
function portrait(id, slot, kind, node) {
  if (!artEnabled || !castIds.includes(id)) return ''
  const temp = packs.get(id),
    config = temp?.nodes.find((t) => t.node === node),
    frame = config?.frame ?? slot
  const attrs = 'class="portrait ' + kind + '" data-actor="' + id + '" data-frame="' + frame + '"'
  if (temp?.format === 'portrait/1')
    return '<img ' + attrs + ' src="' + temp.sprites[frame] + '" alt="' + bios[id][0] + '">'
  const set = temp?.layers ?? portraitData[id]
  const m = config?.parts ?? partsAt(frame, !!set.mask)
  // Narrative emphasis can change one region without changing costume or speaking pose.
  if (!config && node === 'argument') {
    m.mouth = 0
    m.nose = 0
  }
  if (!config && node === 'read') {
    m.brow = 2
    m.eyes = 0
  }
  return (
    '<div ' +
    attrs +
    ' role="img" aria-label="' +
    bios[id][0] +
    '" data-look="' +
    selection(m).join(' ') +
    '">' +
    layerStack(set, m) +
    '</div>'
  )
}
function stageArt(a) {
  const t =
    a.page === 'talk' && a.last >= 0
      ? [castIds[a.last], [2, 0, 2, 3, 0][a.last]]
      : stageRoles[a.page]
  if (!t || !artEnabled) return ''
  const [id, f] = t
  return (
    '<div class="actor">' +
    portrait(id, f, 'sceneArt', a.page) +
    '<span>' +
    bios[id][0] +
    '</span></div>'
  )
}
function rosterArt(id, a) {
  if (id === 'an' && !a.path.includes('returning') && a.page !== 'returning' && a.page !== 'finish')
    return ''
  return portrait(id, id === 'er' && a.page === 'finish' ? 3 : 0, 'headArt', 'roster')
}
function testimonyArt(i, key) {
  const id = castIds[i],
    seen = key && has(key)
  const f = seen && Object.hasOwn(retell[id], key) ? retell[id][key] : id === 'er' ? 3 : 0
  const recalling = seen && ((id !== 'er' && f > 2) || (id === 'er' && f < 3))
  return !artEnabled
    ? ''
    : '<div class="testimony">' +
        portrait(id, f, 'testArt', seen ? key : 'interview') +
        '<span>' +
        bios[id][0] +
        '　／　' +
        (recalling ? '回忆中的片段' : '候问室') +
        '</span></div>'
}
