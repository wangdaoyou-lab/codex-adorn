// Windows Store builds only. Keep PowerShell input static and pass values via env.
import { execFileSync, spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

function ps(command, env = {}) {
  const exe = join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  return execFileSync(exe, [
    '-NoProfile', '-NonInteractive', '-Command',
    "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[Text.Encoding]::UTF8; " + command + '\nexit 0',
  ], { encoding: 'utf8', windowsHide: true, timeout: 15000, env: { ...process.env, ...env } }).trim()
}

async function freePort() {
  const server = createServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const port = server.address().port
  await new Promise(resolve => server.close(resolve))
  return port
}

export async function connectWindows(receive, close, log) {
  if (Number(process.versions.node.split('.')[0]) < 22 || typeof WebSocket !== 'function')
    throw Error('Windows 需要 Node.js 22+，建议使用 Node.js 24 LTS。')

  const app = ps(String.raw`
    $pkg = Get-AppxPackage -Name OpenAI.Codex |
      Where-Object { $_.SignatureKind -eq 'Store' -and !$_.IsDevelopmentMode } |
      Sort-Object Version -Descending | Select-Object -First 1
    if (!$pkg) { throw 'Install the official OpenAI.Codex Store package first.' }
    $path = Join-Path $pkg.InstallLocation 'app\ChatGPT.exe'
    $manifest = Get-AppxPackageManifest -Package $pkg.PackageFullName
    if (!(Test-Path -LiteralPath $path -PathType Leaf) -or
        !($manifest.Package.Applications.Application | Where-Object { $_.Executable -eq 'app\ChatGPT.exe' })) {
      throw 'Unsupported Store app layout.'
    }
    $path
  `)
  const port = await freePort()
  log('正在请求客户端正常退出。若未退出，请保存工作后从托盘完全退出。')
  ps(`
    Get-Process -Name ChatGPT -ErrorAction SilentlyContinue |
      Where-Object { $_.Path -eq $env:ADORN_APP -and $_.MainWindowHandle -ne 0 } |
      ForEach-Object { [void]$_.CloseMainWindow() }
  `, { ADORN_APP: app })
  for (let i = 0; ; i++) {
    if (!ps("Get-Process -Name ChatGPT -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $env:ADORN_APP } | Select-Object -First 1 -ExpandProperty Id", { ADORN_APP: app })) break
    if (i >= 25) throw Error('请从系统托盘完全退出客户端后重新运行 Start.cmd。')
    await wait(800)
  }

  log('正在启动 Windows 客户端。本机调试端口在客户端完全退出后关闭。')
  const child = spawn(app, ['--remote-debugging-address=127.0.0.1', '--remote-debugging-port=' + port],
    { cwd: join(app, '..'), detached: true, stdio: 'ignore' })
  await new Promise((resolve, reject) => {
    child.once('error', reject)
    child.once('spawn', resolve)
  })
  child.unref()
  const origin = '127.0.0.1:' + port
  let response
  for (let i = 0; i < 60; i++) {
    try {
      response = await fetch('http://' + origin + '/json/version', {
        signal: AbortSignal.timeout(1000), redirect: 'error',
      })
      if (response.ok) break
    } catch {}
    await wait(500)
  }
  if (!response?.ok) throw Error('客户端未提供调试连接，请完全退出后正常打开。')
  // Reject a port collision or a listener exposed beyond loopback.
  ps(`
    $listeners = @(Get-NetTCPConnection -State Listen -LocalPort ([int]$env:ADORN_PORT))
    if (!$listeners.Count) { throw 'No local listener.' }
    foreach ($item in $listeners) {
      if ($item.LocalAddress -ne '127.0.0.1' -or $item.OwningProcess -ne [int]$env:ADORN_PID -or
          (Get-Process -Id $item.OwningProcess).Path -ne $env:ADORN_APP) {
        throw 'Unexpected debugger owner or address.'
      }
    }
  `, { ADORN_APP: app, ADORN_PORT: String(port), ADORN_PID: String(child.pid) })
  const url = new URL((await response.json()).webSocketDebuggerUrl)
  if (url.protocol !== 'ws:' || url.host !== origin || url.username || url.password ||
      !/^\/devtools\/browser\/[a-f0-9-]+$/i.test(url.pathname)) throw Error('调试地址不匹配')
  const socket = new WebSocket(url.href)
  socket.onmessage = event => receive(JSON.parse(event.data))
  socket.onclose = close
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => { socket.close(); reject(Error('连接超时')) }, 10000)
    socket.onopen = () => { clearTimeout(timer); resolve() }
    socket.onerror = () => { clearTimeout(timer); reject(Error('Windows 调试连接失败')) }
  })
  return message => socket.send(message)
}
