@echo off
setlocal
if not exist "%RENPY_SDK%\renpy.exe" (
  echo Set RENPY_SDK to the extracted Ren'Py 8.5.2 SDK directory and try again.
  pause
  exit /b 1
)
if not exist "%~dp0game\SourceHanSansLite.ttf" (
  copy /y "%RENPY_SDK%\sdk-fonts\SourceHanSansLite.ttf" "%~dp0game\SourceHanSansLite.ttf" >nul
  if errorlevel 1 exit /b 1
)
if /i "%~1"=="--lint" (
  "%RENPY_SDK%\lib\py3-windows-x86_64\python.exe" -EO "%RENPY_SDK%\renpy.py" "%~dp0." lint
  exit /b
)
"%RENPY_SDK%\renpy.exe" "%~dp0."
