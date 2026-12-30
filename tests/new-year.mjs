import { writeFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'

export async function testPreview({ send, sid, evaluate, source }) {
  await evaluate('window[Symbol.for("codex.adorn")].stop()')
  await evaluate(source)
  await send(
    'Emulation.setDeviceMetricsOverride',
    { width: 860, height: 320, deviceScaleFactor: 1, mobile: false },
    sid,
  )
  const shot = async (name) => {
    const data = await send('Page.captureScreenshot', { format: 'png' }, sid)
    writeFileSync('local/' + name + '.png', Buffer.from(data.data, 'base64'))
  }
  await wait(950)
  await shot('loop')
  await wait(1600)
  await shot('stardust')
  await evaluate('document.querySelector("[data-adorn-send]").click()')
  await wait(1170)
  await shot('send')
  await wait(150)
  await evaluate('document.querySelector("button[title*=烟花]").click()')
  await wait(1120)
  await shot('celebrate')
  await evaluate('document.body.classList.add("light")')
  await wait(1700)
  await evaluate(
    'document.querySelector("[contenteditable]").dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}))',
  )
  await wait(1170)
  await shot('send-light')
  await evaluate('window[Symbol.for("codex.adorn")].stop()')
  if (await evaluate('!!document.querySelector("canvas,button")'))
    throw Error('未清理')
}
