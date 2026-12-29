const $ = (id) => document.getElementById(id)
const fields = ['name', 'bio', 'style', 'a', 'b', 'trigger', 'plot']
const labels = [
  '常服 · 平静',
  '常服 · 笑意',
  '常服 · 惊惧',
  '换装 · 平静',
  '换装 · 笑意',
  '换装 · 惊惧',
]
const looks =
  '民国初年江南，写实连环画。细褐墨线、透明淡彩和水粉的颗粒层次，低饱和色彩，纸本插画质感。'
let active = 'er',
  current = 0,
  model = null,
  working = false
const projects = {}
function initial(id) {
  const p = cast[id]
  const project = {
    name: p?.name || '',
    bio: p?.bio || '',
    style: looks,
    a: p?.costumes[0] || '',
    b: p?.costumes[1] || '',
    trigger: p?.trigger || '',
    plot: p?.plot || '',
    picture: refs[id] || '',
    refname: refs[id] ? '人物封面 · ' + p.name : '尚未上传',
    sprites: samples[id] || [],
    layers: planes[id],
    combos: {},
    manual: {},
    version: 0,
  }
  project.baseline = key(project)
  return project
}
const key = (p) => JSON.stringify([p.name, p.bio, p.style, p.a, p.b, p.version])
const get = () => projects[active]
let timer
function notify(s) {
  clearTimeout(timer)
  $('status').classList.toggle('flash', !s.startsWith('本地草稿仅'))
  timer = setTimeout(() => $('status').classList.remove('flash'), 5000)
  $('status').textContent = s
}
function make(tag, text) {
  const el = document.createElement(tag)
  el.textContent = text
  return el
}
function renderNav() {
  $('roles').replaceChildren()
  for (const role of [...Object.keys(cast), 'custom']) {
    const e = make('button', cast[role]?.name || '＋ 新人物')
    if (role === 'custom') e.id = 'new'
    if (role === active) e.className = 'active'
    e.onclick = () => loadRole(role)
    $('roles').append(e)
  }
}
function loadRole(id) {
  active = id
  const p = (projects[id] ??= initial(id))
  for (const k of fields) $(k).value = p[k]
  if (p.picture) $('reference').src = p.picture
  else $('reference').removeAttribute('src')
  $('refname').textContent = p.refname
  renderNav()
  displayGrid()
  select(0)
  refresh()
  notify('本地草稿仅在本页保留。切换人物可保留修改，刷新前请导出。')
}
function pick(line, trigger) {
  const tense =
    /不安|惊|紧张|担心|恐|急|骇|害怕|发抖|颤|愣|慌|吓|失色|惊愕|震动|警觉|大叫|哭|惶|瞪大/.test(
      line,
    )
  const happy =
    /笑|欣喜|高兴|雀跃|开心|愉快|轻松|打趣|莞尔/.test(line) &&
    !/没笑|不笑|收起笑|笑不出来|笑容消失/.test(line)
  const alt = trigger
    .split(/[|｜、，,]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .some((s) => line.includes(s))
  return (alt ? 3 : 0) + (tense ? 2 : happy ? 1 : 0)
}
function plan(p) {
  return p.plot
    .split(/\r?\n/)
    .map((v) => v.trim())
    .filter(Boolean)
    .map((s, i) => {
      const cut = s.search(/[|｜]/),
        node = cut > 0 ? s.slice(0, cut).trim() : 'scene-' + (i + 1)
      const text = cut < 0 ? s : s.slice(cut + 1).trim()
      const tag = JSON.stringify([node, text])
      return { node, text, tag, frame: p.manual[tag] ?? pick(text, p.trigger) }
    })
}
function paintPlan() {
  const p = get(),
    lines = plan(p)
  $('summary').textContent =
    lines.length +
    ' 个节点 · ' +
    new Set(lines.map((o) => JSON.stringify(lineParts(p, o)))).size +
    ' 种差分'
  $('nodes').replaceChildren()
  for (const line of lines) {
    const el = make('div', '')
    el.className = 'node'
    const bound = p.combos[line.tag]
    if (bound) el.classList.add('bound')
    if (chosen?.tag === line.tag) el.classList.add('activeNode')
    const btn = make(
      'button',
      line.node + '\n' + line.text + (bound ? '\n◆ ' + partsSummary(bound) : ''),
    )
    btn.onclick = () => {
      select(line.frame, line)
      paintPlan()
    }
    const sel = make('select', '')
    for (const [i, label] of labels.entries()) sel.add(new Option(label, i))
    sel.setAttribute('aria-label', line.node + ' 立绘')
    if (bound) sel.add(new Option('自由组合', 'mix'))
    sel.value = bound ? 'mix' : line.frame
    sel.onchange = () => {
      delete p.combos[line.tag]
      p.manual[line.tag] = Number(sel.value)
      select(Number(sel.value), { ...line, frame: Number(sel.value) })
      paintPlan()
      updatePrompt()
    }
    el.append(btn, sel)
    $('nodes').append(el)
  }
}
function prompt(p) {
  const used = [...new Set(plan(p).map((o) => labels[o.frame]))].join('、')
  return [
    '以所附图片的人物形象或黑色剪影为造型参考。忽略图上文字和背景。绘制一个角色的透明游戏立绘图集。',
    '角色　' + p.name + '。' + p.bio,
    '画风　' + p.style,
    '固定头身比例、脸型、肤色、发式、肢体姿态和视角。保持同一人物身份，不增加道具、线索或伤痕。',
    '正方形透明 PNG，严格三列两排共六个半身像。上排全是' + p.a + '。下排全是' + p.b + '。',
    '每排从左至右依次为平静专注、带笑弯眼、震惊不安。' +
      (used ? '当前剧情会用到' + used + '。' : ''),
    '每格头顶、手臂和腰线均完整，各留 5% 透明间距。腰部平切，对齐头顶、双眼与腰线。禁止背景、文字、投影、边框和人物重叠。',
  ].join('\n')
}
function updatePrompt() {
  $('prompt').value = prompt(get())
}
function refresh() {
  const p = get(),
    stale = key(p) !== p.baseline
  $('dirty').textContent = !p.sprites.length
    ? '等待出图'
    : stale
      ? '设定已改 · 下方为旧稿，待重绘'
      : p.sprites === samples[active]
        ? '内置样稿 · 请校对'
        : '新图 · 请校对六格'
  $('who').textContent = p.name.slice(0, 7) || '待命名'
  $('pack').disabled = $('single').disabled = stale || p.sprites.length !== 6
  $('generate').disabled = working || !model
  $('generate').textContent = working ? '正在绘制…' : '生成六格立绘'
  if (chosen && !plan(p).some((o) => o.tag === chosen.tag)) chosen = null
  $('align').disabled = stale || p.sprites.length !== 6
  paintPlan()
  updatePrompt()
  drawMix()
}
function select(i, line = null) {
  chosen = line
  only = null
  mix = line ? { ...lineParts(get(), line) } : partsAt(i, isMasked(get()))
  drawMix()
  current = i
  const p = get()
  if (p.sprites[i]) $('hero').src = p.sprites[i]
  else $('hero').removeAttribute('src')
  if (!p.layers) $('frameTitle').textContent = labels[i]
  ;[...$('grid').children].forEach((el, j) => el.classList.toggle('active', i === j))
}
function displayGrid() {
  const p = get()
  $('grid').replaceChildren()
  for (const [i, label] of labels.entries()) {
    const btn = make('button', '')
    if (p.sprites[i]) {
      const im = new Image()
      im.src = p.sprites[i]
      im.alt = ''
      btn.append(im)
    }
    btn.append(label)
    btn.onclick = () => {
      select(i)
      paintPlan()
    }
    $('grid').append(btn)
  }
}
function fileAsImage(f) {
  if (
    !f ||
    !['image/png', 'image/jpeg', 'image/webp'].includes(f.type) ||
    f.size > 12 * 1024 * 1024
  )
    throw Error('请使用不超过 12 MB 的 PNG、JPG 或 WebP 图片。')
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onerror = () => reject(Error('文件读取失败'))
    r.onload = async () => {
      try {
        const im = new Image()
        im.src = r.result
        await im.decode()
        if (im.naturalHeight * im.naturalWidth > 18000000) throw Error()
        resolve(im.src)
      } catch {
        reject(Error('图片损坏或超过 1800 万像素。'))
      }
    }
    r.readAsDataURL(f)
  })
}
function validate(p) {
  if (!p.name.trim() || !p.bio.trim() || !p.style.trim() || !p.a.trim() || !p.b.trim())
    throw Error('请填全姓名、设定、画风和两套服装。')
  if (!p.picture) throw Error('请先上传剪影或人物参考图。')
}
async function install(data, p, signature) {
  const { sprites } = await cutAtlas(data)
  if (key(p) !== signature || get() !== p) throw Error('人物或设定已改变，未覆盖之前的立绘。')
  p.sprites = sprites
  p.layers = null
  p.combos = {}
  chosen = null
  p.baseline = signature
  displayGrid()
  refresh()
  select(0)
  notify('已切分六张立绘。点击「校准新图的五官位置」后，可独立切换眉形、眼神、鼻部、口形和服装。')
}
for (const k of fields)
  $(k).oninput = () => {
    get()[k] = $(k).value
    refresh()
  }
