// Install only the skill and a local pointer. No startup tasks or app changes.
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync, renameSync, rmSync, mkdtempSync } from 'node:fs'

const root = dirname(fileURLToPath(import.meta.url))
const name = 'adorn'
const source = join(root, 'skills', name)
const parent = join(homedir(), '.agents', 'skills')
const dest = join(parent, name)
const files = ['SKILL.md', 'agents/openai.yaml']
const config = 'project.json'
const read = (dir, file) => readFileSync(join(dir, file), 'utf8')
const marker = 'codex-adorn/install-skill/v1'
const old = join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills', name)
if (!existsSync(join(root, 'launch.mjs'))) throw Error('项目目录不完整')
if (old !== dest && existsSync(old) && !existsSync(dest))
  throw Error('已有其他位置的同名 Skill，请先确认来源：' + old)
if (existsSync(dest)) {
  if (lstatSync(dest).isSymbolicLink() || !existsSync(join(dest, config)))
    throw Error('已存在同名 Skill，未覆盖：' + dest)
  const previous = JSON.parse(read(dest, config))
  if (previous.owner !== marker || previous.root !== root)
    throw Error('现有 Skill 来源或路径不同，未覆盖：' + dest)
  if (files.every(file => existsSync(join(dest,file)) && read(dest,file) === read(source,file))) {
    console.log('已安装相同版本：' + dest)
    process.exit(0)
  }
  throw Error('已有不同版本，请备份并移走旧 Skill 后再安装：' + dest)
}
mkdirSync(parent, { recursive: true })
const temp = mkdtempSync(join(parent, '.adorn-'))
try {
  mkdirSync(join(temp, 'agents'))
  for (const file of files) writeFileSync(join(temp, file), read(source, file))
  writeFileSync(join(temp, config), JSON.stringify({ owner: marker, root }, null, 2) + '\n', { mode: 0o600 })
  renameSync(temp, dest)
} catch (error) {
  rmSync(temp, { recursive: true, force: true })
  throw error
}
console.log('已安装用户级 Skill：' + dest + '\n在输入框输入 / 搜索 Adorn，或输入 $adorn。')
