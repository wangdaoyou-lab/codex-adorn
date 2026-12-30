import { writeFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'

export async function testPreview({ send, sid, evaluate, source }) {
  await send(
    'Emulation.setDeviceMetricsOverride',
    { width: 860, height: 320, deviceScaleFactor: 1, mobile: false },
    sid,
  )
  await wait(300)
  const png = await send('Page.captureScreenshot', { format: 'png' }, sid)
  writeFileSync('local/test.png', Buffer.from(png.data, 'base64'))
  const assert = async (expr) => {
    if (!(await evaluate(expr))) throw Error(expr)
  }
  const aligned =
    'Math.abs(document.querySelector("canvas").getBoundingClientRect().bottom-24-document.querySelector("section").getBoundingClientRect().top)<1'
  await assert(aligned)
  // Exercise the same bundle used by the desktop launcher, on the mock page only.
  await evaluate('window[Symbol.for("codex.adorn")].stop()')
  await evaluate(source)
  await wait(300)
  await assert(aligned)
  await evaluate(
    'document.body.style.background="white";document.body.classList.add("light")',
  )
  for (const scale of [1, 1.25, 2]) {
    await send(
      'Emulation.setDeviceMetricsOverride',
      { width: 860, height: 320, deviceScaleFactor: scale, mobile: false },
      sid,
    )
    await wait(650)
    await assert(aligned)
    await assert(
      'getComputedStyle(document.querySelector("button")).color==="rgb(83, 100, 118)"',
    )
    await assert(
      'document.querySelector("canvas").width===Math.ceil(document.querySelector("section").getBoundingClientRect().width*devicePixelRatio)',
    )
    const shot = await send('Page.captureScreenshot', { format: 'png' }, sid)
    writeFileSync(
      'local/light-' + scale + '.png',
      Buffer.from(shot.data, 'base64'),
    )
  }
  await evaluate(
    'document.body.style.background="";document.body.classList.remove("light")',
  )
  await wait(650)
  await assert(
    'getComputedStyle(document.querySelector("button")).color==="rgb(188, 197, 207)"',
  )
  await evaluate('document.querySelector("div").style.height="110px"')
  await wait(250)
  await assert(aligned)
  await evaluate(
    'document.querySelector("section").replaceWith(document.querySelector("section").cloneNode(true))',
  )
  await wait(300)
  await assert(aligned)
  // A model picker and its nested menu can close independently.
  await evaluate(`(() => {
    const r = document.querySelector('section').getBoundingClientRect()
    for (const attr of ['data-radix-popper-content-wrapper', 'role']) {
      const panel = document.createElement('aside')
      panel.setAttribute(attr, attr === 'role' ? 'menu' : '')
      panel.style.cssText = 'position:fixed;width:220px;height:120px;right:80px;top:' + (r.top - 65) + 'px'
      panel.style.background = '#2c2c2e'
      panel.style.borderRadius = '14px'
      panel.style.zIndex = attr === 'role' ? '80' : '40'
      panel.textContent = '　选择模型'
      document.body.append(panel)
    }
  })()`)
  for (let i = 0; i < 2; i++) {
    await wait(150)
    await assert(`(() => {
      const c = document.querySelector('canvas')
      const r = document.querySelector('section').getBoundingClientRect()
      c.style.pointerEvents = 'auto'
      try {
        return document.elementFromPoint(r.right-120,r.top-2) === document.querySelector('aside:last-of-type') &&
               document.elementFromPoint(r.left+120,r.top-2) === c
      } finally { c.style.pointerEvents = 'none' }
    })()`)
    if (i === 1) {
      const menu = await send('Page.captureScreenshot', {format:'png'}, sid)
      writeFileSync('local/menu.png', Buffer.from(menu.data,'base64'))
    }
    await evaluate('document.querySelectorAll("aside")[1 - ' + i + '].remove()')
  }
  await wait(150)
  await assert('document.querySelector("canvas").style.display==="block"')
  await assert(aligned)
  const control = 'document.querySelector("button")'
  const move = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }, sid)
    await wait(350)
  }
  const { x, y } = await evaluate(
    '(()=>{const r=' +
      control +
      '.getBoundingClientRect();return {x:r.left+13,y:r.top+13}})()',
  )
  const click = async () => {
    for (const type of ['mousePressed', 'mouseReleased'])
      await send(
        'Input.dispatchMouseEvent',
        { type, x, y, button: 'left', clickCount: 1 },
        sid,
      )
  }
  await move(1, 1)
  await assert(control + '.style.pointerEvents==="none"')
  await move(x - 150, y + 78)
  await assert('getComputedStyle(' + control + ').opacity==="1"')
  await assert(control + '.title==="关闭飘雪"')
  await move(x, y)
  const shot = await send('Page.captureScreenshot', { format: 'png' }, sid)
  writeFileSync('local/hover.png', Buffer.from(shot.data, 'base64'))
  await click()
  await move(1, 1)
  await assert('document.querySelector("canvas").style.display==="none"')
  await assert(control + '.style.pointerEvents==="none"')
  await move(x - 80, y + 80)
  await assert(
    control +
      '.title==="开启飘雪"  && ' +
      control +
      '.style.pointerEvents==="auto"',
  )
  await move(x, y)
  await click()
  await move(1, 1)
  await assert('getComputedStyle(' + control + ').opacity==="0"')
  await wait(350)
  await assert('document.querySelector("canvas").style.display==="block"')
  await evaluate(
    'window.dispatchEvent(new KeyboardEvent("keydown",{altKey:true,shiftKey:true,code:"KeyS"}))',
  )
  await assert('document.querySelector("canvas").style.display==="none"')
  await evaluate('window[Symbol.for("codex.adorn")].stop()')
  await assert('!document.querySelector("canvas")')
  await assert('!document.querySelector("button")')
}
