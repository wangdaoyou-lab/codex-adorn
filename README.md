# Codex Adorn

给 Codex 输入框加一点四季的气息。

**默认跟随本地日期。** 每年 12 月 30 日至次年 1 月 4 日（含）显示元旦烟花，1 月 5 日零点切回冬日飘雪。节日优先于季节。目前只内置这两款，其他季节也暂用飘雪。工具运行期间跨日无需重启，休眠后回到窗口会重新判断。

**元旦烟花**　星尘常驻，每隔 3～5 秒绽放两朵小烟花。连续打字时延后下一组。发送时从左、右、中间依次放 3 朵，点击年份连放 5 朵。五连发优先于发送，发送优先于日常，各组不叠加。开启系统减少动态效果时只显示静态点缀。鼠标移到上方可关闭或恢复特效。

**冬日飘雪** 仍可选择。Mac 使用 `zsh Start.command --snow`，Windows 在项目根目录执行 `node launch.mjs --snow`。以下为飘雪预览。

![深色模拟输入框](docs/dark.png)
![浅色模拟输入框](docs/light.png)

[下载当前版 ZIP（含烟花和飘雪）](https://github.com/wangdaoyou-lab/codex-adorn/archive/refs/heads/main.zip) · [版本记录](CHANGELOG.md)

## 一句话交给 Agent

> 帮我克隆 https://github.com/wangdaoyou-lab/codex-adorn ，识别桌面系统，按 README 安装 Codex Adorn 和用户级管理 Skill，以自动模式启动装饰，重启客户端前提醒我保存工作。

请使用 main 分支。v0.2.0 下载包只有飘雪。**Windows 为实验性支持，尚未实机测试。**

## 用 Adorn · 点缀管理主题（可选 Skill）

想换个主题，或者重开 Codex 后看不到装饰了？在聊天框输入 `/`，搜索 **Adorn**，选中「Adorn · 点缀」后说出你的需求。也可以直接输入 `$adorn 现在有哪些主题？`。

| 你可以这样说 | Adorn 会怎么做 |
| --- | --- |
| 现在有哪些主题？ | 列出本机版本可用的主题，区分已保存的偏好和当前显示效果。 |
| 帮我换成飘雪。 | 按你指定的主题切换。运行时通常几秒内生效，固定选择会保留到下次启动。 |
| 帮我恢复自动模式。 | 重新按电脑上的日期选主题。 |
| 重启后没效果了，帮我恢复。 | 先检查装饰是否暂停或连接已结束。需要重开客户端时，会先提醒你保存工作并征求同意。 |
| 我想把雪花换成樱花，先给我看看方案。 | 结合本地项目提供 DIY 建议，等你明确要求后再改代码。 |

只选中 Skill 时，默认先检查状态。它不会随系统启动，也不会在后台持续检查 Codex。若菜单里暂时找不到，请确认技能已启用，再试新对话或重开客户端。

### 单独安装 Skill

只下载或克隆源码不会安装 Skill。已有项目可在项目根目录单独运行对应命令。安装后当前用户的各个项目都能调用它。只想手动双击启动文件也可以跳过这一步。

| 系统 | 仅安装管理 Skill |
| --- | --- |
| macOS | `/Applications/ChatGPT.app/Contents/Resources/node install-skill.mjs` |
| Windows PowerShell（Node.js 22+） | `node install-skill.mjs` |

安装器把技能说明和本机项目路径保存在 `~/.agents/skills/adorn/`，不会启动客户端、添加登录项或后台服务。请保留原项目目录。迁移、升级或卸载时，先确认该技能目录里的 `project.json` 属于本项目，备份个人修改，再把这个技能目录移出 skills 文件夹。迁移或升级后从新项目目录重新安装即可。移除 Skill 不会中断正在显示的动效。

## 重开 Codex 后，装饰不见了？

**自动模式只负责按日期选主题。** 完全退出 Codex 或重启电脑后，从原图标打开不会加载装饰。保留解压或克隆得到的整个项目文件夹，下次直接在里面双击对应的启动文件，无需重新下载。

| 系统 | 手动启动 |
| --- | --- |
| Mac | 双击 `Start.command` |
| Windows（实验性） | 双击 `Start.cmd`，保留启动窗口 |

如果 Codex 正在运行，启动脚本会尝试关闭并重新打开客户端。请先保存工作，等其他任务结束。如果刚才点了「×」，把鼠标移到输入框上方，再点主题图标就能恢复。

也可以把项目文件夹和下面这段话一起发给 Agent。

> 帮我检查 Codex Adorn 为什么没显示。先看是否暂停，如果需要重新启动，请提醒我保存工作，等我确认后再运行原项目里的启动文件。保留我之前选的主题。

## 给安装和恢复装饰的 Agent

1. 首次安装使用可信仓库的 main 分支，克隆到用户可写的独立目录，不覆盖同名目录。恢复时优先复用原目录。核对 `launch.mjs`、`core/preferences.mjs`、`themes/` 和对应启动文件。找到多个副本时先让用户选择，不直接运行桌面上任意同名文件。
2. 确认本机桌面系统和运行环境。Windows 请使用原生 PowerShell。向用户说明启动会重开客户端，可能中断对话。不强制结束进程。
3. 首次按上面的一句话安装时，运行对应系统的 `install-skill.mjs` 命令，检查用户级目录中的 `SKILL.md`、`agents/openai.yaml` 和 `project.json` 的路径绑定，告知用户可以按 `/` 搜索 Adorn。只要求手动启动或恢复时跳过安装。遇到同名冲突不要覆盖。
4. 先看 `local/status.txt` 的时间和内容。近期为 `paused` 时引导用户恢复显示，已显示时直接切换主题即可。旧记录无法证明当前状态。仅在用户要求自动模式时执行下方的 `--set-theme auto`，普通恢复保留偏好。
5. 需要启动时，提醒用户保存工作，确认可以重启后，在项目根目录运行对应的一条命令，使用独立终端。告知用户项目路径和下次应双击的文件名。

| 桌面系统 | 前提 | 启动命令 |
| --- | --- | --- |
| macOS | 兼容的 ChatGPT.app 和内部 Node.js | `open -a Terminal "$PWD/Start.command"` |
| Windows PowerShell | Microsoft Store 的 OpenAI.Codex、Node.js 22+ | `Start-Process -FilePath $env:ComSpec -ArgumentList '/d /c Start.cmd' -WorkingDirectory $PWD.Path` |

6. 如能继续操作，核对 `local/status.txt` 的时间晚于本次启动，并确认出现目标主题的「已显示」。如果只有「已连接」或旧记录，告知用户尚未确认，不要循环重启。遇到权限提示请交由用户处理。

## 让 Agent 切换主题

在装有 Codex Adorn 的电脑上告诉 Agent「把 Codex Adorn 固定为飘雪」「固定为元旦烟花」或「恢复自动模式」。不用打开菜单。请让 Agent 在原安装目录执行下列命令。新版默认入口运行时约两秒内生效，下次启动仍记住偏好。

| 选择 | macOS | Windows |
| --- | --- | --- |
| 自动 | `/Applications/ChatGPT.app/Contents/Resources/node launch.mjs --set-theme auto` | `node launch.mjs --set-theme auto` |
| 飘雪 | `/Applications/ChatGPT.app/Contents/Resources/node launch.mjs --set-theme snow` | `node launch.mjs --set-theme snow` |
| 烟花 | `/Applications/ChatGPT.app/Contents/Resources/node launch.mjs --set-theme new-year` | `node launch.mjs --set-theme new-year` |

偏好只写入本机 `local/theme.txt`。首次运行默认自动，手动指定优先。悬浮「×」只暂停显示，跨日或切换主题仍保持暂停。再次悬停点击图标恢复。临时启动参数 `--snow`、`--new-year` 和专用入口 `NewYear.command` 会锁定本次主题，使用默认入口即可恢复偏好设置。独立浏览器预览默认按日期显示，不读取本机配置。

## 在 Windows 上使用（实验版）

面向当前用户安装的 Microsoft Store 包 `OpenAI.Codex`，仅支持包含 `app/ChatGPT.exe` 的布局。需要系统自带的 Windows PowerShell 和 [Node.js](https://nodejs.org/) 22 以上版本（推荐 24 LTS）。缺少 Node.js 时，Agent 应征得用户同意后再安装。

保存工作后双击 `Start.cmd`，保留启动窗口。若客户端只缩小到托盘，请从托盘完全退出后重试。鼠标移至输入框上方点击「×」关闭，再次悬停点击主题图标恢复。也可以按 Alt + Shift + S。

Windows 在随机的本机回环端口启用调试，其他本地进程可能访问该端口。只在可信电脑使用。关掉动画或终端不会关闭调试端口。使用结束或启动失败，请从托盘完全退出客户端，再正常打开。无需管理员权限或修改 WindowsApps。卸载时完全退出后，移除已安装的管理 Skill，再按需删除项目目录。

## 先看效果

下载并解压项目，双击 `preview.html`。在浏览器里双击空白处切换深浅主题，试着输入几行文字。预览只使用模拟输入框，不会启动 Codex。

## 在 Mac 上使用

这是非官方实验工具，适用于安装在 `/Applications/ChatGPT.app`、包含内置 Node.js 和兼容输入框的 Codex 桌面客户端。不支持网页版或 IDE 扩展。客户端更新可能导致定位失效。

1. 保存工作，等正在执行的任务结束。启动器会正常退出并重启整个客户端。
2. 在解压后的目录中双击 `Start.command`。也可以在该目录的终端中执行 `zsh Start.command`。
3. 把鼠标移到输入框上方，点右上角的「×」关闭。再次移入，点主题图标恢复。快捷键为 Option + Shift + S，普通 PC 键盘通常用 Alt + Shift + S。

**恢复原状**　用 Command + Q 完全退出，再从应用程序正常打开。如果不再使用，移除已安装的管理 Skill，再按需删除解压目录。无开机自启，无需修改客户端安装包。

**没有看到动效？** 先试浏览器预览，再查看 `local/status.txt` 的时间和 `local/launcher.log`。运行时状态约每 15 秒更新。普通打开客户端不会自动加载特效。

## 权限与隐私

macOS 启动器使用本机调试管道连接它启动的客户端，在匹配的应用页面中执行随附的界面脚本。这个连接有控制页面的能力，请只运行可信源码。关闭动效只会隐藏动效，完全退出客户端才会断开连接。

macOS 版不开放网络调试端口。两端均不要求 API 密钥，不保存对话或输入文字。Windows 错误显示在终端，运行状态和测试输出留在本机的 `local/` 目录。截图和模拟鼠标操作仅用于独立浏览器测试。

## 开发

- `launch.mjs` 负责启动、连接和重新加载。
- `core/windows.mjs` 负责 Windows 商店应用定位、启动和本机 WebSocket 连接。
- `core/renderer.js` 负责定位输入框、主题亮度、画布、动画时钟与开关。
- `themes/snow/effect.js` 提供雪景。新增主题时可以参考其工厂函数，返回名称、恢复图标、尺寸变化处理和逐帧绘制函数，再在启动器和预览页中接入。当前内置元旦烟花和冬日飘雪。
- 在安装了 Google Chrome 和 Node.js 24 的 Mac 上运行 `node launch.mjs --test`。追加 `--snow` 可运行飘雪测试。测试使用临时浏览器配置，覆盖深浅主题、三种像素比例、输入框变化和开关操作，不会重启真实客户端。

动效灵感来自 Antigravity，客户端连接和定位思路参考 [Codex Dream Skin](https://github.com/Fei-Away/Codex-Dream-Skin)。本项目独立开发，与 OpenAI、Google 无隶属关系。

## 用 Agent DIY 你的主题

想试试樱花、雨滴或春节灯笼？在本地副本里告诉 Agent 你希望看到什么。先打开 `preview.html` 看效果，满意后再启动真实客户端。

> 请在本地副本里参考 `themes/snow/effect.js`，把飘雪改成缓慢飘落的粉色樱花。保留输入框交互和暂停功能，先给我看深浅两种背景下的预览，暂时不要重启客户端。

如果要保留原主题并新增一种，请让 Agent 一起检查主题加载、可选主题、日期规则和预览入口。只增加一个主题文件夹还不能让它出现在可切换列表里。

## 参与贡献

欢迎克隆项目或 Fork 到自己的账号。在自己的分支修改并完成测试后，向本仓库的 `main` 发起 Pull Request。由仓库所有者决定是否合并。请不要提交个人聊天截图、调试日志或密钥。

## 许可

Copyright © 2026 [王道友Lab](https://github.com/wangdaoyou-lab) · [MIT License](LICENSE)

允许修改、再分发和商用。分发软件副本或其主要部分时，请保留版权和许可声明。
