@echo off
setlocal
title Christmas Tree - Camera
if not exist "%~dp0camera-server.ps1" (
  echo Extract the entire ZIP to a folder first.
  pause
  exit /b 1
)
set "option="
if /I "%~1"=="--no-browser" set "option=-NoBrowser"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0camera-server.ps1" %option%
if errorlevel 1 pause
endlocal
