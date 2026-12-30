// Month and day in the user's local time. End dates are inclusive.
function adornTheme(mode, date = new Date()) {
  if (mode === 'snow' || mode === 'new-year') return mode
  const month = date.getMonth() + 1
  const day = month * 100 + date.getDate()
  const holidays = [{ from: 1230, to: 104, theme: 'new-year' }]
  for (const { from, to, theme } of holidays) {
    const matches = from <= to ? day >= from && day <= to : day >= from || day <= to
    if (matches) return theme
  }
  const seasons = { winter: 'snow' }
  const season = ['winter', 'spring', 'summer', 'autumn'][Math.floor((month % 12) / 3)]
  return seasons[season] || 'snow'
}

function startAdorn(mode = 'auto') {
  const key = Symbol.for('codex.adorn')
  if (window[key]) return window[key].status()
  let timer, current, instance
  const refresh = () => {
    clearTimeout(timer)
    const now = new Date()
    const selected = adornTheme(mode, now)
    const year = now.getFullYear() + (now.getMonth() === 11 ? 1 : 0)
    const identity = selected === 'new-year' ? selected + year : selected
    if (current !== identity) {
      const paused = instance?.status() === 'paused'
      instance?.dispose()
      const effect = selected === 'new-year' ? createNewYear() : createSnow()
      mountAdorn(effect, paused)
      current = identity
      instance = window[key]
      instance.dispose = instance.stop
      instance.label = effect.label
      instance.setMode = next => {
        if (next !== mode) {
          mode = next
          refresh()
        }
      }
      instance.stop = () => {
        clearTimeout(timer)
        window.removeEventListener('focus', refresh)
        document.removeEventListener('visibilitychange', refresh)
        instance.dispose()
      }
    }
    // Recheck on wake and timezone changes, and schedule the next local midnight.
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    timer = setTimeout(refresh, Math.min(60000, Math.max(1, midnight - now)))
  }
  window.addEventListener('focus', refresh)
  document.addEventListener('visibilitychange', refresh)
  refresh()
  return 'installed'
}
