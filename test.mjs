import { chromium } from 'playwright-core'
import { strict as a } from 'node:assert'
import { pathToFileURL } from 'node:url'
const b = await chromium.launch({ channel: 'chrome', headless: true })
try {
  for (const width of [1366, 390]) {
    const p = await b.newPage({ viewport: { width, height: 844 } })
    const errors = []
    p.on('pageerror', (e) => {
      console.error(e.message)
      errors.push(e.message)
    })
    p.setDefaultTimeout(3800)
    await p.goto(process.env.TEST_URL || pathToFileURL('月落洼·时珞庄案.html').href)
    const ev = (f, arg) => p.evaluate(f, arg)
    const click = (s) => p.locator(s).first().click()
    const dismiss = async () => {
      if (await p.locator('dialog[open]').count()) await click('.close')
    }
    const check = async () => {
      a.deepEqual(errors, [])
      a(await ev(() => document.documentElement.scrollWidth <= innerWidth))
      a(
        await ev(() => {
          const rs = [...document.querySelectorAll('.pin')].map((n) => n.getBoundingClientRect())
          return rs.every((r, i) =>
            rs
              .slice(i + 1)
              .every((s) => s.x >= r.right || s.right <= r.x || s.y >= r.bottom || s.bottom <= r.y),
          )
        }),
        'map pin overlap',
      )
    }
    const tab = (i) => click('#tabs button:nth-child(' + i + ')')
    const at = () => ev(() => state.intro.page)
    const choice = (i = 0) => p.locator('.way').nth(i).click()
    a.equal(await p.locator('#story h1').innerText(), '一封没有落款的信')
    const branch = width === 390 ? 1 : 0
    await choice(branch)
    await click('.margin button')
    await choice(branch)
    await choice()
    await p.reload()
    a.equal(await at(), 'gate')
    await click('.tools button:nth-of-type(2)')
    a.equal(await p.locator('.who').count(), 2)
    await dismiss()
    for (let n = 0; n < 38 && (await at()) !== 'finish'; n++) {
      await check()
      a(await p.locator('#casework').isHidden())
      if ((await at()) === 'talk') {
        await choice(branch * 4)
        await choice(branch * 3)
        await choice()
        await click('.tools button:nth-of-type(2)')
        a.equal(await p.locator('.who').count(), 8)
        await dismiss()
        await choice()
      } else await choice((await p.locator('.way').count()) > 1 ? branch : 0)
    }
    a.equal(await at(), 'finish')
    await check()
    console.log(width, '序章', await ev(() => state.intro.path.length))
    await tab(2)
    await click('.recall')
    await dismiss()
    await click('.memory')
    await dismiss()
    a.equal(await ev(() => heard(0)), 0)
    await click('.memory')
    await click('dialog .act')
    a.equal(await ev(() => heard(0)), 1)
    a.equal(await ev(() => heard(3)), 0)
    await click('.board .row:nth-of-type(4)')
    await click('.memory')
    await click('dialog .act')
    a.equal(await ev(() => heard(3)), 1)
    await tab(1)
    await click('.paper .row')
    await click('.tools button')
    await p.fill('#memo', '九月二十日')
    await dismiss()
    await p.reload()
    a(await ev(() => has('body') && heard(0) === 1 && state.notes === '九月二十日'))
    if (!branch) {
      await ev(() => {
        chooseSite(4)
        examine('translation')
        choosePerson(0)
        go(1)
      })
      await click('[onclick^="checkWitness"]')
      await dismiss()
      a(await ev(() => state.witnesses.length === 1))
      await ev(() => {
        delete state.intro
        save()
      })
      await p.reload()
      await click('dialog .act')
      await click('.margin button:last-child')
      a(await ev(() => has('body') && state.notes === '九月二十日'))
    }
    await ev(() => {
      examine('letter')
      go(2)
      pick('body')
      pick('letter')
      match()
      if (!feedback.includes('不能')) throw Error('mismatch')
      go(0)
    })
    for (let stage = 0; stage < 3; stage++) {
      await ev((stage) => {
        if (state.phase !== stage) throw Error('stage ' + stage)
        moveTo(stage)
        if (stage === 0) {
          chooseSite(5)
          examine('maid')
          examine('sewing')
          if (has('sewing')) throw Error('missing wire')
        }
        if (stage === 1) {
          chooseSite(10)
          examine('girl')
          if (has('girl') || siteOpen(9)) throw Error('missing path')
          chooseSite(8)
          examine('hill')
          chooseSite(10)
          examine('safe')
          if (has('safe')) throw Error('secret early')
          examine('girl')
          examine('safe')
          if (!has('safe')) throw Error('missing safe')
          examine('ledger')
          if (has('ledger') === (innerWidth === 1366)) throw Error('wrong key condition')
        }
        for (let pass = 0; pass < 2; pass++)
          for (let i = 0; i < sites.length; i++) {
            if (sites[i][3] !== stage || !siteOpen(i)) continue
            chooseSite(i)
            for (const c of sites[i][5]) if (!(innerWidth === 1366 && c === 'draft')) examine(c)
          }
        go(1)
        for (let i = 0; i < 5; i++) {
          choosePerson(i)
          for (let j = 0; j < people[i][3].length; j++) ask(j)
          memories[i].forEach((m, j) => {
            if (canRecall(m)) hear(i, j)
          })
        }
        go(0)
      }, stage)
      await check()
      if (stage === 1 && !branch) {
        a(await ev(() => has('safe') && !has('ledger') && !has('draft')))
        await p.reload()
        await ev(() => {
          moveTo(0)
          chooseSite(2)
        })
        await click('[onclick="examine(\'draft\')"]')
        await ev(() => {
          moveTo(1)
          chooseSite(10)
        })
        await click('[onclick="examine(\'ledger\')"]')
        a(await ev(() => has('ledger')))
      }
      await tab(3)
      await p.fill('#search', '赛恩斯')
      a((await p.locator('[data-entry]:visible').count()) >= 2)
      await click('.index button')
      await click('.filters button:nth-child(3)')
      a.equal(await ev(() => filter), '物证')
      await click('.filters button:first-child')
      for (const index of await ev(() => need[state.phase])) {
        const names = await p.evaluate((i) => links[i].slice(1, 3).map((c) => cards[c][0]), index)
        for (const name of names) {
          const el = p.locator('.cards button').filter({ hasText: name })
          a.equal(await el.count(), 1, name)
          await el.click()
        }
        await click('.paper .act')
        await dismiss()
        a(await p.evaluate((i) => done(i), index), 'link ' + index)
      }
      console.log(width, stage, await ev(() => [state.phase, state.found.length, nextTask()?.goal]))
      await check()
    }
    a(
      await ev(
        () => unlocked() && allMem.every((m) => has(m[2])) && sites.every((s) => s[5].every(has)),
      ),
    )
    await tab(4)
    await check()
    const count = await ev(() => checks.length)
    for (let i = 0; i < count; i++) {
      await click('.answer')
      await click('.paper .act')
    }
    await dismiss()
    a(!(await ev(() => state.closed)))
    await ev(() => {
      checks.forEach((r, i) => {
        jump(i)
        answer(r[3])
      })
      finish()
    })
    await check()
    if (branch) {
      await tab(2)
      await ev(() => choosePerson(4))
      await click('[onclick^="checkWitness"]')
      await dismiss()
      a(await ev(() => state.witnesses.length === 1))
      await tab(4)
    }
    for (let i of [0, 2, 3, 1, 4]) {
      await p
        .locator('.after button')
        .filter({ hasText: ['安梧', '吾特', '睿司', '尔芙', '伍艾菲'][i] })
        .click()
      await click('.paper button[onclick^="tellMore"]')
      await tab(4)
    }
    await p.reload()
    await tab(4)
    a(await ev(() => state.closed && threads.every((t) => has(t[1]))))
    await check()
    console.log(
      width,
      await ev(() => ({
        sites: sites.length,
        items: sites.flatMap((s) => s[5]).length,
        interviews: people.flatMap((p) => p[3]).length,
        memories: allMem.length,
        all: state.found.length,
        questions: checks.length,
      })),
    )
    // 模拟只使用下一步提示的玩家，覆盖未集齐所有可选记录的路径。
    const minimal = await ev(() => {
      reset()
      state.intro.page = 'finish'
      state.intro.path = ['rules', 'desk', 'promise', 'read', 'flower']
      go(0)
      const resolve = (c) => {
        if (has(c)) return
        if (!where(c) || where(c).includes('undefined')) throw Error('no hint ' + c)
        const pre = missingFor(c)
        if (pre) return resolve(pre)
        const idx = sites.findIndex((s) => s[5].includes(c))
        if (idx >= 0) {
          if (!siteOpen(idx)) throw Error('locked ' + c)
          moveTo(sites[idx][3])
          chooseSite(idx)
          examine(c)
          return
        }
        for (let i = 0; i < 5; i++) {
          const j = people[i][3].findIndex((t) => t[1] === c)
          if (j >= 0) {
            const src = people[i][3][j][0]
            if (!has(src)) return resolve(src)
            go(1)
            choosePerson(i)
            ask(j)
            return
          }
          const k = memories[i].findIndex((m) => m[2] === c)
          if (k >= 0) {
            const m = memories[i][k]
            if (!canRecall(m)) return resolve(m[0])
            go(1)
            choosePerson(i)
            beginMemory(i, k)
            hear(i, k)
            return
          }
        }
        throw Error('unreachable ' + c)
      }
      for (let step = 0; step < 140 && !unlocked(); step++) {
        const t = nextTask()
        hint()
        if (!t || $('inside').innerText.includes('undefined')) throw Error('broken hint')
        hide()
        const missing = t.targets.find((c) => !has(c))
        if (missing) resolve(missing)
        else {
          go(2)
          t.targets.forEach(pick)
          match()
        }
        hide()
      }
      if (!unlocked() || state.found.length === 87) throw Error('minimal path failed')
      if (witnessOptions(3).includes('checkWitness')) throw Error('witness from another route')
      for (const [req, id] of threads) if (!where(id)) throw Error('missing side path ' + id)
      return [state.found.length, state.solved.length]
    })
    console.log(width, '提示路线', minimal)
    await p.close()
  }
} finally {
  await b.close()
}
