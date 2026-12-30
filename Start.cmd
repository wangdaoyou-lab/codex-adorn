@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1 || (echo Install Node.js 22+ first. & pause & exit /b 1)
echo Save your work. Codex Adorn will restart the desktop client.
echo Keep this window open. Quit the desktop client completely to end debugging.
node.exe launch.mjs
if errorlevel 1 (
  echo Exit the desktop app completely before retrying.
  pause
  exit /b 1
)
