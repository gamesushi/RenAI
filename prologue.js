// 首次登场顺序与问话界面的顺序分开处理。
const bios = {
  li: [
    '李妈',
    '女佣 · 女宿院',
    '在庄里做了十多年，守着两个姑娘长大。别人按房号记人，她记得每个孩子小时候爱吃什么。托你找安梧的人。',
  ],
  zhang: [
    '老张',
    '管家 · 吾特的舅舅',
    '高个子，络腮胡，剃光了头。管男宿院，保管大门钥匙，也管着课堂上的撕页日历。对外甥格外严厉。',
  ],
  master: [
    '安季奚',
    '庄主 · 五人的老师',
    '在上海圣约翰大学神学院临时讲授“灵魂存在”。回庄便亲自教国文、算数和科学。孩子们叫他叔叔、养父、表舅或老爷。',
  ],
  an: [
    '安梧',
    '一号房 · 二十岁 · 庄主的远房侄子',
    '偏瘦，爱读科学译本，绿杯。七月离庄，至今没人给出一个令人信服的去向。',
  ],
  wu: [
    '吾特',
    '二号房 · 十九岁 · 管家的外甥',
    '个子不高，蓝杯。和其他人一同上课，课下却得替舅舅跑腿。老张时常提醒他，自己吃的是安家的饭。',
  ],
  rui: [
    '睿司',
    '三号房 · 十八岁 · 庄主的养子',
    '白杯，擅长算数，刚从一场风寒里缓过来。平日话少，近来有去上海读书的机会。',
  ],
  er: [
    '尔芙',
    '四号房 · 十八岁 · 庄主的养女',
    '黄杯，梳长辫。从小体弱，跟养父去上海求学，曾在闸北西医院见习。回来后对卫生和日期格外认真。',
  ],
  fei: [
    '伍艾菲',
    '五号房 · 十七岁 · 庄主的表外甥女',
    '粉杯，做得一手好菜。从小和尔芙住同一个院子，管她叫姐姐。尔芙去上海后，她留在庄里跟老张学厨。',
  ],
}
const castIds = ['an', 'wu', 'rui', 'er', 'fei']
const scenes = {
  river: [
    '九月十九日 · 日暮',
    '西塘镇外',
    '一封没有落款的信',
    [
      '西塘在江苏、浙江交界处。日头一低，河两岸的人家就收起晾在水上的蓝布。一匹布擦过船篷，水珠落在你手里的信纸上，洇开了一个“梧”字。',
      '你从县城来，靠替人寻人过活。昨天，镇上来的一位布商把这封信送到你寓所。信里包着五角银币，纸上是几行歪扭的小字。',
      '「烦先生到时珞庄，替我找一个孩子。他叫安梧，住一号房。七月里出去的。庄里说他自个儿不愿意回来。我想听他亲口说。」',
      '信末画了只小小的水碗。船夫看了一眼，便把船头往岸边一扳。',
    ],
    [],
    [
      ['问船夫，为什么还没到就靠岸', 'lake'],
      ['展开信纸，细看那只碗', 'letter'],
    ],
  ],
  lake: [
    '九月十九日 · 日暮',
    '河埠头',
    '司时之石',
    [
      '“前头全是岔水。天一黑，我认不得路。”船夫指着远处几座矮山。西塘这一带河多地平，偏偏那片林子里多出一处洼地。',
      '乡人说，几千年前，月宫里管时辰的一块石头掉进了林子，砸出一个坑。四下的水慢慢灌进去，成了月落洼。',
      '“你问安家的庄子？顺着山脚走。明早挑水的上工，你跟着他就是。”',
      '你在埠头找了间客栈，请掌柜的明早听见扁担响，就上楼敲门。',
    ],
    [],
    [['天一亮，跟挑水人上山', 'gate']],
  ],
  letter: [
    '九月十九日 · 日暮',
    '河埠头',
    '碗沿上的缺口',
    [
      '碗沿有个缺口，旁边两道墨痕。你把纸倒过来，才看出那是两只搭在碗边的小手。',
      '“李妈从前叫人捎东西给孩子，就画这个。”船夫在空中比画了两下，“幼时小囡不识字，认得她的记号。”',
      '河面尽头有几座少见的矮山。船夫讲起山里的月落洼。相传月宫计时的石头坠在这里，砸出深坑，四面河水来填。后来有位安先生看中了这地方，举家搬去，连孩子念书也不许下山。',
      '你把信折好，约了明早送水的挑夫带路。',
    ],
    [],
    [['投宿一晚，清早进庄', 'gate']],
  ],
  gate: [
    '九月二十日 · 清晨六时',
    '时珞庄外',
    '只收半份酬金',
    [
      '挑夫卸下扁担。门里出来一个妇人，先接走水桶，后接过你递来的信。她拇指在那个碗沿上轻轻抹了一下。',
      '“我姓李。钱只有这些，剩下的五角得等下月发了工钱。”你把银币推回去，问她最后一次见安梧是什么时候。',
      '“七月。老张找过一回，回来就说别等了。可屋里头的东西一件没收拾。您见过谁家送孩子出远门，连换洗的衣裳都不带？”',
      '门柱边拴着条秃尾巴黄狗，蜷在食盆边。李妈压低声音说，庄主每逢星期日要来授课，今天人都在。',
    ],
    ['li', 'an'],
    [
      ['先问管家，七月里发生了什么', 'porter'],
      ['跟李妈去认一认院里的房门', 'yard'],
    ],
  ],
  porter: [
    '清晨六时一刻',
    '前院',
    '管家的钥匙',
    [
      '光头大汉正把一串钥匙系回腰间。李妈叫他老张，说你是来替安梧家里捎口信的。',
      '“他来这儿的时候还没桌子高。谁家里？”老张反问。你说受人所托，得见了面才能说。',
      '他捻着胡须，半晌才指指男宿院。“我外甥吾特住二号。要问什么问他。别叫他误了老爷的课。”',
      '课堂里传来撕纸声。李妈说，老张每天一早都撕下昨天的日历，拿去厨房引火。你回头看时，他手里果然攥着一团纸。',
    ],
    ['zhang'],
    [['随李妈穿过前院', 'rules']],
  ],
  yard: [
    '清晨六时一刻',
    '前院',
    '五个房号',
    [
      '李妈用手指在井台上蘸水画了一个长方框。左边三间屋，住三个男孩。右边两间，住两个女孩。中间隔着课堂和餐厅。',
      '“一号安梧，二号吾特，三号睿司。四号尔芙，五号艾菲。小的时候喊他们吃饭，我从一数到五就成。”',
      '一个光头大汉从课堂出来，手里攥着一张撕下来的日历。李妈赶紧把井台上的水迹抹了。',
      '“管家老张。他是吾特的亲舅舅。安梧走后他就把狗拴在正门。我带您进去，您只说来捎口信。”',
    ],
    ['zhang'],
    [['进课堂，看看安梧的座位', 'rules']],
  ],
  rules: [
    '清晨六时半',
    '课堂',
    '安先生的一堂课',
    [
      '一位戴眼镜的先生站在黑板前，把“赛恩斯”三个字写在午后的课表上。他见你进来，把沾了粉笔灰的手在长衫上掸了掸。',
      '“安季奚。你找我侄子？”他听完来意，把一把椅子挪到最后一排。“孩子们有些话，当着我不肯说。你不妨坐一坐。”',
      '他在上海圣约翰大学讲“灵魂存在”，到了星期日，又亲自回庄教国文、算数和科学。你问起侄子，他只说等课后再谈，便往主人房去了。',
      '窗外李妈说，孩子们分院住，分桌吃，吃饭不许交谈。只有上课时，五个人才有机会见面。',
    ],
    ['master'],
    [['坐到后排，等学生来', 'boys']],
  ],
  boys: [
    '早晨七时',
    '课堂前排',
    '老爷与养父',
    [
      '先进门的少年袖子挽得老高，夹着一摞簿子。他熟练地发了四份，轮到第五张桌子，手一顿，把最后一本塞回怀里。',
      '“二号房的吾特，老张是我舅舅。老爷吩咐，一本都不能少。”他瞧了瞧你手边那张空桌，“我跟安梧挨着住。”',
      '后头那人咳了两声，帮他把凳子摆正。“我叫睿司，安先生是我养父。”他病才好，走几步便出汗，坐下却先望向女宿院。',
      '“我们三个一道念书。”吾特说。“他们管老爷叫叔叔、养父，我得叫老爷。”',
    ],
    ['wu', 'rui'],
    [
      ['问吾特，安梧平日爱读什么', 'read'],
      ['问睿司，他在等谁', 'wait'],
    ],
  ],
  read: [
    '早晨七时一刻',
    '课堂后窗',
    '书里的人',
    [
      '吾特把一本书翻给你看。书里有个人，坐在一架机器上，能看见许多年后的世界。',
      '“安梧最迷这个。说长宽高之外还有第四样东西，您猜是什么？”',
      '“时间。”睿司在前排接了一句，没有回头。',
      '吾特啪地合上书。“哪天他跟您说，他自己从书里出来了，您也信？”',
    ],
    [],
    [['女宿院的门开了', 'girls']],
  ],
  wait: [
    '早晨七时一刻',
    '课堂后窗',
    '去上海的名额',
    [
      '“我在等人齐。”睿司把窗闩拨来拨去。“养父说，我也许能去上海读书。今天不说，怕以后就见不着了。”',
      '“你跟我讲过三回，怎么还没说够？”吾特笑了。',
      '睿司伸指在桌上写了个“五”，用袖子擦去。“你是来找人的。要是你知道一个人今天会有危险，又不能告诉她为什么，你怎么办？”',
      '没等你答话，他已把手收回了桌下。',
    ],
    [],
    [['顺着他的目光望向门口', 'girls']],
  ],
  girls: [
    '早晨七时二十分',
    '课堂门口',
    '一朵干花',
    [
      '“姐姐，在上海也要站着听先生训话吗？”个子娇小的姑娘拽着另一个的袖口，走到门口便松了手。',
      '梳长辫的答道：“医院里站一夜都是有的。”她叫尔芙，安家的养女，在上海跟着养父住，进过闸北西医院见习。',
      '小个子的是伍艾菲。安先生是她表舅。她从小和尔芙住隔壁，尔芙走后，便跟着老张学做菜。“昨晚我给表舅做了二锦馅。姐姐，你倒猜猜看，哪两样馅？”',
      '一本《长腿叔叔》从她臂弯滑下，夹着的干花掉在睿司脚边。两人同时去捡，又同时缩回了手。',
    ],
    ['er', 'fei'],
    [
      ['捡起花，递还给伍艾菲', 'flower'],
      ['请尔芙讲讲在上海的日子', 'shanghai'],
    ],
  ],
  flower: [
    '早晨七时二十五分',
    '课堂门口',
    '同一根茎',
    [
      '那是两朵生在同一根茎上的莲花，已经压得很薄，其中一朵缺了几片瓣。',
      '“在月落洼采的？”你问。',
      '“我可没说我去过。”艾菲把花夹回书里，又轻轻补了一句，“您别告诉表舅。”',
      '她伸手去拿讲桌上的水杯。尔芙立即拦住她。“你的是粉的。喝水各用各的，忘了？”说着从书包里摸出一只白口罩。',
    ],
    [],
    [['问她们，空着的座位是谁的', 'returning']],
  ],
  shanghai: [
    '早晨七时二十五分',
    '课堂门口',
    '医院的规矩',
    [
      '“上海那边也用这种一撕一张的西历。”尔芙指着黑板右边，“我第一次值夜班的时候，最怕把日子记错。”',
      '艾菲问她医院里是不是每个人都有自己的桌子。尔芙想了想，“桌子要轮着用，水杯可不能混。咱们庄里这一条，倒和医院一样。”',
      '“我五岁起就认得自己的粉杯了。”艾菲说。她往睿司那边瞄了一眼，“去了上海，真的还能回来吗？”',
      '尔芙没听见最后一句。她低头从书包里摸出一只白口罩。',
    ],
    [],
    [['给门口的人让条路', 'returning']],
  ],
  returning: [
    '早晨七时半',
    '课堂',
    '第五本簿子',
    [
      '尔芙刚把口罩挂上，门就被人撞开了。',
      '那人瘦得衣领都空了，脸上蹭着泥，衣服却很干净。吾特怀里的簿子掉到地上。艾菲往前迈了一步，试探着叫了一声：“安梧？”',
      '你把信上的名字和眼前的人对上。安梧没理你，径直走到黑板跟前，盯着那一页日历。他念得极慢。',
      '“九月二十。星期日。”他转过头来，“你们谁在这儿见过我叔叔？老张呢？别跟他们说我回来了。”',
    ],
    [],
    [['拉开空凳，请他坐下', 'talk']],
  ],
  talk: ['早晨七时半至八时', '课堂', '先生来以前', [], [], []],
  leaving: [
    '早晨八时',
    '廊下',
    '一号房的口信',
    [
      '“他站都站不稳了。”吾特把空凳推进桌下，“我送安梧回房。舅舅问起来，就说他没来过。”',
      '两个人一前一后走向男宿院。你跟到门口，安梧却回头请你留步。“您替我告诉李妈，就说我回来了。别的先别说。”',
      '李妈正把晒好的衣服往竹篮里收。听见这句话，她一把攥住你的手。“他自己说的？您亲耳听见的？”',
      '你点点头。她笑起来，把那枚银币又推回你手里。',
    ],
    [],
    [
      ['问李妈，安梧走前有没有留话', 'confide'],
      ['请李妈先找一身干净衣裳', 'laundry'],
    ],
  ],
  confide: [
    '早晨八时一刻',
    '女宿院外',
    '那扇小窗',
    [
      '“他走以前，我倒听见他和睿司隔着一扇窗说话。”李妈把你带到后院。禁闭室只有一扇小窗，得踮起脚才能望进去。',
      '“以前谁说了不该说的话、去了不该去的地方，就在这里头过夜。我那时才晓得，这几个孩子比我想的熟得多。”',
      '她把篮子搁下，从里头捡出一双补好的袜子。“先生，找人这件事算完了。可他为什么不肯让家里人知道呢？”',
    ],
    [],
    [['和李妈去前院等安先生', 'sound']],
  ],
  laundry: [
    '早晨八时一刻',
    '女宿院外',
    '针脚',
    [
      '李妈从篮底抽出一件长衫，把领子在自己脖子上比了比。“我把他们的衣裳都缝了记号，省得拿错。可这孩子瘦了多少啊。”',
      '她又摸出一只铜顶针，拿指腹来回蹭。“我只盼他回来。您说，为什么真回来了，却不许我告诉管家？”',
      '你帮她把竹篮搬到檐下，商定等安先生出来，先问清安梧这两个月住在什么地方。',
    ],
    [],
    [['和李妈去前院等安先生', 'sound']],
  ],
  sound: [
    '上午九时许',
    '前院',
    '半声',
    [
      '快九点了。国文课还没开讲。李妈回屋放衣裳，你倚着廊柱，把五个名字依房号抄进手记。',
      '餐厅里传来一声脆响。有人咳个不停。隔了一会儿，一个女人尖叫起来。',
      '你起身往前院跑。又是一声，这回只叫出半声就断了。老张从餐厅冲出来，手抖得厉害，钥匙试了两次才插进正门的锁眼。',
      '他和你擦肩而过。堂屋里有人在喊“表舅”，另一个人喊的是“养父”。',
    ],
    [],
    [['推开餐厅的门', 'incident']],
  ],
  incident: [
    '上午九时过后',
    '餐厅',
    '桌布底下',
    [
      '安季奚蜷在地上，嘴角浮着白沫。吾特跪下去，把耳朵凑到他唇边。你俯身想扶他，他攥着吾特衣襟的手慢慢松了。',
      '靠墙的桌布动了一下。睿司抢先掀起来，抓住一个人的肩膀。安梧缩在桌下，满脸是汗。',
      '“是你干的！”睿司吼道，“之前……也是你做的吧？”',
      '你让李妈去叫巡丁，先把五个人分开。手记第一页上，刚刚写好的“人已寻回”四个字还没干。',
    ],
    [],
    [['记下第一份现场记录', 'finish']],
  ],
}
const chats = [
  [
    'an',
    '安梧，你到底去了哪里？',
    '“我说在林子里待了几天，你们信不信？”安梧看看四周，“要是一个人能回到过去，救下原本没救成的人，算不算疯了？”',
    '“我看你先睡一觉。”吾特说。睿司没笑。他把自己桌前那本书倒扣了过去。',
    '你早上说过，想回去救人。你想救谁？',
    '“我怕艾菲出事。今天我一直躲着，想看看谁会进厨房。听见有人往餐厅来，我往桌底下一钻，先听到杯子碎了，过了好一会儿才听见叫。”',
  ],
  [
    'wu',
    '吾特，你舅舅怎么说安梧失踪的事？',
    '“我舅舅说找过了。再问，挨骂的就是我。安梧能出去，我难道就不能？”',
    '艾菲忽然说：“你上星期挨骂，不也跑了？”吾特把地上的簿子拾起来，仔细掸着根本没有的灰。',
    '艾菲说你挨骂后跑了，那天后来呢？',
    '“十四号？我回去照看睿司。他病得连今天几号都要问两遍。你问他，我是不是守在床边。”',
  ],
  [
    'rui',
    '睿司，你刚才为什么盯着门？',
    '“养父说要送我去上海。大伙儿难得在一块儿，我想当面说。”睿司等了等，“要是一个姑娘平日里待人都好，还会有人恨她吗？”',
    '“你干吗问这个？”艾菲的声音很小。睿司避开她的眼睛，转去问尔芙为什么戴着口罩。',
    '你在课堂里担心的那个姑娘，今天见到了吗？',
    '“嗯。我听见喊声就往女宿院跑。我得亲眼看看艾菲有没有受伤。你别问我怎么知道她可能出事。”',
  ],
  [
    'er',
    '尔芙，为什么一进课堂就戴口罩？',
    '“在医院学的。有人风寒刚好，还有人是从外头回来的。”她朝安梧看了一眼，“你回来的事，养父和老张知道吗？”',
    '安梧摇摇头。尔芙又说：“上海的西历我天天看。这个月四号，我们在上海过的中秋。我记得很清楚。”',
    '你为什么连中秋是哪一日都记得？',
    '“我在上海得记值班的日子。您要核实庄里的日期，可以找李妈。她知道老张每天早上怎么换日历。”',
  ],
  [
    'fei',
    '艾菲，听说你总往正门送吃的？',
    '“狗拴在那儿，饿了会叫，叫起来多吵。”她见尔芙盯着自己，抢着问：“姐姐，你去上海以后，住的是什么地方？”',
    '“跟养父住宿舍。”尔芙说，“你以前可最怕狗。”艾菲不接话了，指尖一遍遍抚平书页的折角。',
    '你早晨没说完。你真想去上海吗？',
    '“我以为今天就能走。行李我都收好了。可要是当时不把东西收得那么仔细，我也许能听清前院到底出了什么事。”',
  ],
]
const acts = ['河', '庄', '课', '话', '变']
const actMap = [
  ['river', 'lake', 'letter'],
  ['gate', 'porter', 'yard', 'rules'],
  ['boys', 'read', 'wait', 'girls', 'flower', 'shanghai', 'returning'],
  ['talk', 'leaving', 'confide', 'laundry'],
  ['sound', 'incident'],
]
function newIntro() {
  return { page: 'river', path: [], talks: [], last: -1, callbacks: [] }
}
function welcome() {
  if (!state.intro) {
    state.intro = newIntro()
    if (state.found.length || state.asked.length || state.notes || state.phase || state.closed) {
      state.intro.page = 'finish'
      state.intro.legacy = true
    }
  }
}
function inStory() {
  return state.intro.page !== 'finish'
}
function memoName(id) {
  const a = state.intro
  if (
    id === 'an' &&
    (a.page === 'finish' || a.path.includes('returning') || a.page === 'returning')
  )
    return '七月失踪，今天清晨回到课堂。衣着干净，脸上却有泥。嘱咐众人先别告诉叔叔和管家。'
  return bios[id][2]
}
function roster() {
  const a = state.intro
  let names =
    a.page === 'finish'
      ? Object.keys(bios)
      : [...new Set([...a.path, a.page].flatMap((p) => scenes[p][4]))]
  const quote = a.talks
    .map(
      (i) =>
        '<details><summary>' +
        bios[chats[i][0]][0] +
        '　·　' +
        chats[i][1] +
        '</summary><p>' +
        chats[i][2] +
        '</p><p>' +
        chats[i][3] +
        '</p>' +
        (a.callbacks.includes(i) ? '<p>后来追问　' + chats[i][5] + '</p>' : '') +
        '</details>',
    )
    .join('')
  openBox(
    '<small>时珞庄　／　按相识次序</small><h2>人物簿</h2>' +
      (names.length
        ? names
            .map(
              (id) =>
                '<div class="who">' +
                rosterArt(id, a) +
                '<b>' +
                bios[id][0] +
                '</b><span>' +
                bios[id][1] +
                '</span><p>' +
                memoName(id) +
                '</p>' +
                (a.page === 'finish' && castIds.includes(id)
                  ? recollections(castIds.indexOf(id)) + witnessNotes(castIds.indexOf(id))
                  : '') +
                '</div>',
            )
            .join('')
        : '<p>先赴信中之约。见了面，才好把人名记在这里。</p>') +
      (quote ? '<h3>课堂里的话</h3>' + quote : '') +
      (a.page === 'finish'
        ? '<button class="sub" onclick="revisit()">重读序章 · 保留调查进度</button>'
        : ''),
  )
}
function revisit() {
  hide()
  state.intro = { ...newIntro(), review: true, previous: state.intro }
  go(0)
  window.scrollTo(0, 0)
}
function resumeCase() {
  hide()
  state.intro = state.intro.previous
  state.intro.legacy = false
  go(0)
  window.scrollTo(0, 0)
}
function advance(dest) {
  const a = state.intro
  if (dest === 'finish') {
    if (a.previous) a.callbacks = a.previous.callbacks.filter((i) => a.talks.includes(i))
    delete a.previous
    delete a.review
  }
  a.path.push(a.page)
  a.page = dest
  a.last = -1
  if (dest === 'finish') {
    place = [0, 7, 11][state.phase]
    area = state.phase
    go(0)
  } else render()
  window.scrollTo(0, 0)
}
function recall() {
  const a = state.intro
  if (!a.path.length) return
  a.page = a.path.pop()
  a.last = -1
  if (a.page === 'talk') a.talks = []
  if (!a.path.includes('talk') && a.page !== 'talk') a.talks = []
  render()
  window.scrollTo(0, 0)
}
function chat(i) {
  const a = state.intro
  a.last = i
  if (!a.talks.includes(i)) a.talks.push(i)
  render()
  if (innerWidth < 700) $('live').scrollIntoView({ block: 'start' })
}
function followup(i) {
  if (!state.intro.callbacks.includes(i)) state.intro.callbacks.push(i)
  render()
  openBox(
    '<small>课堂旧话　／　' +
      bios[chats[i][0]][0] +
      '</small><h2>' +
      chats[i][4] +
      '</h2><p>' +
      chats[i][5] +
      '</p><p class="desc">已收进人物簿，随时可以重读。</p><button class="sub" onclick="hide()">继续问话</button>',
  )
}
function remind(i) {
  const id = castIds[i],
    p = bios[id]
  const cb = state.intro.talks.includes(i)
    ? '<button class="sub recall" onclick="followup(' +
      i +
      ')">追问早上的话　·　' +
      ['想救的人', '挨骂那天', '担心的姑娘', '中秋的日期', '上海之行'][i] +
      '</button>'
    : ''
  return (
    '<details><summary>' +
    p[1] +
    '　·　人物小记</summary><p>' +
    memoName(id) +
    '</p></details>' +
    cb
  )
}
function legacyNotice() {
  if (!state.intro.legacy) return
  state.intro.legacy = false
  save()
  openBox(
    '<small>月落洼　／　新增序章</small><h2>先回到上课以前</h2><p>旧档还在。可以从寻人信读起，跟庄里人认识一遍，再回到原来的调查进度。</p><button class="act" onclick="revisit()">读序章</button><button class="sub" onclick="hide()">继续旧档</button>',
  )
}
function storyView() {
  const a = state.intro
  const [time, place, title, body, ids, actions] = scenes[a.page]
  const part = actMap.findIndex((x) => x.includes(a.page))
  const isTalk = a.page === 'talk'
  const personLine = ids
    .map(
      (id) =>
        '<button class="identity" onclick="roster()"><b>' +
        bios[id][0] +
        '</b>　' +
        bios[id][1] +
        '</button>',
    )
    .join('')
  const btn = (v, i) =>
    '<button class="way" onclick="advance(\'' +
    v[1] +
    '\')"><span>' +
    v[0] +
    '</span><i>◆</i></button>'
  const current = chats[a.last]
  const passage = isTalk
    ? current
      ? ['“' + current[1] + '”', current[2], current[3]]
      : [
          '安先生和老张都不在。窗外一只麻雀跳上井沿。睿司把窗户掩上，低声说：“好不容易人齐了，有话就在这儿说吧。”',
          '你把笔收起来，免得谁看见了不肯开口。',
        ]
    : body
  const buttons = isTalk
    ? '<div class="topic">趁先生没来，找三个人聊聊　' +
      a.talks.length +
      ' / 3</div>' +
      chats
        .map(([id, s], i) =>
          !a.talks.includes(i) && a.talks.length < 3
            ? '<button class="way" onclick="chat(' + i + ')">' + s + '</button>'
            : '',
        )
        .join('') +
      (a.talks.length === 3
        ? '<p class="quiet">远处传来八点的钟声。吾特已经站了起来。</p>' +
          btn(['听听吾特要说什么', 'leaving'])
        : '')
    : actions.map(btn).join('')
  $('story').innerHTML =
    '<aside class="vista">' +
    landscape(part) +
    stageArt(a) +
    '<div class="bookname"><span>月落洼</span><b>西塘</b></div><div class="verso">民国三年　·　' +
    ['西塘水路', '时珞庄', '星期日的课堂', '课前闲话', '前院'][part] +
    '</div></aside><article class="sheet"><div class="chapterline"><span>序　／　' +
    place +
    '</span><time>' +
    time +
    '</time></div><h1>' +
    title +
    '</h1><div id="live" aria-live="polite">' +
    passage
      .map((p) => '<p' + (p.startsWith('「') ? ' class="mail"' : '') + '>' + p + '</p>')
      .join('') +
    '</div>' +
    (personLine ? '<div class="arrivals">' + personLine + '</div>' : '') +
    '<div class="ways">' +
    buttons +
    '</div><div class="margin">' +
    (a.path.length
      ? '<button onclick="recall()">回看上一页</button>'
      : '<span>民国悬疑　·　单人故事</span>') +
    (a.review
      ? '<button onclick="resumeCase()">回到原进度</button>'
      : '<button onclick="roster()">翻开人物簿</button>') +
    '</div></article>'
  save()
}
function landscape(part) {
  let seed = 417
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function range(n, fn) {
    return Array.from({ length: n }, (_, i) => fn(i)).join('')
  }
  function mountain(y, amp, col, n) {
    let u = 0
    const line = range(161, (i) => {
      u = u * 0.83 + rand() * 5 - 2.55
      const t = i / 160
      const h =
        (0.48 +
          0.18 * Math.cos(t * 14 + n) +
          0.19 * Math.sin(t * 6 + n * 0.6) +
          0.07 * Math.sin(t * 38 + n) +
          0.04 * Math.cos(t * 91)) *
        amp
      return 'L' + (i * 4 - 30) + ' ' + (y - h + u).toFixed(1)
    })
    return '<path fill="' + col + '" d="M-30 ' + y + line + 'V' + (y + 14) + 'H-30Z"/>'
  }
  const ripples = range(255, (i) => {
    let x = rand() * 610,
      y = 391 + rand() * 287
    return (
      '<path stroke="' +
      (i % 3 ? '#f0e1b8' : '#0e3b3b') +
      '" opacity="' +
      (0.09 + 0.28 * rand()) +
      '" stroke-width="' +
      (0.3 + rand() * 1.1) +
      '" d="M' +
      x +
      ' ' +
      y +
      'h' +
      (rand() * 55 + 3) +
      '"/>'
    )
  })
  const bank = range(95, (i) => {
    let x = 235 + i * 4,
      y = 377 + 8 * Math.sin(i * 0.1) + rand() * 6,
      z = 0.3 + rand() * 0.85
    return '<use href="#cedar" transform="translate(' + x + ' ' + y + ') scale(' + z + ')"/>'
  })
  const villages = range(
    7,
    (i) =>
      '<use href="#house" transform="translate(' +
      (270 + i * 48) +
      ' ' +
      (370 + rand() * 13) +
      ') scale(' +
      (rand() * 0.5 + 0.48) +
      ')"/>',
  )
  const mist = range(
    13,
    (i) =>
      '<ellipse cx="' +
      rand() * 600 +
      '" cy="' +
      (266 + rand() * 105) +
      '" rx="' +
      (rand() * 140 + 30) +
      '" ry="6" fill="#fbebc9" opacity=".35"/>',
  )
  const stalks = range(62, (i) => {
    let x = rand() * 620,
      h = 90 * rand() + 8,
      y = 615 + 75 * Math.sin(x * 0.006) + rand() * 53
    return (
      '<path d="M' +
      x +
      ' ' +
      y +
      'q-3 -' +
      h / 2 +
      ' -' +
      rand() * 26 +
      ' -' +
      h +
      'q10 12 15 ' +
      h +
      'Z"/>'
    )
  })
  const m = part === 0 ? '#bc5340' : '#bf6242'
  return `<svg viewBox="0 0 600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <filter id="paperGrain"><feTurbulence type="fractalNoise" baseFrequency=".54" numOctaves="4" stitchTiles="stitch"/></filter>
 <filter id="fog"><feGaussianBlur stdDeviation="6"/></filter>
 <linearGradient id="haze" x2="0" y2="1"><stop stop-color="#c0c9b5"/><stop offset=".48" stop-color="#f4e0b8"/><stop offset=".57" stop-color="#d6c9a6"/><stop offset=".8" stop-color="#6f9990"/><stop offset="1" stop-color="#234e4c"/></linearGradient>
 <g id="cedar" fill="currentColor"><path d="M0 0v-64M-19 -2L0 -42L17 -9" stroke="currentColor" stroke-width="2"/>
 ${range(10, (i) => '<path d="M0 ' + (-70 + 6 * i) + 'q-3 10 -' + (6 + i * 1.4) + ' 16l8 -2 -3 3 9 -3 8 2 6 -1 3 -1z"/>')}</g>
 <g id="house"><path fill="#efddbc" d="M-31 -37h63V0h-63Z"/><path fill="#243d38" d="M-44 -31Q-28 -34 -23 -49H21Q28 -33 44 -31L35 -26H-38ZM-12 0V-20H0V0ZM8 -19H23V-8H8ZM-27 -19H-17V-8H-27Z"/><path d="M-29 -26H31M-1 -45H26" stroke="#a29872" stroke-width="2"/></g>
 </defs>
 <path fill="url(#haze)" d="M0 0H600V700H0Z"/>
 <circle cx="${part === 0 ? 394 : 360}" cy="${part === 0 ? 153 : 124}" r="57" fill="${m}" opacity=".87"/>
 ${mountain(307, 118, '#a6ac94', 12)}${mountain(341, 115, '#809887', 4)}
 <g filter="url(#fog)">${mist}</g>
 ${mountain(369, 102, '#4c746c', 1)}
 <g filter="url(#fog)">${mist}</g>
 ${ripples}
 <g fill="none" stroke="#344c44" stroke-linecap="round">${range(9, (i) => '<path d="M' + (284 + i * 20) + ' ' + (197 + rand() * 30 - i * 3) + 'q6 -3 10 3q4 -7 12 -6"/>')}</g>
 <g style="color:#34594e">${bank}</g>${villages}
 <path d="M170 398Q256 384 315 386T600 375V403L393 398L377 400Z" fill="#244c43"/>
 <g style="color:#20483e">${range(14, (i) => '<use href="#cedar" transform="translate(' + (540 + i * 7) + ' 389) scale(' + (1.1 + rand() * 1.25) + ')"/>')}</g>
 <g transform="translate(${part ? 168 : 294} 498) scale(.94)" fill="#233e39">
 <path d="M-89 -13Q-25 2 93 -12L70 4H-61Z"/><path d="M-46 -8Q-40 -40 -15 -40H20Q40 -40 43 -8Z" fill="#41574a"/>
 <path d="M-44 -9Q-31 -67 -5 -9M-15 -38Q-1 -38 5 -10M3 -39Q14 -38 20 -10M17 -39Q30 -39 36 -10" stroke="#bfaf83" fill="none"/>
 <path d="M-56 -10L-53 -28L-59 -45L-54 -51L-45 -45L-43 -24L-49 -8ZM-67 -46L-55 -56L-38 -47Z"/><path d="M-54 -39L-30 -29M-55 -32L-31 -27M-84 -76L-6 11" stroke="#223932" stroke-width="2.6"/>
 <path opacity=".34" d="M-65 12h122l-33 5 13 7 -76 -4 22 -4Z"/>
 </g>
 <g fill="#113937"><path d="M0 520Q46 574 170 647L403 690L600 570V700H0Z"/>${stalks}</g>
 <g style="color:#153c37"><use href="#cedar" transform="translate(25 592) scale(3.9)"/><use href="#cedar" transform="translate(62 593) scale(2.3)"/><use href="#cedar" transform="translate(578 666) scale(2.45)"/></g>
 <rect width="600" height="700" filter="url(#paperGrain)" style="mix-blend-mode:multiply" opacity=".39"/></svg>`
}
const impressions = [
  [
    'porter',
    'diary',
    '老张叫我找吾特问话时，正把撕下来的日历攥在手里。他连外甥挨骂后爱往哪里跑都知道吗？',
  ],
  ['yard', 'bottle', '李妈在井台上画过这间屋子。七月以来屋子空着，有多少人也知道一号房没人？'],
  [
    'read',
    'stripe',
    '早上吾特讲起安梧读的书，先接话的却是睿司。他连头都没有回，像是这段话已经听过许多遍。',
  ],
  ['wait', 'second', '一听到“上海”，睿司就在桌面上写了一个“五”。李妈说，五号房住的是艾菲。'],
  [
    'flower',
    'hill',
    '她弯腰捡花时，睿司也同时伸出了手。倘若她看见树下这张脸，还能像早晨那样认出他吗？',
  ],
  [
    'shanghai',
    'date',
    '尔芙在门口说过，值夜班最怕记错日期。她在上海过的那个中秋，或许比撕页日历更可靠。',
  ],
  [
    'confide',
    'knife',
    '李妈说，犯了规矩的孩子会被关进后院。那扇小窗就在厨房后面，从那里能看见谁进出吗？',
  ],
  ['laundry', 'east', '李妈说，每件衣服上都缝了记号。脸能认错，针脚呢？'],
]
function firstMemory(key) {
  const note = impressions.find(([scene, c]) => c === key && state.intro.path.includes(scene))
  return note ? '<div class="early"><b>我记得</b>　' + note[2] + '</div>' : ''
}
