import { setTimeout as wait } from 'node:timers/promises'

// Simulate local time in the isolated preview tab only.
export async function testCalendar(evaluate, source) {
  const api = 'window[Symbol.for("codex.adorn")]'
  const change = async date => evaluate(`window.mockTime = new RealDate("${date}").getTime();window.dispatchEvent(new Event("focus"))`)
  async function expect(label,paused=false) {
    await wait(180)
    if (!await evaluate(`${api}.label===${JSON.stringify(label)} &&
      ${api}.status()==='${paused?'paused':'visible'}' &&
      document.querySelectorAll('#codex-adorn').length===1 &&
      document.querySelectorAll('button').length===${label==='飘雪'?1:2}`))
      throw Error('Calendar state mismatch: '+label)
  }
  await evaluate(`window.RealDate=Date; window.mockTime=new RealDate('2026-12-29T23:59:59.550').getTime();
    window.Date=class extends RealDate {constructor(...args){super(...(args.length?args:[window.mockTime]))}}`)
  try {
    await evaluate(source)
    await expect('飘雪')
    await evaluate("window.mockTime=new RealDate('2026-12-30T00:00:00').getTime()")
    await wait(400)
    await expect('元旦烟花')
    await change('2027-01-01T00:00:00')
    await expect('元旦烟花')
    await change('2027-01-04T23:59:59.550')
    await expect('元旦烟花')
    await evaluate("window.mockTime=new RealDate('2027-01-05T00:00:00').getTime()")
    await wait(400)
    await expect('飘雪')
    await evaluate(api+".setMode('new-year')")
    await expect('元旦烟花')
    await change('2027-06-01T12:00:00')
    await expect('元旦烟花')
    await evaluate(api+".setMode('snow')")
    await change('2027-12-31T12:00:00')
    await expect('飘雪')
    await evaluate('document.querySelector("button").click()')
    await evaluate(api+".setMode('auto')")
    await expect('元旦烟花',true)
    await evaluate('document.querySelector("button[aria-label]").click()')
    await expect('元旦烟花')
    if(!await evaluate('document.querySelector("button[title*=烟花]").textContent==="2028"'))throw Error('Year mismatch')
  } finally {
    await evaluate(api+'?.stop();window.Date=RealDate;delete window.RealDate;delete window.mockTime')
  }
}
