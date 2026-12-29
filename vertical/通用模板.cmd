@echo off
setlocal
if not defined RENPY_SDK set "RENPY_SDK=%~dp0..\..\..\..\renpy"
if not exist "%RENPY_SDK%\renpy.exe" (
  echo Please set RENPY_SDK to the Ren'Py SDK directory.
  pause
  exit /b 1
)
if not exist "%~dp0out\starter\game\script.rpy" (
  node "%~dp0build.mjs" --template
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
"%RENPY_SDK%\renpy.exe" "%~dp0out\starter"
