@echo off
setlocal
if not defined RENPY_SDK set "RENPY_SDK=%~dp0..\..\..\..\renpy"
if not exist "%RENPY_SDK%\renpy.exe" (
  echo Set RENPY_SDK to your Ren'Py SDK folder first.
  pause
  exit /b 1
)
if not exist "%~dp0renpy-export\game\portraits.rpy" (
  echo Run node studio/export-renpy.mjs first.
  pause
  exit /b 1
)
set "YLW_SMOKE="
"%RENPY_SDK%\renpy.exe" "%~dp0renpy-export"
