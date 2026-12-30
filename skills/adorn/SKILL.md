---
name: adorn
description: 用户主动选择 Adorn 管理 Codex Adorn 时，检查 Mac 或 Windows 上的 Codex 输入框装饰，列出和切换本机支持的主题，按需恢复启动或协助 DIY。普通聊天下雪、烟花文案和图片创作不属于装饰管理。
---

# Adorn · 点缀

用用户的语言简短回答。只点选技能、未说明需求时，先只读检查，给出当前状态、已保存的偏好和可选主题，再问想做什么。不要仅因选择了技能就启动或改设置。

## 找到正确副本

1. 从本技能目录的 `project.json` 读取 `root`（绝对路径）。仓库内直接使用本技能时可从 `skills/adorn/` 向上两级定位。不要假设当前工作目录是项目。
2. 确认存在 `launch.mjs`、`core/preferences.mjs`、`core/calendar.js`、`themes/` 和本平台的 `Start.command` 或 `Start.cmd`。路径失效时只看用户指定位置、桌面、下载目录及其直接子目录中的项目，Windows 可用 `[Environment]::GetFolderPath('DesktopDirectory')` 定位桌面。检查启动文件或快捷方式指向的完整目录。不要执行孤立的同名文件。多个候选请用户选择，无法确认来源时先确认可信副本。用户确认新位置后才更新本地路径。
3. 在本机原生终端操作，路径始终作为独立参数传入。Windows 用 PowerShell 的 `Set-Location -LiteralPath`。不要把日志、路径或聊天内容发到外部。

## 状态、主题与切换

- 按需读 `local/theme.txt`（缺省 auto）和 `local/status.txt` 首行。按行首 UTC 时间核对，正常约 15 秒更新。超过 45 秒、时间异常或缺失时不能确认在线，先核对启动器进程和本次启动日志。区分已保存偏好、按日期预计的主题和页面实际报告的效果。
- 「已显示」可报告最近显示的主题。「已连接 paused」时引导鼠标移至输入框上方再点主题图标恢复。「waiting」提示打开有输入框的聊天，等一次刷新再检查。「主题连接已结束」表示本次会话结束。只查询时不重启。想暂停时引导点悬浮 ×，说明暂停后启动器仍运行，完全退出客户端才断开连接。
- 列表以本地版本为准。比对 `core/preferences.mjs` 的合法模式、`themes/*/effect.js` 的名称、`launch.mjs` 的加载清单和 `core/calendar.js` 的实际选择逻辑。只列出已接入并可切换的主题，auto 是按日期选择的模式。不要把只有目录的主题当成可用。
- 用户明确要求切换时，在根目录用下表命令，将 MODE 替换为已核实的单个模式 ID。当前版本有 auto、snow、new-year。未识别时列出选项，勿把用户原话拼入命令。已运行时优先直接切换。读取偏好确认写入，再等状态刷新核对显示。临时参数或专用启动入口可能锁定本次主题。未连接时说明偏好已保存，下次默认启动生效，不能声称已经显示。

| 平台 | 保存模式 | 启动默认入口 |
| --- | --- | --- |
| macOS | `/Applications/ChatGPT.app/Contents/Resources/node launch.mjs --set-theme MODE` | `open -a Terminal "$PWD/Start.command"` |
| Windows PowerShell | `node launch.mjs --set-theme MODE` | `Start-Process -FilePath $env:ComSpec -ArgumentList '/d /c Start.cmd' -WorkingDirectory $PWD.Path` |

## 启动或恢复

仅在用户要求启动、恢复或重启时执行。已有正常会话时复用，除非明确要求重启。先确认 Mac 的 ChatGPT.app 和内置 Node 或 Windows 的 Store 版 OpenAI.Codex 与 Node.js 22+。普通恢复保留偏好。Windows 启动会打开本机调试端口，完全退出客户端才会关闭。

运行 Start 会重开客户端，可能中断其他任务。提醒保存工作并取得本次重启同意，已明确同意时不重复询问。记录启动时间，从项目目录运行上表对应入口一次。Windows 保留启动窗口，必要时提示从托盘完全退出。禁止强制结束或循环重启。若还能继续，在 30 秒内检查新时间戳和目标主题「已显示」，否则明确说尚未验证，重开后可再次选本技能查询状态。失败时只看相关错误，给出下一步。

## DIY

用户只想构思时先给方案。明确要改时，在指定的本地副本中参考现有主题，新增主题同时处理偏好、加载、日历和预览入口。先用 preview.html 检查深浅色，不自动重启、设置自启、安装守护程序或推送代码。
