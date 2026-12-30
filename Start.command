#!/bin/zsh
set -eu
cd "${0:A:h}"
node=/Applications/ChatGPT.app/Contents/Resources/node
if [[ ! -x "$node" ]]; then
  echo '未找到兼容的 ChatGPT.app，请先用 preview.html 预览。'
  exit 1
fi
mkdir -p local
echo '将正常重启 Codex。启动后鼠标移到输入框上沿即可看到「×」关闭键。'
nohup "$node" launch.mjs "$@" </dev/null >local/launcher.log 2>&1 &!
sleep 1
