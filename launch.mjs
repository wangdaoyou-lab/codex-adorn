import { spawn, execFileSync } from 'node:child_process'
import {
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  rmSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'
import { preferences } from './core/preferences.mjs'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const test = process.argv.includes('--test')
const windows = process.platform === 'win32'
if (windows && test) throw Error('预览自动测试仅适用于 macOS')
const app = '/Applications/ChatGPT.app/Contents/MacOS/ChatGPT'
mkdirSync('local', { recursive: true })
const renderer = readFileSync('core/renderer.js', 'utf8')
const prefs = preferences('local')
const setting = process.argv.indexOf('--set-theme')
if (setting !== -1) {
  prefs.set(process.argv[setting + 1])
  console.log('已保存主题模式：' + prefs.read())
  process.exit(0)
}
const forced = process.argv.includes('--snow') ? 'snow' : process.argv.includes('--new-year') ? 'new-year' : null
const mode = () => forced ?? (test ? 'auto' : prefs.read())
const bundle = [renderer, ...['themes/snow/effect.js', 'themes/new-year/effect.js', 'core/calendar.js']
  .map(file => readFileSync(file, 'utf8'))].join('\n')
const sourceFor = selected => `(() => {
${bundle}
return startAdorn(${JSON.stringify(selected)})
})()`
const profile = test ? mkdtempSync(join(tmpdir(), 'snow-test-')) : null
const args = test
  ? [
      '--headless=new',
      '--no-first-run',
      '--disable-background-networking',
      '--user-data-dir=' + profile,
      new URL('preview.html?' + mode(), import.meta.url).href,
    ]
  : []
const log = (msg) => {
  console.log(msg)
  if (!test)
    writeFileSync(
      'local/status.txt',
      new Date().toISOString() + ' ' + msg + '\n',
    )
}
if (!test && !windows) {
  if (!existsSync(app)) throw Error('找不到 /Applications/ChatGPT.app')
  const running = () =>
    execFileSync('/bin/ps', ['-axo', 'comm'], { encoding: 'utf8' })
      .split('\n')
      .includes(app)
  if (running()) {
    log('正在等待 Codex 正常退出')
    execFileSync(
      '/usr/bin/osascript',
      ['-e', 'tell application id "com.openai.codex" to quit'],
      { timeout: 60000 },
    )
    for (let i = 0; i < 120 && running(); i++) await wait(250)
    if (running()) throw Error('客户端仍在运行，已取消重启')
  }
  await wait(1200)
}
const pending = new Map()
let id = 0, closed = false, child, transmit
const receive = m => pending.get(m.id)?.(m)
if (windows) {
  const { connectWindows } = await import('./core/windows.mjs')
  transmit = await connectWindows(receive, () => { closed = true }, log)
} else {
  child = spawn(
    test ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : app,
    ['--remote-debugging-pipe', ...args],
    { stdio: ['ignore', 'ignore', test ? 'inherit' : 'ignore', 'pipe', 'pipe'] },
  )

  let buf = ''
  child.on('exit', () => {
    closed = true
  })
  child.stdio[3].on('error', () => {
    closed = true
  })
  child.stdio[4].setEncoding('utf8').on('data', (chunk) => {
    buf += chunk
    let pos
    while ((pos = buf.indexOf('\0')) >= 0) {
      receive(JSON.parse(buf.slice(0, pos)))
      buf = buf.slice(pos + 1)
    }
  })
  transmit = message => child.stdio[3].write(message + '\0')
}
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const n = ++id
    const timer = setTimeout(() => {
      pending.delete(n)
      reject(Error('连接超时 ' + method))
    }, 10000)
    pending.set(n, (m) => {
      clearTimeout(timer)
      pending.delete(n)
      m.error ? reject(Error(method + ' failed')) : resolve(m.result)
    })
    transmit(JSON.stringify({ id: n, method, params, sessionId }))
  })
}
const sessions = new Map()
async function check() {
  const selected = mode()
  const { targetInfos } = await send('Target.getTargets')
  let result = '等待 Codex 主页面'
  for (const t of targetInfos) {
    if (
      t.type !== 'page' ||
      !(test
        ? t.url === args.at(-1)
        : /^app:\/\/(index\.html|localhost|codex|-)([/?#]|$)/.test(t.url))
    )
      continue
    if (!sessions.has(t.targetId)) {
      const { sessionId } = await send('Target.attachToTarget', {
        targetId: t.targetId,
        flatten: true,
      })
      sessions.set(t.targetId, sessionId)
    }
    const sid = sessions.get(t.targetId)
    const evaluate = async (expression) => {
      const r = await send(
        'Runtime.evaluate',
        { expression, returnByValue: true },
        sid,
      )
      if (r.exceptionDetails) throw Error('渲染异常')
      return r.result.value
    }
    try {
      const info = await evaluate(`(() => {
        const api = window[Symbol.for("codex.adorn")]
        if (!api) return null
        api.setMode(${JSON.stringify(selected)})
        const active = window[Symbol.for("codex.adorn")]
        return [active.status(), active.label, active.theme()]
      })()`)
      if (!info) {
        await evaluate('document.body && ' + sourceFor(selected))
        continue
      }
      const [state,label,appearance] = info
      if (state === 'visible') result = label + '已显示 ' + appearance + ' (' + selected + ')'
      else if (!result.includes('已显示')) result = '已连接 ' + state
      if (test && state === 'visible') {
        const { testPreview } = await import(label === '飘雪' ? './tests/preview.mjs' : './tests/new-year.mjs')
        await testPreview({ send, sid, evaluate, source: sourceFor(selected) })
        const { testCalendar } = await import('./tests/calendar.mjs')
        await testCalendar(evaluate, sourceFor('auto'))
        log('PASS')
        return true
      }
    } catch (e) {
      sessions.delete(t.targetId)
      if (test) throw e
    }
  }
  return result
}
try {
  let last = ''
  for (let i = 0; !closed; i++) {
    const state = await check().catch(error => {
      if (windows) {
        console.error(error)
        process.exit(1)
      }
      throw error
    })
    if (test && state === true) break
    if (state !== last) log(state)
    else if (!test && i % 10 === 0)
      writeFileSync(
        'local/status.txt',
        new Date().toISOString() + ' ' + state + '\n',
      )
    last = state
    if (test && i > 20) throw Error('预览超时')
    await wait(test ? 250 : 1500)
  }
  if (closed && test) throw Error('测试浏览器已退出')
} finally {
  if (!test) log('主题连接已结束')
  if (windows && !closed) process.exitCode = 1
  if (test) {
    child.kill()
    await wait(600)
    rmSync(profile, { recursive: true, force: true })
  }
}
