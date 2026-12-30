# Codex Adorn

给 Codex 输入框加一点四季的气息。

**v0.1.0 · 冬日飘雪** 是首个主题。雪花落在输入框上沿，随输入框一起移动。深色界面是白雪，浅色界面是蓝灰色雪点。其他季节和节日主题尚未发布。

![深色模拟输入框](docs/dark.png)
![浅色模拟输入框](docs/light.png)

[下载 v0.1.0 ZIP](https://github.com/wangyuebing-project/codex-adorn/archive/refs/tags/v0.1.0.zip) · [版本记录](CHANGELOG.md)

## 先看效果

下载并解压项目，双击 `preview.html`。在浏览器里双击空白处切换深浅主题，试着输入几行文字。预览只使用模拟输入框，不会启动 Codex。

## 在 Mac 上使用

这是非官方实验工具，适用于安装在 `/Applications/ChatGPT.app`、包含内置 Node.js 和兼容输入框的 Codex 桌面客户端。暂不支持 Windows、网页版或 IDE 扩展。客户端更新可能导致定位失效。

1. 保存工作，等正在执行的任务结束。启动器会正常退出并重启整个客户端。
2. 在解压后的目录中双击 `Start.command`。也可以在该目录的终端中执行 `zsh Start.command`。
3. 把鼠标移到输入框上方，点右上角的「×」关闭。再次移入，点雪花恢复。快捷键为 Option + Shift + S，普通 PC 键盘通常用 Alt + Shift + S。

**恢复原状**　用 Command + Q 完全退出，再从应用程序正常打开。如果不再使用，删除解压目录即可。无开机自启，无需修改客户端安装包。

**没有看到雪？** 先试浏览器预览，再查看 `local/status.txt` 的时间和 `local/launcher.log`。运行时状态约每 15 秒更新。普通打开客户端不会自动加载特效。

## 权限与隐私

启动器使用本机调试管道连接它启动的客户端，在匹配的应用页面中执行随附的界面脚本。这个连接有控制页面的能力，请只运行可信源码。关闭飘雪只会隐藏动效，完全退出客户端才会断开连接。

工具不开放网络调试端口，不要求 API 密钥，不保存对话或输入文字。启动日志和测试输出留在本机的 `local/` 目录。截图和模拟鼠标操作仅用于独立浏览器测试。

## 开发

- `launch.mjs` 负责启动、连接和重新加载。
- `core/renderer.js` 负责定位输入框、主题亮度、画布、动画时钟与开关。
- `themes/snow/effect.js` 提供雪景。新增主题时可以参考其工厂函数，返回名称、恢复图标、尺寸变化处理和逐帧绘制函数，再在启动器和预览页中接入。当前只加载内置飘雪。
- 在安装了 Google Chrome 和 Node.js 24 的 Mac 上运行 `node launch.mjs --test`。测试使用临时浏览器配置，覆盖深浅主题、三种像素比例、输入框变化和开关操作，不会重启真实客户端。

动效灵感来自 Antigravity，客户端连接和定位思路参考 [Codex Dream Skin](https://github.com/Fei-Away/Codex-Dream-Skin)。本项目独立开发，与 OpenAI、Google 无隶属关系。

## 参与贡献

欢迎克隆项目或 Fork 到自己的账号。在自己的分支修改并完成测试后，向本仓库的 `main` 发起 Pull Request。由仓库所有者决定是否合并。请不要提交个人聊天截图、调试日志或密钥。

## 许可

Copyright © 2026 [wangyuebing-project](https://github.com/wangyuebing-project) · [MIT License](LICENSE)

允许修改、再分发和商用。分发软件副本或其主要部分时，请保留版权和许可声明。
