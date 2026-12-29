const $ = (id) => document.getElementById(id)
const key = 'ylw-detective-1'
function fresh() {
  return {
    intro: newIntro(),
    phase: 0,
    found: [],
    solved: [],
    asked: [],
    notes: '',
    answers: [],
    closed: false,
  }
}
let state = fresh()
try {
  const v = JSON.parse(localStorage.getItem(key))
  if (v && Array.isArray(v.found) && v.found.every((k) => cards[k])) state = v
} catch {}
let filter = '全部',
  tab = 0,
  area = state.phase,
  place = [0, 7, 11][area],
  person = 0,
  record = '',
  pair = [],
  feedback = '',
  q = 0,
  challenge = false
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
    $('status').textContent = '已存档'
  } catch {
    $('status').textContent = '仅本次有效'
  }
}
function has(c) {
  return state.found.includes(c)
}
function done(i) {
  return state.solved.includes(i)
}
function add(c) {
  if (!has(c)) state.found.push(c)
}
const need = [
  [0, 1],
  [4, 7],
  [2, 3, 5, 6, 8, 9, 10, 12, 14],
]
const required = [
  ['body', 'lead', 'lesson', 'translation'],
  ['old', 'machine', 'marker', 'ward'],
  ['water', 'food', 'clock', 'map', 'kin', 'notch', 'sewing', '两次醒来', '一次排演', '白屋来信'],
]
const tasks = [
  '核对庄主采购的东西是否都还在',
  '还原黑杯摔碎后是谁递了什么',
  '核对两名姑娘各自对狗做过什么',
  '核对昨晚先后进厨房的两份口供',
  '核对北坡那把刀的来路',
  '找出石块上的血可能来自谁',
  '查清十四日被骂出门的那个人',
  '核对两份写着九月二十日的记录',
  '用实验记录解释值日日期',
  '把北岸厨房与姑娘追出去的证词连起来',
  '查证东林死者衣物的归属',
]
function nextTask() {
  const i = need[state.phase].find((i) => !done(i))
  if (i !== undefined)
    return {
      i,
      goal:
        tasks[i] ||
        (i === 12 ? '查清石屋里那件东西的用途' : '查清课本里的安排与先生的教学方法有何关系'),
      targets: links[i].slice(1, 3),
    }
  const c = required[state.phase].find((c) => !has(c))
  if (c) return { goal: '补查　' + where(c), targets: [c] }
}
const unlocked = () => state.phase === 2 && !nextTask()
function where(c) {
  const pre = missingFor(c)
  if (pre && !has(c)) return where(pre)
  const thread = threads.findIndex((t) => t[1] === c)
  if (thread >= 0) {
    const pre = threads[thread][0].find((k) => !has(k))
    return pre ? where(pre) : '单独回访' + people[thread][0] + '，问问没说完的事。'
  }
  const m = cueFor(c)
  if (m) {
    const i = memories.findIndex((ms) => ms.includes(m))
    return canRecall(m) ? '向' + people[i][0] + '提起「' + m[1] + '」。' : where(m[0])
  }
  const loc = sites.find((s) => s[5].includes(c))
  if (loc)
    return ['时珞庄', '庄外', '北岸'][loc[3]] + ' · ' + loc[0] + '，查看「' + cards[c][0] + '」。'
  for (const p of people) {
    const v = p[3].find((x) => x[1] === c)
    if (v) return has(v[0]) ? '向' + p[0] + '出示「' + cards[v[0]][0] + '」。' : where(v[0])
  }
}
function openBox(html) {
  $('inside').innerHTML = html
  if (!$('modal').open) $('modal').showModal()
  $('modal').scrollTop = 0
}
function hide() {
  $('modal').close()
}
function hint() {
  const t = nextTask()
  if (!t)
    return openBox(
      '<h2>可以结案了</h2><p>从结案页提交你的推理。尚未交卷时，可以随时回去翻查案卷。</p>',
    )
  const missing = t.targets.find((k) => !has(k))
  openBox(
    '<small>巡丁的建议</small><h2>' +
      t.goal +
      '</h2><p>' +
      (missing
        ? where(missing)
        : '你手里已有相应材料。打开比对，选择一对能互相印证或彼此矛盾的记录。') +
      '</p>' +
      (t.i !== undefined
        ? '<details><summary>显示这一步的两条记录</summary><p>' +
          t.targets.map((k) => (has(k) ? '已有「' + cards[k][0] + '」' : where(k))).join('<br>') +
          '</p></details>'
        : ''),
  )
}
function showNotes() {
  openBox(
    '<small>私家侦探手记　／　随案保存</small><h2>我的笔记</h2><textarea aria-label="我的笔记" id="memo" placeholder="把你怀疑的时间、物品、人物写在这里……"></textarea><h3>已查明的事实</h3>' +
      facts(),
  )
  $('memo').value = state.notes
  $('memo').oninput = (e) => {
    state.notes = e.target.value
    save()
  }
}
function facts() {
  return (
    state.solved
      .map(
        (i) =>
          '<details><summary>' + links[i][3] + '</summary><p>' + links[i][4] + '</p></details>',
      )
      .join('') || '<p class="desc">比对成功的记录会留在这里。</p>'
  )
}
function options() {
  if (inStory())
    return openBox(
      '<small>月落洼　／　单人故事</small><h2>入庄须知</h2><p>你是受托寻人的私家侦探。沿途可以向不同的人打听消息，姓名与关系会记进人物簿。课堂里来得及问三个人，稍后可以追问这三个人。</p><p class="desc">进度仅保存在当前浏览器。改编自智乐源《月落洼》，含虚构死亡与家庭伤害情节，适合成年玩家。</p>' +
        artSwitch() +
        '<button class="sub" onclick="restart()">从头开始</button>',
    )
  openBox(
    '<small>月落洼　／　单人改编试玩</small><h2>调查说明</h2><p>选地点，逐件查看物证。打开问话，向五名当事人出示证据。到比对页点选两项记录，检验想法。手记可随时翻阅。看到相关物件后，可以向不同的人提起旧事。听完再追问，才会记进口供。人物簿收录已听过的回忆。每人另有一段可以单独追访的往事，结案后也可补查。没有行动次数限制。</p><p class="desc">进度仅保存在当前浏览器。适合成年玩家，含虚构死亡、家庭伤害及非写实案情描述。改编自智乐源《月落洼》，仅供私人测试。</p>' +
      artSwitch() +
      '<button class="sub" onclick="revisit()">重读序章 · 保留调查进度</button><button class="sub" onclick="restart()">重新调查</button>',
  )
}
function restart() {
  openBox(
    '<h2>重新调查？</h2><p>这会清除本案在当前浏览器中的进度和笔记。</p><button class="sub" onclick="hide()">保留进度</button><button class="act" onclick="reset()">清除本案进度</button>',
  )
}
function reset() {
  window.scrollTo(0, 0)
  state = fresh()
  place = area = person = q = 0
  pair = []
  challenge = false
  hide()
  go(0)
}
function go(n) {
  searchText = ''
  filter = '全部'
  tab = n
  if (n === 1 && !state.asked.includes(person)) state.asked.push(person)
  record = feedback = ''
  pair = []
  render()
}
function moveTo(i) {
  if (i > state.phase || inStory()) return
  area = i
  place = sites.findIndex((s) => s[3] === i)
  go(0)
}
function detail() {
  if (window.innerWidth <= 700)
    document.querySelector('.paper')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
}
function chooseSite(i) {
  if (!siteOpen(i) || inStory()) return
  place = i
  record = ''
  render()
  detail()
}
function choosePerson(i) {
  person = i
  record = ''
  if (!state.asked.includes(i)) state.asked.push(i)
  render()
  detail()
}
function examine(c) {
  if (inStory() || !siteOpen(place) || !sites[place][5].includes(c) || (!has(c) && missingFor(c)))
    return
  add(c)
  record = c
  render()
  detail()
}
function ask(i) {
  const item = people[person][3][i]
  if (!has(item[0])) return
  add(item[1])
  record = item[1]
  render()
  detail()
}
function render() {
  welcome()
  document.querySelector('.meta').textContent = ['river', 'lake', 'letter'].includes(
    state.intro.page,
  )
    ? '民国三年　九月十九日'
    : '民国三年　九月二十日'
  $('story').hidden = !inStory()
  $('casework').hidden = inStory()
  if (inStory()) {
    $('work').innerHTML = ''
    return storyView()
  }
  $('story').innerHTML = ''
  const t = nextTask()
  $('chapter').textContent = chapters[state.phase][0]
  $('opening').textContent = chapters[state.phase][1]
  $('tabs').innerHTML = ['搜查', '问话', '比对', '结案']
    .map(
      (v, i) =>
        '<button class="' +
        (tab === i ? 'on' : '') +
        '" onclick="go(' +
        i +
        ')">' +
        v +
        '<em>' +
        [
          sites.filter((s) => s[5].every(has)).length +
            '/' +
            sites.filter((s) => s[3] <= state.phase).length,
          state.asked.length + '/5',
          state.found.length,
          state.closed ? '已结' : unlocked() ? '可提交' : '',
        ][i] +
        '</em></button>',
    )
    .join('')
  $('goal').textContent = state.closed
    ? '本案已结，可继续查阅手记。'
    : t
      ? '当前调查　' + t.goal
      : '证据齐备，请整理结论。'
  $('work').innerHTML = [scene, interview, compare, closeCase][tab]()
  if (tab === 2) {
    $('search').value = searchText
    searchRecords(searchText)
  }
  save()
  if (!t && state.phase < 2) {
    state.phase++
    area = state.phase
    place = [0, 7, 11][area]
    save()
    const text = feedback || (record ? cards[record][0] + '。' + cards[record][1] : '')
    go(0)
    openBox(
      '<small>调查范围扩大</small><h2>' +
        chapters[area][0] +
        '</h2><p>' +
        text +
        '</p><p>' +
        chapters[area][1] +
        '</p><p>' +
        crossing[area] +
        '</p><button class="act" onclick="hide()">继续调查</button>',
    )
  }
}
const info = (title, content, by) =>
  '<small>' + by + '</small><h2>' + title + '</h2><p>' + content + '</p>'
