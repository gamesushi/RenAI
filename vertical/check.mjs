// The test projects and their file slots are isolated from both playable builds.
import { execFileSync, spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const cwd = fileURLToPath(new URL('.', import.meta.url))
const sdk = process.env.RENPY_SDK || resolve(cwd, '../../../../renpy')
function sdkRun(dir, command) {
  const result = spawnSync(
    resolve(sdk, 'lib/py3-windows-x86_64/python.exe'),
    ['-EO', resolve(sdk, 'renpy.py'), resolve(cwd, 'out', dir), command],
    {
      cwd,
      encoding: 'utf8',
      windowsHide: true,
      timeout: 60000,
      env: { ...process.env, SDL_AUDIODRIVER: 'dummy' },
    },
  )
  if (result.error) throw result.error
  const log = result.stdout + result.stderr
  if (
    result.status ||
    (command === 'lint' && /^game[\\/].*\.rpy:\d+/m.test(log)) ||
    (command === 'test' && !log.includes('Status: PASSED'))
  ) {
    throw Error(log.slice(-2400))
  }
  console.log(
    dir,
    command,
    log
      .split('\n')
      .filter((s) => /Assertions|Test cases|^File "/.test(s))
      .join('\n'),
  )
}
for (const name of ['starter', 'yueluowa']) {
  const args = name === 'starter' ? ['--template'] : []
  for (const testing of [false, true]) {
    const dir = name + (testing ? '-test' : '')
    execFileSync(process.execPath, ['build.mjs', ...args, ...(testing ? ['--test'] : [])], {
      cwd,
      windowsHide: true,
    })
    const script = readFileSync(resolve(cwd, 'out', dir, 'game/script.rpy'), 'utf8')
    assert.equal(/config.save_directory = ".+-Test"/.test(script), testing)
    sdkRun(dir, testing ? 'test' : 'lint')
  }
}