function action(id, event, fn) {
  $(id)[event] = async () => {
    try {
      await fn(get(), $(id))
    } catch (e) {
      notify(e.message)
    } finally {
      if (event === 'onchange') $(id).value = ''
    }
  }
}
action('picture', 'onchange', async (p, e) => {
  const f = e.files[0]
  if (!f) return
  const data = await fileAsImage(f)
  if (get() !== p) return
  p.picture = data
  p.refname = f.name
  p.version++
  $('reference').src = data
  $('refname').textContent = f.name
  refresh()
  notify('参考图仅在本页使用。请核对人物设定和画风。')
})
action('scriptfile', 'onchange', async (p, e) => {
  const f = e.files[0]
  if (!f) return
  if (f.size > 72000) throw Error('请按人物拆分为较短的文本。')
  const text = await f.text()
  if (text.length > 18000) throw Error('每次请导入 18000 字以内。')
  if (get() !== p) return
  p.plot = $('plot').value = text
  refresh()
})
action('sheet', 'onchange', async (p, e) => {
  validate(p)
  if (!e.files[0]) return
  const signature = key(p)
  await install(await fileAsImage(e.files[0]), p, signature)
})
$('auto').onclick = () => {
  get().manual = {}
  get().combos = {}
  select(0)
  refresh()
  notify('已重新按关键词匹配。请选择节点预览，必要时逐行修订。')
}
$('bg').onclick = () => {
  $('bg').textContent = $('stage').classList.toggle('check') ? '切回场景底色' : '检查透明背景'
}
$('reset').onclick = () => {
  if (confirm('恢复当前人物的底稿和样张？未导出的修改将被清除。')) {
    delete projects[active]
    loadRole(active)
  }
}
function save(blob, name) {
  const a = make('a', '')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 15000)
}
function jsonFile(data, tag) {
  save(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    get().name.replace(/[^一-龥a-zA-Z0-9_-]/g, '_') + '-' + tag + '.json',
  )
}
action('task', 'onclick', (p) => {
  validate(p)
  jsonFile(
    {
      format: 'portrait-request/1',
      id: active,
      reference: p.picture,
      name: p.name,
      bio: p.bio,
      style: p.style,
      outfits: [p.a, p.b],
      trigger: p.trigger,
      prompt: prompt(p),
      nodes: plan(p).map(({ node, frame }) => ({ node, frame })),
    },
    '绘制任务',
  )
  notify('任务含参考图、人物设定、提示词和场景编号，不含剧情正文。生成透明图集后，可在这里导入。')
})
action('pack', 'onclick', (p) => {
  if (chosen && p.layers && JSON.stringify(mix) !== JSON.stringify(lineParts(p, chosen)))
    throw Error('当前组合尚未写入，请先应用到节点。')
  const nodes = exportNodes(p)
  if (new Set(nodes.map((n) => n.node)).size !== nodes.length)
    throw Error('节点名重复，请先给每行不同的名字。')
  jsonFile(
    p.layers
      ? { format: 'portrait/2', id: active, name: p.name, nodes, layers: p.layers, defaults: mix }
      : { format: 'portrait/1', id: active, name: p.name, labels, nodes, sprites: p.sprites },
    '立绘包',
  )
  notify(
    active === 'custom'
      ? '已保存通用角色包。新角色尚未绑定月落洼的剧情。'
      : '在游戏「设置」中选择「试用工坊角色包」可直接预览。',
  )
})
action('single', 'onclick', async (p) => {
  if (p.layers) {
    const uri = await flatten(p.layers, mix)
    save(await (await fetch(uri)).blob(), p.name + '-组合.png')
    return
  }
  const im = $('hero')
  await im.decode()
  const c = make('canvas', '')
  c.width = 448
  c.height = 648
  c.getContext('2d').drawImage(im, 0, 0)
  c.toBlob((b) => save(b, p.name + '-' + labels[current] + '.png'))
})
action('copy', 'onclick', async () => {
  try {
    await navigator.clipboard.writeText($('prompt').value)
    notify('提示词已复制。')
  } catch {
    $('prompt').select()
    notify('请使用 Ctrl+C 复制选中的提示词。')
  }
})
action('generate', 'onclick', async (p) => {
  validate(p)
  if (!model || working) return
  const sig = key(p)
  if (
    !confirm('将当前参考图和绘图提示词发送到 ' + model.host + '，可能产生费用。继续生成六格图集？')
  )
    return
  working = true
  refresh()
  notify('正在绘图。请保持当前人物与设定不变。')
  try {
    const res = await fetch('/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: p.picture, prompt: prompt(p) }),
    })
    const r = await res.json()
    if (!res.ok) throw Error(r.error || '生成失败')
    save(await (await fetch(r.image)).blob(), p.name + '-图集.png')
    await install(r.image, p, sig)
  } finally {
    working = false
    refresh()
  }
})
if (location.protocol === 'http:')
  fetch('/capabilities')
    .then((r) => r.json())
    .then((v) => {
      if (v.host) {
        model = v
        $('service').textContent = '已连接 ' + v.host + ' · 仅确认生成时发送参考图和绘图提示词。'
        refresh()
      } else $('service').textContent = '尚未配置绘图服务。可先导出绘制任务，再导入透明图集。'
    })
    .catch(() => {})