function scene() {
  const s = sites[place]
  return (
    '<section class="board map">' +
    drawing(area) +
    '<small>' +
    ['时珞庄 · 平面图', '庄外 · 路线图', '北岸 · 路线图'][area] +
    '</small>' +
    sites
      .map(([title, x, y, a, d, items], i) =>
        a === area && siteOpen(i)
          ? '<button class="pin ' +
            (i === place ? 'sel ' : '') +
            (items.every(has) ? 'done' : '') +
            '" style="--x:' +
            x +
            '%;--y:' +
            y +
            '%" onclick="chooseSite(' +
            i +
            ')">' +
            (items.every(has) ? '<b>✓</b>' : '') +
            title +
            '</button>'
          : '',
      )
      .join('') +
    '<span class="legend">' +
    (area === 1 && !has('hill') ? '找到山后的小路才能深入' : '朱色为当前地点　✓ 已查完') +
    '</span></section><section class="paper">' +
    (state.phase
      ? '<div class="split">' +
        ['时珞庄', '庄外', '北岸']
          .slice(0, state.phase + 1)
          .map(
            (v, i) =>
              '<button class="row ' +
              (i === area ? 'picked' : '') +
              '" style="margin:0;padding:5px;justify-content:center" onclick="moveTo(' +
              i +
              ')">' +
              v +
              '</button>',
          )
          .join('') +
        '</div>'
      : '') +
    (record
      ? info(cards[record][0], cards[record][1], s[0] + '　／　已记入案卷') +
        firstMemory(record) +
        cueButtons(record)
      : info(s[0], s[4], '现场勘查　／　' + s[5].filter(has).length + ' 件已查')) +
    '<div class="push"><div class="prompt">选择物证查看</div>' +
    fieldList(s) +
    '</div></section>'
  )
}
function interview() {
  const p = people[person]
  return (
    '<section class="board"><div class="bar"><h2>候问室</h2><small>分开问话</small></div>' +
    people
      .map(
        ([n, r, , qs], i) =>
          '<button class="row ' +
          (i === person ? 'picked' : '') +
          '" onclick="choosePerson(' +
          i +
          ')"><h3>' +
          n +
          '</h3><small>' +
          r +
          '　' +
          askCount(i) +
          ' 项可问 · 旧事 ' +
          heard(i) +
          '/4</small></button>',
      )
      .join('') +
    '</section><section class="paper">' +
    testimonyArt(person, record) +
    (record ? info(record, cards[record][1], p[0] + '　／　追加口供') : info(p[0], p[2], p[1])) +
    remind(person) +
    moreInterview(person) +
    '<div class="push"><div class="prompt">选择物证出示，听取补充说法。</div>' +
    p[3]
      .map(
        ([c, t], i) =>
          '<button class="row" ' +
          (!has(c) ? 'disabled' : '') +
          ' onclick="ask(' +
          i +
          ')">' +
          (has(c) ? cards[c][0] : '尚缺物证') +
          '<span class="stamp">' +
          (has(t) ? '再听一次' : has(c) ? '出示' : '待查') +
          '</span></button>',
      )
      .join('') +
    '</div></section>'
  )
}
function pick(c) {
  if (!has(c)) return
  feedback = ''
  if (pair.includes(c)) pair = pair.filter((x) => x !== c)
  else {
    if (pair.length === 2) pair.shift()
    pair.push(c)
  }
  const pos = $('scroll').scrollTop
  render()
  $('scroll').scrollTop = pos
}
function match() {
  if (pair.length !== 2 || !pair.every(has)) return
  const i = links.findIndex(([a, x, y]) => a <= state.phase && pair.includes(x) && pair.includes(y))
  if (i < 0) feedback = '这两条还不能单独坐实一件事。换一项记录再试。'
  else {
    if (!done(i)) state.solved.push(i)
    feedback = links[i][3] + '。' + links[i][4]
    pair = []
  }
  const pos = $('scroll').scrollTop
  render()
  if ($('scroll')) $('scroll').scrollTop = pos
  detail()
}
function setFilter(v) {
  filter = v
  render()
}
function compare() {
  const t = nextTask()
  const visible = state.found.filter((c) => {
    const report =
      cueFor(c) ||
      threads.some((t) => t[1] === c) ||
      people.some((p) => p[3].some((q) => q[1] === c))
    if (filter === '旧事') return cueFor(c) || threads.some((t) => t[1] === c)
    if (filter === '未核验') return !state.solved.some((i) => links[i].slice(1, 3).includes(c))
    if (filter === '口供') return report
    if (filter === '物证') return !report
    return true
  })
  const filters =
    '<div class="filters">' +
    ['全部', '未核验', '物证', '口供', '旧事']
      .map(
        (f) =>
          '<button class="' +
          (f === filter ? 'active' : '') +
          '" onclick="setFilter(\'' +
          f +
          '\')">' +
          f +
          '</button>',
      )
      .join('') +
    '</div>'
  return (
    '<section class="board"><div class="bar"><h2>案卷 · ' +
    state.found.length +
    '</h2><button class="gold" onclick="showNotes()">已查明 ' +
    state.solved.length +
    ' 项</button></div>' +
    filters +
    fieldIndex() +
    '<div id="scroll" class="scroll"><small id="searchResult">' +
    (visible.length ? '选两条记录，点选已选项可取消。' : '此处还没有记录。请先搜查或问话。') +
    '</small><div class="cards">' +
    visible
      .reverse()
      .map(
        (c) =>
          '<button data-entry="' +
          state.found.indexOf(c) +
          '" class="row ' +
          (pair.includes(c)
            ? 'picked'
            : state.solved.some((i) => links[i].slice(1, 3).includes(c))
              ? 'matched'
              : '') +
          '" onclick="pick(\'' +
          c +
          '\')">' +
          '<span class="entry"><small>' +
          sourceOf(c) +
          '</small>' +
          cards[c][0] +
          '</span>' +
          '<span>' +
          (pair.includes(c) ? '✓' : '+') +
          '</span></button>',
      )
      .join('') +
    '</div></div></section><section class="paper"><small>待查　／　' +
    (t ? t.goal : '可以结案') +
    '</small>' +
    (feedback
      ? '<h2>核验记录</h2><p>' + feedback + '</p>'
      : pair.length
        ? ''
        : '<h2>将两件事放在一起</h2><p>选两条记录读一读。哪两件事能互相印证，或根本没法同时发生？</p>') +
    pair
      .map(
        (c) =>
          '<h3 style="margin:14px 0 5px">' +
          cards[c][0] +
          ' <button class="stamp" onclick="pick(\'' +
          c +
          '\')">移除 ×</button></h3><small>' +
          sourceOf(c) +
          '</small><div class="transcript">' +
          cards[c][1] +
          '</div>',
      )
      .join('') +
    '<div class="push"><button class="act" onclick="match()" ' +
    (pair.length !== 2 ? 'disabled' : '') +
    '>核验推断　' +
    pair.length +
    ' / 2</button>' +
    (unlocked() ? '<button class="sub" onclick="go(3)">整理结论</button>' : '') +
    '</div></section>'
  )
}
function answer(i) {
  state.answers[q] = i
  challenge = false
  render()
}
function jump(n) {
  q = n
  challenge = false
  render()
  detail()
}
function finish() {
  if (!unlocked() || inStory()) return
  if (!checks.every((_, i) => Number.isInteger(state.answers[i])))
    return jump(checks.findIndex((_, i) => !Number.isInteger(state.answers[i])))
  const misses = checks.map((r, i) => (state.answers[i] === r[3] ? 0 : i + 1)).filter(Boolean)
  if (misses.length) {
    challenge = true
    render()
    openBox(
      '<small>案卷退回</small><h2>还有说不通的地方</h2><p>第 ' +
        misses.join('、') +
        ' 项和已查明的事实有冲突。已保留你的选择和证据。</p><p>先核对第 ' +
        misses[0] +
        ' 问。' +
        checks[misses[0] - 1][1] +
        '</p><button class="act" onclick="hide();jump(' +
        (misses[0] - 1) +
        ')">回到第一处疑点</button>',
    )
    return
  }
  state.closed = true
  render()
}
function closeCase() {
  if (state.closed)
    return (
      '<section class="board"><small>民国三年　九月二十日　／　结案</small><h2 style="font-size:32px;margin:12px 0">同一日，两处人家</h2><p>你让巡丁把两张日历并排挂起来。睿司先是笑了，继而低下头。他以为自己回到过去，才有机会救下一个姑娘。水对岸的那个人，其实从没能回来。</p><br><p>安季奚把几对同胎孩子分开抚养，在两座相同的庄子里安排相似的生活。北岸的九月二十日，比真实日期早了整整七天。石屋的意外和昏迷让人误认自己退回了一周。</p><br><p>你在卷尾写下两处地址，嘱咐来人把每一个死者分开登记。李妈把门上的锁摘了下来。</p></section><section class="paper"><small>侦探手记　／　卷宗已封</small><h2>案情复原</h2><p>北岸的吾特因妒意和误解，持刀威胁北岸伍艾菲，致她身亡。他追着北岸睿司来到石屋。两人昏迷后，睿司被背去南岸。来拖走吾特的却是南岸睿司。</p><p>吾特醒来，误以为对方目睹先前的命案，杀他灭口，追杀尾随的北岸尔芙，又杀死南岸的自己，换衣回庄。他想阻止上一周的事重演，利用早已见过的碎杯意外，害死安季奚。</p>' +
      afterword() +
      checks
        .map(
          (r, i) =>
            '<details><summary>' +
            r[0] +
            '</summary><p>' +
            r[2][r[3]] +
            '。' +
            r[4] +
            '</p></details>',
        )
        .join('') +
      '</section>'
    )
  const t = nextTask()
  if (t)
    return (
      '<section class="board"><div class="bar"><h2>已核验的记录</h2></div>' +
      state.solved.map((i) => '<p class="gold">✓　' + links[i][3] + '</p>').join('') +
      '</section><section class="paper">' +
      info(
        '还不能落笔',
        '你还要查清「' + t.goal + '」。有些证词要拿着相应的东西去问，才能听到后半句。',
        '暂存的案卷',
      ) +
      '<button class="act" onclick="hint()">查看调查方向</button></section>'
    )
  const r = checks[q]
  return (
    '<section class="board"><div class="bar"><h2>提交推理</h2><button onclick="showNotes()" class="gold">翻手记</button></div>' +
    checks
      .map(
        (r, i) =>
          '<button class="row ' +
          (i === q ? 'picked' : '') +
          '" onclick="jump(' +
          i +
          ')">' +
          (i + 1) +
          '　' +
          r[0] +
          '<span class="gold">' +
          (challenge && state.answers[i] !== r[3]
            ? '？'
            : Number.isInteger(state.answers[i])
              ? '✓'
              : '') +
          '</span></button>',
      )
      .join('') +
    '</section><section class="paper">' +
    info(r[0], r[1], '问题 ' + (q + 1) + ' / ' + checks.length) +
    r[2]
      .map(
        (s, i) =>
          '<button class="answer ' +
          (state.answers[q] === i ? 'chosen' : '') +
          '" onclick="answer(' +
          i +
          ')">' +
          s +
          '</button>',
      )
      .join('') +
    '<div class="push">' +
    (q < checks.length - 1
      ? '<button class="act" onclick="jump(' + (q + 1) + ')">下一问</button>'
      : '<button class="act" onclick="finish()">提交整份案卷</button>') +
    '</div></section>'
  )
}
render()

legacyNotice()
