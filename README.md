# Codex Adorn

给 Codex 输入框加一点四季的气息。

**默认跟随本地日期。** 每年 12 月 30 日至次年 1 月 4 日（含）显示元旦烟花，1 月 5 日零点切回冬日飘雪。节日优先于季节。目前只内置这两款，其他季节也暂用飘雪。工具运行期间跨日无需重启，休眠后回到窗口会重新判断。

**元旦烟花**　星尘常驻，每隔 3～5 秒绽放两朵小烟花。连续打字时延后下一组。发送时从左、右、中间依次放 3 朵，点击年份连放 5 朵。五连发优先于发送，发送优先于日常，各组不叠加。开启系统减少动态效果时只显示静态点缀。鼠标移到上方可关闭或恢复特效。

**冬日飘雪** 仍可选择。Mac 使用 `zsh Start.command --snow`，Windows 在项目根目录执行 `node launch.mjs --snow`。以下为飘雪预览。

![深色模拟输入框](docs/dark.png)
![浅色模拟输入框](docs/light.png)

[下载当前版 ZIP（含烟花和飘雪）](https://github.com/wangyuebing-project/codex-adorn/archive/refs/heads/main.zip) · [版本记录](CHANGELOG.md)

## 一句话交给 Agent

> 帮我克隆 https://github.com/wangyuebing-project/codex-adorn ，识别桌面系统，按 README 安装并以自动模式启动 Codex Adorn，重启客户端前提醒我保存工作。

请使用 main 分支。v0.2.0 下载包只有飘雪。**Windows 为实验性支持，尚未实机测试。**

**给安装 Agent 的步骤**

1. 克隆到用户有写入权限的独立目录，已有同名目录时不覆盖。判断实际桌面系统。在 WSL 中应转到 Windows 原生终端和 Windows 文件夹。远程 Linux 环境不能控制用户的桌面时请停止。
2. 先确认对应的客户端和运行环境。只执行当前系统的一条启动命令。提醒用户保存工作，等待其他任务结束。启动会重启客户端，可能中断对话。不要强制结束进程。
3. 在仓库根目录执行下表命令，使用独立终端让启动器在客户端退出后继续运行。

| 桌面系统 | 前提 | 启动命令 |
| --- | --- | --- |
| macOS | 兼容的 ChatGPT.app 和内部 Node.js | `open -a Terminal "$PWD/Start.command"` |
| Windows PowerShell | Microsoft Store 的 OpenAI.Codex、Node.js 22+ | `Start-Process -FilePath $env:ComSpec -ArgumentList '/d /c Start.cmd' -WorkingDirectory $PWD.Path` |

4. 如能继续操作，查看这次启动后的 `local/status.txt`。没有新记录时不要宣称成功。遇到权限提示请交由用户处理。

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

Windows 在随机的本机回环端口启用调试，其他本地进程可能访问该端口。只在可信电脑使用。关掉动画或终端不会关闭调试端口。使用结束或启动失败，请从托盘完全退出客户端，再正常打开。无需管理员权限或修改 WindowsApps。卸载时完全退出后删除项目目录即可。

## 先看效果

下载并解压项目，双击 `preview.html`。在浏览器里双击空白处切换深浅主题，试着输入几行文字。预览只使用模拟输入框，不会启动 Codex。

## 在 Mac 上使用

这是非官方实验工具，适用于安装在 `/Applications/ChatGPT.app`、包含内置 Node.js 和兼容输入框的 Codex 桌面客户端。不支持网页版或 IDE 扩展。客户端更新可能导致定位失效。

1. 保存工作，等正在执行的任务结束。启动器会正常退出并重启整个客户端。
2. 在解压后的目录中双击 `Start.command`。也可以在该目录的终端中执行 `zsh Start.command`。
3. 把鼠标移到输入框上方，点右上角的「×」关闭。再次移入，点主题图标恢复。快捷键为 Option + Shift + S，普通 PC 键盘通常用 Alt + Shift + S。

**恢复原状**　用 Command + Q 完全退出，再从应用程序正常打开。如果不再使用，删除解压目录即可。无开机自启，无需修改客户端安装包。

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

## 参与贡献

欢迎克隆项目或 Fork 到自己的账号。在自己的分支修改并完成测试后，向本仓库的 `main` 发起 Pull Request。由仓库所有者决定是否合并。请不要提交个人聊天截图、调试日志或密钥。

## 许可

Copyright © 2026 [wangyuebing-project](https://github.com/wangyuebing-project) · [MIT License](LICENSE)

允许修改、再分发和商用。分发软件副本或其主要部分时，请保留版权和许可声明。
