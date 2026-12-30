function createSnow() {
  const label = '飘雪'
  const icon =
    'M8 1V15M5.9 3L8 5L10.1 3M5.9 13L8 11L10.1 13 M2 4.5L14 11.5M2 11.5L14 4.5M2.4 7L5 6.3L4.3 3.7M11.7 12.3L11 9.7L13.6 9M2.4 9L5 9.7L4.3 12.3M11.7 3.7L11 6.3L13.6 7'
  let ridge
  const rand = Math.random
  const particles = Array.from({ length: 80 }, () => ({
    x: rand(),
    y: rand(),
    speed: 0.085 + rand() * 0.16,
    r: 0.35 + rand() * 0.95,
    phase: rand() * 6.28,
  }))
  function resize({ w, h, light }) {
    ridge = new Path2D()
    ridge.moveTo(9, h + 0.8)
    for (let x = 10; x < w - 10; x += 2) {
      const taper = Math.min(1, (x - 9) / 24, (w - 9 - x) / 24)
      const depth =
        (light ? 7.6 : 4.5) +
        1.1 * Math.sin(x * 0.042) +
        0.84 * Math.sin(x * 0.084) +
        0.48 * Math.sin(x * 0.25) +
        0.38 * Math.sin(x * 0.56) +
        0.76 * Math.sin(x * 0.037)
      ridge.lineTo(x, h + 0.65 - depth * taper)
    }
    ridge.lineTo(w - 9, h + 0.8)
    ridge.closePath()
  }
  function paint({ ctx, w, h, light, time, ratio }) {
    ctx.fillStyle = light ? '#508ac2' : '#e6f5ff'
    for (const p of particles.slice(0, Math.ceil(w / 17))) {
      const t = (p.y + time * p.speed) % 1
      const x =
        p.x * w +
        Math.sin(p.phase + time * 0.86) * 6 +
        Math.sin(time * 0.43) * 4
      ctx.globalAlpha =
        (light ? 0.18 + 0.34 * p.r : 0.25 + 0.42 * p.r) *
        Math.min(1, t * 4, (1 - t) * 14)
      ctx.beginPath()
      ctx.arc(
        x,
        t * (h - (light ? 7 : 3)),
        light ? Math.max(0.85 / ratio, p.r * 1.25) : p.r,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
    ctx.globalAlpha = 1
    const ice = ctx.createLinearGradient(0, h - (light ? 10 : 5), 0, h + 1)
    ice.addColorStop(0, light ? '#d8edff' : '#ffffff')
    ice.addColorStop(1, light ? '#9ec6eb' : '#adcbdf')
    ctx.fillStyle = ice
    ctx.fill(ridge)
    if (light) {
      ctx.strokeStyle = '#679fce99'
      ctx.lineWidth = 0.65
      ctx.stroke(ridge)
    }
    // Fixed grain avoids shimmering when the snow animates.
    ctx.save()
    const edge = new Path2D()
    edge.roundRect(1, h + 1, w - 2, 60, 21)
    ctx.clip(edge)
    ctx.fillStyle = light ? '#507eab' : '#bbddf4'
    for (let i = 1; i <= 360; i++) {
      const u = (i * 0.618034) % 1,
        v = (i * 0.414214) % 1
      const right = i % 4 !== 0
      const x = right ? w - 4 - 88 * u * u : 3 + 32 * u
      const y = h + 2 + 22 * v * v
      ctx.globalAlpha = (1 - u * 0.78) * (1 - v * 0.66) * 0.42
      ctx.fillRect(x, y, 0.7 + (i % 3) * 0.23, 1 + (i % 5) * 0.3)
    }
    ctx.restore()
  }
  return { label, icon, resize, paint }
}