// 仅供本人保存。角色包不附带原始剧情，草稿则保留私有字段。
action('saveDraft', 'onclick', (p) => {
  const data = {
    format: 'portrait-draft/1',
    id: active,
    picture: p.picture,
    fields: Object.fromEntries(fields.map((k) => [k, p[k]])),
    choices: plan(p).map((t) => t.frame),
    combos: plan(p).map((t) => p.combos[t.tag] || null),
    layers: p.layers && key(p) === p.baseline ? p.layers : null,
  }
  jsonFile(data, '本地草稿')
  notify('草稿含参考图、剧情和已校准的图层。未校准的图集需另存。')
})
action('openDraft', 'onchange', async (p, e) => {
  const f = e.files[0]
  if (!f) return
  if (f.size > 32000000) throw Error('草稿超过大小限制。')
  const d = JSON.parse(await f.text())
  if (
    d.format !== 'portrait-draft/1' ||
    ![...Object.keys(cast), 'custom'].includes(d.id) ||
    !fields.every(
      (k) => typeof d.fields?.[k] === 'string' && d.fields[k].length <= $(k).maxLength,
    ) ||
    !Array.isArray(d.choices)
  )
    throw Error('请选择本地草稿文件。')
  if (d.picture && !/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(d.picture))
    throw Error('参考图格式不支持。')
  const next = initial(d.id)
  for (const k of fields) next[k] = d.fields[k]
  if (next.picture !== d.picture) {
    next.version++
    next.picture = d.picture
    next.refname = '草稿参考图'
  }
  for (const [i, t] of plan(next).entries())
    if (Number.isInteger(d.choices[i]) && d.choices[i] >= 0 && d.choices[i] < 6)
      next.manual[t.tag] = d.choices[i]
  if (d.layers) {
    await verifyLayers(d.layers)
    next.layers = d.layers
    next.baseline = key(next)
    next.sprites = await Promise.all(
      labels.map((_, i) => flatten(d.layers, partsAt(i, isMasked(next)), 'image/webp')),
    )
  }
  for (const [i, t] of plan(next).entries())
    if (goodParts(d.combos?.[i], isMasked(next))) next.combos[t.tag] = d.combos[i]
  if (projects[d.id] && !confirm('打开草稿并替换该人物当前编辑内容？')) return
  projects[d.id] = next
  loadRole(d.id)
  notify('已打开草稿。绘制设定有变化时请另行导入匹配的成图。')
})

action('biofile', 'onchange', async (p, e) => {
  const f = e.files[0]
  if (!f) return
  if (f.size > 6000) throw Error('人物设定请精简到 1400 字以内。')
  const text = (await f.text()).trim()
  if (!text || text.length > 1400) throw Error('请导入 1 至 1400 字的角色设定。')
  if (p !== get()) return
  p.bio = $('bio').value = text
  refresh()
  notify('已读取人物设定，原始画稿会保留作为比较。')
})
