import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs'
import { join } from 'node:path'

export function preferences(directory) {
  const file = join(directory, 'theme.txt')
  const modes = ['auto', 'snow', 'new-year']
  const read = () => {
    try {
      const raw = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim()
      return modes.includes(raw) ? raw : 'auto'
    } catch (e) {
      if (e.code === 'ENOENT') return 'auto'
      throw e
    }
  }
  const set = mode => {
    if (!modes.includes(mode)) throw Error('请选择 auto、snow 或 new-year')
    mkdirSync(directory, {recursive:true})
    const temp = file + '.' + process.pid
    writeFileSync(temp, mode + '\n', {flag:'wx'})
    renameSync(temp, file)
  }
  return { read, set }
}
