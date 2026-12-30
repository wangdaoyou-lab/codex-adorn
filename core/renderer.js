function mountAdorn(effect, initiallyPaused = false) {
  const key = Symbol.for('codex.adorn')
  if (window[key]) return window[key].status()
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.id = 'codex-adorn'
  canvas.style.cssText =
    'position:fixed;pointer-events:none;z-index:0;display:none;opacity:.96'
  document.body.append(canvas)
  const button = document.createElement('button')
  button.type = 'button'
  button.style.cssText =
    'position:fixed;display:none;z-index:0;width:26px;height:26px;box-sizing:border-box;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity 150ms ease;border:3px solid transparent;background-clip:padding-box;box-shadow:inset 0 0 0 1px var(--ring);border-radius:50%;background-color:#17181be6;color:#bcc5cf;font:16px/21px sans-serif;padding:0;cursor:pointer'
  let paused = initiallyPaused
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.setAttribute('viewBox', '0 0 16 16')
  icon.setAttribute('width', '14')
  icon.setAttribute('height', '14')
  icon.setAttribute('aria-hidden', 'true')
  const shape = document.createElementNS(icon.namespaceURI, 'path')
  shape.setAttribute('fill', 'none')
  shape.setAttribute('stroke', 'currentColor')
  shape.setAttribute('stroke-linecap', 'round')
  shape.setAttribute('stroke-linejoin', 'round')
  icon.append(shape)
  button.append(icon)
  function updateIcon() {
    button.title = (paused ? '开启' : '关闭') + effect.label
    button.setAttribute('aria-label', button.title)
    icon.style.cssText = 'display:block;width:14px;height:14px;flex:none'
    const close = 'M5 5L11 11M11 5L5 11'
    shape.setAttribute('stroke-width', paused ? '1.1' : '1')
    shape.setAttribute('d', paused ? effect.icon : close)
  }
  updateIcon()
  let pointer,
    shown = false
  function track(e) {
    pointer = { x: e.clientX, y: e.clientY }
  }
  function leave() {
    pointer = null
  }
  function reveal(rect) {
    const near =
      pointer &&
      pointer.x >= rect.left - 5 &&
      pointer.x <= rect.right + 14 &&
      pointer.y >= rect.top - 108 &&
      pointer.y <= rect.top + 18
    const visible = Boolean(near || button.matches(':focus-visible'))
    if (visible === shown) return
    shown = visible
    button.style.opacity = shown ? '1' : '0'
    button.style.pointerEvents = shown ? 'auto' : 'none'
  }
  window.addEventListener('pointermove', track, true)
  document.documentElement.addEventListener('pointerleave', leave)
  window.addEventListener('blur', leave)
  button.onclick = flip
  document.body.append(button)
  const badge = effect.badge ? document.createElement('button') : null
  const events = new AbortController()
  if (badge) {
    badge.type = 'button'
    badge.textContent = effect.badge
    badge.title = '点击连放 5 朵烟花'
    badge.style.cssText = 'position:fixed;display:none;width:44px;height:21px;padding:0;border:none;background:none;font:italic 16px/21px Georgia,serif;letter-spacing:.35px;cursor:pointer'
    badge.onclick = () => effect.trigger(true)
    document.body.append(badge)
    window.addEventListener('input', (e) => {
      if (!paused && target?.contains(e.target)) effect.typing?.()
    }, {capture:true,signal:events.signal})
    const onSend = (e) => {
      if (paused || !target?.contains(e.target) || e.isComposing) return
      if (e.type === 'keydown') {
        if (e.key !== 'Enter' || e.shiftKey || e.altKey || e.repeat ||
            !e.target.closest('[contenteditable="true"],textarea') ||
            document.querySelector('[role="listbox"],[role="menu"]')) return
      } else if (!e.target.closest('button[type="submit"],[data-testid="send-button"],button[aria-label^="发送"],button[aria-label^="Send"],[data-adorn-send]')) return
      effect.trigger(false)
    }
    for (const type of ['click', 'keydown'])
      window.addEventListener(type, onSend, {capture:true,signal:events.signal})
  }
  // Only measure visible blocks, never inspect message text.
  let blocks = [], measureAfter = 0
  function clearance(x, radius) {
    const r = target.getBoundingClientRect()
    if (performance.now() >= measureAfter) {
      measureAfter = performance.now() + 250
      blocks = []
      const seen = new Set()
      for (let y = 9; y < 108; y += 14) {
        for (let col = 18; col < r.width; col += 48) {
          const el = document.elementFromPoint(r.left+col,r.top-y)
          const block = el?.closest('p,li,pre,code,table,h1,h2,h3,h4,blockquote,[data-message-author-role],a,button')
          if (!block || seen.has(block) || block === badge || block === button || block.contains(target)) continue
          seen.add(block)
          blocks.push(block.getBoundingClientRect())
        }
      }
    }
    let room = 108
    for (const box of blocks)
      if (box.right > r.left+x-radius && box.left < r.left+x+radius)
        room = Math.min(room, r.top-box.bottom-3)
    return room
  }
  const ctx = canvas.getContext('2d')
  let width = 0,
    height = 0,
    ratio = 0,
    time = 0,
    last = 0,
    frame,
    target,
    nextScan = 0
  let light
  // Prefer the chat surface behind the flakes over the input's own fill.
  function detectTheme(node) {
    function brightness(color) {
      ctx.fillStyle = color
      const hex = ctx.fillStyle
      if (/^#[0-9a-f]{6}$/i.test(hex))
        return [1, 3, 5].reduce(
          (sum, i, k) =>
            sum + parseInt(hex.slice(i, i + 2), 16) * [0.21, 0.72, 0.07][k],
          0,
        )
    }
    for (let el = node.parentElement; el; el = el.parentElement) {
      const value = brightness(getComputedStyle(el).backgroundColor)
      if (value !== undefined) return value > 150
    }
    const ink = brightness(getComputedStyle(node).color)
    return ink === undefined
      ? matchMedia('(prefers-color-scheme: light)').matches
      : ink < 145
  }
  function find() {
    const nodes = document.querySelectorAll(
      '[data-composer-surface-variant][data-composer-radius-variant],.composer-surface-chrome',
    )
    let best,
      bottom = 0
    for (const n of nodes) {
      const r = n.getBoundingClientRect()
      if (
        r.width < 180 ||
        r.height < 32 ||
        r.top < 10 ||
        r.bottom > innerHeight + 5 ||
        r.bottom < bottom ||
        !n.querySelector('[contenteditable="true"],textarea') ||
        !n.checkVisibility()
      )
        continue
      best = n
      bottom = r.bottom
    }
    return best
  }
  function resize(w, h, d) {
    width = w
    height = h
    ratio = d
    canvas.width = Math.ceil(w * d)
    canvas.height = Math.ceil((h + 24) * d)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 24 + 'px'
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / (h + 24), 0, 0)
    effect.resize({ w, h, light })
  }
  // Menus live in portals outside the composer. Never paint over their controls.
  const popupSelector = [
    '[data-radix-popper-content-wrapper]',
    '[data-radix-menu-content]',
    '[data-slot="popover-content"]',
    '[role="menu"]',
    '[role="listbox"]',
    '[role="dialog"]',
    ':popover-open',
  ].join(',')
  // Match the outer stacking context of a portal, not the inner menu's z-index.
  // At equal levels the later sibling paints last, so insert our two layers first.
  function placeBelowMenus(rect) {
    let anchor = null
    let level = Infinity
    for (const popup of document.querySelectorAll(popupSelector)) {
      if (popup.contains(target) || !popup.checkVisibility()) continue
      const box = popup.getBoundingClientRect()
      if (!box.width || !box.height || box.right <= rect.left ||
          box.left >= rect.right + 10 || box.bottom <= rect.top - 108 ||
          box.top >= rect.top + 24) continue

      let root = popup
      let z = 0
      for (let el = popup; el && el !== document.body; el = el.parentElement) {
        if (el.contains(target)) break
        root = el
        const css = getComputedStyle(el)
        if (css.position === 'fixed' || css.position === 'sticky' ||
            css.zIndex !== 'auto' || css.transform !== 'none' ||
            css.opacity < 1 || css.isolation === 'isolate') {
          z = Number.parseInt(css.zIndex, 10) || 0
        }
      }
      if (z < level) {
        level = z
        anchor = root
      }
    }
    const parent = anchor?.parentElement || document.body
    const zIndex = String(anchor ? level : 2147483646)
    if (canvas.parentElement !== parent || button.parentElement !== parent ||
        (anchor && !(button.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING))) {
      parent.insertBefore(canvas, anchor)
      parent.insertBefore(button, anchor)
    }
    if (badge) {
      if (badge.parentElement !== parent || badge.nextSibling !== button)
        parent.insertBefore(badge, button)
      badge.style.zIndex = zIndex
    }
    canvas.style.zIndex = button.style.zIndex = zIndex
  }
  function draw(now) {
    frame = requestAnimationFrame(draw)
    if (now - last < (paused ? 150 : 32)) return
    time += Math.min(0.08, (now - last) / 1000)
    last = now
    if (now >= nextScan || !target?.isConnected) {
      target = find()
      nextScan = now + 400
      if (target) {
        const next = detectTheme(target)
        if (next !== light) {
          light = next
          width = 0
          button.style.backgroundColor = light ? '#ffffffeb' : '#18191cee'
          button.style.color = light ? '#536476' : '#bcc5cf'
          button.style.setProperty('--ring', light ? '#172a4030' : '#ffffff21')
        }
      }
    }
    const rect = target?.getBoundingClientRect()
    if (
      !rect ||
      rect.width < 180 ||
      rect.top < 10 ||
      rect.top > innerHeight ||
      document.querySelector('dialog[open], [role="alertdialog"][aria-modal="true"]')
    ) {
      if (badge) badge.style.display = 'none'
      canvas.style.display = button.style.display = 'none'
      return
    }
    placeBelowMenus(rect)
    button.style.left = Math.min(innerWidth - 26, rect.right - 17) + 'px'
    button.style.top = Math.max(0, rect.top - 96) + 'px'
    button.style.display = 'flex'
    reveal(rect)
    if (badge) {
      badge.style.left = rect.right - 55 + 'px'
      badge.style.top = rect.top - 24 + 'px'
      badge.style.color = light ? '#976017' : '#e8c78b'
      badge.style.display = paused ? 'none' : 'block'
    }
    if (paused) return
    const w = rect.width,
      h = Math.min(108, rect.top)
    if (w !== width || h !== height || devicePixelRatio !== ratio)
      resize(w, h, devicePixelRatio)
    const style = canvas.style
    style.left = rect.left + 'px'
    style.top = rect.top - h + 'px'
    style.display = 'block'
    ctx.clearRect(0, 0, w, h + 24)
    effect.paint({ ctx, w, h, light, time, ratio, clearance })
  }
  function stop() {
    cancelAnimationFrame(frame)
    events.abort()
    badge?.remove()
    canvas.remove()
    button.remove()
    window.removeEventListener('keydown', toggle)
    window.removeEventListener('pointermove', track, true)
    document.documentElement.removeEventListener('pointerleave', leave)
    window.removeEventListener('blur', leave)
    delete window[key]
  }
  function flip() {
    paused = !paused
    updateIcon()
    if (target) reveal(target.getBoundingClientRect())
    if (paused) { canvas.style.display = 'none'; if (badge) badge.style.display = 'none' }
  }
  function toggle(e) {
    if (e.altKey && e.shiftKey && e.code === 'KeyS' && !e.repeat) flip()
  }
  window.addEventListener('keydown', toggle)
  window[key] = {
    stop,
    theme: () => (light ? '浅色' : '深色'),
    status: () =>
      paused
        ? 'paused'
        : canvas.isConnected &&
            canvas.checkVisibility() &&
            button.isConnected &&
            canvas.getBoundingClientRect().width > 0 &&
            target?.isConnected &&
            canvas.style.display === 'block'
          ? 'visible'
          : 'waiting',
  }
  frame = requestAnimationFrame(draw)
  return 'installed'
}
