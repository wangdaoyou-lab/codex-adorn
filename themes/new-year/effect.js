function createNewYear() {
  const year = new Date()
  const badge = String(year.getFullYear() + (year.getMonth() === 11 ? 1 : 0))
  const icon =
    'M8 1V5 M8 11V15 M1 8H5 M11 8H15 M3 3L6 6 M10 10L13 13 M3 13L6 10 M10 6L13 3'
  // Vary each group without changing its count or launch order.
  let seed = 2027
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const tau = 2 * Math.PI
  const dust = Array.from({ length: 34 }, (_, i) => ({
    x: (i + rand()) / 34,
    phase: rand(),
    speed: 0.1 + rand() * 0.16,
    rise: 4 + rand() * 13,
    radius: 0.35 + rand() * 0.58,
  }))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let clock = 0,
    nextPair = 0,
    active = null
  function typing() {
    nextPair = Math.max(nextPair, clock + 2)
  }
  function makeGroup(spots, sizes, spacing) {
    const hueOffset = Math.floor(rand() * 3)
    return spots.map((spot, i) => {
      const size = sizes[i]
      const count = 23
      const angle = i * 1.7
      return {
        x: spot + (rand() - 0.5) * 0.085,
        delay: i * spacing,
        size,
        lift: size + [17, 28, 21, 15, 23][i] + (rand() - 0.5) * 9,
        drift: rand() * 12 - 6,
        hue: (hueOffset + i) % 3,
        sparks: Array.from({ length: count }, (_, j) => {
          const a = angle + (tau * (j + rand() * 0.27)) / count
          const length =
            size * (j % 4 === 0 ? 0.32 + rand() * 0.22 : 0.73 + rand() * 0.34)
          return {
            dx: Math.cos(a) * length,
            dy: Math.sin(a) * length,
            life: 0.94 + rand() * 0.23,
            phase: rand() * tau,
          }
        }),
      }
    })
  }
  // One active group. Higher priority replaces it, lower priority never queues.
  function play(count) {
    if (reduced.matches || (active && active.count >= count)) return
    const blooms =
      count === 5
        ? makeGroup([0.72, 0.34, 0.55, 0.13, 0.89], [24, 22, 26, 21, 23], 0.28)
        : count === 3
          ? makeGroup([0.14, 0.88, 0.51], [20, 20, 23], 0.34)
          : makeGroup(
              [0.16 + rand() * 0.22, 0.63 + rand() * 0.22],
              [16, 18],
              0.45,
            )
    const end = clock + blooms.at(-1).delay + 1.5
    active = { count, blooms, start: clock, end }
    nextPair = (count === 2 ? clock : end) + 3 + rand() * 2
  }
  function trigger(special) {
    play(special ? 5 : 3)
  }
  function paint({ ctx, w, h, light, time, clearance }) {
    clock = time
    if (active && (time >= active.end || reduced.matches)) active = null
    if (!active && time >= nextPair) play(2)
    const colors = light
      ? ['#ad670e', '#986488', '#bb512d']
      : ['#ffda90', '#d3bdff', '#ffb396']
    const gold = colors[0]
    function dot(x, y, r, alpha) {
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(x, y, r, 0, tau)
      ctx.fill()
    }
    function star(x, y, size, alpha) {
      ctx.save()
      ctx.translate(x, y)
      ctx.fillStyle = gold
      ctx.shadowColor = gold
      ctx.shadowBlur = 4
      ctx.globalAlpha = alpha
      ctx.beginPath()
      for (let side = 0; side < 4; side++) {
        ctx.lineTo(size, 0)
        ctx.quadraticCurveTo(0.1 * size, 0.1 * size, 0, size)
        ctx.rotate(Math.PI / 2)
      }
      ctx.fill()
      ctx.restore()
    }
    ctx.save()
    ctx.fillStyle = gold
    const t = reduced.matches ? 0 : time
    for (const p of dust) {
      const v = (p.phase + t * p.speed) % 1
      dot(
        16 + p.x * (w - 94) + Math.sin(v * tau) * 2,
        h - 2 - v * p.rise,
        p.radius,
        0.58 * Math.sin(Math.PI * v),
      )
    }
    for (const [x, phase] of [
      [0.24, 0],
      [0.64, 2.9],
      [0.83, 4.5],
    ]) {
      const pulse = Math.pow(0.5 + 0.5 * Math.cos(t * 1.65 + phase), 5)
      star(x * (w - 75), h - 4, 2 + pulse * 4, 0.18 + pulse * 0.72)
    }
    if (active) {
      ctx.lineCap = 'round'
      const intensity = active.count === 2 ? 0.74 : 1
      for (const b of active.blooms) {
        const a = time - active.start - b.delay
        if (a < 0 || a > 1.5) continue
        const x = 28 + b.x * (w - 100)
        const room = Math.min(h, clearance(x, b.size + 12))
        if (room < 42) {
          star(
            x,
            h - 5,
            8,
            intensity * 0.9 * Math.sin(Math.PI * Math.min(1, a / 0.85)),
          )
          continue
        }
        const scale = Math.min(1, (room - 6) / (b.lift + b.size + 2))
        const y = h - b.lift * scale
        ctx.fillStyle = ctx.strokeStyle = colors[b.hue]
        if (a < 0.32) {
          const u = a / 0.32
          const px = x + b.drift * (1 - u),
            py = h - (h - y) * u * (1.5 - 0.5 * u)
          const trail = ctx.createLinearGradient(px, py, px, py + 13)
          trail.addColorStop(0, colors[b.hue])
          trail.addColorStop(1, 'transparent')
          ctx.strokeStyle = trail
          ctx.globalAlpha = intensity * 0.62
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(px, py)
          ctx.lineTo(px + b.drift * 0.22, Math.min(h, py + 13))
          ctx.stroke()
          dot(px, py, 1.1, intensity * 0.87)
          continue
        }
        const elapsed = a - 0.32
        if (elapsed < 0.2) star(x, y, 5, intensity * 0.88 * (1 - elapsed / 0.2))
        for (const p of b.sparks) {
          const f = elapsed / p.life
          if (f >= 1) continue
          const alpha =
            intensity *
            0.83 *
            (1 - f * f) *
            (0.86 + 0.14 * Math.cos(15 * elapsed + p.phase))
          const reach = scale * (1 - Math.exp(-4.2 * elapsed))
          const px = x + p.dx * reach,
            py = y + p.dy * reach + 10 * elapsed * elapsed
          ctx.globalAlpha = alpha * 0.88
          ctx.lineWidth = 0.92
          ctx.beginPath()
          ctx.moveTo(px, py)
          const tail = 0.74 - 0.47 * f
          ctx.quadraticCurveTo(
            px - p.dx * reach * tail * 0.48,
            py - p.dy * reach * tail * 0.48 - 3 * f,
            px - p.dx * reach * tail,
            py - p.dy * reach * tail - 5 * f,
          )
          ctx.stroke()
          dot(px, py, 0.91, alpha)
          if (p.phase < 2.3)
            dot(
              px - p.dx * reach * 0.25,
              py - p.dy * reach * 0.25 - 2 * f,
              0.52,
              alpha * 0.85,
            )
        }
      }
    }
    ctx.restore()
  }
  return { label: '元旦烟花', icon, badge, trigger, typing, paint, resize() {} }
}
